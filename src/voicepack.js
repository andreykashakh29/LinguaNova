// Готовая озвучка Kokoro-82M, записанная заранее и лежащая внутри приложения (папка voice/).
// Работает без интернета и без нейросети: слова, фразы и реплики уроков берутся из «осколков» s0..s63.
const NS = 64, cache = {}, dead = {};
const norm = (t) => String(t).replace(/\s+/g, ' ').trim().replace(/^["“”]+|["“”]+$/g, '');
const hash = (s) => { let h = 5381; for (let i = 0; i < s.length; i++) h = ((h * 33) ^ s.charCodeAt(i)) >>> 0; return h; };
// Голос по полу: женский — Heart, мужской — Michael (kvoice вида af_/bf_/am_/bm_ или имя Gemini-голоса с пометкой (ж)/(м))
export const packVoice = (kv, gv) => (/^[ab]m_/.test(kv || '') || /\(м\)/.test(gv || '') ? 'am_michael' : 'af_heart');
async function shard(v, n) {
  const key = v + n; if (cache[key]) return cache[key]; if (dead[v]) return null;
  return (cache[key] = (async () => {
    try {
      const j = await fetch(`voice/${v}/s${n}.json`); if (!j.ok) throw new Error('нет');
      const idx = await j.json(); const b = await fetch(`voice/${v}/s${n}.bin`); if (!b.ok) throw new Error('нет');
      return { idx, buf: await b.arrayBuffer() };
    } catch { dead[v] = true; return null; }
  })());
}
export async function packBytes(text, voice) {
  const t = norm(text); if (!t) return null;
  const s = await shard(voice, hash(t) % NS); const e = s && s.idx[t];
  return e ? new Uint8Array(s.buf, e[0], e[1]) : null;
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
