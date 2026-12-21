// 0.52 / 0.60-QA: экспорт/импорт только безопасных учебных данных.
// Каждый разрешённый ключ имеет строгую схему (по реальным потребителям). Значения пересобираются из известных полей:
// неизвестные вложения, чаты, ключи, имя и аудио не проходят. Опасные деревья (__proto__, чрезмерная глубина/размер, ключи-секреты) отклоняются целиком.
import { migrate as migrateSrs, mergeCards } from './srs.js';
import { addMistake } from './insights.js';
import { cleanProfile } from './profile.js';
import { readSession } from './scenario-session.js';
export const APP_ID = 'LinguaNova', SCHEMA = 1, MAX_BYTES = 5 * 1024 * 1024;
// Пределы деревьев: на пределе блок ОТКЛОНЯЕТСЯ, а не пропускается.
export const LIMITS = { depth: 8, nodes: 200000, str: 4000, arr: 20000, keys: 20000 };

const own = (o, k) => Object.prototype.hasOwnProperty.call(o, k);
const isObj = (v) => v !== null && typeof v === 'object' && !Array.isArray(v);
const isNum = (v) => typeof v === 'number' && Number.isFinite(v);
const int = (v, lo, hi) => isNum(v) && Number.isInteger(v) && v >= lo && v <= hi;
const str = (v, max) => typeof v === 'string' && v.length <= max;
const clip = (v, n) => String(v == null ? '' : v).replace(/[\u0000-\u001f\u007f]/g, ' ').slice(0, n);
const DATE_STR = /^(Mon|Tue|Wed|Thu|Fri|Sat|Sun) (Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec) \d{2} \d{4}$/; // Date#toDateString
const DATE_ISO = /^\d{4}-\d{2}-\d{2}$/;
const ID = /^[A-Za-z0-9][A-Za-z0-9_:.-]{0,59}$/;
const CAT = /^[a-z][a-z0-9:-]{0,29}$/;
const LEVEL_IDS = ['A1', 'A2', 'B1', 'B2', 'C1', 'C2'];
const goodDateStr = (k) => DATE_STR.test(k) && Number.isFinite(Date.parse(k));
const goodIso = (k) => DATE_ISO.test(k) && Number.isFinite(Date.parse(k));

/** Реальные секреты в значениях (ключи API разных провайдеров). Обычные слова вроде «keyboard» — не секрет. */
const SECRET_VALUE = /(^|[^A-Za-z0-9])(sk-[A-Za-z0-9_-]{16,}|AIza[0-9A-Za-z_-]{20,}|gsk_[A-Za-z0-9]{16,}|hf_[A-Za-z0-9]{20,}|xox[abp]-[A-Za-z0-9-]{10,}|Bearer\s+[A-Za-z0-9._~+/-]{20,})/;
/** Имена полей, которые означают секрет/личные данные (точное совпадение, а не подстрока). */
const SECRET_KEY = /^(api[_-]?key|apikey|key|keys|token|access[_-]?token|refresh[_-]?token|secret|client[_-]?secret|password|passwd|authorization|auth|bearer|cookie|username|user[_-]?name|email|chat|chats|messages|audio|blob|wav|pcm)$/i;
export const FORBIDDEN_KEYS = ['__proto__', 'constructor', 'prototype'];

/**
 * Безопасный обход дерева: глубина/узлы/длины, запрет __proto__/constructor/prototype, секреты. Итеративный (без переполнения стека).
 * opts.wordKeys — ключи верхнего уровня это слова словаря: «constructor»/«prototype» там допустимы (карточка потом пересобирается), __proto__ — нет.
 */
export function scanTree(root, opts = {}) {
  const stack = [[root, 0, true]]; let nodes = 0;
  while (stack.length) {
    const [v, depth, top] = stack.pop();
    if (++nodes > LIMITS.nodes) return { ok: false, reason: 'слишком много элементов' };
    if (typeof v === 'string') { if (v.length > LIMITS.str) return { ok: false, reason: 'слишком длинная строка' }; if (SECRET_VALUE.test(v)) return { ok: false, reason: 'похоже на ключ или токен' }; continue; }
    if (v === null || typeof v === 'boolean') continue;
    if (typeof v === 'number') { if (!Number.isFinite(v)) return { ok: false, reason: 'недопустимое число' }; continue; }
    if (typeof v !== 'object') return { ok: false, reason: 'недопустимый тип значения' };
    if (depth >= LIMITS.depth) return { ok: false, reason: 'слишком глубокая вложенность' };
    if (Array.isArray(v)) { if (v.length > LIMITS.arr) return { ok: false, reason: 'слишком длинный список' }; for (const x of v) stack.push([x, depth + 1, false]); continue; }
    const ks = Object.keys(v); if (ks.length > LIMITS.keys) return { ok: false, reason: 'слишком много полей' };
    for (const k of ks) {
      if (k === '__proto__' || (FORBIDDEN_KEYS.includes(k) && !(opts.wordKeys && top))) return { ok: false, reason: `запрещённое поле «${clip(k, 20)}»` };
      if (SECRET_KEY.test(k) && !opts.wordKeys) return { ok: false, reason: `поле «${clip(k, 20)}» не относится к учебным данным` };
      if (k.length > 300) return { ok: false, reason: 'слишком длинное имя поля' };
      stack.push([v[k], depth + 1, false]);
    }
  }
  return { ok: true };
}

// ---------- схемы: normalize(raw) -> { value, dropped } или бросает Error(reason) ----------
const bad = (m) => { throw new Error(m); };
/** Нормализация карты «ключ → значение»: плохие записи отбрасываются и считаются, а не ломают блок. */
function mapOf(raw, keyOk, valFn, max = 5000) {
  if (!isObj(raw)) bad('ожидался объект');
  const out = {}; let dropped = 0, n = 0;
  for (const k of Object.keys(raw)) { if (!keyOk(k)) { dropped++; continue; } const v = valFn(raw[k], k); if (v === undefined) { dropped++; continue; } if (++n > max) bad('слишком много записей'); out[k] = v; }
  return { value: out, dropped };
}
const natural = (hi) => (v) => (int(v, 0, hi) ? v : undefined);
const tsOf = (v) => (isNum(v) && v > 0 && v < 4e12 ? v : undefined);
const simpleStr = (re, label) => (raw) => { if (typeof raw !== 'string' || !re.test(raw)) bad(label || 'недопустимое значение'); return { value: raw, dropped: 0 }; };
const numIn = (lo, hi, label) => (raw) => { if (!int(raw, lo, hi)) bad(label || 'недопустимое число'); return { value: raw, dropped: 0 }; };

function normCard(raw, now) {
  if (!isObj(raw) || typeof raw.en !== 'string' || !raw.en.trim() || raw.en.length > 100) return null;
  const m = migrateSrs({ x: { ...raw, en: raw.en, ru: clip(raw.ru, 200) } }, now).map, c = Object.values(m)[0]; if (!c) return null;
  const o = { en: clip(c.en, 100).trim(), ru: clip(c.ru, 200), em: clip(c.em, 16), lvl: clip(c.lvl, 30), ef: c.ef, iv: c.iv, reps: c.reps, lapses: c.lapses, due: c.due, added: c.added };
  if (!o.en) return null;
  if (c.ctx) o.ctx = clip(c.ctx, 200);
  if (isNum(c.last)) o.last = c.last;
  if (isObj(c.prev)) { const p = c.prev, q = {}; for (const f of ['ef', 'iv', 'reps', 'lapses', 'due', 'last']) if (isNum(p[f])) q[f] = p[f]; o.prev = q; }
  return o;
}
function normUnit(u) {
  if (!isObj(u) || typeof u.id !== 'string' || !ID.test(u.id) || !LEVEL_IDS.includes(u.lvl) || typeof u.t !== 'string' || !u.t.trim()) return null;
  const words = (Array.isArray(u.words) ? u.words : []).filter((w) => isObj(w) && typeof w.en === 'string' && typeof w.ru === 'string' && w.en.trim() && w.ru.trim()).slice(0, 80).map((w) => ({ en: clip(w.en, 80).trim(), ru: clip(w.ru, 120).trim(), em: clip(w.em, 16) }));
  const phrases = (Array.isArray(u.phrases) ? u.phrases : []).filter((p) => isObj(p) && typeof p.en === 'string' && typeof p.ru === 'string' && p.en.trim() && p.ru.trim()).slice(0, 80).map((p) => ({ en: clip(p.en, 200).trim(), ru: clip(p.ru, 240).trim() }));
  if (!words.length || !phrases.length) return null; // урок без слов/фраз ломает экран урока
  return { id: u.id, lvl: u.lvl, t: clip(u.t, 80).trim(), e: clip(u.e, 16) || '✨', words, phrases };
}
function normMistake(m) {
  if (!isObj(m) || typeof m.r !== 'string' || !m.r.trim() || !(typeof m.c === 'string' && CAT.test(m.c)) || !isNum(m.t) || m.t <= 0 || m.t >= 4e12) return null;
  return { c: m.c, w: clip(m.w, 140), r: clip(m.r, 140), s: clip(m.s, 60), t: m.t, n: int(m.n, 1, 9999) ? m.n : 1 };
}
const EVENT_KINDS = ['exercise', 'lesson', 'review', 'attempt'];
const STEP_IDS = ['goal', 'explain', 'examples', 'practice', 'talk', 'review'];

/** Схемы разрешённых ключей. Ключи вне этого списка не экспортируются и не импортируются. */
export const SCHEMAS = Object.freeze({
  profile: { wordKeys: false, norm: (r) => { if (!isObj(r)) bad('ожидался объект'); return { value: cleanProfile(r), dropped: 0 }; } },
  level: { norm: (r) => { if (typeof r !== 'string' || !/^(A0|A1|A2|B1|B2|C1|C2)( \([^)]{1,30}\))?$/.test(r)) bad('недопустимый уровень'); return { value: r, dropped: 0 }; } },
  lang: { norm: simpleStr(/^(ru|mix|en)$/, 'недопустимый язык') },
  tutorStyle: { norm: simpleStr(/^(balanced|strict|gentle)$/, 'недопустимый стиль') },
  goalXp: { norm: numIn(1, 10000, 'недопустимая цель') },
  revDir: { norm: simpleStr(/^(en|ru)$/, 'недопустимое направление') },
  srs: { wordKeys: true, norm: (r) => { if (!isObj(r)) bad('ожидался объект'); const now = Date.now(), out = {}; let dropped = 0, n = 0;
    for (const k of Object.keys(r)) { if (k === '__proto__') { dropped++; continue; } const c = normCard(r[k], now); if (!c) { dropped++; continue; } const key = c.en.toLowerCase().replace(/\s+/g, ' ').trim(); if (key === '__proto__') { dropped++; continue; } if (++n > 20000) bad('слишком много слов'); out[key] = out[key] ? mergeCards(out[key], c) : c; }
    return { value: out, dropped }; } },
  prog: { norm: (r) => mapOf(r, (k) => ID.test(k), natural(9999)) },
  lessonSteps: { norm: (r) => mapOf(r, (k) => ID.test(k), (v) => { if (!isObj(v)) return undefined; const o = {}; for (const s of STEP_IDS) if (own(v, s) && tsOf(v[s])) o[s] = v[s]; return Object.keys(o).length ? o : undefined; }) },
  xp: { norm: numIn(0, 1e9, 'недопустимый XP') },
  streak: { norm: numIn(0, 100000, 'недопустимая серия') },
  freeze: { norm: numIn(0, 100, 'недопустимое значение') },
  lastDay: { norm: (r) => { if (typeof r !== 'string' || !goodDateStr(r)) bad('недопустимая дата'); return { value: r, dropped: 0 }; } },
  daily: { norm: (r) => mapOf(r, goodDateStr, (v) => (isNum(v) && v >= 0 && v <= 1e7 ? v : undefined), 4000) },
  timeLog: { norm: (r) => mapOf(r, goodIso, (v) => (isNum(v) && v >= 0 && v <= 1e6 ? v : undefined), 4000) },
  eventLog: { norm: (r) => mapOf(r, goodIso, (v) => { if (!isObj(v)) return undefined; const o = {}; for (const k of EVENT_KINDS) if (own(v, k) && int(v[k], 0, 1e6)) o[k] = v[k]; return Object.keys(o).length ? o : undefined; }, 4000) },
  planDone: { norm: (r) => mapOf(r, goodDateStr, (v) => { if (!isObj(v)) return undefined; const o = {}; for (const k of Object.keys(v)) if (/^[a-z][a-z0-9:_-]{0,39}$/.test(k) && tsOf(v[k])) o[k] = v[k]; return Object.keys(o).length ? o : undefined; }, 120) },
  mistakes: { norm: (r) => { if (!Array.isArray(r)) bad('ожидался список'); const out = []; let dropped = 0; for (const m of r) { const x = normMistake(m); if (x) out.push(x); else dropped++; } return { value: out.slice(-1500), dropped }; } },
  practice: { norm: (r) => mapOf(r, (k) => CAT.test(k), natural(1e6), 200) },
  attempts: { norm: (r) => mapOf(r, (k) => CAT.test(k), (v) => { if (!Array.isArray(v)) return undefined; const l = v.filter((x) => isObj(x) && tsOf(x.t) && typeof x.ok === 'boolean').map((x) => ({ t: x.t, ok: x.ok })).slice(-40); return l.length ? l : undefined; }, 200) },
  customUnits: { norm: (r) => { if (!Array.isArray(r)) bad('ожидался список'); const out = [], ids = new Set(); let dropped = 0; for (const u of r) { const x = normUnit(u); if (!x || ids.has(x.id)) { dropped++; continue; } ids.add(x.id); out.push(x); if (out.length > 200) bad('слишком много уроков'); } return { value: out, dropped }; } },
  scenarioSession: { norm: (r) => { if (r === null) return { value: null, dropped: 0 }; if (!isObj(r)) bad('ожидался объект или null'); const s = readSession({ get: () => r }); if (!s) bad('неизвестный сценарий или повреждённая сессия'); return { value: s, dropped: 0 }; } }
});
/** Белый список ключей (для совместимости: SAFE[k] — проверка типа верхнего уровня, только own-ключи). */
export const SAFE = new Proxy({}, { get: (_t, k) => (typeof k === 'string' && own(SCHEMAS, k) ? (v) => { try { return !!SCHEMAS[k].norm(v); } catch { return false; } } : undefined), has: (_t, k) => typeof k === 'string' && own(SCHEMAS, k), ownKeys: () => Object.keys(SCHEMAS), getOwnPropertyDescriptor: (_t, k) => (own(SCHEMAS, k) ? { enumerable: true, configurable: true, value: true } : undefined) });
export const isAllowedKey = (k) => typeof k === 'string' && own(SCHEMAS, k);

/** Проверка и нормализация одного блока. Возвращает {ok, value, dropped} или {ok:false, reason}. Никогда не бросает. */
export function normalizeBlock(key, raw) {
  if (!isAllowedKey(key)) return { ok: false, reason: 'раздел не поддерживается' };
  const sc = SCHEMAS[key], t = scanTree(raw, { wordKeys: !!sc.wordKeys }); if (!t.ok) return { ok: false, reason: t.reason };
  try { const r = sc.norm(raw); const empty = Array.isArray(r.value) ? !r.value.length : isObj(r.value) && !Object.keys(r.value).length; if (r.dropped && empty) return { ok: false, reason: 'все записи повреждены' }; return { ok: true, value: r.value, dropped: r.dropped || 0 }; } catch (e) { return { ok: false, reason: (e && e.message) || 'неверный формат' }; }
}

export function buildExport(store, now = Date.now()) {
  const data = {}, omitted = [];
  for (const k of Object.keys(SCHEMAS)) { const v = store.get(k, undefined); if (v === undefined) continue; const r = normalizeBlock(k, v); if (r.ok) data[k] = r.value; else omitted.push(k); }
  const out = { app: APP_ID, schema: SCHEMA, exportedAt: new Date(now).toISOString(), data };
  if (omitted.length) out.omitted = omitted; // имена блоков, которые нельзя безопасно экспортировать (содержимое не включается)
  return out;
}
/** Разбор и проверка текста файла. Ничего не пишет. rejected — отклонённые блоки (до apply); остальные блоки можно импортировать. */
export function previewImport(text, store) {
  const errors = [], res = { ok: false, errors, summary: [], ignored: [], rejected: [], warnings: [], clean: {} };
  if (typeof text !== 'string' || !text.trim()) { errors.push('Файл пустой.'); return res; }
  if (text.length > MAX_BYTES) { errors.push('Файл слишком большой (максимум 5 МБ).'); return res; }
  let j; try { j = JSON.parse(text); } catch { errors.push('Это не корректный JSON-файл.'); return res; }
  if (!isObj(j) || j.app !== APP_ID) { errors.push('Это не файл экспорта LinguaNova.'); return res; }
  if (!Number.isInteger(j.schema) || j.schema < 1) { errors.push('Нет версии схемы.'); return res; }
  if (j.schema > SCHEMA) { errors.push(`Файл создан более новой версией (схема ${j.schema}); эта версия понимает схему ${SCHEMA}.`); return res; }
  if (!isObj(j.data)) { errors.push('В файле нет раздела data.'); return res; }
  const keys = Object.keys(j.data); if (keys.length > 200) { errors.push('В файле слишком много разделов.'); return res; }
  for (const k of keys) {
    if (k === '__proto__') { res.rejected.push({ key: '__proto__', reason: 'запрещённое поле' }); continue; }
    if (!isAllowedKey(k)) { res.ignored.push(clip(k, 40)); continue; }
    const r = normalizeBlock(k, j.data[k]);
    if (!r.ok) { res.rejected.push({ key: k, reason: r.reason }); continue; }
    if (r.dropped) res.warnings.push(`«${k}»: пропущено повреждённых записей — ${r.dropped}`);
    res.clean[k] = r.value;
    let cur; try { cur = store.get(k, undefined); } catch { cur = undefined; }
    const size = Array.isArray(r.value) ? r.value.length : isObj(r.value) ? Object.keys(r.value).length : 1;
    res.summary.push({ key: k, size, state: cur === undefined ? 'new' : JSON.stringify(cur) === JSON.stringify(r.value) ? 'same' : 'merge' });
  }
  for (const x of res.rejected) errors.push(`Раздел «${x.key}» отклонён: ${x.reason}.`);
  if (!res.summary.length && !errors.length) errors.push('В файле нет учебных данных для импорта.');
  // Часть блоков может быть отклонена — остальные импортируются; пользователь видит оба списка до применения.
  res.ok = res.summary.length > 0; if (res.ok) res.errors = [];
  return res;
}

const maxMap = (a, b) => { const o = {}; for (const [k, v] of Object.entries(isObj(a) ? a : {})) if (!FORBIDDEN_KEYS.includes(k)) o[k] = v; for (const [k, v] of Object.entries(isObj(b) ? b : {})) if (!FORBIDDEN_KEYS.includes(k)) o[k] = Math.max(Number(o[k]) || 0, Number(v) || 0); return o; };
const deepMax = (a, b, take = Math.max) => { const o = {}; for (const src of [isObj(a) ? a : {}, isObj(b) ? b : {}]) for (const [k, v] of Object.entries(src)) { if (FORBIDDEN_KEYS.includes(k)) continue; o[k] = isObj(v) ? deepMax(o[k], v, take) : (isNum(o[k]) && isNum(v) ? take(o[k], v) : v); } return o; };
/** Слияние: прогресс не теряется (больше — лучше), словарь и ошибки объединяются, настройки заменяются значениями файла. */
export function mergeValue(key, cur, inc) {
  if (cur === undefined || cur === null) return inc;
  if (key === 'srs') { const o = {}; for (const [k, c] of Object.entries(isObj(cur) ? cur : {})) if (!FORBIDDEN_KEYS.includes(k)) o[k] = c; for (const [k, c] of Object.entries(inc)) o[k] = o[k] && isObj(o[k]) && typeof o[k].en === 'string' ? mergeCards(o[k], c) : c; return o; }
  if (key === 'prog' || key === 'daily' || key === 'timeLog' || key === 'practice') return maxMap(cur, inc);
  if (key === 'eventLog' || key === 'planDone') return deepMax(cur, inc);
  if (key === 'lessonSteps') return deepMax(cur, inc, Math.min); // отметка шага — самая ранняя
  if (key === 'attempts') { const o = {}; for (const c of new Set([...Object.keys(isObj(cur) ? cur : {}), ...Object.keys(inc)])) { if (FORBIDDEN_KEYS.includes(c)) continue; const seen = new Set(), l = [...(Array.isArray(cur[c]) ? cur[c] : []), ...(Array.isArray(inc[c]) ? inc[c] : [])].filter((x) => x && !seen.has(x.t + ':' + x.ok) && seen.add(x.t + ':' + x.ok)).sort((a, b) => a.t - b.t).slice(-40); if (l.length) o[c] = l; } return o; }
  if (key === 'xp' || key === 'streak' || key === 'freeze') return Math.max(Number(cur) || 0, Number(inc) || 0);
  if (key === 'lastDay') return Date.parse(cur) > Date.parse(inc) ? cur : inc; // более поздняя дата: серия не должна «откатываться»
  if (key === 'mistakes') { let list = Array.isArray(cur) ? cur : []; for (const m of inc) list = addMistake(list, { ...m, c: m.c }, m.t).list; return list; }
  if (key === 'customUnits') { const base = Array.isArray(cur) ? cur : [], ids = new Set(base.map((u) => u && u.id)); return [...base, ...inc.filter((u) => u && !ids.has(u.id))]; }
  return inc;
}

// ---------- строгий адаптер хранилища (не меняет глобальный S) ----------
/** Запись с проверкой: исключения localStorage (квота и т. п.) пробрасываются; после записи значение читается обратно. */
export function strictStore(ls = globalThis.localStorage, prefix = 'ln_') {
  return {
    get(k, d) { try { const v = ls.getItem(prefix + k); return v == null ? d : JSON.parse(v); } catch { return d; } },
    set(k, v) { const s = JSON.stringify(v); if (s === undefined) throw new Error('значение не сериализуется'); ls.setItem(prefix + k, s); if (ls.getItem(prefix + k) !== s) throw new Error('запись не подтверждена чтением'); },
    del(k) { ls.removeItem(prefix + k); if (ls.getItem(prefix + k) != null) throw new Error('удаление не подтверждено'); }
  };
}
const same = (a, b) => JSON.stringify(a) === JSON.stringify(b);
const put = (store, k, v) => { store.set(k, v); if (!same(store.get(k, undefined), v)) throw new Error(`запись «${k}» не подтверждена`); };
const drop = (store, k) => { if (typeof store.del === 'function') { store.del(k); if (store.get(k, undefined) !== undefined) throw new Error(`удаление «${k}» не подтверждено`); } else store.set(k, null); };

export const BACKUP_KEY = 'importBackup';
/** Восстановление: возвращает список ключей, которые восстановить НЕ удалось (пустой — всё в порядке). */
function restore(store, data, absent) {
  const failed = [];
  for (const [k, v] of Object.entries(isObj(data) ? data : {})) if (isAllowedKey(k)) { try { put(store, k, v); } catch { failed.push(k); } }
  for (const k of Array.isArray(absent) ? absent : []) if (isAllowedKey(k)) { try { drop(store, k); } catch { failed.push(k); } }
  return failed;
}
/** Применение: резервная копия затрагиваемых ключей, запись с проверкой, при любой ошибке — откат. Возвращает {ok, keys} или {ok:false, error, restored, failed}. */
export function applyImport(store, preview, now = Date.now()) {
  if (!preview || !preview.ok) return { ok: false, error: 'Импорт не прошёл проверку.' };
  const keys = Object.keys(preview.clean).filter(isAllowedKey), backup = {}, absent = [];
  for (const k of keys) { const v = store.get(k, undefined); if (v === undefined) absent.push(k); else backup[k] = v; }
  const prevBackup = store.get(BACKUP_KEY, undefined);
  let wroteBackup = false;
  try {
    put(store, BACKUP_KEY, { t: now, data: backup, absent }); wroteBackup = true;
    const merged = {}; for (const k of keys) merged[k] = mergeValue(k, store.get(k, undefined), preview.clean[k]); // сначала считаем всё (без записи)
    for (const k of keys) put(store, k, merged[k]);
    return { ok: true, keys };
  } catch (e) {
    const why = (e && e.message) || 'ошибка записи';
    if (!wroteBackup) return { ok: false, restored: true, failed: [], error: `Не удалось сохранить резервную копию (${why}). Данные не изменены, прежняя резервная копия цела.` };
    const failed = restore(store, backup, absent);
    if (!failed.length) { // всё вернули: возвращаем и прежнюю резервную копию (предыдущий импорт можно отменить)
      try { if (prevBackup === undefined) drop(store, BACKUP_KEY); else put(store, BACKUP_KEY, prevBackup); } catch {}
      return { ok: false, restored: true, failed: [], error: `Не удалось записать данные: ${why}. Прежние данные восстановлены.` };
    }
    return { ok: false, restored: false, failed, error: `Не удалось записать данные: ${why}. Восстановить не удалось: ${failed.join(', ')}. Резервная копия сохранена — попробуйте «Отменить последний импорт» после освобождения места.` };
  }
}
export const hasBackup = (store) => { const b = store.get(BACKUP_KEY, null); return !!(b && isObj(b) && isObj(b.data)); };
/** Отмена импорта с подробным результатом. Резервная копия удаляется только после полного успешного восстановления. */
export function undoImportDetailed(store) {
  const b = store.get(BACKUP_KEY, null); if (!b || !isObj(b.data)) return { ok: false, none: true, error: 'Нет резервной копии.' };
  const failed = restore(store, b.data, Array.isArray(b.absent) ? b.absent : []);
  if (failed.length) return { ok: false, failed, error: `Не удалось вернуть данные: ${failed.join(', ')}. Резервная копия сохранена.` };
  try { drop(store, BACKUP_KEY); } catch { return { ok: true, note: 'Данные возвращены, но резервную копию удалить не удалось.' }; }
  return { ok: true };
}
export const undoImport = (store) => undoImportDetailed(store).ok;
