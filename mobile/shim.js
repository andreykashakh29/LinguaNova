// LinguaNova для Android: мост window.native поверх Capacitor.
// Голос — системный TTS Android, ИИ без интернета — wllama (llama.cpp в WebAssembly),
// распознавание речи без интернета — Whisper через transformers.js. Модели скачиваются при первом запуске.
import { Capacitor, CapacitorHttp } from '@capacitor/core';
import kb from '../kb.js';
import yt from '../youtube.js';
import { App } from '@capacitor/app';
import { TextToSpeech } from '@capacitor-community/text-to-speech';
import { Wllama } from '@wllama/wllama';
import { SpeechRecognition } from '@capacitor-community/speech-recognition';

const isApp = Capacitor.isNativePlatform();
document.documentElement.classList.add('mobile');
if (isApp) document.documentElement.classList.add('android');

// ---------- 1. speechSynthesis → системный голос Android ----------
if (isApp) {
  let voices = [], queue = [], cur = null;
  const loadVoices = TextToSpeech.getSupportedVoices().then(({ voices: v }) => {
    voices = (v || []).map((x, i) => ({ name: x.name, lang: x.lang, voiceURI: x.voiceURI || x.name, localService: x.localService !== false, default: !!x.default, _i: i }));
    synth.onvoiceschanged && synth.onvoiceschanged();
  }).catch(() => {});
  class Utt { constructor(text = '') { Object.assign(this, { text, lang: 'en-US', rate: 1, pitch: 1, volume: 1, voice: null, onstart: null, onend: null, onerror: null, onboundary: null }); } addEventListener(t, f) { this['on' + t] = f; } }
  const next = async () => {
    if (cur || !queue.length) return;
    cur = queue.shift(); const u = cur;
    try {
      await loadVoices;
      u.onstart && u.onstart({});
      const tick = setInterval(() => u.onboundary && u.onboundary({}), 260);
      await TextToSpeech.speak({ text: u.text, lang: u.lang || 'en-US', rate: Math.max(0.3, Math.min(2, u.rate || 1)), pitch: u.pitch || 1, volume: u.volume ?? 1, voice: u.voice ? u.voice._i : undefined, queueStrategy: 1 }).finally(() => clearInterval(tick));
      if (cur === u) u.onend && u.onend({});
    } catch (e) { if (cur === u) u.onerror && u.onerror({ error: String(e) }); }
    if (cur === u) cur = null;
    next();
  };
  const synth = {
    get speaking() { return !!cur; }, pending: false, paused: false, onvoiceschanged: null,
    getVoices: () => voices,
    speak(u) { queue.push(u); next(); },
    cancel() { const u = cur; queue = []; cur = null; TextToSpeech.stop().catch(() => {}); if (u) u.onend && u.onend({}); },
    pause() {}, resume() {}, addEventListener(t, f) { if (t === 'voiceschanged') this.onvoiceschanged = f; }
  };
  try { Object.defineProperty(window, 'speechSynthesis', { value: synth, configurable: true }); } catch { window.speechSynthesis = synth; }
  window.SpeechSynthesisUtterance = Utt;
}

// ---------- 2. Офлайн-ИИ: wllama ----------
const MODELS = {
  'qwen2.5-0.5b': { name: 'Qwen2.5 0.5B — быстрая (0,4 ГБ), для любого телефона', url: 'https://huggingface.co/bartowski/Qwen2.5-0.5B-Instruct-GGUF/resolve/main/Qwen2.5-0.5B-Instruct-Q4_K_M.gguf', size: 0.4e9 },
  'qwen2.5-1.5b': { name: 'Qwen2.5 1.5B — умнее (1 ГБ), нужно 6+ ГБ ОЗУ', url: 'https://huggingface.co/bartowski/Qwen2.5-1.5B-Instruct-GGUF/resolve/main/Qwen2.5-1.5B-Instruct-Q4_K_M.gguf', size: 1.1e9 }
};
const LS0 = (() => { try { return JSON.parse(localStorage.getItem('ln_m_devModel')); } catch { return null; } })();
if (LS0) MODELS.dev = { name: 'Тестовая модель', url: LS0, size: 0 };
const LS = { get: (k, d) => { try { return JSON.parse(localStorage.getItem('ln_m_' + k)) ?? d; } catch { return d; } }, set: (k, v) => localStorage.setItem('ln_m_' + k, JSON.stringify(v)) };
const listeners = [];
const emit = (type, s) => listeners.forEach((cb) => { try { cb(type, s); } catch {} });
let wl = null, loadedId = null, loading = null, dl = null;
let state = { state: 'idle', progress: 0, error: '' };
const W = () => wl || (wl = new Wllama({ default: './vendor/wllama/wllama.wasm' }, { suppressNativeLog: true }));
const threads = () => Math.max(1, Math.min(4, (navigator.hardwareConcurrency || 4) - 1));

async function cached(id) {
  try { const b = await W().cacheManager.open(MODELS[id].url); return !!b && b.size > 0; } catch { return false; }
}
async function installedList() { const out = []; for (const id of Object.keys(MODELS)) if (await cached(id)) out.push(id); return out; }

async function llmDownload(id) {
  if (dl) return dl;
  if (!MODELS[id]) throw new Error('Нет такой модели');
  state = { state: 'downloading', progress: 0, error: '', id }; emit('progress', state);
  dl = W().cacheManager.download(MODELS[id].url, { progressCallback: ({ loaded, total }) => { state.progress = total ? loaded / total : 0; emit('progress', state); } })
    .then(() => { LS.set('active', id); state = { state: 'idle', progress: 1, error: '' }; emit('progress', state); })
    .catch((e) => { state = { state: 'error', progress: 0, error: String(e.message || e) }; emit('progress', state); throw e; })
    .finally(() => { dl = null; });
  return dl;
}
async function load() {
  const id = LS.get('active', null);
  if (!id || !(await cached(id))) throw new Error('NO_MODEL');
  if (loadedId === id && W().isModelLoaded()) return;
  if (loading) return loading;
  state = { ...state, state: 'loading' }; emit('progress', state);
  loading = (async () => {
    if (W().isModelLoaded()) { await W().exit(); wl = null; }
    await W().loadModelFromUrl(MODELS[id].url, { n_ctx: ctx, n_threads: threads(), useCache: true });
    loadedId = id; state = { state: 'ready', progress: 1, error: '', id, gpu: (typeof crossOriginIsolated !== 'undefined' && crossOriginIsolated ? threads() + ' потока' : '1 поток') };
    emit('progress', state);
  })().catch((e) => { state = { state: 'error', progress: 0, error: String(e.message || e) }; emit('progress', state); throw e; }).finally(() => { loading = null; });
  return loading;
}
let q = Promise.resolve(), ctx = LS.get('ctx', 2048);
const crashed = (e) => /ABORT|crashed|RuntimeError|unreachable|memory|exit\(/i.test(String(e?.message || e));
async function reset() { try { await wl?.exit(); } catch {} wl = null; loadedId = null; }
// укладываем разговор в окно модели: системная подсказка + последние реплики (~3 символа на токен)
function fit(system, history, text) {
  const cut = (t, n) => (t.length > n ? t.slice(0, n) : t);
  const budget = ctx * 3 - 1600; let used = system.length + text.length; const h = [];
  for (const m of history.slice(-8).reverse()) { const c = cut(m.text || '', 600); if (used + c.length > budget) break; used += c.length; h.unshift({ role: m.role === 'user' ? 'user' : 'assistant', content: c }); }
  return [{ role: 'system', content: cut(system, Math.max(800, budget - text.length)) }, ...h, { role: 'user', content: cut(text, 1500) }];
}
function llmChat({ system, history = [], text, json = true, maxTokens = 500 }, chunkId) {
  const once = async () => {
    await load();
    const base = { messages: fit(system, history, text), max_tokens: Math.min(maxTokens, 600), temperature: json ? 0.4 : 0.7, top_p: 0.9 };
    const r = await W().createChatCompletion(base);
    return r?.choices?.[0]?.message?.content || '';
  };
  // при сбое движка (ABORT) — перезапуск с меньшим окном и ещё одна попытка
  const run = async () => {
    try { return await once(); }
    catch (e) {
      if (!crashed(e)) throw e;
      await reset(); if (ctx > 1024) { ctx = 1024; LS.set('ctx', ctx); }
      try { return await once(); } catch (e2) { await reset(); throw new Error('не справился (' + String(e2.message || e2).slice(0, 60) + '). Попробуйте модель 0.5B или включите интернет.'); }
    }
  };
  const p = q.then(run, run); q = p.catch(() => {}); return p;
}
async function llmStatus() {
  return { ...state, active: LS.get('active', null), installed: await installedList(), models: Object.entries(MODELS).map(([id, m]) => ({ id, name: m.name, size: m.size })) };
}
async function llmRemove(id) {
  try { await W().cacheManager.delete(MODELS[id].url); } catch {}
  if (LS.get('active') === id) LS.set('active', (await installedList())[0] || null);
  if (loadedId === id) { try { await W().exit(); } catch {} wl = null; loadedId = null; }
  return true;
}

// ---------- 3. Распознавание речи без интернета: Whisper ----------
let asr = null, asrLoading = null, sttState = { state: 'idle', error: '' };
async function sttWarm() {
  if (asr) return; if (asrLoading) return asrLoading;
  sttState = { state: 'loading', error: '' };
  asrLoading = (async () => {
    const T = await import('@huggingface/transformers');
    T.env.allowLocalModels = false; T.env.useBrowserCache = true;
    T.env.backends.onnx.wasm.wasmPaths = new URL('./vendor/ort/', location.href).href;
    T.env.backends.onnx.wasm.numThreads = typeof crossOriginIsolated !== 'undefined' && crossOriginIsolated ? threads() : 1;
    asr = await T.pipeline('automatic-speech-recognition', 'onnx-community/whisper-base', { dtype: { encoder_model: 'q8', decoder_model_merged: 'q8' }, device: 'wasm' });
    sttState = { state: 'ready', error: '' };
  })().catch((e) => { sttState = { state: 'error', error: String(e.message || e) }; throw e; }).finally(() => { asrLoading = null; });
  return asrLoading;
}
async function stt(pcm, lang) {
  await sttWarm();
  const r = await asr(pcm instanceof Float32Array ? pcm : Float32Array.from(pcm), { language: lang === 'ru' ? 'russian' : 'english', task: 'transcribe', chunk_length_s: 30 });
  return String(r?.text || '').trim();
}

// ---------- 3б. Распознавание речи Google (Android): русский и английский, живой текст ----------
let srBusy = null;
async function listen({ lang = 'ru-RU', onPartial, onLevel } = {}) {
  if (!isApp) throw new Error('no native speech');
  if (srBusy) { try { await SpeechRecognition.stop(); } catch {} await srBusy.catch(() => {}); }
  const p = await SpeechRecognition.checkPermissions().catch(() => ({}));
  if (p.speechRecognition !== 'granted') { const r = await SpeechRecognition.requestPermissions(); if (r.speechRecognition !== 'granted') throw new Error('Нет доступа к микрофону'); }
  srBusy = new Promise(async (res, rej) => {
    let text = '', done = false, hs = [], stopT = null, t0 = Date.now(), started = false;
    const finish = (err) => { if (done) return; done = true; clearInterval(poll); clearTimeout(stopT); hs.forEach((h) => h.remove()); srBusy = null; err && !text ? rej(err) : res(text.trim()); };
    hs.push(await SpeechRecognition.addListener('partialResults', (d) => { const m = d.matches && d.matches[0]; if (m) { text = m; onPartial && onPartial(m); } if (stopT) { clearTimeout(stopT); stopT = setTimeout(() => finish(), 350); } }));
    hs.push(await SpeechRecognition.addListener('listeningState', (d) => { if (d.status === 'started') started = true; else stopT = setTimeout(() => finish(), 1500); }));
    hs.push(await SpeechRecognition.addListener('recognitionError', (d) => finish(new Error(d.code === 7 || d.code === 6 ? 'nomatch' : d.error || 'speech error'))));
    if (onLevel) hs.push(await SpeechRecognition.addListener('rms', (d) => onLevel(Math.max(0, Math.min(1, (d.rms + 2) / 12)))));
    const poll = setInterval(async () => { if (Date.now() - t0 > 60000) { try { await SpeechRecognition.stop(); } catch {} finish(); } }, 1000);
    SpeechRecognition.start({ language: lang, maxResults: 3, partialResults: true, popup: false }).catch((e) => finish(e));
  });
  return srBusy;
}
const listenStop = () => SpeechRecognition.stop().catch(() => {});
const listenOk = async () => { if (!isApp) return false; try { return (await SpeechRecognition.available()).available; } catch { return false; } };

// ---------- 4. Офлайн-словарь и фразы ----------
let kbReady = null;
const gunzipText = async (url) => { const r = await fetch(url); if (!r.ok) throw new Error(url + ': ' + r.status); return new Response(r.body.pipeThrough(new DecompressionStream('gzip'))).text(); };
const kbInit = () => kbReady || (kbReady = (async () => {
  const d = JSON.parse(await gunzipText('./data/dict.bin'));
  let ph = ''; try { ph = await gunzipText('./data/phrases.bin'); } catch {}
  kb.setData(d, ph);
})().catch((e) => { kbReady = null; throw e; }));
setTimeout(() => kbInit().catch(() => {}), 3000);
const K = (f) => async (...a) => { await kbInit(); return f(null, ...a); };

// ---------- 5. YouTube: запросы идут нативно, без ограничений CORS ----------
if (isApp) yt._fetch = async (url, opt = {}) => { const r = await CapacitorHttp.get({ url, headers: opt.headers || {}, responseType: 'text' }); return { ok: r.status >= 200 && r.status < 300, status: r.status, text: async () => typeof r.data === 'string' ? r.data : JSON.stringify(r.data) }; };

// ---------- 6. Печать и PDF: системный диалог печати Android (там же «Сохранить как PDF») ----------
function printHtml(html, name) {
  if (window.AndroidPrint) {
    const mode = localStorage.getItem('ln_printMode');
    if (mode !== 'system' && window.AndroidPrint.sharePdf) window.AndroidPrint.sharePdf(html, name || 'LinguaNova');
    else window.AndroidPrint.print(html, name || 'LinguaNova');
    return Promise.resolve(true);
  }
  const f = document.createElement('iframe'); f.style.cssText = 'position:fixed;width:0;height:0;border:0;right:0;bottom:0';
  document.body.appendChild(f); f.srcdoc = html;
  return new Promise((res) => { f.onload = () => { setTimeout(() => { try { f.contentWindow.focus(); f.contentWindow.print(); } catch {} setTimeout(() => { f.remove(); res(true); }, 1500); }, 300); }; });
}

window.native = {
  mobile: true,
  printDirect: (html) => printHtml(html),
  printPdf: (html, name) => printHtml(html, name).then(() => localStorage.getItem('ln_printMode') === 'system' ? 'выберите «Сохранить как PDF» в окне печати' : 'выберите, куда отправить PDF (Canon PRINT, Файлы…)'),
  kbWord: K(kb.word), kbSearch: K(kb.search), kbPhrases: K(kb.findPhrases), kbContext: K(kb.context), kbStats: K(kb.stats),
  ...(isApp ? { ytResolve: (q) => yt.resolve(q), ytFeed: (id) => yt.feed(id) } : {}),
  // другие нейросети (DeepSeek и т.п.): нативный HTTP без ограничений CORS
  ...(isApp ? { httpPost: async (url, headers, body) => { const r = await CapacitorHttp.post({ url, headers, data: JSON.parse(body), responseType: 'text', connectTimeout: 20000, readTimeout: 60000 }); return { status: r.status, text: typeof r.data === 'string' ? r.data : JSON.stringify(r.data) }; } } : {}),
  llmStatus, llmDownload, llmChat, llmWarm: () => load().catch(() => {}),
  llmActive: async (id) => { if (!(await cached(id))) return false; LS.set('active', id); return true; },
  llmRemove, onLlm: (cb) => listeners.push(cb),
  listen, listenStop, listenOk, stt, sttStatus: async () => sttState, sttWarm: () => sttWarm().catch(() => {})
};

// ---------- 7. Интерфейс для телефона: верхняя панель, шторка меню, кнопка «Назад» ----------
// плавающее окошко с лицом: перетаскивание пальцем, тап — крупнее/мельче
function floatFace(el) {
  if (!el || el.dataset.float) return; el.dataset.float = '1'; el.classList.add('m-float');
  let sx, sy, ox, oy, moved = false;
  const pos = LS.get('float_' + el.id, null);
  const place = (x, y) => { const r = el.getBoundingClientRect(); x = Math.max(4, Math.min(innerWidth - r.width - 4, x)); y = Math.max(60, Math.min(innerHeight - r.height - 4, y)); el.style.setProperty('left', x + 'px', 'important'); el.style.setProperty('top', y + 'px', 'important'); el.style.setProperty('right', 'auto', 'important'); el.style.setProperty('bottom', 'auto', 'important'); };
  if (pos) requestAnimationFrame(() => place(pos.x, pos.y));
  el.addEventListener('pointerdown', (e) => { if (e.target.closest('button')) return; sx = e.clientX; sy = e.clientY; const r = el.getBoundingClientRect(); ox = r.left; oy = r.top; moved = false; el.setPointerCapture(e.pointerId); });
  el.addEventListener('pointermove', (e) => { if (sx == null) return; const dx = e.clientX - sx, dy = e.clientY - sy; if (!moved && Math.hypot(dx, dy) < 8) return; moved = true; place(ox + dx, oy + dy); });
  el.addEventListener('pointerup', () => {
    if (sx == null) return; sx = null;
    if (moved) { const r = el.getBoundingClientRect(); LS.set('float_' + el.id, { x: r.left, y: r.top }); return; }
    el.classList.toggle('big'); requestAnimationFrame(() => { if (el.style.left) { const r = el.getBoundingClientRect(); place(r.left, r.top); } });
  });
  addEventListener('resize', () => { if (el.style.left) { const r = el.getBoundingClientRect(); place(r.left, r.top); } });
}
// предпросмотр печати: лист A4 целиком, уменьшенный под ширину экрана
function fitPreview() {
  const f = document.getElementById('prFrame'); if (!f) return; const box = f.parentElement;
  const go = () => { const w = box.clientWidth; if (!w || !matchMedia('(max-width: 820px)').matches) { f.style.zoom = ''; f.style.width = ''; f.style.height = ''; return; } const s = w / 820; f.style.width = '820px'; f.style.height = Math.round(innerHeight * 0.72 / s) + 'px'; f.style.zoom = s; };
  new ResizeObserver(go).observe(box); go();
}
function mobileUI() {
  addEventListener('focusin', (e) => { if (e.target.matches('input:not([type=checkbox]):not([type=radio]), textarea')) document.body.classList.add('m-typing'); });
  addEventListener('focusout', () => setTimeout(() => { if (!document.activeElement?.matches('input, textarea')) document.body.classList.remove('m-typing'); }, 50));
  fitPreview();
  if (matchMedia('(max-width: 820px)').matches) ['faceStage', 'testFace'].forEach((id) => floatFace(document.getElementById(id)));
  const nav = document.getElementById('nav'), app = document.querySelector('.app'); if (!nav || !app) return;
  const top = document.createElement('div'); top.className = 'm-top';
  top.innerHTML = '<button class="m-burger" aria-label="Меню">☰</button><div class="m-title">LinguaNova</div><button class="m-home" aria-label="Главная">🏠</button>';
  const scrim = document.createElement('div'); scrim.className = 'm-scrim';
  app.prepend(top); document.body.appendChild(scrim);
  const open = (v) => document.body.classList.toggle('nav-open', v);
  top.querySelector('.m-burger').onclick = () => open(true);
  scrim.onclick = () => open(false);
  top.querySelector('.m-home').onclick = () => { document.querySelector('#nav [data-id="home"]')?.click(); };
  nav.addEventListener('click', (e) => { if (e.target.closest('.nav-item')) setTimeout(() => open(false), 60); });
  const title = () => { const a = nav.querySelector('.nav-item.active span:last-child'), v = document.querySelector('.view.active'); const h = v && v.querySelector('h1'); top.querySelector('.m-title').textContent = a ? a.textContent : v?.dataset.view === 'lesson' ? 'Урок' : (h && h.textContent.trim()) || 'LinguaNova'; };
  new MutationObserver(title).observe(document.querySelector('main') || document.body, { subtree: true, attributes: true, attributeFilter: ['class'] });
  new MutationObserver(title).observe(nav, { subtree: true, attributes: true, attributeFilter: ['class'] }); title();
  // свайп от левого края открывает меню, свайп влево — закрывает
  let sx = null, sy = 0;
  document.addEventListener('touchstart', (e) => { const t = e.touches[0]; sx = t.clientX; sy = t.clientY; }, { passive: true });
  document.addEventListener('touchend', (e) => { if (sx == null) return; const t = e.changedTouches[0], dx = t.clientX - sx, dy = Math.abs(t.clientY - sy);
    if (sx < 24 && dx > 60 && dy < 50) open(true); else if (document.body.classList.contains('nav-open') && dx < -60 && dy < 50) open(false); sx = null; }, { passive: true });
  if (isApp) App.addListener('backButton', () => {
    if (document.body.classList.contains('nav-open')) return open(false);
    const back = document.querySelector('.view.active [data-nav="courses"], .view.active .back, .view.active [data-back]');
    if (back && back.offsetParent) return back.click();
    const act = document.querySelector('.view.active'); if (act && act.dataset.view !== 'home') return document.querySelector('#nav [data-id="home"]')?.click();
    App.minimizeApp();
  });
}
if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', () => setTimeout(mobileUI, 0)); else setTimeout(mobileUI, 0);
