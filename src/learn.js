// Уроки в стиле Duolingo (дорожка A1 → C1, упражнения, жизни, XP) и словарь с повторением как в Anki.
import { logMistake, guessCat } from './mistakes.js';
import { COURSE, LEVELS } from './course.js';
import { BANK, BANK_TOTAL } from './wordbank.js';
import { pickNextUnit, lessonOutline, markStep, unitProgress, completeUnit, coverage, routeProgress, nextRouteStep } from './course-path.js';
import { claimXp } from './day-plan.js';
import * as SR from './srs.js';
import { countEvent, lsStore, pronunciationBasis } from './insights.js';
import { effectiveLevel } from './profile.js';

let C; // контекст приложения: { $, S, toast, esc, say, recordOnce, GEM, ask, askJSON, refreshHome, go, mkFace }
const $ = (s) => C.$(s);
const shuffle = (a) => { a = [...a]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const pick = (a, n) => shuffle(a).slice(0, n);
const norm = (s) => String(s).toLowerCase().replace(/[’`]/g, "'").replace(/[^a-z0-9' ]/g, ' ').replace(/\s+/g, ' ').trim();
const DAY = 864e5, MIN = 6e4;

// ---------- данные ----------
const allUnits = () => [...COURSE, ...C.S.get('customUnits', [])];
const prog = () => C.S.get('prog', {});
function unitUnlocked(u, i, list) {
  return true; // все уроки открыты
  if (i === 0) return true;
  const p = prog();
  if (p[list[i - 1].id] > 0 || p[u.id] > 0) return true;
  const lvl = (C.S.get('level', '') || '').slice(0, 2); // тест уровня открывает разделы
  const order = LEVELS.map((l) => l[0]);
  return order.indexOf(u.lvl) >= 0 && order.indexOf(u.lvl) < order.indexOf(lvl);
}

// ---------- жизни ----------
function hearts() {
  let h = C.S.get('hearts', { n: 5, t: Date.now() });
  const gain = Math.floor((Date.now() - h.t) / (3 * MIN));
  if (gain > 0 && h.n < 5) h = { n: Math.min(5, h.n + gain), t: Date.now() };
  if (h.n >= 5) h.t = Date.now();
  C.S.set('hearts', h); return h;
}
const setHearts = (n) => C.S.set('hearts', { n, t: hearts().n >= 5 ? Date.now() : C.S.get('hearts').t });

// ---------- звуки ----------
let actx;
function beep(ok) {
  try {
    actx = actx || new AudioContext();
    const notes = ok ? [660, 880] : [220, 160];
    notes.forEach((f, i) => { const o = actx.createOscillator(), g = actx.createGain(); o.type = ok ? 'sine' : 'square'; o.frequency.value = f; g.gain.setValueAtTime(0.0001, actx.currentTime + i * 0.12); g.gain.exponentialRampToValueAtTime(ok ? 0.18 : 0.06, actx.currentTime + i * 0.12 + 0.02); g.gain.exponentialRampToValueAtTime(0.0001, actx.currentTime + i * 0.12 + 0.22); o.connect(g).connect(actx.destination); o.start(actx.currentTime + i * 0.12); o.stop(actx.currentTime + i * 0.12 + 0.25); });
  } catch {}
}

// ================= ДОРОЖКА =================
const lvlOpen = {};
function renderCoursePath(list) {
  const box = $('#coursePath'); if (!box) return;
  const cov = coverage(list), rp = routeProgress(C.S, list), nx = nextRouteStep(C.S, list), nu = nx && list.find((u) => u.id === nx.unitId);
  const done = rp.reduce((s, g) => s + g.done, 0), total = rp.reduce((s, g) => s + g.total, 0);
  box.innerHTML = `<div class="ln-panel"><div class="ln-kicker">ПУТЬ A1 → C2</div><h2 class="ln-title">Маршрут A2: ${done} из ${total} уроков</h2>
    <progress class="ln-meter" max="${total || 1}" value="${done}" aria-label="Прогресс маршрута A2"></progress>
    ${nu ? `<p class="ln-caption">Следующий шаг: <b>${C.esc(nu.t)}</b> — тема «${C.esc(nx.group)}».</p><button type="button" class="btn btn-primary" id="pathNext">Продолжить: ${C.esc(nu.t)}</button>` : '<p class="ln-caption">Маршрут A2 пройден. Повторяйте уроки или переходите к B1.</p>'}
    <ul class="ln-step-list">${rp.map((g) => `<li class="ln-step"><span><b>${C.esc(g.t)}</b><br><span class="ln-caption">${C.esc(g.goal)}</span></span><span class="ln-pill">${g.done}/${g.total}</span></li>`).join('')}</ul>
    <div class="ln-kicker">РЕАЛЬНОЕ ПОКРЫТИЕ КУРСА</div>
    <ul class="ln-step-list">${cov.map((c) => `<li class="ln-step"><span><b>${c.lvl}</b> <span class="ln-caption">${c.units ? c.units + ' уроков · ' + c.words + ' слов · ' + c.phrases + ' фраз' : ''} ${C.esc(c.note)}</span></span></li>`).join('')}</ul></div>`;
  const b = box.querySelector('#pathNext'); if (b && nu) b.onclick = () => startLesson(nu.id);
}
function renderPath() {
  const list = allUnits(), p = prog(), h = hearts();
  renderCoursePath(list);
  $('#pathStats').innerHTML = `<span class="pill">❤️ ${h.n}</span><span class="pill">⚡ ${C.S.get('xp', 0)} XP</span><span class="pill">📚 ${dueCards().length} слов к повторению</span>`;
  let html = '';
  const cur = list.find((u, i) => unitUnlocked(u, i, list) && !(p[u.id] > 0));
  for (const [lvl, name, col] of LEVELS) {
    const units = list.filter((u) => u.lvl === lvl), dn = units.filter((u) => p[u.id] > 0).length;
    html += `<details class="lvl-grp" style="--lc:${col}" data-lvl="${lvl}" ${(cur ? cur.lvl === lvl : lvl === 'A1') || lvlOpen[lvl] ? 'open' : ''}><summary class="lvl-head"><b>${lvl}</b><span>${name}</span><small>${dn} / ${units.length}</small><span class="lvl-bar"><i style="width:${units.length ? Math.round(dn / units.length * 100) : 0}%"></i></span><button class="btn mini-btn" data-ailesson="${lvl}">✨ ИИ</button></summary>`;
    for (let b0 = 0; b0 < units.length; b0 += 10) {
      const blk = units.slice(b0, b0 + 10), bd = blk.filter((u) => p[u.id] > 0).length;
      html += `<div class="blk-head"><span>Блок ${b0 / 10 + 1}</span><small>${bd} / ${blk.length}</small></div><div class="tiles">`;
      blk.forEach((u) => {
        const i = list.indexOf(u), open = unitUnlocked(u, i, list), cr = p[u.id] || 0;
        html += `<button class="tile ${open ? '' : 'locked'} ${cr >= 3 ? 'gold' : cr ? 'done' : ''} ${cur && cur.id === u.id ? 'now' : ''}" data-unit="${u.id}" ${open ? '' : 'disabled'} title="${C.esc(u.t)}"><span class="te">${open ? u.e : '🔒'}</span><span class="tt">${C.esc(u.t)}</span>${cr ? `<i>${'👑'.repeat(Math.min(cr, 3))}</i>` : ''}</button>`;
      });
      html += '</div>';
    }
    html += '</details>';
  }
  $('#pathBox').innerHTML = html;
  $('#pathBox').querySelectorAll('.lvl-grp').forEach((d) => { d.ontoggle = () => { lvlOpen[d.dataset.lvl] = d.open; }; const b = d.querySelector('[data-ailesson]'); if (b) b.addEventListener('click', (e) => e.preventDefault()); });
}

// ================= УРОК =================
let L = null; // состояние текущего урока
function buildExercises(u) {
  const others = (u.deep && C.extraUnits ? C.extraUnits() : allUnits()).filter((x) => x.id !== u.id && Math.abs(LEVELS.findIndex((l) => l[0] === x.lvl) - LEVELS.findIndex((l) => l[0] === u.lvl)) <= 1);
  const pool = others.flatMap((x) => x.words);
  const W = shuffle(u.words), P = shuffle(u.phrases);
  const wrongRu = (w) => pick([...u.words, ...pool].filter((x) => x.ru !== w.ru), 3).map((x) => x.ru);
  const wrongEn = (w) => pick([...u.words, ...pool].filter((x) => x.en !== w.en), 3);
  const ex = [];
  ex.push({ type: 'match', pairs: pick(u.words, 5) });
  W.slice(0, 2).forEach((w) => ex.push({ type: 'pickRu', w, opts: shuffle([w.ru, ...wrongRu(w)]) }));
  W.slice(2, 4).forEach((w) => ex.push(w.em ? { type: 'cards', w, opts: shuffle([w, ...wrongEn(w).slice(0, 2)]) } : { type: 'pickRu', w, opts: shuffle([w.ru, ...wrongRu(w)]) }));
  P.slice(0, 2).forEach((p) => ex.push({ type: 'tiles', p }));
  const M = C.modes ? C.modes() : {};
  P.slice(2, 4).forEach((p) => ex.push({ type: M.noListen ? 'tiles' : 'listen', p }));
  W.slice(4, 6).forEach((w) => ex.push(M.noType ? { type: 'cards', w, opts: shuffle([w, ...wrongEn(w).slice(0, 3)]) } : { type: 'type', w }));
  if (C.GEM.ok() && !M.noSpeak) ex.push({ type: 'speak', p: P[4] || P[0] });
  ex.push({ type: 'tiles', p: P[5] || P[1] });
  const first = ex.shift();
  return [first, ...shuffle(ex)];
}
function startLesson(id) {
  const u = [...allUnits(), ...(C.extraUnits ? C.extraUnits() : [])].find((x) => x.id === id); if (!u) return;
  if (hearts().n <= 0) { C.toast('Жизни закончились — повторите слова в Словаре или подождите 3 минуты'); return; }
  L = { u, ex: buildExercises(u), i: 0, total: 0, ok: 0, xp: 0, combo: 0, t0: Date.now(), wrongOnce: new Set() };
  L.total = L.ex.length;
  C.go('lesson');
  if (!L.face && C.mkFace) L.face = C.mkFace($('#lessonFace'));
  const up = unitProgress(C.S, u.id);
  if (up.resume === 'practice' || up.resume === 'talk') showEx(); else showIntro();
}
// Шаги занятия: цель → краткое объяснение (рус.) → примеры с переводом → практика → разговор → итоги.
function showIntro() {
  const o = lessonOutline(L.u), box = $('#exBox'), foot = $('#exFoot'); markStep(C.S, L.u.id, 'goal');
  head();
  box.innerHTML = `<div class="ln-studio"><div class="ln-kicker">ЦЕЛЬ УРОКА · ${C.esc(L.u.lvl)}</div><h2 class="ln-title">${C.esc(o.title)}</h2><p class="ln-caption">${C.esc(o.goal)}</p>
    <div class="ln-panel"><div class="ln-kicker">ОБЪЯСНЕНИЕ</div><p class="ln-caption">${C.esc(o.explain)}</p></div>
    <div class="ln-panel"><div class="ln-kicker">ПРИМЕРЫ</div><ul class="ln-step-list">${o.examples.map((e) => `<li class="ln-step"><span><b>${C.esc(e.en)}</b><br><span class="ln-caption">${C.esc(e.ru)}</span></span><button type="button" class="spk" data-say="${C.esc(e.en)}" aria-label="Озвучить">🔊</button><button type="button" class="btn" data-addph="${C.esc(e.en)}|${C.esc(e.ru)}">В словарь</button></li>`).join('')}</ul></div>
    <p class="ln-caption">Дальше — ${o.practiceCount}+ заданий практики, затем применение в разговоре и итоги.</p></div>`;
  box.querySelectorAll('[data-say]').forEach((b) => b.onclick = () => C.say(b.dataset.say));
  box.querySelectorAll('[data-addph]').forEach((b) => b.onclick = () => { const [en, ru] = b.dataset.addph.split('|'); const n = addWords([{ en, ru, lvl: L.u.lvl }]); b.disabled = true; b.textContent = n ? 'Добавлено' : 'Уже есть'; });
  foot.className = 'ex-foot'; foot.innerHTML = '<span></span><button type="button" class="btn btn-primary" id="introGo">Начать практику</button>';
  $('#introGo').onclick = () => { markStep(C.S, L.u.id, 'explain'); markStep(C.S, L.u.id, 'examples'); showEx(); };
}

function head() {
  const done = L.i / L.ex.length;
  $('#lessonBar').style.width = Math.round(done * 100) + '%';
  $('#lessonHearts').textContent = '❤️ ' + hearts().n;
  $('#lessonCombo').textContent = L.combo >= 3 ? `🔥 ${L.combo} подряд` : '';
}
function showEx() {
  head();
  const e = L.ex[L.i];
  if (!e) return finishLesson();
  L.answer = null; L.cur = e;
  const box = $('#exBox'), foot = $('#exFoot');
  foot.className = 'ex-foot'; foot.innerHTML = `<button class="btn" id="exSkip">Пропустить</button><button class="btn btn-primary" id="exCheck" disabled>Проверить</button>`;
  $('#exSkip').onclick = () => check(true);
  $('#exCheck').onclick = () => check(false);
  const enable = (v = true) => { $('#exCheck').disabled = !v; };
  const spk = (t, slow) => `<button class="spk" data-say="${C.esc(t)}" ${slow ? 'data-slow="1"' : ''}>${slow ? '🐢' : '🔊'}</button>`;
  if (e.type === 'pickRu') {
    box.innerHTML = `<div class="ex-q">Как переводится слово?</div><div class="ex-word">${spk(e.w.en)}<b>${C.esc(e.w.en)}</b></div><div class="opts">${e.opts.map((o, k) => `<button class="opt" data-o="${C.esc(o)}"><kbd>${k + 1}</kbd>${C.esc(o)}</button>`).join('')}</div>`;
    C.say(e.w.en);
    box.querySelectorAll('.opt').forEach((b) => b.onclick = () => { box.querySelectorAll('.opt').forEach((x) => x.classList.remove('sel')); b.classList.add('sel'); L.answer = b.dataset.o; enable(); });
  } else if (e.type === 'cards') {
    box.innerHTML = `<div class="ex-q">Выберите слово: «${C.esc(e.w.ru)}»</div><div class="cards">${e.opts.map((o) => `<button class="wcard" data-o="${C.esc(o.en)}"><span>${o.em || '🔤'}</span><b>${C.esc(o.en)}</b></button>`).join('')}</div>`;
    box.querySelectorAll('.wcard').forEach((b) => b.onclick = () => { box.querySelectorAll('.wcard').forEach((x) => x.classList.remove('sel')); b.classList.add('sel'); L.answer = b.dataset.o; C.say(b.dataset.o); enable(); });
  } else if (e.type === 'tiles' || e.type === 'listen') {
    const words = e.p.en.replace(/[.!?,]/g, '').split(/\s+/);
    const extra = pick(allUnits().flatMap((u) => u.phrases).flatMap((p) => p.en.replace(/[.!?,]/g, '').split(/\s+/)).filter((w) => !words.includes(w) && w.length > 2), 3);
    const tiles = shuffle([...words, ...extra]);
    box.innerHTML = e.type === 'tiles'
      ? `<div class="ex-q">Переведите на английский</div><div class="ex-ru">${C.esc(e.p.ru)}</div>`
      : `<div class="ex-q">Соберите то, что услышали</div><div class="ex-word big-spk">${spk(e.p.en)}${spk(e.p.en, true)}</div>`;
    box.innerHTML += `<div class="answer-line" id="ansLine"></div><div class="tiles" id="tilePool">${tiles.map((t, k) => `<button class="tile" data-k="${k}">${C.esc(t)}</button>`).join('')}</div>`;
    if (e.type === 'listen') C.say(e.p.en);
    peek(box, e.p.en, e.p.ru);
    const line = $('#ansLine'); const chosen = [];
    const sync = () => { line.innerHTML = chosen.map((k) => `<button class="tile in" data-k="${k}">${C.esc(tiles[k])}</button>`).join(''); box.querySelectorAll('#tilePool .tile').forEach((b) => b.classList.toggle('used', chosen.includes(+b.dataset.k))); L.answer = chosen.map((k) => tiles[k]).join(' '); enable(chosen.length > 0); };
    box.onclick = (ev) => { const t = ev.target.closest('.tile'); if (!t) return; const k = +t.dataset.k; const i = chosen.indexOf(k); if (t.classList.contains('in')) chosen.splice(i, 1); else if (i < 0) { chosen.push(k); C.say(tiles[k]); } sync(); };
  } else if (e.type === 'type') {
    box.innerHTML = `<div class="ex-q">Напишите по-английски</div><div class="ex-ru">${e.w.em || ''} ${C.esc(e.w.ru)}</div><input class="field ex-input" id="exInput" placeholder="Введите слово…" autocomplete="off" spellcheck="false">`;
    peek(box, e.w.en, e.w.ru);
    const inp = $('#exInput'); inp.focus();
    inp.oninput = () => { L.answer = inp.value; enable(inp.value.trim().length > 0); };
    inp.onkeydown = (ev) => { if (ev.key === 'Enter' && !$('#exCheck').disabled) check(false); };
  } else if (e.type === 'match') {
    const left = shuffle(e.pairs), right = shuffle(e.pairs);
    box.innerHTML = `<div class="ex-q">Соедините пары</div><div class="match"><div>${left.map((p) => `<button class="mt" data-en="${C.esc(p.en)}">${C.esc(p.en)}</button>`).join('')}</div><div>${right.map((p) => `<button class="mt" data-ru="${C.esc(p.en)}">${C.esc(p.ru)}</button>`).join('')}</div></div>`;
    let sel = null, left2 = e.pairs.length, mistakes = 0;
    box.querySelectorAll('.mt').forEach((b) => b.onclick = () => {
      if (b.classList.contains('ok')) return;
      if (b.dataset.en) C.say(b.dataset.en);
      if (!sel || (sel.dataset.en && b.dataset.en) || (sel.dataset.ru && b.dataset.ru)) { box.querySelectorAll('.mt').forEach((x) => x.classList.remove('sel')); sel = b; b.classList.add('sel'); return; }
      const a = sel.dataset.en || sel.dataset.ru, c = b.dataset.en || b.dataset.ru;
      if (a === c) { [sel, b].forEach((x) => { x.classList.remove('sel'); x.classList.add('ok'); }); beep(true); if (--left2 === 0) { L.answer = mistakes ? 'match-err' : 'match-ok'; enable(); setTimeout(() => check(false), 350); } }
      else { mistakes++; [sel, b].forEach((x) => { x.classList.add('bad'); setTimeout(() => x.classList.remove('bad', 'sel'), 500); }); beep(false); }
      sel = null;
    });
  } else if (e.type === 'speak') {
    box.innerHTML = `<div class="ex-q">Произнесите вслух</div><div class="ex-word">${spk(e.p.en)}${spk(e.p.en, true)}<b>${C.esc(e.p.en)}</b></div><div class="ex-ru small">${C.esc(e.p.ru)}</div><button class="mic big-mic" id="exMic"><svg viewBox="0 0 24 24" width="34" height="34" fill="none" stroke="currentColor" stroke-width="2"><rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5 11a7 7 0 0 0 14 0M12 18v3"/></svg></button><div class="sub" id="exSpeakSt">Нажмите и прочитайте фразу</div>`;
    $('#exSkip').textContent = 'Не могу говорить';
    $('#exMic').onclick = async () => {
      $('#exMic').classList.add('on'); $('#exSpeakSt').textContent = 'Слушаю…';
      const inp = await C.recordOnce('en-US'); $('#exMic').classList.remove('on');
      if (!inp) { $('#exSpeakSt').textContent = 'Не услышал — попробуйте ещё раз'; return; }
      $('#exSpeakSt').textContent = 'Оцениваю произношение…';
      try {
        let r;
        if (inp.text) { const q = scoreLocal(e.p.en, inp.text); r = { heard: inp.text, score: q.score, tip_ru: q.score >= 85 ? 'Отлично, произношение понятное!' : q.score >= 60 ? 'Почти получилось. Повторите слова: ' + q.bad.join(', ') : 'Попробуйте ещё раз, медленнее. Трудные слова: ' + q.bad.join(', ') }; }
        else r = await C.ask({ system: 'You are a strict but kind English pronunciation coach for a Russian speaker. Return ONLY JSON {"heard":"...","score":0-100,"tip_ru":"one short tip in Russian"}. Score how well the audio (or the speech-recognition transcript) matches the target phrase in words and pronunciation. A transcript that matches the target well means clear pronunciation.', history: [], text: 'Target phrase: "' + e.p.en + '"' + (inp.text ? '\nRecognised speech: "' + inp.text + '"' : ''), audio: inp.audio });
        const sc = Math.round(+r.score || 0);
        $('#exSpeakSt').innerHTML = `Услышал: «${C.esc(r.heard || '')}» — <b>${sc}/100</b><br>${C.esc(r.tip_ru || '')}<br><small>${C.esc(pronunciationBasis(inp.text ? 'text-match' : 'ai-audio'))}</small>`;
        L.answer = sc >= 60 ? 'speak-ok' : 'speak-low'; L.speakTip = r.tip_ru; enable();
      } catch (err) { $('#exSpeakSt').textContent = 'Ошибка: ' + err.message; }
    };
  }
  box.querySelectorAll('[data-say]').forEach((b) => b.onclick = (ev) => { ev.stopPropagation(); C.say(b.dataset.say, !!b.dataset.slow); });
}
// Локальная оценка произношения по распознанному тексту: слова цели ищем в услышанном (с допуском на небольшие отличия)
function scoreLocal(target, heard) {
  const tok = (s) => String(s).toLowerCase().replace(/[’']/g, "'").replace(/[^a-z0-9' ]+/g, ' ').split(/\s+/).filter(Boolean);
  const T = tok(target), H = tok(heard); if (!T.length) return 0; if (!H.length) return 0;
  const sim = (a, b) => 1 - lev(a, b) / Math.max(a.length, b.length, 1);
  let sum = 0; const bad = []; const used = new Set();
  T.forEach((w) => { let best = 0, bi = -1; H.forEach((h, i) => { if (used.has(i)) return; const s = sim(w, h); if (s > best) { best = s; bi = i; } }); if (best >= 0.6) used.add(bi); const v = best >= 0.85 ? 1 : best >= 0.6 ? best : 0; sum += v; if (v < 0.85) bad.push(w); });
  const extra = Math.max(0, H.length - T.length) * 0.05;
  return { score: Math.max(0, Math.round((sum / T.length - extra) * 100)), bad };
}
// Подсказка: нажмите на слово/задание — увидите английский вариант и перевод (если забыли)
function peek(box, en, ru) {
  const d = document.createElement('div'); d.className = 'peek'; d.innerHTML = '👁 Нажмите, чтобы подсмотреть ответ';
  d.onclick = () => { d.classList.add('open'); d.innerHTML = `<b>${C.esc(en)}</b> — ${C.esc(ru)}`; C.say(en); };
  const q = box.querySelector('.ex-ru, .ex-word'); (q || box.firstChild).after(d);
}
function lev(a, b) { const d = Array.from({ length: a.length + 1 }, (_, i) => [i]); for (let j = 1; j <= b.length; j++) d[0][j] = j; for (let i = 1; i <= a.length; i++) for (let j = 1; j <= b.length; j++) d[i][j] = Math.min(d[i - 1][j] + 1, d[i][j - 1] + 1, d[i - 1][j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1)); return d[a.length][b.length]; }
function check(skip) {
  const e = L.cur; let ok = false, right = '', note = '';
  if (!skip) {
    if (e.type === 'pickRu') { ok = L.answer === e.w.ru; right = e.w.ru; }
    else if (e.type === 'cards') { ok = L.answer === e.w.en; right = e.w.en; }
    else if (e.type === 'tiles' || e.type === 'listen') { ok = norm(L.answer) === norm(e.p.en); right = e.p.en; }
    else if (e.type === 'type') { const a = norm(L.answer), b = norm(e.w.en); ok = a === b || (b.length > 4 && lev(a, b) <= 1); if (ok && a !== b) note = 'Опечатка: правильно «' + e.w.en + '»'; right = e.w.en; }
    else if (e.type === 'match') { ok = true; if (L.answer === 'match-err') note = 'Были ошибки, но вы справились'; }
    else if (e.type === 'speak') { ok = L.answer === 'speak-ok'; right = e.p.en; note = L.speakTip || ''; }
  } else { right = e.w ? e.w.en : e.p ? e.p.en : ''; }
  if (skip && e.type === 'speak') { L.ex.splice(L.i, 1); return showEx(); }
  const foot = $('#exFoot');
  if (!skip) countEvent(lsStore, 'exercise');
  if (ok) {
    L.ok++; L.combo++; L.xp += 2 + (L.combo >= 5 ? 1 : 0); beep(true);
    if (L.face) L.face.react('correct');
    const praise = ['Отлично!', 'Верно!', 'Супер!', 'Так держать!', 'Великолепно!'][Math.floor(Math.random() * 5)];
    foot.className = 'ex-foot ok'; foot.innerHTML = `<div><b>✓ ${praise}</b>${note ? `<small>${C.esc(note)}</small>` : ''}</div><button class="btn btn-ok" id="exNext">Далее</button>`;
  } else {
    L.combo = 0; beep(false);
    if (!skip && right && e.type !== 'match') logMistake(e.type === 'type' ? 'spelling' : e.type === 'listen' ? 'listening' : e.type === 'tiles' ? guessCat(L.answer, right) === 'vocabulary' ? 'word-order' : guessCat(L.answer, right) : 'vocabulary', String(L.answer || ''), right, 'урок');
    if (!skip) { const h = hearts(); setHearts(Math.max(0, h.n - 1)); }
    if (L.face) L.face.react('wrong');
    if (!L.wrongOnce.has(e)) { L.wrongOnce.add(e); L.ex.push(e); } // ошибку повторим в конце урока
    foot.className = 'ex-foot bad'; foot.innerHTML = `<div><b>✗ Правильный ответ:</b><small>${C.esc(right)} ${right ? `<button class="spk" data-say="${C.esc(right)}">🔊</button>` : ''}</small>${note ? `<small>${C.esc(note)}</small>` : ''}</div><button class="btn btn-bad" id="exNext">Понятно</button>`;
    foot.querySelector('[data-say]')?.addEventListener('click', (ev) => C.say(ev.currentTarget.dataset.say));
  }
  head();
  $('#exNext').onclick = next; $('#exNext').focus();
  if (!ok && hearts().n <= 0) { $('#exNext').textContent = 'Завершить'; $('#exNext').onclick = () => finishLesson(true); }
}
function next() { L.i++; showEx(); }
function finishLesson(failed) {
  const u = L.u, secs = Math.round((Date.now() - L.t0) / 1000), acc = Math.round(L.ok / Math.max(1, L.ok + L.wrongOnce.size) * 100);
  if (!failed) {
    countEvent(lsStore, 'lesson'); const done = completeUnit(C.S, u.id); C.dayDone && C.dayDone(u.deep ? 'deep' : 'lesson');
    markStep(C.S, u.id, 'practice'); markStep(C.S, u.id, 'review');
    // XP только за первое прохождение и не более одного раза за день: повтор не удваивает награду
    if (done.first && claimXp(C.S, 'lesson:' + u.id)) { L.xp += 10; C.S.award(L.xp); } else L.xp = 0;
    C.refreshHome();
  }
  const scen = lessonOutline(u).scenario;
  $('#lessonBar').style.width = '100%';
  $('#exFoot').className = 'ex-foot'; $('#exFoot').innerHTML = `<span></span><button class="btn btn-primary" id="exDone">Продолжить</button>`;
  $('#exBox').innerHTML = failed
    ? `<div class="finish"><div class="big">💔</div><h2>Жизни закончились</h2><p class="sub">Повторите слова в Словаре — это восстанавливает жизни, или подождите 3 минуты.</p></div>`
    : `<div class="finish"><div class="big">🏆</div><h2>Урок пройден!</h2><p class="sub">${C.esc(u.t)} · ${u.lvl}</p><div class="fin-stats"><div><b>+${L.xp}</b><span>XP</span></div><div><b>${acc}%</b><span>точность</span></div><div><b>${Math.floor(secs / 60)}:${String(secs % 60).padStart(2, '0')}</b><span>время</span></div></div><p class="sub">${u.words.length} слов из урока можно добавить в словарь для повторения.${L.xp ? '' : ' Повторное прохождение: XP не начисляется повторно.'}</p><button type="button" class="btn" id="exAddWords">＋ Добавить слова урока в словарь</button> ${scen ? `<button type="button" class="btn" id="exTalk">💬 Применить в разговоре</button>` : ''}</div>`;
  if (!failed && L.face) { L.face.react('happy'); L.face.nod && L.face.nod(); }
  if (!failed && $('#exAddWords')) $('#exAddWords').onclick = (ev) => { const n = addWords(u.words.map((w) => ({ ...w, lvl: u.lvl }))); ev.currentTarget.disabled = true; ev.currentTarget.textContent = n ? `Добавлено слов: ${n}` : 'Эти слова уже в словаре'; };
  if (!failed && scen && $('#exTalk')) $('#exTalk').onclick = () => { markStep(C.S, u.id, 'talk'); C.openScenario && C.openScenario(scen); };
  $('#exDone').onclick = () => { C.go('lessons'); };
}

// ---------- урок от ИИ (онлайн-подгрузка) ----------
function askTopic(lvl) {
  return new Promise((res) => {
    const m = $('#aiModal'); m.hidden = false; $('#aiLvl').textContent = lvl; const inp = $('#aiTopic'); inp.value = ''; inp.focus();
    const done = (v) => { m.hidden = true; res(v); };
    $('#aiOk').onclick = () => done(inp.value.trim()); $('#aiCancel').onclick = () => done(null);
    inp.onkeydown = (e) => { if (e.key === 'Enter') done(inp.value.trim()); if (e.key === 'Escape') done(null); };
  });
}
async function aiLesson(lvl) {
  if (!C.GEM.ok()) { C.toast('Для уроков от ИИ нужен ключ Gemini или офлайн-ИИ (Настройки)'); return; }
  const topic = await askTopic(lvl);
  if (topic === null) return;
  C.toast('ИИ составляет урок…');
  try {
    const r = await C.askJSON(`Create an English lesson unit for a Russian-speaking learner, CEFR level ${lvl}, topic: "${topic || 'everyday life'}". JSON: {"title_ru":"short Russian title","emoji":"one emoji","words":[{"en":"...","ru":"...","emoji":"..."}] (exactly 10 useful words or short collocations for this level), "phrases":[{"en":"...","ru":"..."}] (exactly 6 natural sentences, 4-9 words, level ${lvl})}`);
    const u = { id: 'ai-' + Date.now(), lvl, t: r.title_ru || topic, e: r.emoji || '✨', words: (r.words || []).filter((w) => w.en && w.ru).map((w) => ({ en: w.en, ru: w.ru, em: w.emoji || '' })), phrases: (r.phrases || []).filter((p) => p.en && p.ru) };
    if (u.words.length < 6 || u.phrases.length < 4) throw new Error('ИИ вернул слишком мало материала');
    C.S.set('customUnits', [...C.S.get('customUnits', []), u]); renderPath(); C.toast('Новый урок добавлен в ' + lvl);
  } catch (e) { C.toast('Не получилось: ' + e.message); }
}

// ================= СЛОВАРЬ (SM-2, как Anki) =================
const srs = () => C.S.get('srs', {});
export function addWords(list) { // единая точка добавления: дедупликация, расписание не сбрасывается
  const res = SR.addCards(srs(), list, Date.now());
  if (res.added || res.merged) C.S.set('srs', res.map);
  return res.added;
}
// Слова из разговора с учителем ждут решения ученика: ничего не попадает в словарь автоматически.
function renderPending() {
  const box = $('#wPending'); if (!box) return;
  const w = C.S.get('words', []).filter((x) => x && x.en);
  box.hidden = !w.length;
  box.innerHTML = w.length ? `<div class="ln-panel"><div class="ln-kicker">ИЗ РАЗГОВОРА С УЧИТЕЛЕМ · ${w.length}</div><ul class="ln-step-list">${w.slice(0, 20).map((x, i) => `<li class="ln-step"><span><b>${C.esc(x.en)}</b> <span class="ln-caption">${C.esc(x.ru || '')}</span></span><button type="button" class="btn" data-pend-add="${i}">В словарь</button></li>`).join('')}</ul><div class="row"><button type="button" class="btn btn-primary" id="pendAll">Добавить все</button><button type="button" class="btn" id="pendClear">Скрыть список</button></div></div>` : '';
}
function syncChatWords() { renderPending(); }
const dueCards = () => SR.dueList(srs(), Date.now());
const schedule = (c, q) => SR.schedule(c, q, Date.now());
const ivText = (c, q) => SR.intervalText(c, q, Date.now());
let R = null; // сессия повторения
let WT = 'my', WTh = '', WN = 60, WS = 'all';
function renderWords() {
  syncChatWords();
  const all = Object.values(srs()), due = dueCards();
  $('#wordStats').innerHTML = `<div class="stat"><b>${all.length}</b><span>всего слов</span></div><div class="stat"><b>${due.length}</b><span>к повторению</span></div><div class="stat"><b>${all.filter((c) => c.iv >= 21).length}</b><span>выучено надолго</span></div>`;
  $('#startReview').disabled = !due.length;
  const wk = weakCards().length; $('#startWeak').disabled = !wk; $('#startWeak').textContent = wk ? `💪 Слабые слова (${Math.min(wk, 20)})` : '💪 Слабых слов нет';
  $('#startReview').textContent = due.length ? `Повторить ${Math.min(due.length, 30)} слов` : 'Всё повторено 🎉';
  const q = norm($('#wordSearch').value || '');
  const bank = WT === 'bank', STEP = 60;
  const cn = SR.counts(srs(), Date.now()), sb = $('#wStatus'); if (sb) { sb.hidden = bank; sb.innerHTML = SR.STATUS_FILTERS.map(([id, tt]) => `<button type="button" class="chip ${WS === id ? 'on' : ''}" data-ws="${id}" aria-pressed="${WS === id}">${tt} · ${cn[id === 'all' ? 'all' : id]}</button>`).join(''); }
  const tabs = [...document.querySelectorAll('#wTabs button')]; tabs.forEach((t) => t.classList.toggle('on', t.dataset.wt === WT));
  const have = srs();
  const themes = bank ? BANK.map((b) => ({ k: b.id, t: b.e + ' ' + b.t, n: b.words.length })) : [...new Set(all.map((c) => c.lvl || 'без темы'))].map((k) => ({ k, t: k, n: all.filter((c) => (c.lvl || 'без темы') === k).length }));
  if (!themes.some((x) => x.k === WTh)) WTh = '';
  $('#wChips').innerHTML = `<button class="chip ${WTh ? '' : 'on'}" data-th="">Все${bank ? ' · ' + BANK_TOTAL : ' · ' + all.length}</button>` + themes.map((x) => `<button class="chip ${WTh === x.k ? 'on' : ''}" data-th="${C.esc(x.k)}">${C.esc(x.t)} · ${x.n}</button>`).join('');
  const say = (en) => `<button class="spk" data-say="${C.esc(en)}" title="Озвучить">🔊</button>`;
  let rows, html;
  if (bank) {
    rows = BANK.filter((b) => !WTh || b.id === WTh).flatMap((b) => b.words.map((w) => ({ ...w, th: b.t }))).filter((w) => !q || norm(w.en).includes(q) || w.ru.toLowerCase().includes(q));
    const left = rows.filter((w) => !have[w.en.toLowerCase()]).length;
    $('#wBankBar').hidden = false; $('#wBankInfo').textContent = `Найдено: ${rows.length} · ещё не в словаре: ${left}`; $('#wAddAll').disabled = !left;
    html = rows.slice(0, WN).map((w) => { const ok = have[w.en.toLowerCase()]; return `<div class="fcard" tabindex="0"><div class="wc-in"><div class="wc-f wc-front"><span class="wc-em">${w.em}</span><b>${C.esc(w.en)}</b><span class="wc-when">${C.esc(w.th)}</span>${say(w.en)}${ok ? '<span class="x ok">✓</span>' : `<button class="x add" data-bankadd="${C.esc(w.en)}" title="В мой словарь">＋</button>`}</div><div class="wc-f wc-back"><span class="wc-ru">${C.esc(w.ru)}</span><span class="wc-when">${C.esc(w.en)}</span>${say(w.en)}${ok ? '<span class="x ok">✓</span>' : `<button class="x add" data-bankadd="${C.esc(w.en)}" title="В мой словарь">＋</button>`}</div></div></div>`; }).join('');
  } else {
    $('#wBankBar').hidden = true;
    rows = all.filter((c) => (!WTh || (c.lvl || 'без темы') === WTh) && SR.matchesStatus(c, WS) && (!q || norm(c.en).includes(q) || norm(c.ru).includes(q))).sort((a, b) => b.added - a.added);
    html = rows.slice(0, WN).map((c) => { const d = (c.due - Date.now()) / DAY, when = d <= 0 ? 'сейчас' : d < 1 ? 'сегодня' : 'через ' + Math.round(d) + ' дн'; const del = `<button class="x" data-delword="${C.esc(c.en.toLowerCase())}" title="Удалить">✕</button>`; return `<div class="fcard" tabindex="0"><div class="wc-in"><div class="wc-f wc-front"><span class="wc-em">${c.em || '🔤'}</span><b>${C.esc(c.en)}</b><span class="wc-when">${when}${c.lvl ? ' · ' + C.esc(c.lvl) : ''}</span>${say(c.en)}${del}</div><div class="wc-f wc-back"><span class="wc-ru">${C.esc(c.ru)}</span><span class="wc-when">${C.esc(c.en)}</span>${say(c.en)}${del}</div></div></div>`; }).join('') || '<div class="sub" style="grid-column:1/-1;padding:14px">Пока пусто. Загляните во вкладку «Банк слов» 🧺</div>';
  }
  $('#wordList').innerHTML = html;
  $('#wMore').hidden = rows.length <= WN; $('#wMore').textContent = `Показать ещё (${Math.min(STEP, rows.length - WN)})`;
}
function startReview() {
  const due = dueCards().slice(0, 30); if (!due.length) return;
  R = { q: due.map((c) => SR.keyOf(c.en)), i: 0, done: 0, dir: C.S.get('revDir', 'en'), paid: new Set() };
  $('#reviewBox').hidden = false; $('#wordsMain').hidden = true; showCard();
}
const weakCards = () => Object.values(srs()).filter((c) => (c.lapses || 0) > 0 || (c.ef && c.ef < 2.2)).sort((a, b) => (b.lapses || 0) - (a.lapses || 0) || (a.ef || 2.5) - (b.ef || 2.5));
function startWeak() {
  const w = weakCards().slice(0, 20); if (!w.length) return;
  R = { q: w.map((c) => SR.keyOf(c.en)), i: 0, done: 0, dir: C.S.get('revDir', 'en'), paid: new Set() };
  $('#reviewBox').hidden = false; $('#wordsMain').hidden = true; showCard();
}
function showCard() {
  const s = srs(); const k = R.q[R.i]; const c = s[k];
  if (!c) { endReview(); return; }
  const front = R.dir === 'en' ? `<div class="fc-em">${c.em || '🔤'}</div><div class="fc-w">${C.esc(c.en)}</div>` : `<div class="fc-em">${c.em || '🔤'}</div><div class="fc-w">${C.esc(c.ru)}</div>`;
  $('#reviewBox').innerHTML = `<div class="rev-top"><button class="btn" id="revExit">✕ Выйти</button><span class="sub">${R.done} повторено · осталось ${R.q.length - R.i}</span></div><div class="flash" id="flash"><div class="fc-front">${front}</div><div class="fc-back" hidden><div class="fc-w">${C.esc(R.dir === 'en' ? c.ru : c.en)}</div>${c.ctx ? `<div class="ln-caption">${C.esc(c.ctx)}</div>` : ''}</div></div><div class="rev-btns" id="revBtns"><button class="btn btn-primary" id="revShow">Показать ответ (пробел)</button></div><div class="row"><button type="button" class="btn" id="revUndo" ${R.last ? '' : 'disabled'}>↶ Отменить оценку</button><button type="button" class="btn" id="revSkip">Отложить до завтра</button></div>`;
  if (R.dir === 'en') C.say(c.en);
  $('#revExit').onclick = endReview;
  $('#revUndo').onclick = undoGrade;
  $('#revSkip').onclick = () => { const s2 = srs(); s2[k] = SR.postpone(s2[k], Date.now()); C.S.set('srs', s2); R.last = { k, skip: true }; R.i++; showCard(); };
  $('#revShow').onclick = () => {
    $('#flash').classList.add('flip'); $('#flash .fc-back').hidden = false; if (R.dir === 'ru') C.say(c.en);
    $('#revBtns').innerHTML = [['Снова', 0, 'bad'], ['Трудно', 1, ''], ['Хорошо', 2, 'ok'], ['Легко', 3, 'easy']].map(([n, q, cl]) => `<button class="btn rv ${cl}" data-q="${q}"><b>${n}</b><small>${ivText(c, q)}</small></button>`).join('');
    $('#revBtns').querySelectorAll('[data-q]').forEach((b) => b.onclick = () => grade(+b.dataset.q));
  };
}
function grade(q) {
  const s = srs(), k = R.q[R.i]; s[k] = schedule(s[k], q); C.S.set('srs', s); countEvent(lsStore, 'review');
  R.last = { k, q };
  if (q === 0) R.q.push(k); else R.done++;
  if (R.done % 10 === 0 && q > 0) { const h = hearts(); if (h.n < 5) { setHearts(h.n + 1); C.toast('+1 ❤️ за повторение'); } }
  if (q > 0 && !R.paid.has(k)) { R.paid.add(k); C.S.award(1); } // отмена и повторная оценка не дают XP второй раз
  R.i++; showCard();
}
// Отмена последней оценки: расписание карточки возвращается; выданный XP не отзывается, но повторно не начисляется.
function undoGrade() {
  if (!R || !R.last) return;
  const { k, q, skip } = R.last, s = srs();
  if (s[k]) { s[k] = SR.undoCard(s[k]); C.S.set('srs', s); }
  if (!skip) { if (q === 0) R.q.pop(); else R.done = Math.max(0, R.done - 1); }
  R.i = Math.max(0, R.i - 1); R.last = null; showCard();
}
function endReview() { C.dayDone && C.dayDone('review'); R = null; $('#reviewBox').hidden = true; $('#wordsMain').hidden = false; renderWords(); C.refreshHome(); }

// ================= ИНИЦИАЛИЗАЦИЯ =================
export function initLearn(ctx) {
  C = ctx;
  try { const old = C.S.get('srs', {}), mg = SR.migrate(old, Date.now()); if (mg.changed) { if (!C.S.get('srsBackup', null)) C.S.set('srsBackup', old); C.S.set('srs', mg.map); } } catch {}
  document.addEventListener('click', (e) => {
    const u = e.target.closest('[data-unit]'); if (u && !u.disabled) startLesson(u.dataset.unit);
    const a = e.target.closest('[data-ailesson]'); if (a) aiLesson(a.dataset.ailesson);
    const d = e.target.closest('[data-delword]'); if (d) { const s = srs(); delete s[d.dataset.delword]; C.S.set('srs', s); renderWords(); }
    const sp = e.target.closest('#wordList [data-say]'); if (sp) { C.say(sp.dataset.say); return; }
    const ba = e.target.closest('[data-bankadd]'); if (ba) { const w = BANK.flatMap((b) => b.words.map((x) => ({ ...x, lvl: b.t }))).find((x) => x.en === ba.dataset.bankadd); if (w) { addWords([w]); renderWords(); } return; }
    const pa = e.target.closest('[data-pend-add]'); if (pa) { const w = C.S.get('words', []), x = w[+pa.dataset.pendAdd]; if (x) { addWords([{ ...x, lvl: 'Из разговора' }]); w.splice(+pa.dataset.pendAdd, 1); C.S.set('words', w); renderWords(); } return; }
    if (e.target.closest('#pendAll')) { const w = C.S.get('words', []); addWords(w.map((x) => ({ ...x, lvl: 'Из разговора' }))); C.S.set('words', []); renderWords(); return; }
    if (e.target.closest('#pendClear')) { C.S.set('words', []); renderPending(); return; }
    const ws = e.target.closest('#wStatus [data-ws]'); if (ws) { WS = ws.dataset.ws; WN = 60; renderWords(); return; }
    const tb = e.target.closest('#wTabs [data-wt]'); if (tb) { WT = tb.dataset.wt; WTh = ''; WN = 60; renderWords(); return; }
    const ch = e.target.closest('#wChips [data-th]'); if (ch) { WTh = ch.dataset.th; WN = 60; renderWords(); return; }
    const wc = e.target.closest('#wordList .fcard'); if (wc && !e.target.closest('[data-delword]')) wc.classList.toggle('flip');
  });
  $('#lessonClose').onclick = () => { if (confirm('Выйти из урока? Прогресс урока не сохранится.')) C.go('lessons'); };
  $('#startReview').onclick = startReview;
  $('#startWeak').onclick = startWeak;
  $('#wordSearch').oninput = () => { WN = 60; renderWords(); };
  $('#wMore').onclick = () => { WN += 60; renderWords(); };
  $('#wAddAll').onclick = () => { const q = norm($('#wordSearch').value || ''); const n = addWords(BANK.filter((b) => !WTh || b.id === WTh).flatMap((b) => b.words.map((x) => ({ ...x, lvl: b.t }))).filter((w) => !q || norm(w.en).includes(q) || w.ru.toLowerCase().includes(q))); C.toast(n ? `Добавлено слов: ${n}` : 'Все уже в словаре'); renderWords(); };
  $('#revDir').onchange = (e) => C.S.set('revDir', e.target.value);
  $('#revDir').value = C.S.get('revDir', 'en');
  $('#addWord').onclick = () => { const en = $('#newEn').value.trim(), ru = $('#newRu').value.trim(); if (!en || !ru) return C.toast('Введите слово и перевод'); addWords([{ en, ru, lvl: 'моё', ctx: ($('#newCtx') && $('#newCtx').value.trim()) || '' }]); if ($('#newCtx')) $('#newCtx').value = ''; $('#newEn').value = $('#newRu').value = ''; renderWords(); };
  document.addEventListener('keydown', (e) => {
    const v = document.querySelector('.view.active')?.dataset.view;
    if (v === 'lesson' && L) {
      if (e.key === 'Enter' && document.activeElement?.id !== 'exInput') { const n = $('#exNext'); if (n) { e.preventDefault(); n.click(); } else if (!$('#exCheck')?.disabled) { e.preventDefault(); check(false); } }
      if (/^[1-4]$/.test(e.key) && document.activeElement?.tagName !== 'INPUT') { const b = document.querySelectorAll('#exBox .opt, #exBox .wcard')[+e.key - 1]; b && b.click(); }
    }
    if (v === 'words' && R && document.activeElement?.tagName !== 'INPUT') {
      if (e.code === 'Space') { e.preventDefault(); $('#revShow')?.click(); }
      if (/^[1-4]$/.test(e.key)) $(`#revBtns [data-q="${+e.key - 1}"]`)?.click();
    }
  });
  setInterval(() => { const v = document.querySelector('.view.active')?.dataset.view; if (v === 'lessons') renderPath(); }, 60000);
}
export function onView(v) { if (v === 'lessons') renderPath(); if (v === 'words') { if (!R) renderWords(); } }
export function nextUnitInfo() { return pickNextUnit(allUnits(), prog(), effectiveLevel(C.S)); }
export function nextUnit() { return nextUnitInfo().unit; }
/** Вернуться к A1: первый непройденный урок A1 (или первый, если все пройдены). Ничего не сбрасывает. */
export function a1Unit() { const l = allUnits().filter((u) => u.lvl === 'A1'), p = prog(); return l.find((u) => !(p[u.id] > 0)) || l[0] || null; }
export const learnStats = () => ({ due: dueCards().length, words: Object.keys(srs()).length });
export { startLesson };
