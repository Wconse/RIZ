import { createServer } from "node:http";
import { createHash, randomBytes, scryptSync, timingSafeEqual } from "node:crypto";
import { mkdir, readFile, rename, stat, writeFile, appendFile } from "node:fs/promises";
import { dirname, extname, join, normalize, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..");
const DIST = join(ROOT, "dist");
const DATA = join(ROOT, "data");
const UPLOADS = join(DATA, "uploads");
const CONTENT_FILE = join(DATA, "content.json");
const LEADS_FILE = join(DATA, "leads.ndjson");
const PORT = Number(process.env.PORT || 3000);
const APP = process.env.APP_NAME || "riz";
const IS_PROD = process.env.NODE_ENV === "production";
const ADMIN_PASSWORD = process.env.ADMIN_PASSWORD || "";
const ADMIN_PASSWORD_HASH = process.env.ADMIN_PASSWORD_HASH || "";
const MAX_JSON = 5 * 1024 * 1024;
const SESSION_TTL = 30 * 60 * 1000;
const sessions = new Map();
const loginAttempts = new Map();
const leadAttempts = new Map();

await mkdir(UPLOADS, { recursive: true });
try { await stat(CONTENT_FILE); } catch { await writeFile(CONTENT_FILE, JSON.stringify({ texts: {}, images: {}, gallery: [] }, null, 2)); }

const MIME = { ".html":"text/html; charset=utf-8", ".js":"text/javascript; charset=utf-8", ".css":"text/css; charset=utf-8", ".json":"application/json; charset=utf-8", ".svg":"image/svg+xml", ".jpg":"image/jpeg", ".jpeg":"image/jpeg", ".png":"image/png", ".webp":"image/webp", ".gif":"image/gif", ".ico":"image/x-icon", ".woff":"font/woff", ".woff2":"font/woff2" };
const securityHeaders = {
  "X-Content-Type-Options": "nosniff",
  "X-Frame-Options": "DENY",
  "Referrer-Policy": "strict-origin-when-cross-origin",
  "Permissions-Policy": "camera=(), microphone=(), geolocation=()",
  "Content-Security-Policy": "default-src 'self'; img-src 'self' data:; style-src 'self' 'unsafe-inline'; script-src 'self' 'unsafe-inline'; connect-src 'self'; frame-ancestors 'none'; base-uri 'self'; form-action 'self'"
};
function send(res, status, data, extra={}) { const body=typeof data==='string'?data:JSON.stringify(data); res.writeHead(status,{...securityHeaders,"Content-Type":typeof data==='string'?"text/plain; charset=utf-8":"application/json; charset=utf-8","Cache-Control":"no-store",...extra}); res.end(body); }
function cookie(req,name){ const raw=req.headers.cookie||""; for(const p of raw.split(';')){const [k,...v]=p.trim().split('=');if(k===name)return decodeURIComponent(v.join('='));} return ""; }
function clientIp(req){ return String(req.headers['x-forwarded-for']||req.socket.remoteAddress||'').split(',')[0].trim().slice(0,80); }
function cleanText(v,max=2000){ return typeof v==='string'?v.replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g,'').replace(/[<>]/g,'').slice(0,max):''; }
function safeKey(v){ return cleanText(v,120).replace(/[^\w.:-]/g,'_'); }
async function bodyJson(req,max=MAX_JSON){ let size=0;const chunks=[];for await(const c of req){size+=c.length;if(size>max)throw new Error('too_large');chunks.push(c);} const raw=Buffer.concat(chunks).toString('utf8');return JSON.parse(raw||'{}'); }
function sanitizeContent(raw){ const out={texts:{},images:{},gallery:[],data:{}}; if(!raw||typeof raw!=='object'||Array.isArray(raw))return out;
  if(raw.texts&&typeof raw.texts==='object'&&!Array.isArray(raw.texts)){let n=0;for(const [k,v] of Object.entries(raw.texts)){if(n++>=1000)break;const sk=safeKey(k),sv=cleanText(v);if(sk&&sv)out.texts[sk]=sv;}}
  if(raw.images&&typeof raw.images==='object'&&!Array.isArray(raw.images)){let n=0;for(const [k,v] of Object.entries(raw.images)){if(n++>=200)break;const sk=safeKey(k);if(sk&&typeof v==='string'&&(/^\/uploads\/[a-f0-9]{32}\.(jpg|png|webp|gif)$/.test(v)||/^images?\/[\w.-]+$/.test(v)||/^img\/[\w.-]+$/.test(v)))out.images[sk]=v;}}
  if(Array.isArray(raw.gallery)) out.gallery=raw.gallery.slice(0,100).map((x,i)=>({id:safeKey(x?.id)||`item-${i+1}`,title:cleanText(x?.title,200),description:cleanText(x?.description,4000),image:typeof x?.image==='string'&&(/^\/uploads\/[a-f0-9]{32}\.(jpg|png|webp|gif)$/.test(x.image)||/^images?\/[\w.-]+$/.test(x.image)||/^img\/[\w.-]+$/.test(x.image))?x.image:''})).filter(x=>x.image);
  if(raw.data&&typeof raw.data==='object'&&!Array.isArray(raw.data)) out.data=raw.data;
  return out;
}
async function readContent(){ try{return sanitizeContent(JSON.parse(await readFile(CONTENT_FILE,'utf8')));}catch{return {texts:{},images:{},gallery:[],data:{}};} }
async function saveContent(content){ const clean=sanitizeContent(content);const tmp=CONTENT_FILE+'.tmp';await writeFile(tmp,JSON.stringify(clean,null,2));await rename(tmp,CONTENT_FILE);return clean; }
function passwordOk(password){ if(typeof password!=='string'||password.length>128)return false; if(ADMIN_PASSWORD_HASH){const [salt,hex]=ADMIN_PASSWORD_HASH.split(':');if(!salt||!hex)return false;const a=scryptSync(password,salt,32);const b=Buffer.from(hex,'hex');return a.length===b.length&&timingSafeEqual(a,b);} if(!ADMIN_PASSWORD)return false;const a=Buffer.from(createHash('sha256').update(password).digest('hex'));const b=Buffer.from(createHash('sha256').update(ADMIN_PASSWORD).digest('hex'));return timingSafeEqual(a,b); }
function auth(req){const sid=cookie(req,'admin_session');const s=sessions.get(sid);if(!s||s.expires<Date.now()){if(sid)sessions.delete(sid);return null;}s.expires=Date.now()+SESSION_TTL;return s;}
function requireAuth(req,res){const s=auth(req);if(!s){send(res,401,{error:'unauthorized'});return null;}if(req.method!=='GET'&&req.headers['x-csrf-token']!==s.csrf){send(res,403,{error:'csrf'});return null;}return s;}
function limited(map,key,max,windowMs){const now=Date.now();const list=(map.get(key)||[]).filter(x=>now-x<windowMs);list.push(now);map.set(key,list);return list.length>max;}
async function serveFile(res,file,cache='public, max-age=300'){try{const data=await readFile(file);res.writeHead(200,{...securityHeaders,'Content-Type':MIME[extname(file).toLowerCase()]||'application/octet-stream','Cache-Control':cache});res.end(data);}catch{send(res,404,'Not found');}}

const server=createServer(async(req,res)=>{try{
  const url=new URL(req.url||'/',`http://${req.headers.host||'localhost'}`);const path=decodeURIComponent(url.pathname);
  if(path==='/api/health'&&req.method==='GET')return send(res,200,{status:'ok',app:APP});
  if(path==='/api/content'&&req.method==='GET')return send(res,200,await readContent(),{'Cache-Control':'public, max-age=15'});
  if(path==='/api/admin/login'&&req.method==='POST'){const ip=clientIp(req);if(limited(loginAttempts,ip,8,15*60_000))return send(res,429,{error:'too_many_attempts'});const b=await bodyJson(req,2048);if(!passwordOk(b.password))return send(res,401,{error:'invalid_credentials'});loginAttempts.delete(ip);const sid=randomBytes(32).toString('hex'),csrf=randomBytes(24).toString('hex');sessions.set(sid,{csrf,expires:Date.now()+SESSION_TTL});return send(res,200,{ok:true,csrf},{'Set-Cookie':`admin_session=${sid}; HttpOnly; SameSite=Strict; Path=/; Max-Age=1800${IS_PROD?'; Secure':''}`});}
  if(path==='/api/admin/session'&&req.method==='GET'){const s=auth(req);return s?send(res,200,{authenticated:true,csrf:s.csrf}):send(res,401,{authenticated:false});}
  if(path==='/api/admin/logout'&&req.method==='POST'){const s=requireAuth(req,res);if(!s)return;const sid=cookie(req,'admin_session');sessions.delete(sid);return send(res,200,{ok:true},{'Set-Cookie':`admin_session=; HttpOnly; SameSite=Strict; Path=/; Max-Age=0${IS_PROD?'; Secure':''}`});}
  if(path==='/api/admin/content'&&req.method==='PUT'){if(!requireAuth(req,res))return;return send(res,200,await saveContent(await bodyJson(req)));}
  if(path==='/api/admin/upload'&&req.method==='POST'){if(!requireAuth(req,res))return;const b=await bodyJson(req,7*1024*1024);const mime=String(b.mime||'');const ext={"image/jpeg":"jpg","image/png":"png","image/webp":"webp","image/gif":"gif"}[mime];if(!ext||typeof b.data!=='string')return send(res,400,{error:'invalid_image'});const buf=Buffer.from(b.data,'base64');if(buf.length<16||buf.length>5*1024*1024)return send(res,413,{error:'invalid_size'});const magic=(ext==='jpg'&&buf[0]===0xff&&buf[1]===0xd8)||(ext==='png'&&buf.subarray(0,8).toString('hex')==='89504e470d0a1a0a')||(ext==='webp'&&buf.subarray(0,4).toString()==='RIFF'&&buf.subarray(8,12).toString()==='WEBP')||(ext==='gif'&&buf.subarray(0,3).toString()==='GIF');if(!magic)return send(res,400,{error:'invalid_magic'});const name=randomBytes(16).toString('hex')+'.'+ext;await writeFile(join(UPLOADS,name),buf,{flag:'wx'});return send(res,201,{url:'/uploads/'+name});}
  if(path==='/api/leads'&&req.method==='POST'){const ip=clientIp(req);if(limited(leadAttempts,ip,5,10*60_000))return send(res,429,{error:'too_many_requests'});const b=await bodyJson(req,8192);if(b.website)return send(res,200,{ok:true});const lead={id:randomBytes(8).toString('hex'),createdAt:new Date().toISOString(),ipHash:createHash('sha256').update(ip).digest('hex').slice(0,16),name:cleanText(b.name,120),phone:cleanText(b.phone,40),message:cleanText(b.message,2000)};if(!/[0-9]{7}/.test(lead.phone.replace(/\D/g,'')))return send(res,400,{error:'invalid_phone'});await appendFile(LEADS_FILE,JSON.stringify(lead)+'\n');return send(res,201,{ok:true});}
  if(path.startsWith('/uploads/')){const name=path.slice(9);if(!/^[a-f0-9]{32}\.(jpg|png|webp|gif)$/.test(name))return send(res,404,'Not found');return serveFile(res,join(UPLOADS,name),'public, max-age=31536000, immutable');}
  const rel=path==='/'?'index.html':path.replace(/^\/+/, '');const candidate=resolve(DIST,normalize(rel));if(candidate.startsWith(resolve(DIST))){try{if((await stat(candidate)).isFile())return serveFile(res,candidate);}catch{}}
  return serveFile(res,join(DIST,'index.html'),'no-cache');
}catch(e){console.error(e);return send(res,e?.message==='too_large'?413:500,{error:'server_error'});}});
server.listen(PORT,'0.0.0.0',()=>{if(!ADMIN_PASSWORD&&!ADMIN_PASSWORD_HASH)console.warn(`[${APP}] ADMIN_PASSWORD or ADMIN_PASSWORD_HASH is required for admin login`);console.log(`[${APP}] http://0.0.0.0:${PORT}`);});
