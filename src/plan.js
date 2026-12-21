// Ежедневный план (на главной) и Карта слабых мест
import { CATS, weakMap, logPractice, mistakes } from './mistakes.js';
import { GRAMMAR } from './grammar.js';
import { SOUNDS } from './speech.js';
import { candidates, pickPlan, daySkipped, skipToday, planSummary } from './day-plan.js';
import { effectiveLevel, getProfile } from './profile.js';
import { improvement, improvementText, KIND_OF, KINDS } from './insights.js';
import { checkAnswer } from './scenario-session.js';
import { attempts } from './mistakes.js';
let C;
const $ = (s) => C.$(s);
const today = () => new Date().toDateString();
const doneMap = () => C.S.get('planDone', {})[today()] || {};
export function dayDone(key) { const all = C.S.get('planDone', {}); const d = all[today()] || {}; if (!d[key]) { d[key] = Date.now(); all[today()] = d; const keys = Object.keys(all).slice(-30); C.S.set('planDone', Object.fromEntries(keys.map((k) => [k, all[k]]))); renderPlan(); } }
function weakTop() { return weakMap().filter((x) => x.score > 0.3); }
function buildPlan() {
  const day = Math.floor(Date.now() / 864e5), w = weakTop(), st = C.S;
  const pronW = w.find((x) => x.cat.startsWith('pron:') && x.cat !== 'pron:rhythm'), gramW = w.find((x) => !x.cat.startsWith('pron:') && CATS[x.cat][1]);
  const snd = pronW ? pronW.cat.slice(5) : SOUNDS[day % SOUNDS.length].id, sName = (SOUNDS.find((s) => s.id === snd) || SOUNDS[0]).t;
  const deep = C.deepNext ? C.deepNext(day % 2 ? 'psy' : 'med') : null, ni = C.nextUnitInfo ? C.nextUnitInfo() : { unit: C.nextUnit(), note: '' }, next = ni.unit ? { ...ni.unit, note: ni.fallback ? ni.note : '' } : null;
  const cands = candidates({ level: effectiveLevel(st), due: C.learnStats().due, next, day, testDone: !!st.get('level', ''), deep,
    weak: gramW ? { cat: gramW.cat, name: CATS[gramW.cat][0], n: gramW.n } : null, pronSound: { id: snd, name: sName, weak: !!pronW } });
  const items = pickPlan(cands, { minutes: getProfile(st).minutes, done: doneMap(), skipped: daySkipped(st) });
  const go = { go: (i) => C.go(i.arg), weak: (i) => { C.go('weak'); setTimeout(() => openCat(i.arg), 50); }, lesson: (i) => C.startLesson(i.arg), pron: (i) => C.goSpeech('pron', i.arg),
    shadow: () => C.goSpeech('shadow'), dict: () => C.goSpeech('dict'), paper: () => C.go('print'), deep: (i) => C.openDeep(i.arg) };
  return items.map((i) => ({ ...i, go: () => (go[i.action] || (() => C.go('tutor')))(i) }));
}
export function renderPlan() {
  const box = $('#planToday'); if (!box) return;
  const P = buildPlan(), d = doneMap(), s = planSummary(P, d);
  $('#planHead').innerHTML = `<div class="ring" style="--p:${s.pct}"><b>${s.done}/${s.total}</b></div><div><b style="font-size:19px">План на сегодня</b><div class="sub">≈ ${s.minutes} минут из ${getProfile(C.S).minutes} · ${s.done === s.total ? '🎉 Всё выполнено!' : 'нажмите на задание'}</div></div>`;
  box.innerHTML = P.map((p, i) => `<div class="plan-row"><button type="button" class="plan-item ${d[p.k] ? 'done' : ''}" data-plan="${i}"><span>${d[p.k] ? '✅' : p.em}</span><b>${C.esc(p.t)}</b><small>${p.m} мин</small><small class="plan-why">${C.esc(p.why)}</small></button>${d[p.k] ? '' : `<button type="button" class="btn plan-skip" data-skip="${i}" aria-label="Сменить задание: ${C.esc(p.t)}">Сменить</button>`}</div>`).join('');
  box.querySelectorAll('[data-plan]').forEach((b) => b.onclick = () => P[+b.dataset.plan].go());
  box.querySelectorAll('[data-skip]').forEach((b) => b.onclick = () => { skipToday(C.S, P[+b.dataset.skip].k); renderPlan(); });
}

// ---------- Карта слабых мест ----------
export function renderWeak() {
  const w = weakMap(), all = mistakes(), max = Math.max(1, ...w.map((x) => x.score));
  const tiles = Object.entries(CATS).map(([k, [n]]) => { const x = w.find((y) => y.cat === k); const v = x ? x.score / max : 0;
    return `<button class="wtile" data-wcat="${k}" style="--v:${v.toFixed(2)}"><b>${C.esc(n)}</b><small>${x ? `${x.n} ошиб.` : 'нет ошибок'}</small></button>`; }).join('');
  const days = []; for (let i = 13; i >= 0; i--) { const d0 = new Date(Date.now() - i * 864e5).toDateString(); days.push(all.filter((m) => new Date(m.t).toDateString() === d0).length); }
  const mx = Math.max(4, ...days);
  $('#weakBox').innerHTML = `<div class="sub">Программа собирает ошибки из разговоров с учителем, уроков, диктантов, произношения и проверки письменных листов. Чем ярче плитка — тем чаще и свежее ошибки. Тренировки «гасят» плитку.</div>
  <div class="wgrid">${tiles}</div>
  <div class="prog-grid"><div class="g card"><div class="label">ОШИБКИ ЗА 14 ДНЕЙ</div><svg viewBox="0 0 650 140" class="xp-chart">${days.map((v, i) => `<rect x="${i * 46 + 8}" y="${120 - v / mx * 110}" width="30" height="${Math.max(2, v / mx * 110)}" rx="6" fill="#FF8A8A" opacity=".75"/>`).join('')}</svg></div>
  <div class="g card"><div class="label">ГЛАВНОЕ СЕЙЧАС</div>${w.slice(0, 4).map((x) => `<button class="lib-g" data-wcat="${x.cat}">🎯 ${C.esc(CATS[x.cat][0])}</button>`).join('') || '<div class="sub">Пока ошибок нет — поговорите с учителем или напишите диктант.</div>'}</div></div><div id="weakDet"></div>`;
}
export function openCat(cat) {
  const x = weakMap().find((y) => y.cat === cat), [name, gid] = CATS[cat], g = GRAMMAR.find((y) => y.id === gid);
  const pron = cat.startsWith('pron:'), snd = cat.slice(5);
  $('#weakDet').innerHTML = `<div class="g card" style="gap:10px; margin-top:14px"><h2 style="margin:0">🎯 ${C.esc(name)}</h2>
  <div class="ln-caption">Тип: ${C.esc((KINDS.find(([k]) => k === KIND_OF(cat)) || [0, ''])[1])}. ${C.esc(improvementText(improvement(attempts(), cat)))}</div>
  ${x ? `<div class="label">ВАШИ ПОСЛЕДНИЕ ОШИБКИ</div>${x.ex.map((m) => `<div class="msg fix">${m.w ? `<s>${C.esc(m.w)}</s> → ` : ''}<b>${C.esc(m.r)}</b> <span class="sub">· ${C.esc(m.s)}</span></div>`).join('')}` : ''}
  ${g ? `<div class="label">ПРАВИЛО</div><div class="formula">${C.esc(g.f)}</div><p style="margin:0; line-height:1.6">${C.esc(g.ru)}</p>${g.tip ? `<div class="sub">${C.esc(g.tip)}</div>` : ''}` : ''}
  <div class="row">${pron ? `<button class="btn btn-primary" id="wPron">👄 Тренировать звук</button>` : `<button class="btn btn-primary" id="wTrain">🏋️ Тренировка: 8 заданий</button>`}${g ? `<button class="btn" id="wRule">📖 Полное правило</button>` : ''}</div><div id="wEx"></div></div>`;
  if ($('#wPron')) $('#wPron').onclick = () => C.goSpeech('pron', snd === 'rhythm' ? null : snd, snd === 'rhythm');
  if ($('#wRule')) $('#wRule').onclick = () => C.openGrammar(g.id);
  if ($('#wTrain')) $('#wTrain').onclick = () => train(cat, x);
  $('#weakDet').scrollIntoView({ behavior: 'smooth' });
}
// Локальная тренировка без ИИ: исправьте собственную прошлую ошибку (текст берётся из записанных ошибок, ответ сверяется как текст).
function localTrain(cat) {
  const seen = new Set(), items = mistakes().filter((m) => m.c === cat && m.r).reverse().filter((m) => { const k = m.r.toLowerCase(); if (seen.has(k)) return false; seen.add(k); return true; }).slice(0, 6);
  const box = $('#wEx'); if (!items.length) { box.innerHTML = '<p class="ln-empty">Нет записанных ошибок для тренировки. Попрактикуйтесь в разговоре или уроках.</p>'; return; }
  let i = 0, ok = 0;
  const show = () => {
    if (i >= items.length) { dayDone('weak'); box.innerHTML = `<div class="ln-panel" aria-live="polite"><div class="ln-metric">${ok} из ${items.length}</div><p class="ln-caption">Тренировка по вашим прошлым ошибкам (без ИИ). ${C.esc(improvementText(improvement(attempts(), cat)))}</p></div>`; return; }
    const q = items[i];
    box.innerHTML = `<div class="ln-panel"><div class="ln-kicker">Исправьте фразу ${i + 1} из ${items.length}</div><p class="ln-title">${C.esc(q.w || '…')}</p><div class="row"><input class="field" id="ltIn" maxlength="300" aria-label="Правильный вариант" style="flex:1"><button type="button" class="btn btn-primary" id="ltGo">Проверить</button></div><div class="ln-feedback" id="ltFb" aria-live="polite"></div></div>`;
    const go = () => { const v = $('#ltIn').value, res = checkAnswer(q.r, v); if (res.empty) { $('#ltFb').textContent = 'Введите ответ.'; return; } if (res.tooLong) { $('#ltFb').textContent = 'Ответ слишком длинный — сократите его.'; return; } logPractice(cat, res.ok); if (res.ok) ok++; $('#ltFb').innerHTML = (res.ok ? 'Верно: ' : 'Правильно: ') + '<b>' + C.esc(q.r) + '</b>'; $('#ltGo').textContent = 'Дальше'; $('#ltGo').onclick = () => { i++; show(); }; };
    $('#ltGo').onclick = go; $('#ltIn').onkeydown = (e) => { if (e.key === 'Enter') $('#ltGo').click(); }; $('#ltIn').focus();
  };
  show();
}
async function train(cat, x) {
  if (!C.GEM.ok()) return localTrain(cat);
  const box = $('#wEx'); box.innerHTML = '<div class="sub">ИИ готовит упражнения по вашим ошибкам…</div>';
  try {
    const r = await C.askJSON(`Create 8 short multiple-choice exercises for a Russian-speaking learner (level ${C.S.get('level', 'A2')}) to practise: ${CATS[cat][0]} (${cat}). Base them on the learner's real mistakes: ${JSON.stringify((x?.ex || []).map((m) => [m.w, m.r]))}. Prefer travel, medicine and psychology contexts. JSON: {"items":[{"q":"English sentence with ___ gap or a question","o":["option","option","option"],"a":0,"e_ru":"short explanation in Russian"}]}`);
    let i = 0, ok = 0; const items = (r.items || []).filter((q) => q.o && q.o.length);
    const show = () => {
      if (i >= items.length) { logPractice(cat, ok >= items.length * 0.75); C.addXP(ok); dayDone('weak'); box.innerHTML = `<div class="finish"><div class="big">🎯</div><h2>${ok} из ${items.length}</h2><p>${ok >= items.length * 0.75 ? 'Слабое место становится сильным!' : 'Повторите правило и попробуйте ещё раз.'}</p></div>`; renderWeak(); return; }
      const q = items[i];
      box.innerHTML = `<div class="ex-q" style="font-size:20px">${i + 1}. ${C.esc(q.q)}</div><div class="cards">${q.o.map((o, k) => `<button class="wcard" data-o="${k}"><b>${C.esc(o)}</b></button>`).join('')}</div><div id="wFb" class="sub"></div>`;
      box.querySelectorAll('[data-o]').forEach((b) => b.onclick = () => { const good = +b.dataset.o === +q.a; if (good) ok++; b.classList.add(good ? 'ok' : 'bad'); box.querySelector(`[data-o="${q.a}"]`).classList.add('ok'); $('#wFb').textContent = q.e_ru || ''; box.querySelectorAll('[data-o]').forEach((y) => y.onclick = null); setTimeout(() => { i++; show(); }, good ? 900 : 2600); });
    };
    show();
  } catch (e) { box.innerHTML = '<div class="sub">Ошибка: ' + C.esc(e.message) + '</div>'; }
}
export function initPlan(ctx) {
  C = ctx;
  document.addEventListener('click', (e) => { const t = e.target.closest('[data-wcat]'); if (t) openCat(t.dataset.wcat); });
}
