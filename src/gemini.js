import { OFF, aiMode, offlineAsk, offlineAskJSON, offlineTranslate } from './offline-ai.js';
// Подключение к Gemini: разговор с учителем, распознавание речи, естественный голос.
// Используется Interactions API (v1beta/interactions); при ошибке — запасной путь через generateContent.
const API = 'https://generativelanguage.googleapis.com/v1beta';

export const GEM = {
  key: '',
  // есть ли хоть какой-то ИИ: ключ Gemini или установленная офлайн-модель
  ok() { return !!(this.key && aiMode() !== 'offline') || OFF.installed; },
  textModel: 'gemini-3.8-flash',
  ttsModel: 'gemini-3.8-flash-tts',
  oldText: ['gemini-3-flash-preview', 'gemini-2.5-flash'],
  oldTts: ['gemini-2.5-flash-preview-tts']
};

// мужские и женские голоса Gemini
export const VOICES = [
  ['Achird', 'Дружелюбный (м)'], ['Sadaltager', 'Знающий (м)'], ['Fenrir','Возбуждённый (м)'],['Puck', 'Бодрый (м)'], ['Charon', 'Информативный (м)'],
  ['Orus', 'Уверенный (м)'], ['Iapetus', 'Чёткий (м)'], ['Algieba', 'Мягкий (м)'], ['Umbriel', 'Спокойный (м)'],
  ['Enceladus', 'С придыханием (м)'], ['Algenib', 'Хрипловатый (м)'], ['Zubenelgenubi', 'Непринуждённый (м)'], ['Schedar', 'Ровный (м)'],
  ['Sulafat', 'Тёплый (ж)'], ['Aoede', 'Лёгкий (ж)'], ['Kore', 'Твёрдый (ж)'], ['Leda', 'Молодой (ж)'], ['Achernar', 'Нежный (ж)'], ['Vindemiatrix', 'Мягкий (ж)']
];

async function post(path, body) {
  if (!GEM.key) throw new Error('NO_KEY');
  const r = await fetch(`${API}/${path}`, { method: 'POST', headers: { 'Content-Type': 'application/json', 'x-goog-api-key': GEM.key }, body: JSON.stringify(body) });
  const j = await r.json().catch(() => ({}));
  if (!r.ok) { const e = new Error(j.error?.message || ('HTTP ' + r.status)); e.status = r.status; throw e; }
  return j;
}

// достаём текст/аудио из ответа (поддерживаем обе формы ответа API)
function findText(j) {
  if (typeof j.output_text === 'string') return j.output_text;
  let out = '';
  for (const s of j.steps || j.outputs || []) for (const c of s.content || [s]) if (c.type === 'text' && c.text && s.type !== 'thought') out += c.text;
  if (out) return out;
  const parts = j.candidates?.[0]?.content?.parts || [];
  return parts.map((p) => p.text || '').join('');
}
function findAudio(j) {
  let a = null;
  for (const s of j.steps || j.outputs || []) for (const c of s.content || [s]) if (c.type === 'audio' && c.data) a = { data: c.data, mime: c.mime_type || 'audio/wav' };
  if (a) return a;
  if (j.output_audio?.data) return { data: j.output_audio.data, mime: j.output_audio.mime_type || 'audio/wav' };
  for (const p of j.candidates?.[0]?.content?.parts || []) if (p.inlineData?.data) return { data: p.inlineData.data, mime: p.inlineData.mimeType || 'audio/L16;rate=24000' };
  return null;
}

// ---------- разговор ----------
// history: [{role:'user'|'model', text}] — отправляем всю историю (надёжно и без хранения на сервере)
// Маршрут: Gemini (онлайн) или локальная модель (без интернета / по выбору в настройках)
const useOffline = () => OFF.installed && (aiMode() === 'offline' || (aiMode() === 'auto' && (!GEM.key || !navigator.onLine)));
async function route(online, offline) {
  if (useOffline()) { GEM.lastRoute = 'offline'; return offline(); }
  try { const r = await online(); GEM.lastRoute = 'gemini'; return r; }
  catch (e) { if (OFF.installed && aiMode() === 'auto' && !/API key|NO_KEY/.test(e.message)) { GEM.lastRoute = 'offline'; return offline(); } throw e; }
}
export const ask = (req) => route(() => askOnline(req), () => offlineAsk(req));
export const askJSON = (p) => route(() => askJSONOnline(p), () => offlineAskJSON(p));
async function askOnline({ system, history, text, audio }) {
  const items = [];
  if (text) items.push({ type: 'text', text });
  if (audio) items.push({ type: 'audio', data: audio.data, mime_type: audio.mime });
  const convo = history.map((h) => `${h.role === 'user' ? 'STUDENT' : 'TEACHER'}: ${h.text}`).join('\n');
  const lead = { type: 'text', text: (convo ? `Conversation so far:\n${convo}\n\n` : '') + (audio ? 'The student just said this (audio attached). ' : 'The student just wrote: ') + 'Answer as the teacher, ONLY with the JSON object described in your instructions.' };
  const parts = [{ text: lead.text }];
  if (text) parts.push({ text });
  if (audio) parts.push({ inlineData: { mimeType: audio.mime, data: audio.data } });
  const gc = { systemInstruction: { parts: [{ text: system }] }, contents: [{ role: 'user', parts }], generationConfig: { responseMimeType: 'application/json' } };
  const ia = { model: GEM.textModel, system_instruction: system, input: [lead, ...items], store: false };
  return parseJSON(findText(await tryAll(textRoutes(gc, ia))));
}

// Пробуем по очереди: generateContent с новой моделью → Interactions API → старые модели.
function textRoutes(gc, ia) {
  gc.generationConfig = { ...(gc.generationConfig || {}), maxOutputTokens: 1500, temperature: 0.8 };
  // быстрый режим: без долгих «размышлений» модели
  const fast = async () => {
    if (GEM.noThink) throw new Error('skip');
    try { return await post(`models/${GEM.textModel}:generateContent`, { ...gc, generationConfig: { ...gc.generationConfig, thinkingConfig: { thinkingLevel: 'minimal' } } }); }
    catch (e) { if (e.status === 400) GEM.noThink = true; throw e; }
  };
  return [fast, () => post(`models/${GEM.textModel}:generateContent`, gc), () => post('interactions', ia), ...GEM.oldText.map((m) => () => post(`models/${m}:generateContent`, gc))];
}
async function tryAll(routes) {
  const errs = [];
  for (const r of routes) {
    try { return await r(); } catch (e) {
      if (e.message === 'NO_KEY' || e.status === 401 || e.status === 403 || /API key/i.test(e.message)) throw e;
      if (e.message !== 'skip') errs.push(e.message);
    }
  }
  throw new Error(errs[0] || 'Нет ответа');
}

async function askJSONOnline(prompt) {
  const gc = { contents: [{ role: 'user', parts: [{ text: prompt + '\nReturn ONLY valid JSON.' }] }], generationConfig: { responseMimeType: 'application/json' } };
  return parseJSON(findText(await tryAll(textRoutes(gc, { model: GEM.textModel, input: prompt + '\nReturn ONLY valid JSON.', store: false }))));
}

export function parseJSON(t) {
  t = String(t || '');
  const s = t.indexOf('{'), e = t.lastIndexOf('}');
  try { return JSON.parse(t.slice(s, e + 1)); } catch {}
  // ответ оборван или испорчен: достаём поля по отдельности, чтобы не показывать «код»
  if (s >= 0) {
    const out = {}, re = /"([a-z_]+)"\s*:\s*"((?:[^"\\]|\\.)*)("?)/g; let m;
    while ((m = re.exec(t))) { if (!m[3] && !/^reply_/.test(m[1])) continue; try { out[m[1]] = JSON.parse('"' + m[2].replace(/\\$/, '') + '"'); } catch { out[m[1]] = m[2]; } }
    if (out.reply_en || out.reply_ru) return out;
  }
  return { reply_en: t.replace(/[{}]/g, '').trim(), reply_ru: '' };
}

// ---------- фото: проверка письменной работы (почерк) ----------
export async function askImage(image, prompt) {
  if (!GEM.key || !navigator.onLine) throw new Error('Проверка по фото работает с интернетом и ключом Gemini');
  const gc = { contents: [{ role: 'user', parts: [{ inlineData: { mimeType: image.mime, data: image.data } }, { text: prompt + '\nReturn ONLY valid JSON.' }] }], generationConfig: { responseMimeType: 'application/json', maxOutputTokens: 6000, temperature: 0.2 } };
  return parseJSON(findText(await tryAll([() => post(`models/${GEM.textModel}:generateContent`, gc), ...GEM.oldText.map((m) => () => post(`models/${m}:generateContent`, gc))])));
}
export const online = () => !!(GEM.key && navigator.onLine && aiMode() !== 'offline');

// ---------- естественный голос ----------
export async function tts(text, voice, style) {
  const item = { type: 'text', text };
  if (style) item.annotations = [{ type: 'speech_metadata', style }];
  const gc = { contents: [{ parts: [{ text: (style ? `Say in a ${style} voice: ` : '') + text }] }], generationConfig: { responseModalities: ['AUDIO'], speechConfig: { voiceConfig: { prebuiltVoiceConfig: { voiceName: voice } } } } };
  const ia = { model: GEM.ttsModel, input: [{ type: 'user_input', content: [item] }], response_format: { type: 'audio' }, generation_config: { speech_config: [{ voice }] }, store: false };
  const j = await tryAll([() => post(`models/${GEM.ttsModel}:generateContent`, gc), () => post('interactions', ia), ...GEM.oldTts.map((m) => () => post(`models/${m}:generateContent`, gc))]);
  const audio = findAudio(j);
  if (!audio) throw new Error('Нет аудио в ответе');
  return audio;
}

// base64 → AudioBuffer (WAV или «сырой» PCM 24 кГц)
export async function toBuffer(ctx, audio) {
  const bin = atob(audio.data), u8 = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) u8[i] = bin.charCodeAt(i);
  const isWav = u8[0] === 0x52 && u8[1] === 0x49 && u8[2] === 0x46 && u8[3] === 0x46;
  if (isWav || /mp3|mpeg|ogg/.test(audio.mime)) return ctx.decodeAudioData(u8.buffer.slice(0));
  const rate = +(audio.mime.match(/rate=(\d+)/)?.[1] || 24000), n = u8.length >> 1, dv = new DataView(u8.buffer);
  const buf = ctx.createBuffer(1, n, rate), ch = buf.getChannelData(0);
  for (let i = 0; i < n; i++) ch[i] = dv.getInt16(i * 2, true) / 32768;
  return buf;
}

// Blob → {data base64, mime}
export function blobToB64(blob) {
  return new Promise((res) => { const r = new FileReader(); r.onload = () => res({ data: r.result.split(',')[1], mime: blob.type.split(';')[0] || 'audio/webm' }); r.readAsDataURL(blob); });
}

export async function checkKey() {
  const r = await ask({ system: 'Reply with JSON {"reply_en":"OK","reply_ru":"OK"}', history: [], text: 'ping' });
  return !!r;
}

// ---------- разбор YouTube-видео (Gemini смотрит видео по ссылке) ----------
export async function askVideo(url, prompt) {
  const base = { contents: [{ role: 'user', parts: [{ fileData: { fileUri: url, mimeType: 'video/*' } }, { text: prompt + '\nReturn ONLY valid JSON.' }] }], generationConfig: { responseMimeType: 'application/json', maxOutputTokens: 12000 } };
  const low = { ...base, generationConfig: { ...base.generationConfig, mediaResolution: 'MEDIA_RESOLUTION_LOW' } };
  const j = await tryAll([() => post(`models/${GEM.textModel}:generateContent`, low), () => post(`models/${GEM.textModel}:generateContent`, base), ...GEM.oldText.map((m) => () => post(`models/${m}:generateContent`, low))]);
  return parseJSON(findText(j));
}
// Перевод слова в контексте (с кэшем)
const trCache = {};
export async function translateWord(word, context) {
  const k = word.toLowerCase() + '|' + (context || '').slice(0, 80);
  if (trCache[k]) return trCache[k];
  if (useOffline() || !navigator.onLine || !GEM.key) { if (window.native?.kbWord) return offlineTranslate(word); }
  const r = await askJSON(`Translate the English word "${word}" into Russian as used in this sentence: "${context || word}". JSON: {"ru":"short translation","base":"dictionary form of the word","ipa":"IPA transcription","note_ru":"very short usage note in Russian or empty"}`);
  trCache[k] = r; return r;
}
