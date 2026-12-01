// Справочник (работает без интернета): словарь Мюллера, грамматика A1–C1, фразы с переводом
import { GRAMMAR } from './grammar.js';
import { GLOSS } from './medgloss.js';
import { COURSE } from './course.js';
let C, tab = 'dict', gSel = 'be';
const $ = (s) => C.$(s);
const has = () => !!window.native?.kbSearch;
// свой словарь: медицина и психология + все слова курсов (дополняет Мюллера)
let local = null;
const localList = () => local || (local = (() => { const m = new Map(); const add = (w, src) => { if (!w?.en || !w?.ru) return; const k = w.en.toLowerCase(); if (!m.has(k)) m.set(k, { en: w.en, ru: w.ru, src }); }; GLOSS.forEach((w) => add(w, 'медицина и психология')); [...COURSE, ...(C.extraUnits ? C.extraUnits() : [])].forEach((u) => (u.words || []).forEach((w) => add(w, u.t))); return [...m.values()]; })());
let localPh = null;
const phList = () => localPh || (localPh = (() => { const m = new Map(); [...COURSE, ...(C.extraUnits ? C.extraUnits() : [])].forEach((u) => (u.phrases || []).forEach((p) => { if (p?.en && p?.ru && !m.has(p.en)) m.set(p.en, { en: p.en, ru: p.ru, src: u.t, lvl: u.lvl, topic: !u.g && !u.deep }); })); GRAMMAR.forEach((g) => (g.ex || []).forEach(([en, ru]) => { if (!m.has(en)) m.set(en, { en, ru, src: g.t, lvl: g.lvl }); })); return [...m.values()]; })());
function phLocal(q) { q = q.toLowerCase().trim(); if (!q) return []; return phList().filter((p) => p.en.toLowerCase().includes(q) || p.ru.toLowerCase().includes(q)).slice(0, 40); }
const RU_END = /(ами|ями|ого|его|ому|ему|ой|ей|ий|ый|ая|яя|ое|ее|ые|ие|ов|ев|ам|ям|ах|ях|ом|ем|ы|и|а|я|у|ю|е|о|ь)$/;
function localSearch(q) {
  q = q.toLowerCase().trim(); if (!q) return [];
  const ru = /[а-яё]/.test(q), st = ru && q.length > 4 ? q.replace(RU_END, '') : q;
  const out = [], re = new RegExp('(^|[\\s-])' + st.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'));
  for (const x of localList()) {
    const f = (ru ? x.ru : x.en).toLowerCase(), parts = f.split(/[,;()]\s*/).map((s) => s.trim());
    let sc = parts.includes(q) ? 0 : parts.some((p) => p.startsWith(q)) ? 1 : parts.some((p) => p.startsWith(st)) ? 2 : re.test(f) ? 3 : -1;
    if (sc >= 0) out.push([sc + x.en.length / 100, x]);
  }
  return out.sort((a, b) => a[0] - b[0]).slice(0, 12).map((a) => a[1]);
}
export function initLibrary(ctx) {
  C = ctx;
  document.addEventListener('click', (e) => {
    const t = e.target.closest('[data-libtab]'); if (t) { tab = t.dataset.libtab; render(); }
    const g = e.target.closest('[data-gram]'); if (g) { gSel = g.dataset.gram; render(); }
    const w = e.target.closest('[data-dictw]'); if (w) openWord(w.dataset.dictw);
    const lw = e.target.closest('[data-locw]'); if (lw) { const [en, ru] = lw.dataset.locw.split('|'); showLocal(en, ru); }
    const pt = e.target.closest('[data-phtopic]'); if (pt) showTopic(pt.dataset.phtopic);
    const la = e.target.closest('[data-libai]'); if (la) aiTranslate(la.dataset.libai);
    const s = e.target.closest('[data-libsay]'); if (s) C.say(s.dataset.libsay);
    const a = e.target.closest('[data-libadd]'); if (a) { const [en, ru] = a.dataset.libadd.split('|'); const n = C.addWords([{ en, ru, lvl: 'словарь' }]); C.toast(n ? 'Добавлено в повторение' : 'Уже в словаре'); }
  });
}
export function onLibraryView(v) { if (v === 'library') render(); }
function render() {
  $('#libTabs').innerHTML = [['dict', '📖 Словарь'], ['gram', '🧩 Грамматика'], ['phr', '💬 Фразы']].map(([k, n]) => `<button class="sw ${k === tab ? 'on' : ''}" data-libtab="${k}">${n}</button>`).join('');
  if (window.native?.kbStats) window.native.kbStats().then((s) => { $('#libStats').textContent = `Офлайн-база: ${s.words.toLocaleString('ru')} словарных статей · ${(s.phrases + phList().length).toLocaleString('ru')} фраз с переводом · ${GRAMMAR.length} тем грамматики`; });
  else $('#libStats').textContent = `${localList().length.toLocaleString('ru')} слов · ${phList().length.toLocaleString('ru')} фраз с переводом · ${GRAMMAR.length} тем грамматики`;
  if (tab === 'gram') return gram();
  const ph = tab === 'phr';
  $('#libBody').innerHTML = `<div class="row"><input class="field" id="libQ" style="flex:1" placeholder="${ph ? 'Слово или фраза по-английски или по-русски: headache, отель, how much…' : 'Английское или русское слово: anxiety, врач, went…'}" autocomplete="off" spellcheck="false"></div><div class="lib-res" id="libRes">${ph ? topics() : '<div class="sub">Начните вводить слово.</div>'}</div>`;
  let h; $('#libQ').oninput = () => { clearTimeout(h); h = setTimeout(() => (ph ? phrases : dict)($('#libQ').value), 180); };
  $('#libQ').focus();
}
async function dict(q) {
  q = q.trim(); if (!q) return;
  const loc = localSearch(q);
  let r = has() ? await window.native.kbSearch(q, 40) : [];
  // русское слово с окончанием: пробуем основу
  if (!r.length && has() && /[а-яё]/i.test(q) && q.length > 4) r = await window.native.kbSearch(q.toLowerCase().replace(RU_END, ''), 40);
  const seen = new Set(loc.map((x) => x.en.toLowerCase())); r = r.filter((x) => !seen.has(x.en.toLowerCase()));
  const locH = loc.map((x) => `<button class="lib-item" data-locw="${C.esc(x.en)}|${C.esc(x.ru)}"><b>${C.esc(x.en)}</b> <span class="ipa">${C.esc(x.src)}</span><span>${C.esc(x.ru)}</span></button>`).join('');
  const kbH = r.map((x) => `<button class="lib-item" data-dictw="${C.esc(x.en)}"><b>${C.esc(x.en)}</b> <span class="ipa">${x.ipa ? '[' + C.esc(x.ipa) + ']' : ''}</span><span>${C.esc(x.ru || '—')}</span></button>`).join('');
  const ai = C.GEM?.ok?.() ? `<button class="btn" data-libai="${C.esc(q)}">🤖 Перевести с помощью ИИ</button>` : '';
  $('#libRes').innerHTML = locH + kbH ? locH + kbH + (ai ? `<div class="row" style="margin-top:8px">${ai}</div>` : '') : `<div class="sub">В словаре нет «${C.esc(q)}».</div>${ai ? `<div class="row" style="margin-top:8px">${ai}</div>` : '<div class="sub">Подключите ИИ в настройках, чтобы переводить любые слова.</div>'}`;
}
function showLocal(en, ru, note) {
  $('#libRes').innerHTML = `<div class="g card lib-art"><div class="row"><button class="btn" id="libBackRes">← Назад</button><h2 style="margin:0">${C.esc(en)}</h2><button class="spk" data-libsay="${C.esc(en)}">🔊</button><button class="btn" data-libadd="${C.esc(en)}|${C.esc(ru)}">+ В повторение</button></div><div class="lib-body" style="font-size:20px">${C.esc(ru)}</div>${note ? `<div class="sub">${C.esc(note)}</div>` : ''}</div>`;
  $('#libBackRes').onclick = () => dict($('#libQ').value);
}
async function aiTranslate(q) {
  $('#libRes').innerHTML = '<div class="sub">Перевожу…</div>';
  try {
    if (/[а-яё]/i.test(q)) { const r = await C.translateWordRu(q); showLocal(r.en || '?', q, r.note_ru); }
    else { const r = await C.translateWord(q, q); showLocal(r.base || q, r.ru || '?', r.note_ru); }
  } catch (e) { $('#libRes').innerHTML = '<div class="sub">Ошибка: ' + C.esc(e.message) + '</div>'; }
}
async function openWord(w) {
  const x = await window.native.kbWord(w); if (!x) return;
  const art = C.esc(x.full || '').replace(/\n/g, '<br>').replace(/(^|<br>)(\d+[.)]|[а-я]\))/g, '$1<b class="num">$2</b>');
  $('#libRes').innerHTML = `<div class="g card lib-art"><div class="row"><button class="btn" id="libBackRes">← Назад</button><h2 style="margin:0">${C.esc(x.en)}</h2><span class="ipa">${x.ipa ? '[' + C.esc(x.ipa) + ']' : ''}</span><button class="spk" data-libsay="${C.esc(x.en)}">🔊</button><button class="btn" data-libadd="${C.esc(x.en)}|${C.esc(x.ru || '')}">+ В повторение</button></div>${x.form ? `<div class="sub">${C.esc(x.form)} — форма слова ${C.esc(x.en)}</div>` : ''}<div class="lib-body">${art}</div><div class="sub" style="margin-top:8px">Словарь В. К. Мюллера (GPL)</div></div>`;
  $('#libBackRes').onclick = () => dict($('#libQ').value);
}
const phRow = (en, ru, src) => `<div class="msg ai"><span>${C.esc(en)}</span> <button class="spk" data-libsay="${C.esc(en)}" style="width:30px;height:30px;font-size:13px">🔊</button><small>${C.esc(ru)}${src ? ' · <i>' + C.esc(src) + '</i>' : ''}</small></div>`;
function topics() {
  const by = {}; phList().filter((p) => p.topic).forEach((p) => { (by[p.lvl] = by[p.lvl] || new Set()).add(p.src); });
  return '<div class="sub">Начните вводить или выберите тему:</div>' + ['A1', 'A2', 'B1', 'B2', 'C1'].filter((l) => by[l]).map((l) => `<div class="label" style="margin-top:8px">${l}</div><div class="row" style="flex-wrap:wrap;gap:6px">${[...by[l]].map((t) => `<button class="sw" data-phtopic="${C.esc(t)}">${C.esc(t)}</button>`).join('')}</div>`).join('');
}
export function showTopic(t) { const r = phList().filter((p) => p.src === t); $('#libRes').innerHTML = `<div class="row"><button class="btn" id="phBack">← Темы</button><b>${C.esc(t)}</b></div>` + r.map((p) => phRow(p.en, p.ru)).join(''); $('#phBack').onclick = () => { $('#libRes').innerHTML = topics(); }; }
async function phrases(q) {
  if (!q.trim()) { $('#libRes').innerHTML = topics(); return; }
  const loc = phLocal(q);
  let r = has() ? await window.native.kbPhrases(q.trim(), 40) : [];
  const seen = new Set(loc.map((p) => p.en)); r = r.filter(([en]) => !seen.has(en));
  const html = loc.map((p) => phRow(p.en, p.ru, p.src)).join('') + r.map(([en, ru]) => phRow(en, ru)).join('');
  $('#libRes').innerHTML = html || '<div class="sub">Фразы не найдены.</div>';
}
function gram() {
  const g = GRAMMAR.find((x) => x.id === gSel) || GRAMMAR[0];
  const lv = ['A1', 'A2', 'B1', 'B2', 'C1'];
  const list = lv.map((l) => `<div class="label" style="margin-top:8px">${l}</div>${GRAMMAR.filter((x) => x.lvl === l).map((x) => `<button class="lib-g ${x.id === g.id ? 'on' : ''}" data-gram="${x.id}">${C.esc(x.t)}</button>`).join('')}`).join('');
  const tbl = g.tbl ? `<table class="gtbl">${g.tbl.map((r, i) => `<tr>${r.map((c) => i ? `<td>${C.esc(c)}</td>` : `<th>${C.esc(c)}</th>`).join('')}</tr>`).join('')}</table>` : '';
  $('#libBody').innerHTML = `<div class="gram"><div class="gram-list">${list}</div><div class="g card gram-card"><span class="pill">${g.lvl}</span><h2>${C.esc(g.t)}</h2><div class="formula">${C.esc(g.f)}</div><p>${C.esc(g.ru)}</p>${tbl}<div class="label">ПРИМЕРЫ</div>${g.ex.map(([en, ru]) => `<div class="msg ai"><span>${C.esc(en)}</span> <button class="spk" data-libsay="${C.esc(en)}" style="width:30px;height:30px;font-size:13px">🔊</button><small>${C.esc(ru)}</small></div>`).join('')}${g.tip ? `<div class="msg fix"><b>Типичная ошибка:</b> ${C.esc(g.tip)}</div>` : ''}</div></div>`;
}
