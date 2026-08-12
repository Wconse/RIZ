import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { cn } from "../utils/cn";
import { adminSave, adminSession, loadServerContent, type SiteContent } from "../lib/serverApi";

export const EDIT_FLAG = "riz.server.edit";
type Selected={key:string;def:string}|null;
type CtxValue={edit:boolean;texts:Record<string,string>;selected:Selected;draft:string;select:(k:string,d:string)=>void;onDraft:(v:string)=>void;reset:()=>void;deselect:()=>void;exit:()=>void;asset:(key:string,fallback:string)=>string;gallery:SiteContent["gallery"];saveStatus:"idle"|"saving"|"saved"|"error"};
const fallback:CtxValue={edit:false,texts:{},selected:null,draft:"",select:()=>{},onDraft:()=>{},reset:()=>{},deselect:()=>{},exit:()=>{},asset:(_,f)=>f,gallery:[],saveStatus:"idle"};
const Ctx=createContext<CtxValue|null>(null);
export const useEditMode=()=>useContext(Ctx)??fallback;
const blank=():SiteContent=>({texts:{},images:{},gallery:[],data:{}});
export function EditModeProvider({children}:{children:ReactNode}){
 const [edit]=useState(()=>{try{return localStorage.getItem(EDIT_FLAG)==="1"}catch{return false}});
 const [content,setContent]=useState<SiteContent>(blank); const [selected,setSelected]=useState<Selected>(null); const [draft,setDraft]=useState(""); const [csrf,setCsrf]=useState(""); const [dirty,setDirty]=useState(false); const [saveStatus,setSaveStatus]=useState<CtxValue["saveStatus"]>("idle"); const mounted=useRef(true);
 useEffect(()=>{mounted.current=true;loadServerContent().then(c=>mounted.current&&setContent(c));if(edit)adminSession().then(s=>{if(!s){localStorage.removeItem(EDIT_FLAG);location.reload();return;}setCsrf(s.csrf)});return()=>{mounted.current=false}},[edit]);
 useEffect(()=>{if(!dirty||!csrf)return;setSaveStatus("saving");const t=setTimeout(()=>adminSave(content,csrf).then(()=>{setDirty(false);setSaveStatus("saved")}).catch(()=>setSaveStatus("error")),450);return()=>clearTimeout(t)},[content,csrf,dirty]);
 const select=useCallback((key:string,def:string)=>{setSelected({key,def});setDraft(content.texts[key]??def)},[content.texts]);
 const onDraft=useCallback((v:string)=>{setDraft(v);if(!selected)return;setContent(c=>{const texts={...c.texts};if(v&&v!==selected.def)texts[selected.key]=v;else delete texts[selected.key];return{...c,texts}});setDirty(true)},[selected]);
 const reset=useCallback(()=>{if(!selected)return;setContent(c=>{const texts={...c.texts};delete texts[selected.key];return{...c,texts}});setDraft(selected.def);setDirty(true)},[selected]);
 const exit=useCallback(()=>{localStorage.removeItem(EDIT_FLAG);location.reload()},[]);
 const asset=useCallback((key:string,fallbackPath:string)=>content.images[key]||fallbackPath,[content.images]);
 const value=useMemo(()=>({edit,texts:content.texts,selected,draft,select,onDraft,reset,deselect:()=>setSelected(null),exit,asset,gallery:content.gallery,saveStatus}),[edit,content,selected,draft,select,onDraft,reset,exit,asset,saveStatus]);
 return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}
export function T({k,children}:{k:string;children:string}){const c=useEditMode();const value=c.texts[k]??children;if(!c.edit)return <>{value}</>;return <span className={cn("t-edit",c.selected?.key===k&&"t-edit-sel")} onClick={e=>{e.stopPropagation();e.preventDefault();c.select(k,children)}}>{value}</span>}
export function EditBar(){const c=useEditMode();if(!c.edit)return null;return <div className="edit-bar-wrap"><div className="edit-bar">{c.selected?<div className="flex w-full flex-col gap-3"><div className="flex justify-between gap-3 text-xs font-extrabold uppercase text-terra-400"><span>Редактирование текста</span><span>{c.saveStatus==="saving"?"Сохранение…":c.saveStatus==="error"?"Ошибка сохранения":"Сохранено на сервере"}</span></div><textarea className="edit-bar-input" value={c.draft} autoFocus rows={2} onChange={e=>c.onDraft(e.target.value)}/><div className="flex justify-end gap-2"><button className="eb-btn" onClick={c.reset}>Сбросить</button><button className="eb-btn eb-btn-primary" onClick={c.deselect}>Готово</button></div></div>:<div className="flex w-full items-center justify-between gap-3"><span className="text-sm font-semibold text-sand-200">Кликните по подсвеченному тексту. Изменения сохраняются на сервере.</span><button className="eb-btn eb-btn-primary" onClick={c.exit}>Выйти</button></div>}</div></div>}
