// Заранее записанная озвучка: каждое слово и фраза урока хранится на устройстве (IndexedDB)
// и воспроизводится без интернета и без нейросети. Ключ клипа = голос + текст.
import { tts } from './gemini.js';
const DB = 'ln_voice', ST = 'clips';
let dbp = null;
const open = () => dbp || (dbp = new Promise((res, rej) => {
  const r = indexedDB.open(DB, 1);
  r.onupgradeneeded = () => r.result.createObjectStore(ST);
  r.onsuccess = () => res(r.result); r.onerror = () => rej(r.error);
}));
const k = (voice, text) => voice + '|' + String(text).trim();
const tx = async (mode, fn) => { const db = await open(); return new Promise((res, rej) => { const t = db.transaction(ST, mode), s = t.objectStore(ST), q = fn(s); t.oncomplete = () => res(q && q.result); t.onerror = () => rej(t.error); }); };
export const getClip = (voice, text) => tx('readonly', (s) => s.get(k(voice, text))).catch(() => null);
export const putClip = (voice, text, clip) => tx('readwrite', (s) => s.put(clip, k(voice, text))).catch(() => {});
export const countClips = () => tx('readonly', (s) => s.count()).catch(() => 0);
export const clearClips = () => tx('readwrite', (s) => s.clear()).catch(() => {});
// Из кэша; если записи нет — запрос к нейросети и сохранение (всё, что ассистент сказал раз, потом звучит мгновенно)
export async function cachedTts(text, voice, style) {
  const c = await getClip(voice, text); if (c) return c;
  const a = await tts(text, voice, style);
  putClip(voice, text, a); return a;
}
export async function allCached(parts, voice) { for (const p of parts) if (!(await getClip(voice, p))) return false; return true; }
// Озвучить уроки заранее: английские слова/фразы и русский перевод
export async function voiceUnits(units, voice, onProgress, shouldStop) {
  const jobs = [];
  for (const u of units) {
    for (const w of u.words) { jobs.push([w.en, 'clear, friendly, in English']); jobs.push([w.ru, 'calm, friendly, in Russian']); }
    for (const p of u.phrases || []) { jobs.push([p.en, 'clear, friendly, in English']); jobs.push([p.ru, 'calm, friendly, in Russian']); }
  }
  const seen = new Set(), todo = jobs.filter(([t]) => t && !seen.has(t) && seen.add(t));
  let done = 0, fail = 0, i = 0;
  const worker = async () => {
    while (i < todo.length && !shouldStop()) {
      const [text, style] = todo[i++];
      try { if (!(await getClip(voice, text))) putClip(voice, text, await tts(text, voice, style)); } catch (e) { fail++; if (fail > 12 && /quota|429|RESOURCE/i.test(e.message || '')) { i = todo.length; } }
      onProgress(++done, todo.length, fail);
    }
  };
  await Promise.all([worker(), worker()]);
  return { done, total: todo.length, fail };
}
