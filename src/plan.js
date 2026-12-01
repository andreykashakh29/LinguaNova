// Ежедневный план (на главной) и Карта слабых мест
import { CATS, weakMap, logPractice, mistakes } from './mistakes.js';
import { GRAMMAR } from './grammar.js';
import { SOUNDS } from './speech.js';
let C;
const $ = (s) => C.$(s);
const today = () => new Date().toDateString();
const doneMap = () => C.S.get('planDone', {})[today()] || {};
export function dayDone(key) { const all = C.S.get('planDone', {}); const d = all[today()] || {}; if (!d[key]) { d[key] = Date.now(); all[today()] = d; const keys = Object.keys(all).slice(-30); C.S.set('planDone', Object.fromEntries(keys.map((k) => [k, all[k]]))); renderPlan(); } }
function weakTop() { return weakMap().filter((x) => x.score > 0.3); }
function buildPlan() {
  const day = Math.floor(Date.now() / 864e5), w = weakTop(), due = C.learnStats().due, next = C.nextUnit();
  const pronW = w.find((x) => x.cat.startsWith('pron:') && x.cat !== 'pron:rhythm'), gramW = w.find((x) => !x.cat.startsWith('pron:') && CATS[x.cat][1]);
  const snd = pronW ? pronW.cat.slice(5) : SOUNDS[day % SOUNDS.length].id, sName = (SOUNDS.find((s) => s.id === snd) || SOUNDS[0]).t;
  const deep = C.deepNext ? C.deepNext(day % 2 ? 'psy' : 'med') : null;
  const P = [
    due ? { k: 'review', em: '🧠', t: `Повторить слова: ${due}`, m: 10, go: () => C.go('words') } : null,
    next ? { k: 'lesson', em: '📘', t: `Урок: ${next.t}`, m: 10, go: () => C.startLesson(next.id) } : null,
    { k: 'pron', em: '👄', t: `Произношение: ${sName}`, m: 7, go: () => C.goSpeech('pron', snd) },
    { k: 'shadow', em: '🎧', t: 'Шэдоуинг: 5 фраз', m: 7, go: () => C.goSpeech('shadow') },
    { k: day % 2 ? 'dict' : 'paper', em: day % 2 ? '✍️' : '📄', t: day % 2 ? 'Диктант на слух' : 'Письменный лист: распечатать, выполнить, проверить фото', m: 12, go: () => day % 2 ? C.goSpeech('dict') : C.go('print') },
    deep ? { k: 'deep', em: deep.track === 'med' ? '⚕️' : '🧠', t: `${deep.track === 'med' ? 'Медицина' : 'Психология'}: ${deep.t}`, m: 15, go: () => C.openDeep(deep.id) } : null,
    gramW ? { k: 'weak', em: '🎯', t: `Слабое место: ${CATS[gramW.cat][0]}`, m: 5, go: () => { C.go('weak'); setTimeout(() => openCat(gramW.cat), 50); } } : null,
    { k: 'talk', em: '💬', t: 'Разговор с учителем: 5 минут', m: 5, go: () => C.go('tutor') }
  ].filter(Boolean);
  return P;
}
export function renderPlan() {
  const box = $('#planToday'); if (!box) return;
  const P = buildPlan(), d = doneMap(), n = P.filter((p) => d[p.k]).length, mins = P.reduce((s, p) => s + p.m, 0);
  $('#planHead').innerHTML = `<div class="ring" style="--p:${Math.round(n / P.length * 100)}"><b>${n}/${P.length}</b></div><div><b style="font-size:19px">План на сегодня</b><div class="sub">≈ ${mins} минут · ${n === P.length ? '🎉 Всё выполнено!' : 'нажмите на задание'}</div></div>`;
  box.innerHTML = P.map((p, i) => `<button class="plan-item ${d[p.k] ? 'done' : ''}" data-plan="${i}"><span>${d[p.k] ? '✅' : p.em}</span><b>${C.esc(p.t)}</b><small>${p.m} мин</small></button>`).join('');
  box.querySelectorAll('[data-plan]').forEach((b) => b.onclick = () => P[+b.dataset.plan].go());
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
  ${x ? `<div class="label">ВАШИ ПОСЛЕДНИЕ ОШИБКИ</div>${x.ex.map((m) => `<div class="msg fix">${m.w ? `<s>${C.esc(m.w)}</s> → ` : ''}<b>${C.esc(m.r)}</b> <span class="sub">· ${C.esc(m.s)}</span></div>`).join('')}` : ''}
  ${g ? `<div class="label">ПРАВИЛО</div><div class="formula">${C.esc(g.f)}</div><p style="margin:0; line-height:1.6">${C.esc(g.ru)}</p>${g.tip ? `<div class="sub">${C.esc(g.tip)}</div>` : ''}` : ''}
  <div class="row">${pron ? `<button class="btn btn-primary" id="wPron">👄 Тренировать звук</button>` : `<button class="btn btn-primary" id="wTrain">🏋️ Тренировка: 8 заданий</button>`}${g ? `<button class="btn" id="wRule">📖 Полное правило</button>` : ''}</div><div id="wEx"></div></div>`;
  if ($('#wPron')) $('#wPron').onclick = () => C.goSpeech('pron', snd === 'rhythm' ? null : snd, snd === 'rhythm');
  if ($('#wRule')) $('#wRule').onclick = () => C.openGrammar(g.id);
  if ($('#wTrain')) $('#wTrain').onclick = () => train(cat, x);
  $('#weakDet').scrollIntoView({ behavior: 'smooth' });
}
async function train(cat, x) {
  if (!C.GEM.ok()) return C.toast('Нужен ключ Gemini или офлайн-ИИ');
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
