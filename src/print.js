// Печать: рабочие листы уроков, карточки слов, шпаргалки, тесты с ответами, словарь.
// Напрямую на принтер или в PDF (Документы/LinguaNova) — его можно открыть в PrintStudio.
import { COURSE, LEVELS } from './course.js';
let C;
const $ = (s) => C.$(s);
const shuffle = (a) => { a = [...a]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const e = (s) => String(s ?? '').replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const lvlColor = (l) => (LEVELS.find((x) => x[0] === l) || [0, 0, '#4FD1FF'])[2];
const units = () => [...COURSE, ...C.S.get('customUnits', []), ...(C.extraUnits ? C.extraUnits() : [])];
// Номер листа печатается на бумаге, а ответы сохраняются в программе — для проверки по фото
let SID = '', KEY = [], cur = null;
const newSid = () => String(1000 + Math.floor(Math.random() * 9000));
export function saveSheet(sheet) { const all = C.S.get('sheets', []).filter((x) => x.id !== sheet.id); all.unshift({ ...sheet, at: Date.now() }); C.S.set('sheets', all.slice(0, 80)); }
export function sheets() { return C.S.get('sheets', []); }
const sidTag = () => `<div style="font-size:10pt;opacity:.75">Лист № ${SID}</div>`;

const KINDS = [
  ['lesson', '📘', 'Урок', 'Рабочий лист: слова, фразы, 4 упражнения + ответы'],
  ['cards', '🃏', 'Карточки слов', '8 на листе, с обратной стороной для двусторонней печати'],
  ['cheat', '📌', 'Шпаргалка', 'Все слова и фразы темы на одной странице'],
  ['test', '📝', 'Тест', '12 вопросов + лист с ответами'],
  ['dict', '📒', 'Мой словарь', 'Таблица слов из словаря для повторения']
];

function css(col) {
  return `<style>
  @page { size: A4; margin: 12mm; }
  * { box-sizing: border-box; }
  body { font-family: 'Segoe UI', Arial, sans-serif; color: #1d2433; margin: 0; font-size: 12.5pt; }
  .band { background: linear-gradient(120deg, ${col}, ${col}88); color: #0b1020; border-radius: 14px; padding: 14px 18px; display: flex; justify-content: space-between; align-items: center; margin-bottom: 14px; }
  .band h1 { margin: 0; font-size: 21pt; } .band small { font-size: 10pt; opacity: .8; }
  h2 { font-size: 14pt; margin: 16px 0 8px; padding-left: 10px; border-left: 5px solid ${col}; }
  table { width: 100%; border-collapse: collapse; }
  td, th { border-bottom: 1px solid #dfe3ea; padding: 6px 8px; text-align: left; vertical-align: top; }
  th { font-size: 10pt; color: #6b7385; text-transform: uppercase; letter-spacing: .05em; }
  .em { font-size: 16pt; width: 34px; text-align: center; }
  .line { border-bottom: 1px solid #9aa3b5; height: 26px; }
  .two { display: grid; grid-template-columns: 1fr 1fr; gap: 6px 24px; }
  .box { border: 1.5px solid #dfe3ea; border-radius: 10px; padding: 6px 10px; }
  .bank { border: 2px dashed ${col}; border-radius: 10px; padding: 8px 12px; margin: 6px 0 10px; }
  .page { page-break-after: always; }
  .ans { color: #2a7b5f; }
  .foot { margin-top: 14px; font-size: 9pt; color: #8a92a3; text-align: right; }
  .cards { display: grid; grid-template-columns: 90mm 90mm; grid-auto-rows: 64mm; justify-content: center; }
  .cpage { height: 270mm; overflow: hidden; }
  .card.empty { border-color: #e3e6ee; }
  .card { overflow: hidden; word-break: break-word; border: 1px dashed #9aa3b5; display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 6px; padding: 8px; text-align: center; }
  .card .big { font-size: 34pt; } .card b { font-size: 20pt; } .card i { font-size: 10pt; color: #8a92a3; font-style: normal; }
  .card.back b { color: ${col}; filter: brightness(.6); }
  .q { margin: 8px 0; } .q span { display: inline-block; margin-right: 18px; }
  </style>`;
}
const doc = (title, col, body) => `<!DOCTYPE html><html><head><meta charset="utf-8"><title>${e(title)}</title>${css(col)}</head><body>${body}</body></html>`;
const band = (u, what) => `<div class="band"><div><small>LinguaNova · ${e(what)}</small><h1>${u.e || ''} ${e(u.t)}</h1></div><div style="text-align:right"><div style="font-size:26pt;font-weight:800">${e(u.lvl)}</div>${sidTag()}</div></div>`;

function lessonDoc(u) {
  const col = lvlColor(u.lvl), W = u.words, P = u.phrases;
  const m = shuffle(W.slice(0, 8)), letters = 'ABCDEFGH';
  const mixed = shuffle(m.map((w, i) => ({ ...w, L: letters[i] })));
  const scr = P.slice(0, 3).map((p) => ({ p, s: shuffle(p.en.replace(/[.!?,]/g, '').split(/\s+/)).join(' / ') }));
  const gaps = P.slice(3, 6).map((p) => { const ws = p.en.split(' '); const k = ws.reduce((b, w, i) => (w.replace(/\W/g, '').length > ws[b].replace(/\W/g, '').length ? i : b), 0); const ans = ws[k].replace(/[.!?,]/g, ''); return { p, ans, text: ws.map((w, i) => (i === k ? w.replace(ans, '________') : w)).join(' ') }; });
  const body = `<div class="page">${band(u, 'рабочий лист')}
  <h2>1. Слова</h2><table><tr><th></th><th>English</th><th>Русский</th><th>Напишите 2 раза</th></tr>${W.map((w) => `<tr><td class="em">${w.em || ''}</td><td><b>${e(w.en)}</b></td><td>${e(w.ru)}</td><td><div class="line"></div></td></tr>`).join('')}</table>
  <h2>2. Фразы</h2><table>${P.map((p) => `<tr><td><b>${e(p.en)}</b></td><td>${e(p.ru)}</td></tr>`).join('')}</table>
  <div class="foot">Имя: ____________ Дата: ____________</div></div>
  <div class="page">${band(u, 'упражнения')}
  <h2>3. Соедините слово и перевод</h2><div class="two">${m.map((w, i) => `<div class="box">${i + 1}. ${e(w.en)} — ___</div><div class="box">${mixed[i].L}) ${e(mixed[i].ru)}</div>`).join('')}</div>
  <h2>4. Переведите на английский</h2>${P.slice(0, 4).map((p, i) => `<div class="q">${i + 1}. ${e(p.ru)}</div><div class="line"></div>`).join('')}
  <h2>5. Составьте предложение</h2>${scr.map((x, i) => `<div class="q">${i + 1}. ${e(x.s)}</div><div class="line"></div>`).join('')}
  <h2>6. Вставьте пропущенное слово</h2><div class="bank">${shuffle(gaps.map((g) => g.ans)).map(e).join(' &nbsp;·&nbsp; ')}</div>${gaps.map((g, i) => `<div class="q">${i + 1}. ${e(g.text)}</div>`).join('')}
  </div>
  <div>${band(u, 'ответы')}
  <h2>3.</h2><div class="ans">${m.map((w, i) => `${i + 1}–${mixed.find((x) => x.en === w.en).L}`).join(', ')}</div>
  <h2>4.</h2>${P.slice(0, 4).map((p, i) => `<div class="ans">${i + 1}. ${e(p.en)}</div>`).join('')}
  <h2>5.</h2>${scr.map((x, i) => `<div class="ans">${i + 1}. ${e(x.p.en)}</div>`).join('')}
  <h2>6.</h2>${gaps.map((g, i) => `<div class="ans">${i + 1}. ${e(g.ans)}</div>`).join('')}</div>`;
  KEY = [...W.map((w, i) => ({ n: `1.${i + 1}`, task: `Write twice: ${w.en}`, answer: `${w.en} ${w.en}` })),
    ...m.map((w, i) => ({ n: `3.${i + 1}`, task: `Match: ${w.en}`, answer: mixed.find((x) => x.en === w.en).L })),
    ...P.slice(0, 4).map((x, i) => ({ n: `4.${i + 1}`, task: `Translate: ${x.ru}`, answer: x.en })),
    ...scr.map((x, i) => ({ n: `5.${i + 1}`, task: `Make a sentence: ${x.s}`, answer: x.p.en })),
    ...gaps.map((g, i) => ({ n: `6.${i + 1}`, task: `Fill the gap: ${g.text}`, answer: g.ans }))];
  return doc(`${u.t} — урок`, col, body);
}
function cardsDoc(list, title, col, extra = []) {
  list = list.filter(Boolean);
  // неполный лист добираем короткими фразами темы — без пустых карточек
  if (list.length % 8) { const need = 8 - (list.length % 8); list = list.concat(extra.filter((p) => p.en && p.ru && p.en.length <= 40).slice(0, need).map((p) => ({ en: p.en, ru: p.ru, em: '💬' }))); }
  const flip = C.S.get('prFlip', 'long');
  const fs = (t, a, b) => (t.length > 26 ? b : t.length > 13 ? (a + b) / 2 : a);
  const front = (w) => w ? `<div class="card"><div class="big">${w.em || '🔤'}</div><b style="font-size:${fs(w.en, 22, 13)}pt">${e(w.en)}</b><i>${e(title)}</i></div>` : '<div class="card empty"></div>';
  const backC = (w) => w ? `<div class="card back"><b style="font-size:${fs(w.ru, 22, 13)}pt">${e(w.ru)}</b><i>${e(w.en)}</i></div>` : '<div class="card empty"></div>';
  let body = '';
  for (let i = 0; i < list.length; i += 8) {
    const c = list.slice(i, i + 8); while (c.length < 8) c.push(null);
    body += `<div class="page cpage"><div class="cards">${c.map(front).join('')}</div></div>`;
    if (flip === 'none') continue;
    // обратная сторона зеркальна: по длинному краю меняются колонки, по короткому — порядок рядов
    const back = []; for (let r = 0; r < 4; r++) { const rr = flip === 'short' ? 3 - r : r; back.push(...(flip === 'short' ? [c[rr * 2], c[rr * 2 + 1]] : [c[rr * 2 + 1], c[rr * 2]])); }
    body += `<div class="page cpage"><div class="cards">${back.map(backC).join('')}</div></div>`;
  }
  return doc(title + ' — карточки', col, body);
}
function cheatDoc(u) {
  return doc(u.t + ' — шпаргалка', lvlColor(u.lvl), `${band(u, 'шпаргалка')}<h2>Слова</h2><div class="two">${u.words.map((w) => `<div>${w.em || ''} <b>${e(w.en)}</b> — ${e(w.ru)}</div>`).join('')}</div><h2>Фразы</h2><table>${u.phrases.map((p) => `<tr><td><b>${e(p.en)}</b></td><td>${e(p.ru)}</td></tr>`).join('')}</table><div class="foot">LinguaNova</div>`);
}
function testDoc(u) {
  const col = lvlColor(u.lvl), pool = units().flatMap((x) => x.words);
  const qs = shuffle(u.words).slice(0, 8).map((w, i) => { const o = shuffle([w.ru, ...shuffle(pool.filter((x) => x.ru !== w.ru)).slice(0, 3).map((x) => x.ru)]); return { q: `${e(w.en)} — это…`, o, a: o.indexOf(w.ru) }; });
  const tr = shuffle(u.phrases).slice(0, 4);
  const L = 'abcd';
  KEY = [...qs.map((q, i) => ({ n: String(i + 1), task: q.q.replace(/<[^>]+>/g, ''), answer: `${L[q.a]}) ${q.o[q.a]}` })), ...tr.map((x, i) => ({ n: String(i + 9), task: `Translate: ${x.ru}`, answer: x.en }))];
  return doc(u.t + ' — тест', col, `<div class="page">${band(u, 'тест')}<h2>Выберите перевод</h2>${qs.map((q, i) => `<div class="q"><b>${i + 1}. ${q.q}</b><br>${q.o.map((o, k) => `<span>${L[k]}) ${e(o)}</span>`).join('')}</div>`).join('')}<h2>Переведите на английский</h2>${tr.map((p, i) => `<div class="q">${i + 9}. ${e(p.ru)}</div><div class="line"></div>`).join('')}<div class="foot">Результат: ____ / 12</div></div><div>${band(u, 'ответы к тесту')}${qs.map((q, i) => `<div class="ans">${i + 1}. ${L[q.a]}) ${e(q.o[q.a])}</div>`).join('')}${tr.map((p, i) => `<div class="ans">${i + 9}. ${e(p.en)}</div>`).join('')}</div>`);
}
function dictDoc() {
  const all = Object.values(C.S.get('srs', {})).sort((a, b) => a.en.localeCompare(b.en));
  return doc('Мой словарь', '#4FD1FF', `<div class="band"><div><small>LinguaNova</small><h1>📒 Мой словарь</h1></div><div>${all.length} слов</div></div><table><tr><th></th><th>English</th><th>Русский</th><th>Тема</th></tr>${all.map((w) => `<tr><td class="em">${w.em || ''}</td><td><b>${e(w.en)}</b></td><td>${e(w.ru)}</td><td>${e(w.lvl || '')}</td></tr>`).join('')}</table>`);
}

function current() {
  SID = newSid(); KEY = [];
  const kind = C.S.get('prKind', 'lesson'), src = $('#prSrc').value;
  if (kind === 'dict') return { html: dictDoc(), name: 'Мой словарь' };
  if (src === '__srs') { const w = Object.values(C.S.get('srs', {})); return { html: cardsDoc(w, 'мой словарь', '#4FD1FF'), name: 'Карточки — мой словарь' }; }
  const u = units().find((x) => x.id === src) || COURSE[0];
  const map = { lesson: [lessonDoc, 'урок'], cards: [(x) => cardsDoc(x.words, x.t, lvlColor(x.lvl), x.phrases || []), 'карточки'], cheat: [cheatDoc, 'шпаргалка'], test: [testDoc, 'тест'] }[kind];
  const html = map[0](u);
  return { html, name: `${u.lvl} ${u.t} — ${map[1]}`, sheet: KEY.length ? { id: SID, kind, title: `${u.t} — ${map[1]}`, items: KEY } : null };
}
function renderPrint() {
  const k = C.S.get('prKind', 'lesson');
  $('#prKinds').innerHTML = KINDS.map(([id, em, n, d]) => `<button class="pk ${id === k ? 'on' : ''}" data-pk="${id}"><span>${em}</span><b>${n}</b><small>${d}</small></button>`).join('');
  const sel = $('#prSrc'), keep = sel.value;
  sel.innerHTML = (k === 'cards' ? '<option value="__srs">📒 Мои слова из словаря</option>' : '') + LEVELS.map(([l, n]) => `<optgroup label="${l} · ${n}">${units().filter((u) => u.lvl === l && !u.g).map((u) => `<option value="${u.id}">${u.e} ${e(u.t)}</option>`).join('')}</optgroup>`).join('') + [...new Set(units().filter((u) => u.g).map((u) => u.g))].map((g) => `<optgroup label="${e(g)}">${units().filter((u) => u.g === g).map((u) => `<option value="${u.id}">${u.e} ${e(u.t.replace(/^[^:]+: /, ''))} · ${u.lvl}</option>`).join('')}</optgroup>`).join('');
  if ([...sel.options].some((o) => o.value === keep)) sel.value = keep;
  sel.disabled = k === 'dict'; $('#prFlipBox').style.display = k === 'cards' ? 'flex' : 'none'; $('#prFlip').value = C.S.get('prFlip', 'long');
  preview();
}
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
  const { html, name, sheet } = cur;
  if (sheet) saveSheet(sheet);
  if (!window.native?.printPdf) { $('#prFrame').contentWindow.print(); return; }
  try {
    if (sheet) C.toast(`Лист № ${sheet.id}: после выполнения проверьте его по фото в «Речевой лаборатории»`);
    if (mode === 'direct') { await window.native.printDirect(html); }
    else { const f = await window.native.printPdf(html, name, mode === 'studio' ? 'folder' : 'file'); C.toast('PDF сохранён: ' + f); }
  } catch (err) { C.toast('Ошибка печати: ' + err.message); }
}
export function initPrint(ctx) {
  C = ctx;
  document.addEventListener('click', (ev) => { const b = ev.target.closest('[data-pk]'); if (b) { C.S.set('prKind', b.dataset.pk); renderPrint(); } });
  $('#prSrc').onchange = preview;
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
  return doc(title + ' — диктант', '#4FD1FF', `${band({ e: '✍️', t: title, lvl: 'Диктант' }, 'диктант на слух')}
  <p style="color:#6b7385">Слушайте учителя и пишите от руки. Каждое предложение звучит 2 раза. Пишите разборчиво, печатными буквами. Потом сфотографируйте лист — программа проверит ошибки.</p>
  ${Array.from({ length: n }, (_, i) => `<div style="display:flex; gap:10px; align-items:flex-end; margin:10px 0"><b style="width:28px; font-size:15pt">${i + 1}.</b><div style="flex:1"><div class="line" style="height:34px"></div><div class="line" style="height:34px"></div></div></div>`).join('')}
  <div class="foot">Имя: ____________ Дата: ____________ · Лист № ${sid}</div>`);
}
export { newSid };
// Печать рабочего листа или теста по любому модулю (курсы медицины и психологии)
export function printUnit(u, kind = 'lesson', mode = 'direct') {
  SID = newSid(); KEY = [];
  const html = kind === 'test' ? testDoc(u) : lessonDoc(u);
  return printHtml(html, `${u.t} — ${kind === 'test' ? 'тест' : 'урок'}`, mode, { id: SID, kind, title: `${u.t} — ${kind === 'test' ? 'тест' : 'урок'}`, items: KEY });
}
