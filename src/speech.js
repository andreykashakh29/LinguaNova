// Речевая лаборатория: произношение по звукам, шэдоуинг, диктант (на экране или на бумаге) и проверка письменных листов по фото
import { COURSE } from './course.js';
import { tts, toBuffer, blobToB64, askImage, online } from './gemini.js';
import { packBuffer, packVoice } from './voicepack.js';
import { logMistake, logPractice, guessCat } from './mistakes.js';
import { pronunciationBasis } from './insights.js';
import { dictationDoc, printHtml, sheets, saveSheet, newSid, rebuildSheet, explain } from './print.js';
import { readOmr } from './omr.js';
let C, tab = 'pron', snd = 'th';
const $ = (s) => C.$(s);
const shuffle = (a) => { a = [...a]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const words = (s) => String(s).toLowerCase().replace(/[’]/g, "'").replace(/[^a-z0-9' ]/g, ' ').split(/\s+/).filter(Boolean);
function lev(a, b) { const d = Array.from({ length: a.length + 1 }, (_, i) => [i]); for (let j = 1; j <= b.length; j++) d[0][j] = j; for (let i = 1; i <= a.length; i++) for (let j = 1; j <= b.length; j++) d[i][j] = Math.min(d[i - 1][j] + 1, d[i][j - 1] + 1, d[i - 1][j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1)); return d[a.length][b.length]; }

// Сравнение текста по словам: [{t:'ok'|'bad'|'miss'|'extra', w, got}]
export function diffWords(target, got) {
  const A = String(target).split(/\s+/).filter(Boolean), B = words(got), a = A.map((x) => words(x)[0] || '');
  const n = a.length, m = B.length, dp = Array.from({ length: n + 1 }, () => new Array(m + 1).fill(0));
  const sim = (x, y) => x === y ? 2 : (x && y && lev(x, y) <= Math.max(1, Math.floor(x.length / 4)) ? 1 : -1);
  for (let i = 0; i <= n; i++) dp[i][0] = -i; for (let j = 0; j <= m; j++) dp[0][j] = -j;
  for (let i = 1; i <= n; i++) for (let j = 1; j <= m; j++) dp[i][j] = Math.max(dp[i - 1][j - 1] + sim(a[i - 1], B[j - 1]), dp[i - 1][j] - 1, dp[i][j - 1] - 1);
  const out = []; let i = n, j = m;
  while (i > 0 || j > 0) {
    if (i > 0 && j > 0 && dp[i][j] === dp[i - 1][j - 1] + sim(a[i - 1], B[j - 1])) { const s = sim(a[i - 1], B[j - 1]); out.push({ t: s === 2 ? 'ok' : 'bad', w: A[i - 1], got: B[j - 1] }); i--; j--; }
    else if (i > 0 && dp[i][j] === dp[i - 1][j] - 1) { out.push({ t: 'miss', w: A[i - 1] }); i--; }
    else { out.push({ t: 'extra', got: B[j - 1] }); j--; }
  }
  return out.reverse();
}
const diffScore = (d) => { const t = d.filter((x) => x.t !== 'extra').length || 1; return Math.round(100 * (d.filter((x) => x.t === 'ok').length + 0.5 * d.filter((x) => x.t === 'bad').length) / (t + d.filter((x) => x.t === 'extra').length * 0.5)); };
const diffHtml = (d) => d.map((x) => x.t === 'ok' ? `<span class="dw ok">${C.esc(x.w)}</span>` : x.t === 'bad' ? `<span class="dw bad"><s>${C.esc(x.got)}</s> ${C.esc(x.w)}</span>` : x.t === 'miss' ? `<span class="dw miss">[${C.esc(x.w)}]</span>` : `<span class="dw extra"><s>${C.esc(x.got)}</s></span>`).join(' ');

// ---------- звуки, трудные для русскоговорящих ----------
const SOUNDS = [
  { id: 'th', ipa: 'θ ð', t: 'th — think, this', m: 'th', re: /th/, tip: 'Кончик языка лёгко зажат между зубами, выдыхайте воздух. Глухой θ (think) — без голоса, звонкий ð (this) — с голосом. Не заменяйте на «с», «з», «ф» или «д».', pairs: [['think', 'sink'], ['three', 'free'], ['mouth', 'mouse'], ['they', 'day'], ['thank', 'sank']], ph: ['I think this is the third thing.', 'Thank you for these three things.', 'My mother and father are both healthy.'] },
  { id: 'w', ipa: 'w', t: 'w — water, we', m: 'w', re: /(^w|wh|qu)/, tip: 'Губы вытянуты трубочкой и быстро раскрываются. Зубы не касаются губы — это не «в»!', pairs: [['west', 'vest'], ['wine', 'vine'], ['wet', 'vet'], ['while', 'vile']], ph: ['We went west on Wednesday.', 'What would you like to drink? Water, please.', 'Where were you last week?'] },
  { id: 'r', ipa: 'r', t: 'r — red, right', m: 'r', re: /r/, tip: 'Кончик языка загнут назад и НЕ касается нёба, не вибрирует (не «р-р-р»). В британском варианте после гласной r часто не произносится: car [kɑː].', pairs: [['light', 'right'], ['long', 'wrong'], ['collect', 'correct'], ['glass', 'grass']], ph: ['Really? The red car is right here.', 'Turn right at the restaurant.', 'I am ready for the trip.'] },
  { id: 'h', ipa: 'h', t: 'h — how, help', m: 'h', re: /^h/, tip: 'Лёгкий выдох, как будто греете руки дыханием. Без трения, как в русском «х».', pairs: [['hat', 'at'], ['hear', 'ear'], ['high', 'eye'], ['hold', 'old']], ph: ['How is your head? Have you had hot tea?', 'Help! I have a horrible headache.', 'His hotel is near the hospital.'] },
  { id: 'vowels', ipa: 'ɪ — iː', t: 'ship — sheep (краткие и долгие)', m: 'i', re: /(ee|ea|i)/, tip: 'Долгий iː — улыбка и длинный звук (sheep). Краткий ɪ — расслабленно и коротко, между «и» и «ы» (ship). Долгота меняет смысл слова!', pairs: [['ship', 'sheep'], ['live', 'leave'], ['sit', 'seat'], ['full', 'fool'], ['pull', 'pool']], ph: ['Please sit in this seat.', 'I need to leave, but I live here.', 'Is it cheap or is it free?'] },
  { id: 'ae', ipa: 'æ', t: 'æ — cat, bad', m: 'ae', re: /a/, tip: 'Широко откройте рот, как для «а», и скажите «э». Получится звук между «а» и «э»: cat, bad, man.', pairs: [['bed', 'bad'], ['men', 'man'], ['pen', 'pan'], ['said', 'sad']], ph: ['That black cat had a bad back.', 'Can I have a map, please?', 'The man has a black bag.'] },
  { id: 'ng', ipa: 'ŋ', t: 'ŋ — sing, morning', m: 'ng', re: /ng/, tip: 'Задняя часть языка прижата к мягкому нёбу, звук идёт через нос. Не добавляйте «г» в конце: sing [sɪŋ], а не «синг».', pairs: [['sin', 'sing'], ['ran', 'rang'], ['thin', 'thing'], ['win', 'wing']], ph: ["I'm reading and singing in the morning.", 'Nothing is wrong with the ring.', 'She is going shopping this evening.'] },
  { id: 'final', ipa: 'b d g z v', t: 'Звонкие на конце: bed ≠ bet', m: 'final', re: /[bdgzv]$/, tip: 'В русском конечные согласные оглушаются («дуб» = «дуп»), в английском — нет. bed и bet — разные слова. Звонкий звук на конце делает гласную перед ним чуть длиннее.', pairs: [['bed', 'bet'], ['bag', 'back'], ['dog', 'dock'], ['eyes', 'ice'], ['leave', 'leaf']], ph: ['The big dog had a bad leg.', 'I need a bag for my food.', 'Close your eyes and breathe.'] }
];
// Схема положения рта (вид сбоку)
function mouth(type) {
  const tongue = {
    th: 'M120 80 Q90 60 60 62 Q40 63 26 56', w: 'M125 75 Q100 50 80 66 Q60 76 45 72', r: 'M125 80 Q95 62 72 58 Q60 40 72 44',
    h: 'M125 82 Q90 76 60 78 Q45 79 38 76', i: 'M125 76 Q95 42 62 46 Q48 48 40 58', ae: 'M125 88 Q90 86 60 86 Q45 86 38 82', ng: 'M125 70 Q118 38 100 48 Q80 66 55 74 Q45 76 40 72', final: 'M125 80 Q95 64 62 66 Q48 66 40 62'
  }[type] || 'M125 80 Q90 66 60 68 Q45 68 38 64';
  const lips = type === 'w' ? '<ellipse cx="14" cy="50" rx="9" ry="6"/><ellipse cx="14" cy="70" rx="9" ry="6"/>' : type === 'i' ? '<path d="M8 46 Q20 44 28 46"/><path d="M8 72 Q20 74 28 72"/>' : '<path d="M14 40 Q4 46 10 52"/><path d="M14 ' + (type === 'ae' ? 92 : 80) + ' Q4 74 10 68"/>';
  const jaw = type === 'ae' ? 'M24 90 Q80 104 140 92' : 'M24 78 Q80 94 140 88';
  const air = type === 'th' || type === 'h' ? '<path d="M8 60 h-6 m6 0 l-3 -3 m3 3 l-3 3" stroke="var(--ac)"/>' : type === 'ng' ? '<text x="60" y="16" font-size="10" fill="var(--ac)">через нос ↑</text>' : '';
  return `<svg viewBox="0 0 160 110" class="mouth" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round"><path d="M20 38 Q70 6 150 30" opacity=".5"/><text x="90" y="14" font-size="9" fill="currentColor" opacity=".5" stroke="none">нёбо</text><rect x="24" y="38" width="8" height="12" rx="2" fill="currentColor" opacity=".25"/><rect x="24" y="${type === 'ae' ? 76 : 66}" width="8" height="12" rx="2" fill="currentColor" opacity=".25"/>${lips}<path d="${jaw}" opacity=".5"/><path d="${tongue}" stroke="var(--ac)" stroke-width="5"/><text x="96" y="104" font-size="9" fill="var(--ac)" stroke="none">язык</text>${air}</svg>`;
}

// ---------- запись с микрофона ----------
let recNow = null;
async function record({ maxMs = 12000, fixedMs = 0, onLevel } = {}) {
  const stream = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: true, noiseSuppression: true } });
  const ctx = new AudioContext(), an = ctx.createAnalyser(); an.fftSize = 512; ctx.createMediaStreamSource(stream).connect(an);
  const rec = new MediaRecorder(stream), chunks = []; rec.ondataavailable = (e) => e.data.size && chunks.push(e.data);
  const done = new Promise((res) => { rec.onstop = () => res(); });
  rec.start(); const t0 = performance.now(); let spoke = false, quiet = 0, last = t0, floor = 0; const buf = new Uint8Array(512);
  recNow = { stop: () => rec.state !== 'inactive' && rec.stop() };
  await new Promise((res) => {
    const tick = () => {
      if (rec.state === 'inactive') return res();
      const now = performance.now(), dt = now - last; last = now; an.getByteTimeDomainData(buf); let s = 0; for (const x of buf) { const d = (x - 128) / 128; s += d * d; }
      const lvl = Math.min(1, Math.sqrt(s / 512) * 6); onLevel && onLevel(lvl); const el = now - t0;
      if (el < 300) floor = Math.max(floor, lvl); else if (lvl > Math.max(0.1, floor * 2)) { spoke = true; quiet = 0; } else if (spoke) quiet += dt;
      if ((fixedMs && el > fixedMs) || (!fixedMs && spoke && quiet > 1300) || el > maxMs) { rec.stop(); return res(); }
      requestAnimationFrame(tick);
    }; tick();
  });
  await done; stream.getTracks().forEach((t) => t.stop()); ctx.close(); recNow = null;
  const blob = new Blob(chunks, { type: rec.mimeType || 'audio/webm' });
  const c16 = new AudioContext({ sampleRate: 16000 });
  let pcm = new Float32Array(0); try { pcm = (await c16.decodeAudioData(await blob.arrayBuffer())).getChannelData(0); } catch {} c16.close();
  return { blob, pcm, spoke };
}
async function transcribe(r) {
  if (window.native?.stt && !online()) return window.native.stt(r.pcm, 'en');
  if (online()) { const x = await C.ask({ system: 'Transcribe exactly what the speaker said in English, without corrections. Return JSON {"heard":"..."}', history: [], text: 'Transcribe the audio.', audio: await blobToB64(r.blob) }); return x.heard || ''; }
  if (window.native?.stt) return window.native.stt(r.pcm, 'en');
  throw new Error('Нужен интернет или офлайн-распознавание');
}

// ---------- эталонный звук фразы ----------
let actx = null;
async function modelAudio(text, slow) {
  actx = actx || new AudioContext();
  const who = C.tutor();
  { const pb = await packBuffer(actx, text, packVoice(C.S.get('kvoice_' + who.id, who.kvoice))).catch(() => null); if (pb) return pb; }   // готовая озвучка из приложения
  if (window.native?.tts) { try { const r = await window.native.tts(text, C.S.get('kvoice_' + who.id, who.kvoice), slow ? 0.75 : 1); const b = actx.createBuffer(1, r.audio.length, r.rate); b.copyToChannel(Float32Array.from(r.audio), 0); return b; } catch {} }
  if (online()) { try { return await toBuffer(actx, await tts(text, C.S.get('voice_' + who.id, who.gvoice), slow ? 'slow and clear' : 'natural')); } catch {} }
  return null;
}
function playBuffer(b) { return new Promise((res) => { const s = actx.createBufferSource(); s.buffer = b; s.connect(actx.destination); s.onended = res; s.start(); }); }
async function speakText(text, slow) { const b = await modelAudio(text, slow); if (b) return playBuffer(b); return new Promise((res) => { const u = new SpeechSynthesisUtterance(text); u.lang = 'en-US'; u.rate = slow ? 0.7 : 0.95; u.onend = res; speechSynthesis.speak(u); }); }

// огибающая громкости (кадры 20 мс), без тишины по краям
function envelope(data, rate) {
  const f = Math.max(1, Math.round(rate * 0.02)), e = [];
  for (let i = 0; i + f <= data.length; i += f) { let s = 0; for (let k = i; k < i + f; k++) s += data[k] * data[k]; e.push(Math.sqrt(s / f)); }
  const mx = Math.max(...e, 1e-6), th = mx * 0.12; let a = e.findIndex((x) => x > th), b = e.length - 1 - [...e].reverse().findIndex((x) => x > th);
  if (a < 0) return []; return e.slice(a, b + 1).map((x) => x / mx);
}
function dtw(a, b) {
  const n = a.length, m = b.length; if (!n || !m) return { cost: 1, path: [] };
  const D = Array.from({ length: n + 1 }, () => new Float32Array(m + 1).fill(Infinity)); D[0][0] = 0;
  const w = Math.max(Math.abs(n - m), Math.round(Math.max(n, m) * 0.25));
  for (let i = 1; i <= n; i++) for (let j = Math.max(1, i - w); j <= Math.min(m, i + w); j++) D[i][j] = Math.abs(a[i - 1] - b[j - 1]) + Math.min(D[i - 1][j], D[i][j - 1], D[i - 1][j - 1]);
  return { cost: D[n][m] / (n + m) };
}
function drawEnv(cv, a, b) {
  const g = cv.getContext('2d'), W = cv.width = cv.clientWidth * 2, H = cv.height = 180; g.clearRect(0, 0, W, H);
  const line = (e, col, off) => { if (!e.length) return; g.strokeStyle = col; g.lineWidth = 3; g.beginPath(); e.forEach((v, i) => { const x = i / (e.length - 1) * W, y = off - v * 70; i ? g.lineTo(x, y) : g.moveTo(x, y); }); g.stroke(); };
  line(a, getComputedStyle(document.body).getPropertyValue('--ac') || '#4FD1FF', 85); line(b, '#FFB84D', 172);
  g.fillStyle = '#8a92a3'; g.font = '20px Segoe UI'; g.fillText('Эталон', 8, 22); g.fillText('Вы', 8, 108);
}

// ================= UI =================
export function initSpeech(ctx) {
  C = ctx;
  document.addEventListener('click', (e) => {
    const t = e.target.closest('[data-sptab]'); if (t) { tab = t.dataset.sptab; render(); }
    const s = e.target.closest('[data-snd]'); if (s) { snd = s.dataset.snd; pron(); }
    const p = e.target.closest('[data-spsay]'); if (p) speakText(p.dataset.spsay, p.dataset.slow === '1');
    const r = e.target.closest('[data-sprec]'); if (r) pronRecord(r.dataset.sprec, r);
  });
}
// Сканер: программа следит за папкой, куда сохраняются сканы (Canon IJ Scan Utility и т.п.) — новый скан сразу проверяется
const onScanFile = (f) => {
  tab = 'photo'; C.go('speech'); C.toast('Получен скан: ' + f.name);
  setTimeout(() => { render(); const dataUrl = `data:${f.mime};base64,${f.data}`; shrink(dataUrl).then((d) => { setImgFn?.(d); checkPhoto(sheets().find((x) => x.id === C.S.get('phSheet'))); }); }, 60);
};
let setImgFn = null;
if (typeof window !== 'undefined' && window.native?.onScan) { window.native.onScan(onScanFile); const d = (() => { try { return JSON.parse(localStorage.getItem('ln_scandir') || 'null'); } catch { return null; } })(); if (d) window.native.scanWatch(d).catch(() => {}); }
export function onSpeechView(v, sub) { if (v === 'speech') { if (sub) tab = sub; render(); } }
function render() {
  $('#spTabs').innerHTML = [['pron', '👄 Произношение'], ['shadow', '🎧 Шэдоуинг'], ['dict', '✍️ Диктант'], ['photo', '📷 Проверка по фото']].map(([k, n]) => `<button class="sw ${k === tab ? 'on' : ''}" data-sptab="${k}">${n}</button>`).join('');
  ({ pron, shadow, dict: dictation, photo })[tab]();
}

// ---------- 1. Произношение ----------
function pron() {
  const s = SOUNDS.find((x) => x.id === snd);
  $('#spBody').innerHTML = `<div class="sp-grid"><div class="sp-list">${SOUNDS.map((x) => `<button class="lib-g ${x.id === snd ? 'on' : ''}" data-snd="${x.id}"><b class="ipa">[${x.ipa}]</b> ${C.esc(x.t)}</button>`).join('')}<div class="label" style="margin-top:12px">СВОЯ ФРАЗА</div><textarea class="field" id="ownPh" rows="2" placeholder="Например: I have a pain in my chest."></textarea><button class="btn" id="ownGo">🎙 Проверить мою фразу</button></div>
  <div class="g card sp-card"><div class="row" style="align-items:flex-start; gap:18px"><div style="width:220px">${mouth(s.m)}</div><div style="flex:1"><span class="pill">[${s.ipa}]</span><h2 style="margin:6px 0">${C.esc(s.t)}</h2><p style="line-height:1.6">${C.esc(s.tip)}</p></div></div>
  <div class="label">ПАРЫ СЛОВ — услышьте разницу</div><div class="pairs">${s.pairs.map(([a, b]) => `<div class="pair"><button class="sw" data-spsay="${a}" data-slow="1">🔊 ${a}</button><span>≠</span><button class="sw" data-spsay="${b}" data-slow="1">🔊 ${b}</button><button class="btn" data-sprec="${a}">🎙</button></div>`).join('')}</div>
  <div class="label">ФРАЗЫ ДЛЯ ТРЕНИРОВКИ</div>${s.ph.map((p) => `<div class="msg ai row" style="justify-content:space-between"><span>${C.esc(p)}</span><span><button class="spk" data-spsay="${C.esc(p)}" data-slow="1" style="width:34px;height:34px;font-size:14px">🐢</button> <button class="btn" data-sprec="${C.esc(p)}">🎙 Сказать</button></span></div>`).join('')}
  <div id="pronRes"></div></div></div>`;
  $('#ownGo').onclick = () => { const v = $('#ownPh').value.trim(); if (v) pronRecord(v, $('#ownGo')); };
}
async function pronRecord(target, btn) {
  if (recNow) return recNow.stop();
  const res = $('#pronRes'); btn.classList.add('on'); const old = btn.textContent; btn.textContent = '⏹ Говорите…';
  res.innerHTML = `<div class="msg fix">Скажите: <b>${C.esc(target)}</b></div>`;
  let r; try { r = await record({ maxMs: 10000 }); } catch { C.toast('Нет доступа к микрофону'); btn.classList.remove('on'); btn.textContent = old; return; }
  btn.classList.remove('on'); btn.textContent = old;
  if (!r.spoke) { res.innerHTML = '<div class="msg fix">Ничего не услышал — попробуйте ещё раз, говорите громче.</div>'; return; }
  res.innerHTML = '<div class="sub">Анализирую произношение…</div>';
  try {
    let out;
    if (online()) {
      const x = await C.ask({ system: `You are an expert English phonetics coach for Russian speakers. Analyse the student's pronunciation of the target phrase, sound by sound. Known problem sounds: th, w, r, h, vowels (ɪ/iː, ʊ/uː), ae (æ), ng (ŋ), final (voiced final consonants), rhythm. Return ONLY JSON {"heard":"what was said","score":0-100,"words":[{"w":"word from target","score":0-100,"ipa":"correct IPA","issue":"which sound was wrong, e.g. θ→s, or empty","tip_ru":"short tip in Russian or empty"}],"problems":["ids from: th,w,r,h,vowels,ae,ng,final,rhythm"],"main_tip_ru":"the single most useful tip in Russian"}`, history: [], text: `Target phrase: "${target}"`, audio: await blobToB64(r.blob) });
      out = { kind: 'ai-audio', heard: x.heard || '', score: x.score, words: x.words || [], problems: x.problems || [], tip: x.main_tip_ru || '' };
    } else {
      const heard = await transcribe(r), d = diffWords(target, heard);
      const ws = d.filter((x) => x.t !== 'extra').map((x) => { const bad = x.t !== 'ok'; const sn = bad ? SOUNDS.find((s) => s.re.test(words(x.w)[0] || '')) : null; return { w: x.w, score: x.t === 'ok' ? 95 : x.t === 'bad' ? 55 : 20, issue: sn ? `[${sn.ipa}]` : '', tip_ru: sn ? sn.tip.split('.')[0] + '.' : '', sid: sn?.id }; });
      out = { kind: 'text-match', heard, score: diffScore(d), words: ws, problems: [...new Set(ws.map((x) => x.sid).filter(Boolean))], tip: ws.find((x) => x.tip_ru)?.tip_ru || 'Отлично! Попробуйте сказать быстрее и естественнее.' };
    }
    const sc = Math.max(0, Math.min(100, Math.round(out.score || 0)));
    res.innerHTML = `<div class="g card pr-res"><div class="row"><div class="ring" style="--p:${sc}"><b>${sc}</b></div><div style="flex:1"><div class="pr-words">${out.words.map((w) => `<span class="pw ${w.score >= 80 ? 'ok' : w.score >= 50 ? 'mid' : 'bad'}" data-spsay="${C.esc(w.w)}" data-slow="1" title="${C.esc((w.ipa ? '[' + w.ipa + '] ' : '') + (w.issue || ''))}">${C.esc(w.w)}${w.issue ? `<small>${C.esc(w.issue)}</small>` : ''}</span>`).join(' ')}</div><div class="sub">Услышано: «${C.esc(out.heard)}»</div></div></div>${out.words.filter((w) => w.tip_ru).slice(0, 3).map((w) => `<div class="msg fix"><b>${C.esc(w.w)}:</b> ${C.esc(w.tip_ru)}</div>`).join('')}<div class="msg ai"><b>Главный совет:</b> ${C.esc(out.tip)}</div><div class="sub">Нажмите на слово, чтобы услышать его медленно.</div></div>`;
    res.insertAdjacentHTML('beforeend', `<div class="ln-caption" role="note">${C.esc(pronunciationBasis(out.kind))}</div>`);
    for (const p of out.problems) logMistake('pron:' + p, out.words.find((w) => w.score < 80)?.w || target, target, 'произношение');
    if (sc >= 85) logPractice('pron:' + snd, true);
    C.addXP(sc >= 80 ? 5 : 2); C.dayDone('pron');
  } catch (e) { res.innerHTML = `<div class="msg fix">Ошибка: ${C.esc(e.message)}</div>`; }
}

// ---------- 2. Шэдоуинг ----------
let shList = [], shI = 0;
function shSources() { return [...COURSE, ...(C.extraUnits ? C.extraUnits() : [])]; }
function shadow() {
  const units = shSources(), sel = C.S.get('shUnit', units[0].id);
  $('#spBody').innerHTML = `<div class="g card" style="gap:12px"><div class="sub">Шэдоуинг — «эхо»: слушаете фразу и сразу повторяете её, копируя ритм, ударения и интонацию. 10 минут в день заметно улучшают беглость.</div>
  <div class="row"><select class="field" id="shUnit" style="flex:1">${units.map((u) => `<option value="${u.id}" ${u.id === sel ? 'selected' : ''}>${u.e || ''} ${u.lvl} · ${C.esc(u.t)}</option>`).join('')}</select><label class="row"><input type="checkbox" id="shSame" ${C.S.get('shSame', false) ? 'checked' : ''}> одновременно с диктором (в наушниках)</label></div>
  <div class="sh-phrase" id="shPh"></div><div class="row" style="justify-content:center"><button class="btn" id="shListen">🔊 Послушать</button><button class="btn" id="shSlow">🐢 Медленно</button><button class="btn btn-primary" id="shGo">🎧 Повторить за диктором</button><button class="btn" id="shNext">Дальше →</button></div>
  <canvas id="shCv" class="sh-cv"></canvas><div id="shRes"></div></div>`;
  const load = () => { const u = units.find((x) => x.id === $('#shUnit').value) || units[0]; C.S.set('shUnit', u.id); shList = (u.phrases || []).map((p) => p); shI = 0; showPh(); };
  const showPh = () => { const p = shList[shI % shList.length]; $('#shPh').innerHTML = p ? `<b>${C.esc(p.en)}</b><small>${C.esc(p.ru || '')}</small><span class="sub">${shI % shList.length + 1} / ${shList.length}</span>` : ''; $('#shRes').innerHTML = ''; };
  $('#shUnit').onchange = load; $('#shSame').onchange = (e) => C.S.set('shSame', e.target.checked);
  $('#shListen').onclick = () => speakText(shList[shI % shList.length].en);
  $('#shSlow').onclick = () => speakText(shList[shI % shList.length].en, true);
  $('#shNext').onclick = () => { shI++; showPh(); };
  $('#shGo').onclick = () => shadowRun(shList[shI % shList.length]);
  load();
}
async function shadowRun(p) {
  const res = $('#shRes'), same = C.S.get('shSame', false);
  res.innerHTML = '<div class="sub">Готовлю эталон…</div>';
  const b = await modelAudio(p.en);
  if (!b) { res.innerHTML = '<div class="msg fix">Для шэдоуинга нужен офлайн-голос (в программе) или интернет.</div>'; return; }
  const dur = b.duration * 1000;
  let recP;
  if (same) { res.innerHTML = '<div class="msg fix">🎙 Говорите вместе с диктором!</div>'; recP = record({ fixedMs: dur + 900 }); await playBuffer(b); }
  else { res.innerHTML = '<div class="msg fix">Слушайте…</div>'; await playBuffer(b); res.innerHTML = '<div class="msg fix">🎙 Теперь вы! Повторите так же.</div>'; recP = record({ maxMs: dur * 2 + 3000 }); }
  let r; try { r = await recP; } catch { C.toast('Нет доступа к микрофону'); return; }
  if (!r.spoke) { res.innerHTML = '<div class="msg fix">Не слышу вас — попробуйте ещё раз.</div>'; return; }
  res.innerHTML = '<div class="sub">Сравниваю…</div>';
  const ea = envelope(b.getChannelData(0), b.sampleRate), eb = envelope(r.pcm, 16000);
  drawEnv($('#shCv'), ea, eb);
  const { cost } = dtw(ea, eb), ratio = eb.length / Math.max(1, ea.length);
  let rhythm = Math.round(100 * Math.max(0, Math.min(1, 1 - (cost - 0.08) / 0.3)));
  if (ratio > 1.4 || ratio < 0.7) rhythm = Math.round(rhythm * 0.75);
  let heard = '', wordsSc = null, d = [];
  try { heard = await transcribe(r); d = diffWords(p.en, heard); wordsSc = diffScore(d); } catch {}
  const total = wordsSc == null ? rhythm : Math.round(rhythm * 0.45 + wordsSc * 0.55);
  const tempo = ratio > 1.25 ? 'Вы говорите медленнее диктора — попробуйте плавнее, без пауз между словами.' : ratio < 0.8 ? 'Вы говорите быстрее — не глотайте слова.' : 'Темп близок к диктору 👍';
  res.innerHTML = `<div class="row" style="gap:16px; margin-top:10px"><div class="ring" style="--p:${total}"><b>${total}</b></div><div style="flex:1"><div><b>Ритм и интонация:</b> ${rhythm}/100 · <b>Слова:</b> ${wordsSc == null ? '—' : wordsSc + '/100'}</div><div class="sub">${tempo}</div>${d.length ? `<div style="margin-top:6px">${diffHtml(d)}</div>` : ''}</div></div>`;
  if (rhythm < 60) logMistake('pron:rhythm', heard || p.en, p.en, 'шэдоуинг'); else logPractice('pron:rhythm', true);
  C.addXP(total >= 75 ? 5 : 2); C.dayDone('shadow');
}

// ---------- 3. Диктант ----------
let D = null;
function dictSources() {
  const u = shSources();
  return u.map((x) => ({ id: x.id, t: `${x.e || ''} ${x.lvl} · ${x.t}`, list: (x.phrases || []).map((p) => p.en).concat((x.dialogue || []).map((l) => l.en)) }));
}
function dictation() {
  const src = dictSources(), sel = C.S.get('dSrc', src[0].id), sheet = sheets().find((s) => s.kind === 'dictation');
  $('#spBody').innerHTML = `<div class="g card" style="gap:12px"><div class="sub">Учитель диктует, вы пишете — на экране или <b>от руки на распечатанном бланке</b>. Каждое предложение звучит 2 раза: медленно и в обычном темпе. Потом программа сравнит и покажет ошибки.</div>
  <div class="row" style="flex-wrap:wrap"><select class="field" id="dSrc" style="flex:1">${src.map((s) => `<option value="${s.id}" ${s.id === sel ? 'selected' : ''}>${C.esc(s.t)}</option>`).join('')}</select><select class="field" id="dN" style="width:150px">${[5, 6, 8, 10].map((n) => `<option ${n === C.S.get('dN', 6) ? 'selected' : ''}>${n}</option>`).join('')}</select><span class="sub">предложений</span></div>
  <div class="row"><button class="sw ${C.S.get('dPaper', true) ? 'on' : ''}" data-dmode="paper">📄 Пишу на бумаге</button><button class="sw ${C.S.get('dPaper', true) ? '' : 'on'}" data-dmode="screen">⌨️ Печатаю на экране</button></div>
  <div class="row"><button class="btn" id="dPrint">🖨 1. Распечатать бланк</button><button class="btn btn-primary" id="dStart">▶ ${C.S.get('dPaper', true) ? '2. ' : ''}Начать диктант</button></div>
  ${sheet ? `<div class="sub">Последний бланк: лист № ${sheet.id} · ${C.esc(sheet.title)} — <a href="#" id="dPhotoLast">проверить по фото</a></div>` : ''}</div><div id="dBox"></div>`;
  $('#spBody').querySelectorAll('[data-dmode]').forEach((b) => b.onclick = () => { C.S.set('dPaper', b.dataset.dmode === 'paper'); dictation(); });
  const pick = () => { const s = src.find((x) => x.id === $('#dSrc').value) || src[0]; C.S.set('dSrc', s.id); C.S.set('dN', +$('#dN').value); return s; };
  // для бланка и диктанта — одни и те же предложения
  const prepare = () => { const s = pick(), n = +$('#dN').value; if (!D || D.src !== s.id || D.n !== n || D.started) D = { src: s.id, n, title: s.t.replace(/^\S+\s/, ''), list: shuffle(s.list).slice(0, n), id: newSid(), i: 0, typed: [] }; return D; };
  $('#dSrc').onchange = $('#dN').onchange = () => { D = null; };
  $('#dPrint').onclick = () => { const d = prepare(); printHtml(dictationDoc(d.title, d.list.length, d.id), 'Диктант ' + d.id, 'direct', { id: d.id, kind: 'dictation', title: 'Диктант: ' + d.title, items: d.list.map((t, i) => ({ n: String(i + 1), answer: t })) }); };
  $('#dStart').onclick = () => { const d = prepare(); if (C.S.get('dPaper', true) && !sheets().some((x) => x.id === d.id)) saveSheet({ id: d.id, kind: 'dictation', title: 'Диктант: ' + d.title, items: d.list.map((t, i) => ({ n: String(i + 1), answer: t })) }); runDictation(d); };
  if ($('#dPhotoLast')) $('#dPhotoLast').onclick = (e) => { e.preventDefault(); C.S.set('phSheet', sheet.id); tab = 'photo'; render(); };
}
async function runDictation(d) {
  d.started = true; const paper = C.S.get('dPaper', true), box = $('#dBox');
  let stop = false, paused = false, again = false;
  box.innerHTML = `<div class="g card dict-run"><div class="dict-num" id="dNum"></div><div class="sub" id="dSt"></div>${paper ? `<div class="sub">Пишите на бланке (лист № ${d.id}).</div>` : '<input class="field ex-input" id="dIn" placeholder="Пишите то, что слышите…" autocomplete="off" spellcheck="false">'}<div class="row" style="justify-content:center"><button class="btn" id="dRep">🔁 Повторить</button><button class="btn" id="dPause">⏸ Пауза</button><button class="btn" id="dSkip">Дальше →</button><button class="btn" id="dEnd">Завершить</button></div></div>`;
  const wait = (ms) => new Promise((res) => { const t0 = Date.now(); const iv = setInterval(() => { if (stop || again || (!paused && Date.now() - t0 > ms)) { clearInterval(iv); res(); } }, 100); });
  $('#dRep').onclick = () => { again = true; speechSynthesis.cancel(); };
  $('#dPause').onclick = () => { paused = !paused; $('#dPause').textContent = paused ? '▶ Продолжить' : '⏸ Пауза'; };
  $('#dSkip').onclick = () => { again = false; d.skip = true; };
  $('#dEnd').onclick = () => { stop = true; };
  for (d.i = 0; d.i < d.list.length && !stop; d.i++) {
    const s = d.list[d.i]; $('#dNum').textContent = `${d.i + 1} / ${d.list.length}`;
    if (!paper) { $('#dIn').value = ''; $('#dIn').focus(); }
    do {
      again = false; d.skip = false;
      $('#dSt').textContent = 'Слушайте…'; await speakText(`Number ${d.i + 1}.`); await speakText(s, true);
      $('#dSt').textContent = 'Пишите…'; await wait(2500 + s.length * 140); if (again || d.skip) continue;
      $('#dSt').textContent = 'Ещё раз…'; await speakText(s); await wait(2000 + s.length * 90);
    } while (again && !stop);
    if (!paper) d.typed[d.i] = $('#dIn').value;
  }
  if (paper) { box.innerHTML = `<div class="g card" style="gap:12px; align-items:center; text-align:center"><div style="font-size:54px">📷</div><h2>Диктант окончен!</h2><p>Сфотографируйте лист № ${d.id} (телефоном или камерой компьютера) — программа прочитает ваш почерк и покажет ошибки.</p><button class="btn btn-primary" id="dToPhoto">Проверить по фото</button></div>`; $('#dToPhoto').onclick = () => { C.S.set('phSheet', d.id); tab = 'photo'; render(); }; }
  else showDictResult(d.list, d.typed, box);
  C.dayDone('dict');
}
function showDictResult(list, got, box, notes) {
  let total = 0;
  const rows = list.map((t, i) => { const df = diffWords(t, got[i] || ''); const sc = diffScore(df); total += sc;
    for (const x of df) if (x.t === 'bad') logMistake(lev(words(x.w)[0] || '', x.got || '') <= 2 ? 'spelling' : guessCat(x.got, x.w), x.got, x.w, 'диктант'); else if (x.t === 'miss') logMistake(/^(a|an|the)$/i.test(x.w) ? 'articles' : 'listening', '', x.w, 'диктант');
    return `<div class="dict-row"><b>${i + 1}.</b><div><div>${diffHtml(df)}</div><div class="sub">Правильно: ${C.esc(t)} <button class="spk" data-spsay="${C.esc(t)}" data-slow="1" style="width:28px;height:28px;font-size:12px">🔊</button></div>${notes && notes[i] ? `<div class="sub" style="color:#FFB84D">${C.esc(notes[i])}</div>` : ''}</div><span class="pill">${sc}%</span></div>`; }).join('');
  const avg = Math.round(total / Math.max(1, list.length));
  box.innerHTML = `<div class="g card" style="gap:10px"><div class="row"><div class="ring" style="--p:${avg}"><b>${avg}</b></div><div><h3 style="margin:0">Результат диктанта</h3><div class="sub"><span class="dw ok">верно</span> <span class="dw bad"><s>ошибка</s> правильно</span> <span class="dw miss">[пропущено]</span> <span class="dw extra"><s>лишнее</s></span></div></div></div>${rows}</div>`;
  C.addXP(Math.round(avg / 10));
  return avg;
}

// ---------- 4. Проверка письменных работ по фото ----------
let img = null;
function photo() {
  const all = sheets(), sel = C.S.get('phSheet', all[0]?.id);
  $('#spBody').innerHTML = `<div class="g card" style="gap:12px"><div class="sub">Распечатайте урок, тест или бланк диктанта (раздел «Печать» или «Диктант»), выполните задания <b>ручкой на бумаге</b>, затем сфотографируйте лист.<br>📝 <b>Бланк ответов теста</b> (с чёрными квадратами по углам) проверяется сразу и <b>без интернета</b> — на любом устройстве, даже если тест печатали на другом. Рукописные листы и диктанты читает ИИ (нужен интернет).</div>
  <div class="row"><select class="field" id="phSel" style="flex:1">${all.length ? all.map((s) => `<option value="${s.id}" ${s.id === sel ? 'selected' : ''}>Лист № ${s.id} · ${C.esc(s.title)} · ${new Date(s.at).toLocaleDateString('ru-RU')}</option>`).join('') : '<option value="">Нет распечатанных листов — сначала распечатайте урок или диктант</option>'}</select></div>
  <div class="row"><label class="btn">🖼 Выбрать фото / скан<input type="file" id="phFile" accept="image/*" hidden></label><label class="btn">📷 Сфотографировать<input type="file" id="phFile2" accept="image/*" capture="environment" hidden></label><button class="btn" id="phCam">📸 Камера в окне</button><button class="btn btn-primary" id="phCheck" disabled>✔ Проверить</button></div>
  ${window.native?.scanWatch ? `<div class="row"><button class="btn" id="phScan">🖨 Папка сканера…</button><div class="sub" id="phScanSt">${C.S.get('scanDir') ? 'Слежу за папкой: ' + C.esc(C.S.get('scanDir')) + ' — новые сканы проверяются сами' : 'Выберите папку, куда сканер сохраняет сканы (JPG): новые сканы будут проверяться сразу'}</div></div>` : ''}
  <div class="ph-wrap"><video id="phVid" autoplay playsinline hidden></video><img id="phImg" hidden></div><div id="phRes"></div></div>`;
  img = null;
  const setImg = (dataUrl) => { const [h, b] = dataUrl.split(','); img = { data: b, mime: h.match(/:(.*?);/)[1] }; $('#phImg').src = dataUrl; $('#phImg').hidden = false; $('#phCheck').disabled = false; };
  setImgFn = setImg;
  const onFile = (e) => { const f = e.target.files[0]; if (!f) return; const r = new FileReader(); r.onload = () => shrink(r.result).then((d) => { setImg(d); if (e.target.id === 'phFile2') $('#phCheck').click(); }); r.readAsDataURL(f); };
  $('#phFile').onchange = onFile; $('#phFile2').onchange = onFile;
  if ($('#phScan')) $('#phScan').onclick = async () => { const d = await window.native.scanPick(); if (!d) return; C.S.set('scanDir', d); localStorage.setItem('ln_scandir', JSON.stringify(d)); await window.native.scanWatch(d); $('#phScanSt').textContent = 'Слежу за папкой: ' + d + ' — новые сканы проверяются сами'; };
  let stream = null;
  $('#phCam').onclick = async () => {
    const v = $('#phVid');
    if (stream) { const cv = document.createElement('canvas'); cv.width = v.videoWidth; cv.height = v.videoHeight; cv.getContext('2d').drawImage(v, 0, 0); stream.getTracks().forEach((t) => t.stop()); stream = null; v.hidden = true; $('#phCam').textContent = '📸 Снять камерой'; setImg(await shrink(cv.toDataURL('image/jpeg', 0.92))); return; }
    try { stream = await navigator.mediaDevices.getUserMedia({ video: { width: 1920, height: 1080 } }); v.srcObject = stream; v.hidden = false; $('#phImg').hidden = true; $('#phCam').textContent = '📸 Сделать снимок'; } catch { C.toast('Камера недоступна'); }
  };
  $('#phSel').onchange = () => C.S.set('phSheet', $('#phSel').value);
  $('#phCheck').onclick = () => checkPhoto(all.find((s) => s.id === $('#phSel').value));
}
function shrink(dataUrl) { return new Promise((res) => { const im = new Image(); im.onload = () => { const k = Math.min(1, 2000 / Math.max(im.width, im.height)); const cv = document.createElement('canvas'); cv.width = im.width * k; cv.height = im.height * k; cv.getContext('2d').drawImage(im, 0, 0, cv.width, cv.height); res(cv.toDataURL('image/jpeg', 0.88)); }; im.src = dataUrl; }); }
async function checkOmr() {
  const res = $('#phRes'); res.innerHTML = '<div class="sub">Ищу бланк ответов…</div>';
  const r = await readOmr(`data:${img.mime};base64,${img.data}`);
  let sheet = sheets().find((s) => s.id === r.id && s.kind === 'test' && s.items?.[0]?.o);
  // на другом устройстве (телефон) тест восстанавливается по коду на бланке
  if (!sheet) { const rb = rebuildSheet(r.id, r.seed, r.uh, r.key); if (rb) { sheet = rb; saveSheet(rb); } }
  if (!sheet) sheet = sheets().find((s) => s.id === r.id);
  const L = 'abcd', sc = Math.round(r.score / Math.max(1, r.key.length) * 100);
  const mark = (m) => (m === -1 ? 'пусто' : m === -2 ? 'два ответа' : L[m]);
  res.innerHTML = `<div class="g card" style="gap:8px"><div class="row"><div class="ring" style="--p:${sc}"><b>${sc}</b></div><div><h3 style="margin:0">${C.esc(sheet ? sheet.title : 'Бланк ответов')} · лист № ${C.esc(r.id)}</h3><div class="sub">Верно: ${r.score} из ${r.key.length} · проверено без интернета</div></div></div>
  ${r.key.map((k, i) => { const ok = r.marks[i] === k, it = sheet?.items?.[i]; const ex = it?.o ? (ok ? `${C.esc(it.task)} → <b>${L[k]}) ${C.esc(it.o[k])}</b>` : C.esc(explain(it, r.marks[i]))) : (it ? `${C.esc(it.task || '')} — ${C.esc(it.answer || '')}` : ''); return `<div class="dict-row"><b>${i + 1}</b><div>${ok ? `<span class="dw ok">${L[k]})</span>` : `<span class="dw bad"><s>${mark(r.marks[i])}</s> → ${L[k]})</span>`}<div class="sub" style="${ok ? '' : 'color:#FFB84D'}">${ex}</div></div><span>${ok ? '✅' : '❌'}</span></div>`; }).join('')}
  ${!sheet?.items?.[0]?.o && r.seed ? '<div class="sub">Объяснения недоступны: обновите приложение до той же версии, что и на устройстве, где печатали тест.</div>' : ''}</div>`;
  if (sheet) r.key.forEach((k, i) => { if (r.marks[i] !== k && sheet.items?.[i]) logMistake('vocabulary', mark(r.marks[i]), sheet.items[i].answer, 'лист ' + r.id); });
  C.addXP(Math.round(sc / 8)); saveResult(sheet || { id: r.id, title: 'Бланк ответов' }, sc);
}
async function checkPhoto(sheet) {
  if (!img) return;
  try { await checkOmr(); return; } catch (e) { if (!sheet || sheet.kind === 'test') { $('#phRes').innerHTML = `<div class="msg fix">${C.esc(e.message)}</div>`; if (!sheet) return; } }
  if (!sheet) return;
  const res = $('#phRes'); res.innerHTML = '<div class="sub">ИИ читает почерк и проверяет… (10–30 секунд)</div>';
  try {
    if (sheet.kind === 'dictation') {
      const r = await askImage(img, `This is a photo of a handwritten English dictation sheet (numbered lines 1-${sheet.items.length}, sheet number ${sheet.id}). Transcribe EXACTLY what the student wrote on each numbered line, letter by letter, keeping all spelling mistakes — do NOT correct anything. If a line is empty or unreadable, use "". JSON: {"sheet_number":"...","lines":["line 1 text","line 2 text",...],"handwriting_note_ru":"short note in Russian about legibility"}`);
      const got = sheet.items.map((_, i) => (r.lines || [])[i] || '');
      const box = document.createElement('div'); res.innerHTML = ''; res.appendChild(box);
      const avg = showDictResult(sheet.items.map((x) => x.answer), got, box);
      if (r.sheet_number && String(r.sheet_number).replace(/\D/g, '') && String(r.sheet_number).replace(/\D/g, '') !== sheet.id) box.insertAdjacentHTML('afterbegin', `<div class="msg fix">На фото лист № ${C.esc(r.sheet_number)}, а выбран № ${sheet.id} — проверьте выбор листа.</div>`);
      if (r.handwriting_note_ru) box.insertAdjacentHTML('beforeend', `<div class="sub">✍️ ${C.esc(r.handwriting_note_ru)}</div>`);
      saveResult(sheet, avg);
    } else {
      const r = await askImage(img, `This is a photo of a printed English worksheet (sheet number ${sheet.id}, "${sheet.title}") completed by hand by a Russian-speaking learner. Answer key (item number — task — correct answer): ${JSON.stringify(sheet.items.map((x) => [x.n, x.task, x.answer]))}.
Read the student's handwriting for every item (do not correct it), compare with the key (accept equivalent correct answers), and explain each mistake briefly in Russian. JSON: {"items":[{"n":"item number","written":"what the student wrote","ok":true/false,"correct":"correct answer","explain_ru":"short explanation if wrong","cat":"one of: articles,tenses,verb-forms,prepositions,word-order,plural,pronouns,be,modals,vocabulary,spelling"}],"score":0-100,"summary_ru":"2-3 sentences: what is good, what to repeat"}`);
      const items = r.items || [], ok = items.filter((x) => x.ok).length, sc = Math.round(r.score ?? (ok / Math.max(1, items.length) * 100));
      items.filter((x) => !x.ok).forEach((x) => logMistake(x.cat || guessCat(x.written, x.correct), x.written, x.correct, 'лист ' + sheet.id));
      res.innerHTML = `<div class="g card" style="gap:8px"><div class="row"><div class="ring" style="--p:${sc}"><b>${sc}</b></div><div><h3 style="margin:0">${C.esc(sheet.title)}</h3><div class="sub">Верно: ${ok} из ${items.length}</div></div></div><div class="msg ai">${C.esc(r.summary_ru || '')}</div>${items.map((x) => `<div class="dict-row"><b>${C.esc(x.n)}</b><div>${x.ok ? `<span class="dw ok">${C.esc(x.written)}</span>` : `<span class="dw bad"><s>${C.esc(x.written || '—')}</s> ${C.esc(x.correct)}</span><div class="sub">${C.esc(x.explain_ru || '')}</div>`}</div><span>${x.ok ? '✅' : '❌'}</span></div>`).join('')}</div>`;
      C.addXP(Math.round(sc / 8)); saveResult(sheet, sc);
    }
  } catch (e) { res.innerHTML = `<div class="msg fix">Ошибка: ${C.esc(e.message)}</div>`; }
}
function saveResult(sheet, sc) { const h = C.S.get('paperResults', []); h.unshift({ id: sheet.id, title: sheet.title, sc, at: Date.now() }); C.S.set('paperResults', h.slice(0, 100)); C.dayDone('paper'); }
export { SOUNDS };
// Прочитать фразу вслух и получить оценку (для диалогов в курсах)
export async function scoreReading(target) {
  const r = await record({ maxMs: 15000 });
  if (!r.spoke) return { score: 0, html: 'Ничего не услышал' };
  const heard = await transcribe(r), d = diffWords(target, heard), score = diffScore(d);
  if (score < 70) logMistake('pron:rhythm', heard, target, 'диалог');
  return { score, heard, html: diffHtml(d) };
}
