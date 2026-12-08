// Печать: рабочие листы уроков, карточки слов, шпаргалки, тесты с бланком ответов (OMR), словарь.
// Цвета берутся из текущей темы приложения. Можно выбрать уровень и сразу несколько уроков.
import { COURSE, LEVELS } from './course.js';
import { omrSheet, OMR_MAX } from './omr.js';
let C;
const $ = (s) => C.$(s);
const shuffle = (a) => { a = [...a]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const e = (s) => String(s ?? '').replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const lvlColor = (l) => (LEVELS.find((x) => x[0] === l) || [0, 0, '#4FD1FF'])[2];
const units = () => [...COURSE, ...C.S.get('customUnits', []), ...(C.extraUnits ? C.extraUnits() : [])];
// Номер листа печатается на бумаге, ответы сохраняются в программе и зашиты в кодовую полосу бланка
let SID = '', KEY = [], META = {}, cur = null;
const newSid = () => String(1000 + Math.floor(Math.random() * 9000));
export function saveSheet(sheet) { const all = C.S.get('sheets', []).filter((x) => x.id !== sheet.id); all.unshift({ ...sheet, at: Date.now() }); C.S.set('sheets', all.slice(0, 80)); }
export function sheets() { return C.S.get('sheets', []); }

const KINDS = [
  ['lesson', '📘', 'Урок', 'Рабочий лист: слова, фразы, 4 упражнения + ответы'],
  ['cards', '🃏', 'Карточки слов', '8 на листе, с обратной стороной для двусторонней печати'],
  ['cheat', '📌', 'Шпаргалка', 'Все слова и фразы темы на одной странице'],
  ['test', '📝', 'Тест + бланк', '16 вопросов с вариантами и бланк ответов — телефон проверит по фото'],
  ['dict', '📒', 'Мой словарь', 'Таблица слов из словаря для повторения']
];

// ---------- оформление в цветах темы ----------
function theme() {
  const cs = getComputedStyle(document.documentElement), v = (k, d) => (cs.getPropertyValue(k) || '').trim() || d;
  return { ac: v('--ac', '#4FD1FF'), ac2: v('--ac2', '#8B7CFF'), bg: v('--bg', '#070B16') };
}
function css() {
  const t = theme();
  return `<style>
  @page { size: A4; margin: 12mm; }
  * { box-sizing: border-box; -webkit-print-color-adjust: exact; print-color-adjust: exact; }
  body { font-family: 'Segoe UI', Arial, sans-serif; color: #1b2030; margin: 0; font-size: 12.5pt; }
  .band { position: relative; overflow: hidden; background: radial-gradient(120% 160% at 100% 0%, ${t.ac2}55, transparent 55%), radial-gradient(90% 140% at 0% 100%, ${t.ac}40, transparent 60%), linear-gradient(135deg, #0b0f1c, ${t.bg} 60%, #141a2e); color: #f3f6ff; border-radius: 16px; padding: 14px 20px; display: flex; justify-content: space-between; align-items: center; margin-bottom: 14px; border: 1px solid ${t.ac}66; box-shadow: inset 0 0 0 1px #ffffff14; }
  .band h1 { margin: 2px 0 0; font-size: 21pt; letter-spacing: -.01em; }
  .band small { font-size: 9.5pt; letter-spacing: .14em; text-transform: uppercase; color: ${t.ac}; font-weight: 700; }
  .band .lv { display: inline-block; font-size: 20pt; font-weight: 900; padding: 2px 14px; border-radius: 12px; color: #0b0f1c; }
  .band .sid { font-size: 9.5pt; opacity: .75; margin-top: 4px; }
  h2 { font-size: 13.5pt; margin: 16px 0 8px; padding: 4px 12px; border-radius: 0 10px 10px 0; border-left: 5px solid ${t.ac}; background: linear-gradient(90deg, ${t.ac}22, transparent 70%); }
  table { width: 100%; border-collapse: collapse; }
  td, th { border-bottom: 1px solid #e2e5ee; padding: 6px 8px; text-align: left; vertical-align: top; }
  tr:nth-child(even) td { background: ${t.ac}0d; }
  th { font-size: 9.5pt; color: #6b7385; text-transform: uppercase; letter-spacing: .06em; }
  .em { font-size: 16pt; width: 34px; text-align: center; }
  .line { border-bottom: 1px solid #9aa3b5; height: 26px; }
  .two { display: grid; grid-template-columns: 1fr 1fr; gap: 6px 24px; }
  .box { border: 1.5px solid #e2e5ee; border-radius: 10px; padding: 6px 10px; }
  .bank { border: 2px dashed ${t.ac}; border-radius: 10px; padding: 8px 12px; margin: 6px 0 10px; background: ${t.ac}0d; }
  .page { page-break-after: always; }
  .unit + .unit { page-break-before: always; }
  .ans { color: #1b2030; padding: 2px 0; } .ans b { color: ${t.ac2}; }
  .foot { margin-top: 14px; font-size: 9pt; color: #8a92a3; text-align: right; }
  .cards { display: grid; grid-template-columns: 90mm 90mm; grid-auto-rows: 64mm; justify-content: center; }
  .cpage { height: 270mm; overflow: hidden; }
  body[data-flip=long] .bv-short, body[data-flip=short] .bv-long { display: none; }
  .card.empty { border-color: #e3e6ee; }
  .card { overflow: hidden; word-break: break-word; border: 1px dashed #9aa3b5; display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 6px; padding: 8px; text-align: center; }
  .card .big { font-size: 34pt; } .card b { font-size: 20pt; } .card i { font-size: 10pt; color: #8a92a3; font-style: normal; }
  .card.back b { color: ${t.ac2}; }
  .q { margin: 7px 0; break-inside: avoid; } .q span { display: inline-block; margin-right: 18px; }
  .sheet.lesson { height: 272mm; overflow: hidden; font-size: 10.5pt; line-height: 1.3; page-break-inside: avoid; }
  .lesson .band.sm { padding: 7px 16px; margin-bottom: 4px; border-radius: 12px; } .lesson .band.sm h1 { font-size: 15pt; margin: 0; } .lesson .band.sm .lv { font-size: 14pt; padding: 0 10px; } .lesson .band.sm small, .lesson .band.sm .sid { font-size: 8pt; margin: 0; }
  .lesson h2 { font-size: 11.5pt; margin: 9px 0 5px; padding: 2px 10px; }
  .lesson .cols { display: grid; grid-template-columns: 1fr 1fr; gap: 0 16px; }
  .lesson td, .lesson th { padding: 3px 6px; font-size: 10.5pt; } .lesson th { font-size: 7.5pt; } .lesson .em { font-size: 11pt; width: 22px; }
  .lesson .line.sm, .line.sm { height: 26px; } .lesson .q { margin: 5px 0 0; }
  .lesson .two.sm { gap: 3px 10px; } .lesson .two.sm .box { padding: 2px 7px; border-radius: 7px; font-size: 9pt; }
  .lesson .bank { padding: 4px 10px; margin: 3px 0 5px; }
  .lesson .foot { margin-top: 6px; font-size: 8pt; }
  .akey { margin-top: 8px; padding-top: 4px; border-top: 1px dashed #9aa3b5; font-size: 7pt; color: #6b7385; transform: rotate(180deg); }
  .omr { page-break-before: always; page-break-after: always; }
  </style>`;
}
const doc = (title, body) => `<!DOCTYPE html><html><head><meta charset="utf-8"><title>${e(title)}</title>${css()}</head><body data-flip="${C.S.get('prFlip', 'short') === 'long' ? 'long' : 'short'}">${body}</body></html>`;
const band = (u, what, sm) => `<div class="band${sm ? ' sm' : ''}"><div><small>LinguaNova · ${e(what)}</small><h1>${u.e || ''} ${e(u.t)}</h1></div><div style="text-align:right"><span class="lv" style="background:${lvlColor(u.lvl)}">${e(u.lvl)}</span>${SID ? `<div class="sid">Лист № ${SID}</div>` : ''}</div></div>`;

function lessonBody(u) {
  const W = u.words.slice(0, 10), P = u.phrases.slice(0, 7);
  const m = shuffle(W.slice(0, 8)), letters = 'ABCDEFGH';
  const mixed = shuffle(m.map((w, i) => ({ ...w, L: letters[i] })));
  const scr = P.slice(0, 3).map((p) => ({ p, s: shuffle(p.en.replace(/[.!?,]/g, '').split(/\s+/)).join(' / ') }));
  const gaps = P.slice(3, 6).map((p) => { const ws = p.en.split(' '); const k = ws.reduce((b, w, i) => (w.replace(/\W/g, '').length > ws[b].replace(/\W/g, '').length ? i : b), 0); const ans = ws[k].replace(/[.!?,]/g, ''); return { p, ans, text: ws.map((w, i) => (i === k ? w.replace(ans, '________') : w)).join(' ') }; });
  // Весь урок — на одном листе A4: два столбца, мелкий шрифт, ответы внизу вверх ногами
  const body = `<div class="sheet lesson">${band(u, 'рабочий лист', true)}
  <div class="cols"><div>
  <h2>1. Слова</h2><table class="cw"><tr><th></th><th>English</th><th>Русский</th><th>Напишите</th></tr>${W.map((w) => `<tr><td class="em">${w.em || ''}</td><td><b>${e(w.en)}</b></td><td>${e(w.ru)}</td><td><div class="line sm"></div></td></tr>`).join('')}</table>
  </div><div>
  <h2>2. Фразы</h2><table class="cw">${P.map((p) => `<tr><td><b>${e(p.en)}</b></td><td>${e(p.ru)}</td></tr>`).join('')}</table>
  <h2>3. Соедините слово и перевод</h2><div class="two sm">${m.map((w, i) => `<div class="box">${i + 1}. ${e(w.en)} — ___</div><div class="box">${mixed[i].L}) ${e(mixed[i].ru)}</div>`).join('')}</div>
  </div></div>
  <div class="cols"><div>
  <h2>4. Переведите на английский</h2>${P.slice(0, 3).map((p, i) => `<div class="q">${i + 1}. ${e(p.ru)}</div><div class="line sm"></div>`).join('')}
  </div><div>
  <h2>5. Составьте предложение</h2>${scr.map((x, i) => `<div class="q">${i + 1}. ${e(x.s)}</div><div class="line sm"></div>`).join('')}
  </div></div>
  <h2>6. Вставьте пропущенное слово</h2><div class="bank">${shuffle(gaps.map((g) => g.ans)).map(e).join(' &nbsp;·&nbsp; ')}</div>${gaps.map((g, i) => `<div class="q">${i + 1}. ${e(g.text)}</div>`).join('')}
  <div class="akey">Ответы: 3 — ${m.map((w, i) => `${i + 1}${mixed.find((x) => x.en === w.en).L}`).join(' ')} · 4 — ${P.slice(0, 3).map((p, i) => `${i + 1}. ${e(p.en)}`).join(' · ')} · 5 — ${scr.map((x, i) => `${i + 1}. ${e(x.p.en)}`).join(' · ')} · 6 — ${gaps.map((g, i) => `${i + 1}. ${e(g.ans)}`).join(' · ')}</div>
  <div class="foot">Имя: ____________ Дата: ____________</div></div>`;
  KEY = [...W.map((w, i) => ({ n: `1.${i + 1}`, task: `Write twice: ${w.en}`, answer: `${w.en} ${w.en}` })),
    ...m.map((w, i) => ({ n: `3.${i + 1}`, task: `Match: ${w.en}`, answer: mixed.find((x) => x.en === w.en).L })),
    ...P.slice(0, 3).map((x, i) => ({ n: `4.${i + 1}`, task: `Translate: ${x.ru}`, answer: x.en })),
    ...scr.map((x, i) => ({ n: `5.${i + 1}`, task: `Make a sentence: ${x.s}`, answer: x.p.en })),
    ...gaps.map((g, i) => ({ n: `6.${i + 1}`, task: `Fill the gap: ${g.text}`, answer: g.ans }))];
  return body;
}
function cardsBody(list, title, extra = []) {
  list = list.filter(Boolean);
  // неполный лист добираем короткими фразами темы — без пустых карточек
  if (list.length % 8) { const need = 8 - (list.length % 8); list = list.concat(extra.filter((p) => p.en && p.ru && p.en.length <= 40).slice(0, need).map((p) => ({ en: p.en, ru: p.ru, em: '💬' }))); }
  const flip = C.S.get('prFlip', 'short');
  const fs = (t, a, b) => (t.length > 26 ? b : t.length > 13 ? (a + b) / 2 : a);
  const front = (w) => w ? `<div class="card"><div class="big">${w.em || '🔤'}</div><b style="font-size:${fs(w.en, 22, 13)}pt">${e(w.en)}</b><i>${e(title)}</i></div>` : '<div class="card empty"></div>';
  const backC = (w) => w ? `<div class="card back"><b style="font-size:${fs(w.ru, 22, 13)}pt">${e(w.ru)}</b><i>${e(w.en)}</i></div>` : '<div class="card empty"></div>';
  let body = '';
  for (let i = 0; i < list.length; i += 8) {
    const c = list.slice(i, i + 8); while (c.length < 8) c.push(null);
    body += `<div class="page cpage"><div class="cards">${c.map(front).join('')}</div></div>`;
    if (flip === 'none') continue;
    // обратная сторона зеркальна лицевой. Кладём сразу ОБА варианта и показываем нужный по body[data-flip]:
    // long (переплёт по длинному краю) — меняются колонки; short (по короткому) — меняется порядок рядов
    const mk = (m) => { const b = []; for (let r = 0; r < 4; r++) { const rr = m === 'short' ? 3 - r : r; b.push(...(m === 'short' ? [c[rr * 2], c[rr * 2 + 1]] : [c[rr * 2 + 1], c[rr * 2]])); } return b.map(backC).join(''); };
    body += `<div class="page cpage"><div class="cards back-var bv-long">${mk('long')}</div><div class="cards back-var bv-short">${mk('short')}</div></div>`;
  }
  return body;
}
const cheatBody = (u) => `${band(u, 'шпаргалка')}<h2>Слова</h2><div class="two">${u.words.map((w) => `<div>${w.em || ''} <b>${e(w.en)}</b> — ${e(w.ru)}</div>`).join('')}</div><h2>Фразы</h2><table>${u.phrases.map((p) => `<tr><td><b>${e(p.en)}</b></td><td>${e(p.ru)}</td></tr>`).join('')}</table><div class="foot">LinguaNova</div>`;
// Тест: только выбор ответа — отмечается кружком в бланке. Вопросы строятся из номера варианта (seed) детерминированно,
// поэтому любое устройство (телефон, другой ПК) по коду на бланке само восстановит тест и объяснения к ошибкам.
const rng = (seed) => { let a = seed >>> 0; return () => { a = (a + 0x6D2B79F5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; };
const shufR = (r) => (a) => { a = [...a]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
export const uhash = (id) => { let h = 5381; for (const ch of String(id)) h = ((h * 33) ^ ch.charCodeAt(0)) >>> 0; return h & 0x3fff; };
const li = (l) => LEVELS.findIndex((x) => x[0] === l);
export function buildTest(u, seed) {
  const sh = shufR(rng(seed));
  // неправильные варианты — из уроков того же уровня (±1), чтобы ответ не был очевиден
  const near = units().filter((x) => !x.g && Math.abs(li(x.lvl) - li(u.lvl)) <= 1 && x.id !== u.id);
  const all = near.length > 5 ? near : units(), wpool = [...u.words, ...all.flatMap((x) => x.words)], ppool = [...(u.phrases || []), ...all.flatMap((x) => x.phrases || [])];
  const ruEn = new Map(), enRu = new Map(); wpool.forEach((x) => { if (x.ru && !ruEn.has(x.ru)) ruEn.set(x.ru, x.en); }); ppool.forEach((x) => { if (x.en && !enRu.has(x.en)) enRu.set(x.en, x.ru); });
  const wq = sh(u.words).slice(0, 10).map((w) => { const o = sh([w.ru, ...sh([...new Set(wpool.map((x) => x.ru).filter((r) => r && r !== w.ru))]).slice(0, 3)]); return { kind: 'w', src: w.en, tr: w.ru, o, a: o.indexOf(w.ru), mean: o.map((x) => ruEn.get(x) || '') }; });
  const pq = sh(u.phrases || []).slice(0, 16 - wq.length).map((p) => { const o = sh([p.en, ...sh([...new Set(ppool.map((x) => x.en).filter((x) => x && x !== p.en))]).slice(0, 3)]); return { kind: 'p', src: p.ru, tr: p.en, o, a: o.indexOf(p.en), mean: o.map((x) => enRu.get(x) || '') }; });
  return [...wq, ...pq].slice(0, OMR_MAX);
}
// объяснение к ответу: что отмечено (m: индекс, -1 пусто, -2 два кружка) и почему верно иначе
export function explain(it, m) {
  const L = 'abcd', ok = it.o[it.opt];
  const head = it.kind === 'w' ? `«${it.src}» значит «${ok}».` : `По-русски «${it.src}» — это «${ok}».`;
  if (m === -1) return `${head} Ответ не отмечен.`;
  if (m === -2) return `${head} Отмечено два кружка — нужен один.`;
  const got = it.o[m], mean = it.mean?.[m];
  return `${head} Вы выбрали ${L[m]}) «${got}»${mean ? (it.kind === 'w' ? ` — это перевод слова «${mean}».` : ` — по-русски это «${mean}».`) : '.'}${it.kind === 'w' ? '' : ' Сравните порядок слов и артикли.'}`;
}
const toItems = (qs) => qs.map((q, i) => ({ n: String(i + 1), task: q.kind === 'w' ? `${q.src} — это…` : `Как сказать: ${q.src}`, answer: `${'abcd'[q.a]}) ${q.tr}`, opt: q.a, kind: q.kind, src: q.src, o: q.o, mean: q.mean }));
// восстановить тест по коду бланка (seed + хэш урока); сверяем с ключом ответов
export function rebuildSheet(id, seed, uh, key) {
  if (!seed && !uh) return null;
  for (const u of units()) {
    if (uhash(u.id) !== uh) continue;
    const qs = buildTest(u, seed);
    if (qs.length === key.length && qs.every((q, i) => q.a === key[i])) return { id, kind: 'test', title: `${u.t} — тест`, items: toItems(qs), unit: u.id, seed };
  }
  return null;
}
function testBody(u) {
  const seed = 1 + Math.floor(Math.random() * 65534), qs = buildTest(u, seed), L = 'abcd', wq = qs.filter((q) => q.kind === 'w'), pq = qs.filter((q) => q.kind === 'p');
  KEY = toItems(qs); META = { unit: u.id, seed };
  return `<div class="page">${band(u, 'тест')}<div class="sub" style="color:#6b7385;margin-bottom:6px">Отмечайте ответы в бланке ответов (следующая страница) — закрасьте один кружок.</div>
  ${wq.length ? '<h2>Выберите перевод</h2>' : ''}${wq.map((q, i) => `<div class="q"><b>${i + 1}.</b> <b>${e(q.src)}</b> — это…<br>${q.o.map((o, k) => `<span>${L[k]}) ${e(o)}</span>`).join('')}</div>`).join('')}
  ${pq.length ? '<h2>Выберите правильную фразу</h2>' : ''}${pq.map((q, i) => `<div class="q"><b>${wq.length + i + 1}.</b> Как сказать: «${e(q.src)}»?<br>${q.o.map((o, k) => `<div style="margin-left:14px">${L[k]}) ${e(o)}</div>`).join('')}</div>`).join('')}</div>
  <div class="omr">${omrSheet({ id: SID, key: qs.map((q) => q.a), title: `${u.lvl} · ${u.t}`, accent: '#6b4fe0', seed, uh: uhash(u.id) })}</div>
  <div>${band(u, 'ответы к тесту')}<div class="two">${qs.map((q, i) => `<div class="ans">${i + 1}. <b>${L[q.a]})</b> ${e(q.o[q.a])}</div>`).join('')}</div><div class="foot">Результат: ____ / ${qs.length}</div></div>`;
}
function dictDoc() {
  const all = Object.values(C.S.get('srs', {})).sort((a, b) => a.en.localeCompare(b.en));
  return doc('Мой словарь', `<div class="band"><div><small>LinguaNova</small><h1>📒 Мой словарь</h1></div><div style="font-size:14pt;font-weight:800">${all.length} слов</div></div><table><tr><th></th><th>English</th><th>Русский</th><th>Тема</th></tr>${all.map((w) => `<tr><td class="em">${w.em || ''}</td><td><b>${e(w.en)}</b></td><td>${e(w.ru)}</td><td>${e(w.lvl || '')}</td></tr>`).join('')}</table>`);
}
const GEN = { lesson: [lessonBody, 'урок'], cards: [(x) => cardsBody(x.words, x.t, x.phrases || []), 'карточки'], cheat: [cheatBody, 'шпаргалка'], test: [testBody, 'тест'] };

// ---------- выбор уровня и уроков ----------
const track = (u) => String(u.g).split(' · ')[0];
const groups = () => [...LEVELS.map(([l, n]) => [l, `${l} · ${n} (${units().filter((u) => u.lvl === l && !u.g).length})`]), ...[...new Set(units().filter((u) => u.g).map(track))].map((g) => ['g:' + g, `${g} (${units().filter((u) => u.g && track(u) === g).length})`])];
const inLvl = (lv) => units().filter((u) => (lv.startsWith('g:') ? u.g && track(u) === lv.slice(2) : u.lvl === lv && !u.g));
const selIds = () => C.S.get('prSel', []);
function chosen() {
  const ids = selIds(), all = units(), lv = C.S.get('prLvl', 'A1');
  const list = ids.map((id) => all.find((u) => u.id === id)).filter(Boolean);
  return list.length ? list : inLvl(lv).slice(0, 1);
}
function current() {
  SID = ''; KEY = [];
  const kind = C.S.get('prKind', 'lesson'), lv = C.S.get('prLvl', 'A1');
  if (kind === 'dict') return { html: dictDoc(), name: 'Мой словарь', sheets: [] };
  if (kind === 'cards' && lv === '__srs') { const w = Object.values(C.S.get('srs', {})); return { html: doc('Карточки', cardsBody(w, 'мой словарь')), name: 'Карточки — мой словарь', sheets: [] }; }
  const list = chosen(), [fn, what] = GEN[kind], out = [], parts = [];
  for (const u of list) {
    SID = kind === 'cards' || kind === 'cheat' ? '' : newSid(); KEY = []; META = {};
    parts.push(`<section class="unit">${fn(u)}</section>`);
    if (KEY.length) out.push({ id: SID, kind, title: `${u.t} — ${what}`, items: KEY, ...META });
  }
  const name = list.length === 1 ? `${list[0].lvl} ${list[0].t} — ${what}` : `${list[0].lvl} — ${list.length} уроков — ${what}`;
  return { html: doc(name, parts.join('')), name, sheets: out };
}
function renderPrint() {
  const k = C.S.get('prKind', 'lesson');
  $('#prKinds').innerHTML = KINDS.map(([id, em, n, d]) => `<button class="pk ${id === k ? 'on' : ''}" data-pk="${id}"><span>${em}</span><b>${n}</b><small>${d}</small></button>`).join('');
  let lv = C.S.get('prLvl', 'A1');
  const opts = [...(k === 'cards' ? [['__srs', '📒 Мои слова из словаря']] : []), ...groups()];
  if (!opts.some(([v]) => v === lv)) { lv = 'A1'; C.S.set('prLvl', lv); }
  $('#prLvl').innerHTML = opts.map(([v, n]) => `<option value="${e(v)}" ${v === lv ? 'selected' : ''}>${e(n)}</option>`).join('');
  $('#prLvl').disabled = k === 'dict';
  renderList();
  $('#prFlipBox').style.display = k === 'cards' ? 'flex' : 'none'; $('#prFlip').value = C.S.get('prFlip', 'short');
  preview();
}
function renderList() {
  const k = C.S.get('prKind', 'lesson'), lv = C.S.get('prLvl', 'A1'), sel = new Set(selIds());
  const off = k === 'dict' || lv === '__srs', list = off ? [] : inLvl(lv);
  $('#prList').innerHTML = off ? '<div class="sub">Уроки не нужны для этого вида печати.</div>' : list.map((u, i) => `<button class="pr-item ${sel.has(u.id) ? 'on' : ''}" data-pru="${e(u.id)}"><span class="ck">${sel.has(u.id) ? '✓' : ''}</span><span>${u.e || ''} ${e(lv.startsWith('g:') ? u.t.replace(/^[^:]+: /, '') : u.t)}</span><small>${lv.startsWith('g:') ? e(u.lvl) : i + 1}</small></button>`).join('');
  const n = units().filter((u) => sel.has(u.id)).length;
  $('#prCount').textContent = n ? `· выбрано ${n}` : '· не выбрано — печатается первый';
}
function toggle(id) { const s = new Set(selIds()); s.has(id) ? s.delete(id) : s.add(id); C.S.set('prSel', [...s]); renderList(); preview(); }
function preview() { cur = current(); $('#prFrame').srcdoc = cur.html; }
// печать готового HTML (используется и речевой лабораторией для бланков диктанта)
export async function printHtml(html, name, mode = 'direct', sheet) {
  if (sheet) saveSheet(sheet);
  if (!window.native?.printPdf) { const f = document.createElement('iframe'); f.style.display = 'none'; f.srcdoc = html; document.body.appendChild(f); f.onload = () => { f.contentWindow.print(); setTimeout(() => f.remove(), 2000); }; return; }
  try {
    if (mode === 'direct') await window.native.printDirect(html);
    else { const f = await window.native.printPdf(html, name, mode === 'studio' ? 'folder' : 'file'); C.toast('PDF сохранён: ' + f); }
    if (sheet) C.toast(`Лист № ${sheet.id} сохранён — после выполнения проверьте его по фото`);
  } catch (err) { C.toast('Ошибка печати: ' + err.message); }
}
async function out(mode) {
  if (!cur) preview();
  const { html, name, sheets: sh } = cur;
  sh.forEach(saveSheet);
  if (!window.native?.printPdf) { $('#prFrame').contentWindow.print(); return; }
  try {
    if (sh.length) C.toast(sh.length === 1 ? `Лист № ${sh[0].id}: после выполнения проверьте его по фото в «Речевой лаборатории»` : `Листов: ${sh.length}. Проверка по фото — в «Речевой лаборатории»`);
    if (mode === 'direct') { await window.native.printDirect(html); }
    else { const f = await window.native.printPdf(html, name, mode === 'studio' ? 'folder' : 'file'); C.toast('PDF сохранён: ' + f); }
  } catch (err) { C.toast('Ошибка печати: ' + err.message); }
}
export function initPrint(ctx) {
  C = ctx;
  document.addEventListener('click', (ev) => {
    const b = ev.target.closest('[data-pk]'); if (b) { C.S.set('prKind', b.dataset.pk); renderPrint(); }
    const u = ev.target.closest('[data-pru]'); if (u) toggle(u.dataset.pru);
  });
  $('#prLvl').onchange = () => { C.S.set('prLvl', $('#prLvl').value); renderList(); preview(); };
  $('#prAll').onclick = () => { const lv = C.S.get('prLvl', 'A1'); const s = new Set(selIds()); inLvl(lv).forEach((u) => s.add(u.id)); C.S.set('prSel', [...s]); renderList(); preview(); };
  $('#prNone').onclick = () => { C.S.set('prSel', []); renderList(); preview(); };
  $('#prDirect').onclick = () => out('direct');
  $('#prPdf').onclick = () => out('pdf');
  $('#prStudio').onclick = () => out('studio');
  $('#prShuffle').onclick = preview;
  $('#prFlip').onchange = () => { C.S.set('prFlip', $('#prFlip').value); preview(); };
}
export function onPrintView() { renderPrint(); }
// Бланк диктанта: номер листа, строки для письма от руки
export function dictationDoc(title, n, sid) {
  SID = sid;
  return doc(title + ' — диктант', `${band({ e: '✍️', t: title, lvl: 'Диктант' }, 'диктант на слух')}
  <p style="color:#6b7385">Слушайте учителя и пишите от руки. Каждое предложение звучит 2 раза. Пишите разборчиво, печатными буквами. Потом сфотографируйте лист — программа проверит ошибки.</p>
  ${Array.from({ length: n }, (_, i) => `<div style="display:flex; gap:10px; align-items:flex-end; margin:10px 0"><b style="width:28px; font-size:15pt">${i + 1}.</b><div style="flex:1"><div class="line" style="height:34px"></div><div class="line" style="height:34px"></div></div></div>`).join('')}
  <div class="foot">Имя: ____________ Дата: ____________ · Лист № ${sid}</div>`);
}
export { newSid };
// Печать рабочего листа или теста по любому модулю (курсы медицины и психологии)
export function printUnit(u, kind = 'lesson', mode = 'direct') {
  SID = newSid(); KEY = []; META = {};
  const what = kind === 'test' ? 'тест' : 'урок';
  const html = doc(`${u.t} — ${what}`, kind === 'test' ? testBody(u) : lessonBody(u));
  return printHtml(html, `${u.t} — ${what}`, mode, { id: SID, kind, title: `${u.t} — ${what}`, items: KEY, ...META });
}
