// Готовая озвучка Kokoro-82M, записанная заранее и лежащая внутри приложения (папка voice/).
// Работает без интернета и без нейросети: слова, фразы и реплики уроков берутся из «осколков» s0..s63.
const NS = 64, cache = {}, dead = {};
const norm = (t) => String(t).replace(/\s+/g, ' ').trim().replace(/^["“”]+|["“”]+$/g, '');
const hash = (s) => { let h = 5381; for (let i = 0; i < s.length; i++) h = ((h * 33) ^ s.charCodeAt(i)) >>> 0; return h; };
// Голос по полу: женский — Heart, мужской — Michael (kvoice вида af_/bf_/am_/bm_ или имя Gemini-голоса с пометкой (ж)/(м))
export const PACK_RU = 'ru';
export const packVoice = (kv, gv) => (/^[ab]m_/.test(kv || '') || /\(м\)/.test(gv || '') ? 'am_michael' : 'af_heart');
// Дополнительная озвучка новых уроков (создаётся автоматически в репозитории контента), кэшируется на устройстве
const EXTRA = 'https://raw.githubusercontent.com/andreykashakh29/LinguaNova-content/main/voice/extra/';
let extraOff = false;
async function getCached(url, json) {
  let c = null; try { c = await caches.open('ln-voice-extra'); } catch {}
  try {
    if (!extraOff && navigator.onLine !== false) { const r = await fetch(url, { cache: 'no-cache' }); if (r.ok) { if (c) c.put(url, r.clone()).catch(() => {}); return json ? r.json() : r.arrayBuffer(); } }
  } catch {}
  const m = c && await c.match(url); if (!m) throw new Error('нет');
  return json ? m.json() : m.arrayBuffer();
}
async function shardFrom(base, key, store, deadKey, file) {
  if (store[key]) return store[key];
  if (dead[deadKey] && Date.now() - dead[deadKey] < (base === 'local' ? 1e12 : 6e5)) return null;
  return (store[key] = (async () => {
    try { const idx = await getFromBase(base, file + '.json', true); const buf = await getFromBase(base, file + '.bin', false); return { idx, buf }; }
    catch { dead[deadKey] = Date.now(); delete store[key]; return null; }
  })());
}
const getFromBase = async (base, f, json) => {
  if (base === 'local') { const r = await fetch('voice/' + f); if (!r.ok) throw new Error('нет'); return json ? r.json() : r.arrayBuffer(); }
  return getCached(EXTRA + f, json);
};
const shard = (v, n) => shardFrom('local', v + n, cache, v, `${v}/s${n}`);
const extra = {};
const extraShard = (v, n) => shardFrom('extra', v + n, extra, 'x' + v, `${v}/s${n}`);
export async function packBytes(text, voice) {
  const t = norm(text); if (!t) return null;
  const n = hash(t) % NS;
  const s = await shard(voice, n); let e = s && s.idx[t];
  if (e) return new Uint8Array(s.buf, e[0], e[1]);
  const x = await extraShard(voice, n); e = x && x.idx[t];   // новые уроки, озвученные автоматически после выхода приложения
  return e ? new Uint8Array(x.buf, e[0], e[1]) : null;
}
export async function hasPack(voice = 'af_heart') { return !!(await shard(voice, 0)); }
// base64-клип в том же виде, что отдаёт нейросеть: {data, mime}
export async function packClip(text, voice) {
  const u = await packBytes(text, voice); if (!u) return null;
  let s = ''; for (let i = 0; i < u.length; i += 8192) s += String.fromCharCode.apply(null, u.subarray(i, i + 8192));
  return { data: btoa(s), mime: 'audio/ogg' };
}
// AudioBuffer для воспроизведения
export async function packBuffer(ctx, text, voice) {
  const u = await packBytes(text, voice); if (!u) return null;
  try { return await ctx.decodeAudioData(u.slice().buffer); } catch { return null; }
}
