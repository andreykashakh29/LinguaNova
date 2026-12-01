// Справочник (работает без интернета): словарь Мюллера, грамматика A1–C1, фразы с переводом
import { GRAMMAR } from './grammar.js';
let C, tab = 'dict', gSel = 'be';
const $ = (s) => C.$(s);
const has = () => !!window.native?.kbSearch;
export function initLibrary(ctx) {
  C = ctx;
  document.addEventListener('click', (e) => {
    const t = e.target.closest('[data-libtab]'); if (t) { tab = t.dataset.libtab; render(); }
    const g = e.target.closest('[data-gram]'); if (g) { gSel = g.dataset.gram; render(); }
    const w = e.target.closest('[data-dictw]'); if (w) openWord(w.dataset.dictw);
    const s = e.target.closest('[data-libsay]'); if (s) C.say(s.dataset.libsay);
    const a = e.target.closest('[data-libadd]'); if (a) { const [en, ru] = a.dataset.libadd.split('|'); const n = C.addWords([{ en, ru, lvl: 'словарь' }]); C.toast(n ? 'Добавлено в повторение' : 'Уже в словаре'); }
  });
}
export function onLibraryView(v) { if (v === 'library') render(); }
function render() {
  $('#libTabs').innerHTML = [['dict', '📖 Словарь'], ['gram', '🧩 Грамматика'], ['phr', '💬 Фразы']].map(([k, n]) => `<button class="sw ${k === tab ? 'on' : ''}" data-libtab="${k}">${n}</button>`).join('');
  if (window.native?.kbStats) window.native.kbStats().then((s) => { $('#libStats').textContent = `Офлайн-база: ${s.words.toLocaleString('ru')} словарных статей · ${s.phrases.toLocaleString('ru')} фраз с переводом · ${GRAMMAR.length} тем грамматики`; });
  else $('#libStats').textContent = `Грамматика: ${GRAMMAR.length} тем. Словарь и фразы работают в установленной программе (.exe).`;
  if (tab === 'gram') return gram();
  const ph = tab === 'phr';
  $('#libBody').innerHTML = `<div class="row"><input class="field" id="libQ" style="flex:1" placeholder="${ph ? 'Слово или фраза по-английски или по-русски: headache, отель, how much…' : 'Английское или русское слово: anxiety, врач, went…'}" autocomplete="off" spellcheck="false"></div><div class="lib-res" id="libRes"><div class="sub">${has() ? 'Начните вводить слово.' : 'Словарь доступен в программе для Windows.'}</div></div>`;
  let h; $('#libQ').oninput = () => { clearTimeout(h); h = setTimeout(() => (ph ? phrases : dict)($('#libQ').value), 180); };
  $('#libQ').focus();
}
async function dict(q) {
  if (!has() || !q.trim()) return;
  const r = await window.native.kbSearch(q.trim(), 40);
  $('#libRes').innerHTML = r.length ? r.map((x) => `<button class="lib-item" data-dictw="${C.esc(x.en)}"><b>${C.esc(x.en)}</b> <span class="ipa">${x.ipa ? '[' + C.esc(x.ipa) + ']' : ''}</span><span>${C.esc(x.ru || '—')}</span></button>`).join('') : '<div class="sub">Ничего не найдено</div>';
}
async function openWord(w) {
  const x = await window.native.kbWord(w); if (!x) return;
  const art = C.esc(x.full || '').replace(/\n/g, '<br>').replace(/(^|<br>)(\d+[.)]|[а-я]\))/g, '$1<b class="num">$2</b>');
  $('#libRes').innerHTML = `<div class="g card lib-art"><div class="row"><button class="btn" id="libBackRes">← Назад</button><h2 style="margin:0">${C.esc(x.en)}</h2><span class="ipa">${x.ipa ? '[' + C.esc(x.ipa) + ']' : ''}</span><button class="spk" data-libsay="${C.esc(x.en)}">🔊</button><button class="btn" data-libadd="${C.esc(x.en)}|${C.esc(x.ru || '')}">+ В повторение</button></div>${x.form ? `<div class="sub">${C.esc(x.form)} — форма слова ${C.esc(x.en)}</div>` : ''}<div class="lib-body">${art}</div><div class="sub" style="margin-top:8px">Словарь В. К. Мюллера (GPL)</div></div>`;
  $('#libBackRes').onclick = () => dict($('#libQ').value);
}
async function phrases(q) {
  if (!has() || !q.trim()) return;
  const r = await window.native.kbPhrases(q.trim(), 40);
  $('#libRes').innerHTML = r.length ? r.map(([en, ru]) => `<div class="msg ai"><span>${C.esc(en)}</span> <button class="spk" data-libsay="${C.esc(en)}" style="width:30px;height:30px;font-size:13px">🔊</button><small>${C.esc(ru)}</small></div>`).join('') : '<div class="sub">Фразы не найдены (база фраз появится после сборки программы)</div>';
}
function gram() {
  const g = GRAMMAR.find((x) => x.id === gSel) || GRAMMAR[0];
  const lv = ['A1', 'A2', 'B1', 'B2', 'C1'];
  const list = lv.map((l) => `<div class="label" style="margin-top:8px">${l}</div>${GRAMMAR.filter((x) => x.lvl === l).map((x) => `<button class="lib-g ${x.id === g.id ? 'on' : ''}" data-gram="${x.id}">${C.esc(x.t)}</button>`).join('')}`).join('');
  const tbl = g.tbl ? `<table class="gtbl">${g.tbl.map((r, i) => `<tr>${r.map((c) => i ? `<td>${C.esc(c)}</td>` : `<th>${C.esc(c)}</th>`).join('')}</tr>`).join('')}</table>` : '';
  $('#libBody').innerHTML = `<div class="gram"><div class="gram-list">${list}</div><div class="g card gram-card"><span class="pill">${g.lvl}</span><h2>${C.esc(g.t)}</h2><div class="formula">${C.esc(g.f)}</div><p>${C.esc(g.ru)}</p>${tbl}<div class="label">ПРИМЕРЫ</div>${g.ex.map(([en, ru]) => `<div class="msg ai"><span>${C.esc(en)}</span> <button class="spk" data-libsay="${C.esc(en)}" style="width:30px;height:30px;font-size:13px">🔊</button><small>${C.esc(ru)}</small></div>`).join('')}${g.tip ? `<div class="msg fix"><b>Типичная ошибка:</b> ${C.esc(g.tip)}</div>` : ''}</div></div>`;
}
