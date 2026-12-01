// Видеоуроки: YouTube-каналы внутри программы + разбор видео ИИ (конспект, слова, тест, субтитры с переводом по клику)
let C;
const $ = (s) => C.$(s);
export const SUGGESTED = [
  ['@bbclearningenglish', 'BBC Learning English', 'Новости, грамматика, «6 Minute English»'],
  ['@EnglishwithLucy', 'English with Lucy', 'Британский английский, произношение'],
  ['@rachelsenglish', "Rachel's English", 'Американское произношение'],
  ['@SpeakEnglishWithVanessa', 'Speak English With Vanessa', 'Разговорный английский'],
  ['@LearnEnglishWithTVSeries', 'Learn English With TV Series', 'Английский по фильмам и сериалам']
];
const vid = (s) => (String(s).match(/(?:v=|youtu\.be\/|embed\/|shorts\/)([\w-]{11})/) || String(s).match(/^([\w-]{11})$/) || [])[1];

// ---------- слова по клику (общая функция: видео, чтение, конспекты) ----------
export function clickable(text) {
  return C.esc(text).replace(/&#?[a-z0-9]+;|[A-Za-z][A-Za-z'’-]*/g, (w) => (w[0] === '&' ? w : `<span class="w">${w}</span>`));
}
export function bindWords(root, getContext) {
  root.addEventListener('click', async (e) => {
    const w = e.target.closest('.w'); if (!w) return;
    e.stopPropagation();
    const word = w.textContent.replace(/[’']s$/, ''), ctx = getContext ? getContext(w) : (w.parentElement?.textContent || word);
    const pop = $('#wordPop'); const r = w.getBoundingClientRect();
    pop.hidden = false; const pw = Math.min(300, window.innerWidth - 16); pop.style.left = Math.max(8, Math.min(window.innerWidth - pw - 8, r.left)) + 'px'; pop.style.top = (r.bottom + 230 > window.innerHeight ? Math.max(8, r.top - 230) : r.bottom + 8) + 'px';
    pop.innerHTML = `<b>${C.esc(word)}</b><button class="spk" data-say="${C.esc(word)}">🔊</button><div class="sub">Перевожу…</div>`;
    C.say(word);
    const local = C.lookup(word);
    const show = (t) => {
      pop.innerHTML = `<div class="row"><b>${C.esc(t.base || word)}</b>${t.ipa ? `<span class="sub">[${C.esc(t.ipa.replace(/^\/|\/$/g, ''))}]</span>` : ''}<button class="spk" data-say="${C.esc(t.base || word)}">🔊</button></div><div class="pop-ru">${C.esc(t.ru || '')}</div>${t.note_ru ? `<div class="sub">${C.esc(t.note_ru)}</div>` : ''}<button class="btn btn-primary" id="popAdd">+ В словарь</button>`;
      $('#popAdd').onclick = () => { const n = C.addWords([{ en: t.base || word, ru: t.ru, lvl: 'видео' }]); C.toast(n ? 'Добавлено в словарь' : 'Уже есть в словаре'); pop.hidden = true; };
    };
    if (local) return show(local);
    if (!C.GEM.key && !window.native?.kbWord) { pop.querySelector('.sub').textContent = 'Нужен ключ Gemini для перевода'; return; }
    try { show(await C.translateWord(word, ctx)); } catch (err) { pop.querySelector('.sub').textContent = 'Ошибка: ' + err.message; }
  });
}

// ---------- каналы ----------
const myCh = () => C.S.get('channels', []);
function renderChannels() {
  const cur = C.S.get('curChannel', SUGGESTED[0][0]);
  const item = (h, n, d, mine) => `<button class="ch ${h === cur ? 'on' : ''}" data-ch="${C.esc(h)}"><b>${C.esc(n)}</b><small>${C.esc(d || '')}</small>${mine ? `<i data-delch="${C.esc(h)}">✕</i>` : ''}</button>`;
  $('#chList').innerHTML = `<div class="label">МОИ КАНАЛЫ</div>${myCh().map((c) => item(c.h, c.title, 'мой канал', true)).join('') || '<div class="sub">Добавьте свой канал ссылкой или @именем</div>'}<div class="label" style="margin-top:10px">РЕКОМЕНДУЮ</div>${SUGGESTED.map(([h, n, d]) => item(h, n, d)).join('')}`;
}
async function loadFeed(h) {
  C.S.set('curChannel', h); renderChannels();
  const box = $('#vidGrid');
  if (!window.native?.ytFeed) { box.innerHTML = '<div class="sub">Список видео каналов загружается в установленной программе. Здесь можно открыть видео по ссылке.</div>'; return; }
  box.innerHTML = '<div class="sub">Загружаю видео…</div>';
  try {
    const cache = C.S.get('chId', {});
    if (!cache[h]) { const r = await window.native.ytResolve(h); cache[h] = r.id; C.S.set('chId', cache); }
    const list = await window.native.ytFeed(cache[h]);
    const seen = C.S.get('videoAI', {});
    box.innerHTML = list.map((v) => `<button class="vcard" data-vid="${v.id}" data-title="${C.esc(v.title)}"><img src="https://i.ytimg.com/vi/${v.id}/mqdefault.jpg" alt=""><b>${C.esc(v.title)}</b><small>${new Date(v.published).toLocaleDateString('ru-RU')}${seen[v.id] ? ' · ✓ разобрано ИИ' : ''}</small></button>`).join('') || '<div class="sub">Видео не найдено</div>';
  } catch (e) { box.innerHTML = `<div class="sub">Не удалось загрузить канал: ${C.esc(e.message)}</div>`; }
}
async function addChannel() {
  const q = $('#chInput').value.trim(); if (!q) return;
  if (vid(q) && !/channel|@/.test(q)) { openVideo(vid(q), ''); return; }
  if (!window.native?.ytResolve) { C.toast('Добавление каналов работает в установленной программе'); return; }
  try {
    const r = await window.native.ytResolve(q);
    const h = q.match(/@[\w.-]+/)?.[0] || r.id;
    const cache = C.S.get('chId', {}); cache[h] = r.id; C.S.set('chId', cache);
    if (!myCh().some((c) => c.h === h)) C.S.set('channels', [...myCh(), { h, title: r.title }]);
    $('#chInput').value = ''; loadFeed(h);
  } catch (e) { C.toast('Канал не найден: ' + e.message); }
}

// ---------- плеер и разбор ----------
let V = null;
function openVideo(id, title) {
  V = { id, title, t: 0 };
  $('#vidBrowse').hidden = true; $('#vidWatch').hidden = false;
  $('#vidTitle').textContent = title || 'Видео';
  $('#player').innerHTML = `<iframe id="ytf" src="https://www.youtube-nocookie.com/embed/${id}?enablejsapi=1&rel=0&modestbranding=1&cc_load_policy=0" allow="autoplay; encrypted-media; picture-in-picture; fullscreen" allowfullscreen referrerpolicy="strict-origin-when-cross-origin"></iframe>`;
  $('#ytf').onload = () => post('listening');
  const cached = C.S.get('videoAI', {})[id];
  if (cached) render(cached); else $('#vidPanel').innerHTML = `<div class="sub">ИИ посмотрит видео и сделает: краткий пересказ, словарь, тест и субтитры с переводом по клику.</div><button class="btn btn-primary" id="vidAnalyze">✨ Разобрать видео с ИИ</button><div class="sub">Обычно занимает 20–60 секунд.</div>`;
  $('#vidAnalyze') && ($('#vidAnalyze').onclick = analyze);
}
function post(func, args) {
  const f = $('#ytf'); if (!f) return;
  f.contentWindow.postMessage(JSON.stringify(func === 'listening' ? { event: 'listening', id: 1 } : { event: 'command', func, args: args || [] }), '*');
}
window.addEventListener('message', (e) => {
  if (!V || !/youtube/.test(e.origin)) return;
  let d; try { d = JSON.parse(e.data); } catch { return; }
  if (d.info && typeof d.info.currentTime === 'number') { V.t = d.info.currentTime; highlight(); }
});
function highlight() {
  const rows = document.querySelectorAll('#subs .sub-line'); let cur = null;
  rows.forEach((r) => { if (+r.dataset.t <= V.t + 0.3) cur = r; });
  rows.forEach((r) => r.classList.toggle('now', r === cur));
  if (cur && $('#autoScroll')?.checked && cur !== V.lastCur) { V.lastCur = cur; cur.scrollIntoView({ block: 'center', behavior: 'smooth' }); }
}
async function analyze() {
  if (!C.GEM.key) { C.toast('Нужен ключ Gemini (Настройки)'); return; }
  $('#vidPanel').innerHTML = '<div class="sub">✨ ИИ смотрит видео и готовит урок…</div><div class="lbar"><i class="indet"></i></div>';
  try {
    const r = await C.askVideo('https://www.youtube.com/watch?v=' + V.id, `You are an English teacher. Watch this YouTube video and build a lesson for a Russian-speaking adult learner (level ${C.S.get('level', 'A2')}). JSON:
{"title_ru":"short title in Russian","level":"CEFR level of the video","summary_ru":"retelling in Russian, 5-7 sentences","key_points_ru":["3-6 main ideas in Russian"],
"vocab":[{"en":"useful word/phrase from the video","ru":"translation","example":"sentence from the video"}] (12-16 items),
"phrases":[{"en":"useful spoken phrase from the video","ru":"translation"}] (5-8 items),
"quiz":[{"q":"comprehension question in simple English","o":["4 options"],"a":0,"e_ru":"why, in Russian"}] (6 questions),
"subtitles":[{"t":start_time_in_seconds,"en":"what is said (1-2 sentences)","ru":"Russian translation"}] covering the speech of the video in order (max ~15 minutes)}`);
    if (!r || (!r.summary_ru && !r.subtitles)) throw new Error('пустой ответ');
    const all = C.S.get('videoAI', {}); all[V.id] = { ...r, vtitle: V.title, at: Date.now() };
    const keys = Object.keys(all); if (keys.length > 40) delete all[keys.sort((a, b) => all[a].at - all[b].at)[0]];
    C.S.set('videoAI', all); C.S.set('xp', C.S.get('xp', 0) + 5); C.refreshHome();
    render(all[V.id]);
  } catch (e) { $('#vidPanel').innerHTML = `<div class="sub">Не получилось разобрать видео: ${C.esc(e.message)}</div><button class="btn" id="vidAnalyze">Попробовать снова</button>`; $('#vidAnalyze').onclick = analyze; }
}
function render(r) {
  if (!V.title && r.vtitle) $('#vidTitle').textContent = r.vtitle;
  const tab = C.S.get('vidTab', 'subs');
  $('#vidPanel').innerHTML = `<div class="tabs">${[['subs', 'Субтитры'], ['sum', 'Конспект'], ['vocab', 'Слова'], ['quiz', 'Тест']].map(([k, n]) => `<button class="sw ${k === tab ? 'on' : ''}" data-vtab="${k}">${n}</button>`).join('')}<span class="tag">${C.esc(r.level || '')}</span></div><div id="vtab" class="vtab"></div>`;
  const box = $('#vtab'); const fmt = (t) => `${Math.floor(t / 60)}:${String(Math.floor(t % 60)).padStart(2, '0')}`;
  if (tab === 'subs') {
    box.innerHTML = `<label class="row sub"><input type="checkbox" id="autoScroll" checked> следовать за видео · <input type="checkbox" id="showRu" ${C.S.get('subsRu', true) ? 'checked' : ''}> перевод</label><div id="subs">${(r.subtitles || []).map((s) => `<div class="sub-line" data-t="${+s.t || 0}"><button class="ts" data-seek="${+s.t || 0}">${fmt(+s.t || 0)}</button><div><div class="en">${clickable(s.en || '')}</div><div class="ru" ${C.S.get('subsRu', true) ? '' : 'hidden'}>${C.esc(s.ru || '')}</div></div></div>`).join('')}</div>`;
    $('#showRu').onchange = (e) => { C.S.set('subsRu', e.target.checked); document.querySelectorAll('#subs .ru').forEach((x) => x.hidden = !e.target.checked); };
    bindWords($('#subs'), (w) => w.closest('.en')?.textContent);
  } else if (tab === 'sum') {
    box.innerHTML = `<h3>${C.esc(r.title_ru || '')}</h3><p>${C.esc(r.summary_ru || '')}</p><ul>${(r.key_points_ru || []).map((k) => `<li>${C.esc(k)}</li>`).join('')}</ul><div class="label">ПОЛЕЗНЫЕ ФРАЗЫ</div>${(r.phrases || []).map((p) => `<div class="msg ai"><button class="spk" data-say="${C.esc(p.en)}">🔊</button> ${clickable(p.en)}<small>${C.esc(p.ru)}</small></div>`).join('')}`;
    bindWords(box);
  } else if (tab === 'vocab') {
    box.innerHTML = `<button class="btn btn-primary" id="vocabAll">+ Все слова в словарь</button>${(r.vocab || []).map((v) => `<div class="wrow"><button class="spk" data-say="${C.esc(v.en)}">🔊</button><b>${C.esc(v.en)}</b><span class="sub">${C.esc(v.ru)}<br><i>${C.esc(v.example || '')}</i></span></div>`).join('')}`;
    $('#vocabAll').onclick = () => { const n = C.addWords((r.vocab || []).map((v) => ({ en: v.en, ru: v.ru, lvl: 'видео' }))); C.toast(`Добавлено слов: ${n}`); };
  } else if (tab === 'quiz') {
    box.innerHTML = (r.quiz || []).map((q, i) => `<div class="qz" data-qi="${i}"><b>${i + 1}. ${C.esc(q.q)}</b>${(q.o || []).map((o, k) => `<button class="opt" data-qa="${k}">${C.esc(o)}</button>`).join('')}<div class="sub qe" hidden>${C.esc(q.e_ru || '')}</div></div>`).join('') + '<div id="qzScore" class="sub"></div>';
    let score = 0, done = 0;
    box.querySelectorAll('.qz').forEach((qz) => qz.querySelectorAll('[data-qa]').forEach((b) => b.onclick = () => {
      if (qz.dataset.done) return; qz.dataset.done = 1; done++;
      const q = r.quiz[+qz.dataset.qi], ok = +b.dataset.qa === +q.a; if (ok) score++;
      b.classList.add(ok ? 'ok' : 'bad'); qz.querySelectorAll('[data-qa]')[+q.a]?.classList.add('ok'); qz.querySelector('.qe').hidden = false;
      if (done === r.quiz.length) { $('#qzScore').innerHTML = `<b>Результат: ${score} из ${done}</b> · +${score * 2} XP`; C.S.set('xp', C.S.get('xp', 0) + score * 2); C.refreshHome(); }
    }));
  }
}

export function initVideo(ctx) {
  C = ctx;
  document.addEventListener('click', (e) => {
    const d = e.target.closest('[data-delch]'); if (d) { e.stopPropagation(); C.S.set('channels', myCh().filter((c) => c.h !== d.dataset.delch)); renderChannels(); return; }
    const c = e.target.closest('[data-ch]'); if (c) loadFeed(c.dataset.ch);
    const v = e.target.closest('[data-vid]'); if (v) openVideo(v.dataset.vid, v.dataset.title);
    const t = e.target.closest('[data-vtab]'); if (t) { C.S.set('vidTab', t.dataset.vtab); render(C.S.get('videoAI', {})[V.id]); }
    const s = e.target.closest('[data-seek]'); if (s) { post('seekTo', [+s.dataset.seek, true]); post('playVideo'); }
    const sp = e.target.closest('#vidPanel [data-say], #wordPop [data-say]'); if (sp) C.say(sp.dataset.say);
    if (!e.target.closest('#wordPop') && !e.target.closest('.w')) $('#wordPop').hidden = true;
  });
  $('#chAdd').onclick = addChannel;
  $('#chInput').onkeydown = (e) => { if (e.key === 'Enter') addChannel(); };
  $('#vidBack').onclick = () => { $('#player').innerHTML = ''; V = null; $('#vidWatch').hidden = true; $('#vidBrowse').hidden = false; loadFeed(C.S.get('curChannel', SUGGESTED[0][0])); };
  $('#vidSlow').onclick = () => { V.slow = !V.slow; post('setPlaybackRate', [V.slow ? 0.75 : 1]); $('#vidSlow').classList.toggle('on', V.slow); };
}
let first = true;
export function onVideoView() { if (first) { first = false; renderChannels(); loadFeed(C.S.get('curChannel', SUGGESTED[0][0])); } }
