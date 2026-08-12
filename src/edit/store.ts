// Хранилище текстовых правок: плоский словарь ключ→значение внутри общего JSON контента.

const STORAGE_KEY = "site.content.v1";
export const EDIT_FLAG = "site.edit";

const MAX_VALUE_LEN = 2000;
const MAX_KEY_LEN = 120;
const MAX_RECORDS = 400;

/** Применённые правки в памяти (in-memory). Заполняется applyOverrides() на старте. */
export const TEXTS: Record<string, string> = {};

/** Санитизация значения: убираем управляющие символы и <>{}, ограничиваем длину. */
export function sanitizeValue(v: unknown): string {
  if (typeof v !== "string") return "";
  let s = v.replace(/[\u0000-\u001F\u007F]/g, "");
  s = s.replace(/[<>{}]/g, "");
  if (s.length > MAX_VALUE_LEN) s = s.slice(0, MAX_VALUE_LEN);
  return s;
}

/** Санитизация ключа: стабильная строка без управляющих символов и пробелов. */
function sanitizeKey(k: unknown): string {
  if (typeof k !== "string") return "";
  let s = k.replace(/[\u0000-\u001F\u007F]/g, "");
  s = s.replace(/[<>{}\s]+/g, "_");
  if (s.length > MAX_KEY_LEN) s = s.slice(0, MAX_KEY_LEN);
  return s;
}

type Content = { texts?: Record<string, string> };

export function readContent(): Content {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return {};
    const obj = JSON.parse(raw);
    return obj && typeof obj === "object" && !Array.isArray(obj)
      ? (obj as Content)
      : {};
  } catch {
    return {};
  }
}

function writeContent(obj: Content) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(obj));
  } catch {
    /* квота / приватный режим — игнорируем */
  }
}

/** Загрузка и валидация всех правок из хранилища в TEXTS (вызывается один раз на старте). */
export function applyOverrides() {
  for (const key of Object.keys(TEXTS)) delete TEXTS[key];
  const obj = readContent();
  const incoming =
    obj.texts && typeof obj.texts === "object" ? obj.texts : {};
  let count = 0;
  for (const [k, v] of Object.entries(incoming)) {
    if (count >= MAX_RECORDS) break;
    const sk = sanitizeKey(k);
    const sv = sanitizeValue(v);
    if (sk && sv) {
      TEXTS[sk] = sv;
      count++;
    }
  }
}

export function saveTextOverride(k: string, v: string) {
  const sk = sanitizeKey(k);
  const sv = sanitizeValue(v);
  if (!sk || !sv) return;
  const obj = readContent();
  if (!obj.texts || typeof obj.texts !== "object") obj.texts = {};
  const keys = Object.keys(obj.texts);
  // Не превышаем лимит записей: вытесняем самую старую.
  if (!(sk in obj.texts) && keys.length >= MAX_RECORDS) {
    const first = keys[0];
    if (first) delete obj.texts[first];
  }
  obj.texts[sk] = sv;
  writeContent(obj);
  TEXTS[sk] = sv;
}

export function clearTextOverride(k: string) {
  const sk = sanitizeKey(k);
  const obj = readContent();
  if (obj.texts) {
    delete obj.texts[sk];
    writeContent(obj);
  }
  delete TEXTS[sk];
}

export function clearAllOverrides() {
  const obj = readContent();
  obj.texts = {};
  writeContent(obj);
  for (const key of Object.keys(TEXTS)) delete TEXTS[key];
}

/** Импорт словаря правок (с санитизацией). */
export function importOverrides(input: Record<string, unknown>) {
  const obj = readContent();
  const cleaned: Record<string, string> = {};
  let count = 0;
  for (const [k, v] of Object.entries(input)) {
    if (count >= MAX_RECORDS) break;
    const sk = sanitizeKey(k);
    const sv = sanitizeValue(v);
    if (sk && sv) {
      cleaned[sk] = sv;
      count++;
    }
  }
  obj.texts = cleaned;
  writeContent(obj);
}

export function overridesCount(): number {
  const t = readContent().texts;
  return t ? Object.keys(t).length : 0;
}
