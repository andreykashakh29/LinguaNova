// Заранее записанная озвучка: каждое слово и фраза урока хранится на устройстве (IndexedDB)
// и воспроизводится без интернета и без нейросети. Ключ клипа = голос + текст.
import { tts, VOICES } from './gemini.js';
import { packClip, packVoice } from './voicepack.js';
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
  const gd = (VOICES.find((x) => x[0] === voice) || [])[1];
  const pk = await packClip(text, packVoice('', gd)).catch(() => null); if (pk) return pk;   // готовая озвучка из приложения — первой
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
  let done = 0, fail = 0, i = 0, lastErr = '', stopAll = false;
  const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
  const worker = async () => {
    while (i < todo.length && !shouldStop() && !stopAll) {
      const [text, style] = todo[i++];
      let ok = false;
      if (await getClip(voice, text)) ok = true;
      for (let attempt = 0; !ok && attempt < 5 && !shouldStop(); attempt++) {
        try { putClip(voice, text, await tts(text, voice, style)); ok = true; }
        catch (e) {
          lastErr = String(e.message || e).slice(0, 140);
          if (/per ?day|daily|PerDay/i.test(lastErr)) { stopAll = true; break; }            // дневной лимит исчерпан — нет смысла ждать
          if (/429|quota|RESOURCE|rate|busy|overload|503/i.test(lastErr) || e.status === 429 || e.status === 503) { onProgress(done, todo.length, fail, 'Лимит Gemini — ждём и повторяем…'); await sleep(8000 * (attempt + 1)); }
          else if (attempt >= 1) break; else await sleep(1500);
        }
      }
      if (!ok) fail++;
      onProgress(++done, todo.length, fail, lastErr && !ok ? lastErr : '');
    }
  };
  await worker();   // по одной фразе: бесплатный ключ Gemini ограничивает число запросов в минуту
  return { done, total: todo.length, fail, lastErr, dailyLimit: stopAll };
}
