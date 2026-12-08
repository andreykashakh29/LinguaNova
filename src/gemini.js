import { teacherAsk } from './teacher.js';
import { OFF, aiMode, offlineAsk, offlineAskJSON, offlineTranslate } from './offline-ai.js';
// Подключение к Gemini: разговор с учителем, распознавание речи, естественный голос.
// Используется Interactions API (v1beta/interactions); при ошибке — запасной путь через generateContent.
const API = 'https://generativelanguage.googleapis.com/v1beta';

export const GEM = {
  key: '',
  // есть ли хоть какой-то ИИ: ключ Gemini или установленная офлайн-модель
  ok() { return !!((this.key || altReady()) && aiMode() !== 'offline') || OFF.installed; },
  textModel: 'gemini-3.8-flash',
  ttsModel: 'gemini-3.8-flash-tts',
  oldText: ['gemini-3.7-flash', 'gemini-3.5-flash-lite', 'gemini-2.5-flash'],
  oldTts: ['gemini-3.1-flash-tts-preview', 'gemini-2.5-flash-preview-tts'],
  // есть встроенная модель и режим «авто» — Gemini получает мало времени, чтобы ответ шёл без пауз
  fast: () => OFF.installed && aiMode() === 'auto',
  altMore: [], // остальные подключённые нейросети (запасные по очереди)
  alt: null // другая нейросеть (OpenAI-совместимый API): { prov, key, model, base, main }
};
// ---------- другие нейросети: DeepSeek, OpenAI, OpenRouter, Groq, Mistral или свой адрес ----------
export const PROVIDERS = [
  ['cerebras', 'Cerebras (самый быстрый, бесплатный)', 'https://api.cerebras.ai/v1', 'gpt-oss-120b', 'https://cloud.cerebras.ai/'],
  ['sambanova', 'SambaNova (бесплатный)', 'https://api.sambanova.ai/v1', 'gpt-oss-120b', 'https://cloud.sambanova.ai/apis'],
  ['cloudflare', 'Cloudflare Workers AI (бесплатный, нужен Account ID)', '', '@cf/openai/gpt-oss-120b', 'https://dash.cloudflare.com/profile/api-tokens'],
  ['deepseek', 'DeepSeek', 'https://api.deepseek.com', 'deepseek-flash', 'https://platform.deepseek.com/api_keys'],
  ['openrouter', 'OpenRouter (сотни моделей)', 'https://openrouter.ai/api/v1', 'google/gemma-4-31b-it:free', 'https://openrouter.ai/keys'],
  ['openai', 'OpenAI (ChatGPT)', 'https://api.openai.com/v1', '', 'https://platform.openai.com/api-keys'],
  ['groq', 'Groq (очень быстрый, бесплатный лимит)', 'https://api.groq.com/openai/v1', 'openai/gpt-oss-20b', 'https://console.groq.com/keys'],
  ['mistral', 'Mistral', 'https://api.mistral.ai/v1', 'mistral-small-latest', 'https://console.mistral.ai/api-keys'],
  ['yandex', 'Алиса AI (Яндекс Cloud, платно; в модели замените <ID каталога>)', 'https://llm.api.cloud.yandex.net/v1', 'gpt://<ID каталога>/aliceai-llm', 'https://console.yandex.cloud/'],
  ['custom', 'Свой адрес (OpenAI-совместимый)', '', '', '']
];
export const altReady = () => !!(GEM.alt && GEM.alt.key && GEM.alt.base && GEM.alt.model);
const altName = (a = GEM.alt) => (PROVIDERS.find((p) => p[0] === a?.prov) || [0, 'ИИ'])[1].split(' ')[0];
const altChain = () => [GEM.alt, ...(GEM.altMore || [])].filter((a) => a && a.key && a.base && a.model); // все подключённые нейросети по очереди
async function altPost(messages, json, maxTok = 2500, a = GEM.alt) {
  const url = a.base.replace(/\/+$/, '') + '/chat/completions';
  const body = { model: a.model, messages, temperature: 0.8, max_tokens: maxTok, ...(json ? { response_format: { type: 'json_object' } } : {}), ...(/gpt-oss/i.test(a.model) && /groq|cerebras/i.test(a.base) ? { reasoning_effort: 'low' } : {}) };
  const headers = { 'Content-Type': 'application/json', ...(/yandex\.net/.test(a.base) ? { 'x-folder-id': ((/gpt:\/\/([^/]+)\//.exec(a.model) || [])[1] || '') } : {}), Authorization: (/yandex\.net/.test(a.base) ? 'Api-Key ' : 'Bearer ') + a.key };
  let status, text;
  try {
    if (window.native?.httpPost) ({ status, text } = await window.native.httpPost(url, headers, JSON.stringify(body)));
    else { const ac = new AbortController(), to = setTimeout(() => ac.abort(), 60000); try { const r = await fetch(url, { method: 'POST', headers, body: JSON.stringify(body), signal: ac.signal }); status = r.status; text = await r.text(); } finally { clearTimeout(to); } }
  } catch { const e = new Error(altName(a) + ': нет связи'); e.net = true; throw e; }
  let j = {}; try { j = JSON.parse(text); } catch {}
  if (status === 401 || status === 403) throw new Error(`Ключ ${altName(a)} не подходит — проверьте его в Настройках`);
  if (status === 402) throw new Error(`${altName(a)}: на счёте закончились деньги`);
  if (status === 429) throw new Error(`${altName(a)}: лимит запросов — подождите минуту`);
  if (status === 400 && json && /response_format|failed_generation|validate JSON/i.test(text)) return altPost(messages, false, maxTok, a); // модель не умеет JSON-режим
  if (status < 200 || status >= 300) { const e = new Error(`${altName(a)}: ` + (j.error?.message || 'ошибка ' + status)); e.status = status; throw e; }
  return j.choices?.[0]?.message?.content || '';
}
async function altAsk({ system, history, text, audio }) {
  if (audio) throw new Error(altName() + ' не понимает аудио');
  const msgs = [{ role: 'system', content: system + '\nReply ONLY with the JSON object described above.' }, ...history.map((h) => ({ role: h.role === 'user' ? 'user' : 'assistant', content: h.text })), { role: 'user', content: text }];
  return chainTry((a) => altPost(msgs, true, 2500, a).then(parseJSON));
}
// пробуем нейросети по очереди: если одна упёрлась в лимит или недоступна — отвечает следующая
async function chainTry(fn) {
  let last;
  for (const a of altChain()) { try { return await fn(a); } catch (e) { last = e; console.warn('alt', a.prov, e.message); } }
  throw last || new Error('Нет подключённых нейросетей');
}
const altAskJSON = (prompt) => chainTry((a) => altPost([{ role: 'user', content: prompt + '\nReturn ONLY valid JSON.' }], true, 8000, a).then(parseJSON));
export async function checkAlt() {
  if (!altReady()) throw new Error('Заполните ключ и модель');
  const r = await altPost([{ role: 'user', content: 'Reply with JSON {"ok":true}' }], true, 600);
  return !!r;
}

// мужские и женские голоса Gemini
export const VOICES = [
  ['Achird', 'Дружелюбный (м)'], ['Sadaltager', 'Знающий (м)'], ['Fenrir','Возбуждённый (м)'],['Puck', 'Бодрый (м)'], ['Charon', 'Информативный (м)'],
  ['Orus', 'Уверенный (м)'], ['Iapetus', 'Чёткий (м)'], ['Algieba', 'Мягкий (м)'], ['Umbriel', 'Спокойный (м)'],
  ['Enceladus', 'С придыханием (м)'], ['Algenib', 'Хрипловатый (м)'], ['Zubenelgenubi', 'Непринуждённый (м)'], ['Schedar', 'Ровный (м)'],
  ['Sulafat', 'Тёплый (ж)'], ['Aoede', 'Лёгкий (ж)'], ['Kore', 'Твёрдый (ж)'], ['Leda', 'Молодой (ж)'], ['Achernar', 'Нежный (ж)'], ['Vindemiatrix', 'Мягкий (ж)']
];

async function post(path, body) {
  if (!GEM.key) throw new Error('NO_KEY');
  const ac = new AbortController(), to = setTimeout(() => ac.abort(), GEM.fast() ? 12000 : 45000);
  let r;
  try { r = await fetch(`${API}/${path}`, { method: 'POST', headers: { 'Content-Type': 'application/json', 'x-goog-api-key': GEM.key }, body: JSON.stringify(body), signal: ac.signal }); }
  catch (err) { const e = new Error(ac.signal.aborted ? 'Gemini долго не отвечает' : 'Нет связи с интернетом'); e.status = 0; e.net = true; throw e; }
  finally { clearTimeout(to); }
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
const useOffline = () => OFF.installed && (aiMode() === 'offline' || (aiMode() === 'auto' && ((!GEM.key && !altReady()) || !navigator.onLine)));
// Порядок: [другая нейросеть, если она главная] → Gemini → [другая нейросеть] → офлайн-модель
async function route(online, offline, alt) {
  if (useOffline()) { GEM.lastRoute = 'offline'; return offline(); }
  const steps = [], useAlt = alt && altReady() && aiMode() !== 'offline';
  if (useAlt) steps.push(['alt', alt]);   // подключённая нейросеть (Groq и др.) отвечает первой
  if (GEM.key || !useAlt) steps.push(['gemini', online]);   // Gemini — только запасной вариант
    if (OFF.installed && aiMode() === 'auto') steps.push(['offline', offline]);
  const errs = [];
  for (const [name, fn] of steps) {
    GEM.lastRoute = name;
    try { return await fn(); } catch (e) { errs.push(e); if (steps.length === 1) throw e; }
  }
  throw new Error(errs.map((e) => e.message).filter((m, i, a) => a.indexOf(m) === i).join(' · '));
}
export const ask = async (req) => {
  // сначала — локальный учитель (мгновенный слой + маленькая модель на устройстве); онлайн-нейросеть только если его нет
  if (req.chat && aiMode() !== 'gemini') { try { const r = await teacherAsk(req); if (r) { GEM.lastRoute = r.instant ? 'teacher-instant' : 'teacher'; return r; } } catch (e) { if (e.message !== 'NO_LOCAL') console.warn('teacher', e); } }
  return askRemote(req);
};
const askRemote = (req) => route(() => askOnline(req), () => offlineAsk(req), req.audio ? null : () => altAsk(req));
export const askJSON = (p) => route(() => askJSONOnline(p), () => offlineAskJSON(p), () => altAskJSON(p));
async function askOnline({ system, history, text, audio, onPartial }) {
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
  if (onPartial) { try { return parseJSON(await streamText(gc, onPartial)); } catch (e) { if (e.status === 401 || e.status === 403 || e.status === 400) throw e; console.warn('stream', e); } }
  return parseJSON(findText(await tryAll(textRoutes(gc, ia))));
}
// Потоковый ответ (SSE): текст приходит кусками, onPartial(накопленный текст) вызывается по ходу
async function streamText(gc, onPartial) {
  if (!GEM.key) throw new Error('NO_KEY');
  const body = { ...gc, generationConfig: { ...gc.generationConfig, maxOutputTokens: 2500, temperature: 0.8, thinkingConfig: { thinkingLevel: 'minimal' } } };
  const ac = new AbortController(), to = setTimeout(() => ac.abort(), 40000);
  try {
    const r = await fetch(`${API}/models/${GEM.textModel}:streamGenerateContent?alt=sse`, { method: 'POST', headers: { 'Content-Type': 'application/json', 'x-goog-api-key': GEM.key }, body: JSON.stringify(body), signal: ac.signal });
    if (!r.ok) { const j = await r.json().catch(() => ({})); const e = new Error(j.error?.message || 'HTTP ' + r.status); e.status = r.status; throw e; }
    const rd = r.body.getReader(), dec = new TextDecoder(); let buf = '', acc = '';
    for (;;) {
      const { done, value } = await rd.read(); if (done) break;
      buf += dec.decode(value, { stream: true });
      let i; while ((i = buf.indexOf('\n')) >= 0) {
        const line = buf.slice(0, i).trim(); buf = buf.slice(i + 1);
        if (!line.startsWith('data:')) continue;
        try { const j = JSON.parse(line.slice(5)); const t = (j.candidates?.[0]?.content?.parts || []).filter((p) => !p.thought).map((p) => p.text || '').join(''); if (t) { acc += t; onPartial(acc); } } catch {}
      }
    }
    if (!acc) throw new Error('пустой ответ');
    return acc;
  } finally { clearTimeout(to); }
}
// Достаёт из недописанного JSON значение строкового поля: { text, done }
export function partialField(json, key) {
  const m = new RegExp('"' + key + '"\\s*:\\s*"').exec(json); if (!m) return null;
  let out = '', i = m.index + m[0].length;
  for (; i < json.length; i++) {
    const c = json[i];
    if (c === '\\') { const n = json[i + 1]; if (n === undefined) break; if (n === 'u') { if (i + 6 > json.length) break; out += String.fromCharCode(parseInt(json.slice(i + 2, i + 6), 16)); i += 5; } else { out += n === 'n' ? '\n' : n === 't' ? '\t' : n; i++; } }
    else if (c === '"') return { text: out, done: true };
    else out += c;
  }
  return { text: out, done: false };
}

// Пробуем по очереди: generateContent с новой моделью → Interactions API → старые модели.
function textRoutes(gc, ia, maxTok = 2500) {
  gc.generationConfig = { ...(gc.generationConfig || {}), maxOutputTokens: maxTok, temperature: 0.8 };
  // быстрый режим: без долгих «размышлений» модели
  const fast = async () => {
    if (GEM.noThink) throw new Error('skip');
    try { return await post(`models/${GEM.textModel}:generateContent`, { ...gc, generationConfig: { ...gc.generationConfig, thinkingConfig: { thinkingLevel: 'minimal' } } }); }
    catch (e) { if (e.status === 400) GEM.noThink = true; throw e; }
  };
  return [fast, () => post(`models/${GEM.textModel}:generateContent`, gc), () => post('interactions', ia), ...GEM.oldText.map((m) => () => post(`models/${m}:generateContent`, gc))];
}
// Повтор при временных сбоях (лимит, перегрузка, обрыв связи); рабочий маршрут запоминается
const busy = (e) => e.net || e.status === 429 || e.status >= 500;
const wait = (ms) => new Promise((r) => setTimeout(r, ms));
async function tryAll(routes, key = 'text', patient = false) {
  const errs = [], good = GEM['good_' + key] || 0, fast = !patient && GEM.fast();
  const order = good ? [routes[good], ...routes.filter((_, i) => i !== good)] : routes;
  for (let pass = 0; pass < (fast ? 1 : patient ? 5 : 2); pass++) {
    for (const r of order) {
      try { const j = await r(); GEM['good_' + key] = routes.indexOf(r); return j; } catch (e) {
        if (e.message === 'NO_KEY') throw new Error('Нет ключа Gemini — вставьте его в Настройках');
        if (e.status === 401 || e.status === 403 || /API key/i.test(e.message)) throw new Error('Ключ Gemini не подходит — проверьте его в Настройках');
        if (e.message !== 'skip') errs.push(e);
        if (e.net && !navigator.onLine) throw e;
        if (fast && (e.net || busy(e))) break; // есть офлайн-модель — не ждём, отвечает она
        if (busy(e)) await wait(900);
      }
    }
    if (!errs.some(busy)) break;
    await wait(patient ? 4000 + pass * 4000 : 2500); // все маршруты перегружены — пауза и ещё один круг
  }
  const e = errs.find((x) => x.status === 429) || errs[0];
  if (!e) throw new Error('Нет ответа от Gemini');
  if (e.status === 429) throw new Error('Лимит запросов Gemini исчерпан — подождите минуту (бесплатный ключ)');
  if (busy(e)) throw new Error('Серверы Gemini сейчас перегружены. Подождите 1–2 минуты и нажмите «Попробовать снова»');
  throw e;
}

async function askJSONOnline(prompt) {
  const gc = { contents: [{ role: 'user', parts: [{ text: prompt + '\nReturn ONLY valid JSON.' }] }], generationConfig: { responseMimeType: 'application/json' } };
  return parseJSON(findText(await tryAll(textRoutes(gc, { model: GEM.textModel, input: prompt + '\nReturn ONLY valid JSON.', store: false }, 8000))));
}
// JSON с проверкой: если ИИ вернул пустые/неполные поля — ещё одна попытка, потом понятная ошибка
const filled = (v) => Array.isArray(v) ? v.length > 0 : v && typeof v === 'object' ? Object.keys(v).length > 0 : String(v ?? '').trim().length > 0;
export async function askJSONSure(prompt, keys) {
  let last = null;
  for (let t = 0; t < 2; t++) {
    const r = await askJSON(t ? prompt + '\nIMPORTANT: fill every field with real content, do not leave anything empty.' : prompt);
    if (keys.every((k) => filled(r[k]))) return r;
    last = r;
  }
  throw new Error('ИИ вернул пустой ответ — попробуйте ещё раз' + (GEM.lastRoute === 'offline' ? ' (офлайн-модель слабая для длинных текстов, лучше с интернетом)' : ''));
}

export function parseJSON(t) {
  t = String(t || '');
  const s = t.indexOf('{'), e = t.lastIndexOf('}');
  try { return JSON.parse(t.slice(s, e + 1)); } catch {}
  // ответ оборван или испорчен: достаём поля по отдельности, чтобы не показывать «код»
  if (s >= 0) {
    const out = {}, re = /"([a-z_]+)"\s*:\s*"((?:[^"\\]|\\.)*)("?)/g; let m;
    while ((m = re.exec(t))) { if (!m[3] && !/^(reply_|text$)/.test(m[1])) continue; try { out[m[1]] = JSON.parse('"' + m[2].replace(/\\$/, '') + '"'); } catch { out[m[1]] = m[2]; } }
    if (out.reply_en || out.reply_ru || out.text) return out;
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
  const gc = { contents: [{ parts: [{ text: String(text) }] }], generationConfig: { responseModalities: ['AUDIO'], speechConfig: { voiceConfig: { prebuiltVoiceConfig: { voiceName: voice } } } } };
  const ia = { model: GEM.ttsModel, input: [{ type: 'user_input', content: [item] }], response_format: { type: 'audio' }, generation_config: { speech_config: [{ voice }] }, store: false };
  const j = await tryAll([() => post(`models/${GEM.ttsModel}:generateContent`, gc), () => post('interactions', ia), ...GEM.oldTts.map((m) => () => post(`models/${m}:generateContent`, gc))], 'tts');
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

// Проверка ключа — только Gemini, без перехода на офлайн-модель (на телефоне это могло закрыть приложение)
export async function checkKey() {
  if (!GEM.key) throw new Error('Вставьте ключ');
  if (!navigator.onLine) throw new Error('Нет интернета');
  const gc = { contents: [{ role: 'user', parts: [{ text: 'Reply with JSON {"ok":true}' }] }], generationConfig: { responseMimeType: 'application/json' } };
  await tryAll(textRoutes(gc, { model: GEM.textModel, input: 'Reply with JSON {"ok":true}', store: false }));
  return true;
}

// ---------- разбор YouTube-видео (Gemini смотрит видео по ссылке) ----------
export async function askVideo(url, prompt) {
  const base = { contents: [{ role: 'user', parts: [{ fileData: { fileUri: url, mimeType: 'video/*' } }, { text: prompt + '\nReturn ONLY valid JSON.' }] }], generationConfig: { responseMimeType: 'application/json', maxOutputTokens: 12000 } };
  const low = { ...base, generationConfig: { ...base.generationConfig, mediaResolution: 'MEDIA_RESOLUTION_LOW' } };
  const ms = [GEM.textModel, ...GEM.oldText, 'gemini-flash-latest'];
  const j = await tryAll([...ms.map((m) => () => post(`models/${m}:generateContent`, low)), ...ms.slice(0, 3).map((m) => () => post(`models/${m}:generateContent`, base))], 'video', true);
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

// Быстрое распознавание речи через Groq Whisper (работает, если в «Других нейросетях» выбран Groq)
const groqKey = () => (altChain().find((a) => a.prov === 'groq') || {}).key;
export const groqSttReady = () => !!groqKey() && navigator.onLine;
export async function groqSTT(audio) {
  const bin = atob(audio.data), u = new Uint8Array(bin.length); for (let i = 0; i < bin.length; i++) u[i] = bin.charCodeAt(i);
  const ext = /ogg/.test(audio.mime) ? 'ogg' : /mp4|aac/.test(audio.mime) ? 'm4a' : /wav/.test(audio.mime) ? 'wav' : 'webm';
  const fd = new FormData();
  fd.append('file', new Blob([u], { type: audio.mime || 'audio/webm' }), 'speech.' + ext);
  fd.append('model', 'whisper-large-v3-turbo'); fd.append('response_format', 'json'); fd.append('temperature', '0');
  fd.append('prompt', 'English lesson. A Russian speaker talks in English or Russian.');
  const ac = new AbortController(), to = setTimeout(() => ac.abort(), 15000);
  try {
    const r = await fetch('https://api.groq.com/openai/v1/audio/transcriptions', { method: 'POST', headers: { Authorization: 'Bearer ' + groqKey() }, body: fd, signal: ac.signal });
    const j = await r.json().catch(() => ({}));
    if (!r.ok) throw new Error(j.error?.message || 'Groq ' + r.status);
    return String(j.text || '').trim();
  } finally { clearTimeout(to); }
}
