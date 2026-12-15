import { askJSONSure } from './gemini.js';
// Игры, сценки с ИИ, обучение вдвоём и прогресс с достижениями
import { createRoom, joinRoom, cleanCode, p2pAvailable } from './p2p.js';
import { COURSE, LEVELS } from './course.js';
import { logMistake, guessCat } from './mistakes.js';
let C;
const $ = (s) => C.$(s);
const shuffle = (a) => { a = [...a]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const norm = (s) => String(s).toLowerCase().replace(/[^a-z' ]/g, ' ').replace(/\s+/g, ' ').trim();
const addXP = (n) => { C.S.set('xp', C.S.get('xp', 0) + n); const d = C.S.get('daily', {}); const k = new Date().toDateString(); d[k] = (d[k] || 0) + n; C.S.set('daily', d); C.refreshHome(); };
const best = (k, v) => { const b = C.S.get('best', {}); if (!b[k] || v > b[k]) { b[k] = v; C.S.set('best', b); return true; } return false; };

// Слова для игр: из пройденных тем и словаря; если мало — из уровня ученика
function wordPool() {
  const p = C.S.get('prog', {}), lvl = (C.S.get('level', 'A1') || 'A1').slice(0, 2);
  let w = COURSE.filter((u) => p[u.id]).flatMap((u) => u.words);
  const srs = Object.values(C.S.get('srs', {})).filter((x) => x.ru && x.en.split(' ').length <= 2);
  w = [...w, ...srs.map((x) => ({ en: x.en, ru: x.ru, em: x.em }))];
  if (w.length < 20) w = [...w, ...COURSE.filter((u) => u.lvl === lvl || u.lvl === 'A1').flatMap((u) => u.words)];
  const seen = new Set(); return w.filter((x) => !seen.has(x.en) && seen.add(x.en));
}

// варианты ответа вместо клавиатуры: по умолчанию; клавиатура — по кнопке (кроме режима «Не могу печатать»)
const useKeys = () => !(C.modes && C.modes().noType) && C.S.get('gameKeys', false);
const keysBtn = () => (C.modes && C.modes().noType) ? '' : `<button class="sw" id="gKeys" style="margin-left:auto">${useKeys() ? '👆 Варианты ответов' : '⌨️ Печатать'}</button>`;
const wrongEn = (w, pool, n = 3) => shuffle([...new Set(pool.map((x) => x.en).filter((x) => x && norm(x) !== norm(w.en)))]).slice(0, n);
const GAMES = [
  ['rain', '🌧️', 'Словесный дождь', 'Слова падают — успейте выбрать перевод'],
  ['speed', '⚡', 'Скоростные пары', '60 секунд: соединяйте слова и переводы'],
  ['listen', '🎧', 'Угадай на слух', 'Слушайте слово и выбирайте картинку'],
  ['scene', '🎭', 'Сценка с ИИ', 'Ролевая игра с заданиями: кафе, отель, врач…'],
  ['duel', '🤝', 'Дуэль вдвоём', 'Соревнуйтесь с другом за одним компьютером'],
  ['room', '🌐', 'Дуэль по коду', 'Два устройства: создайте комнату и отправьте код другу'],
  ['script', '📜', 'Диалог для двоих', 'ИИ пишет диалог по ролям — читайте вслух вдвоём']
];
let stopGame = () => {};
function menu(only) {
  stopGame(); stopGame = () => {};
  const list = (only ? GAMES.filter((x) => only.includes(x[0])) : GAMES).filter((x) => !(x[0] === 'listen' && C.modes && C.modes().noListen));
  const b = C.S.get('best', {});
  $('#gameBox').innerHTML = `${only ? '<div class="g card" style="margin-bottom:14px"><b>Учимся вдвоём</b><div class="sub">Занимайтесь с другом: дуэль по коду на двух устройствах (телефон и ПК), дуэль за одним экраном, диалоги по ролям и общие сценки.</div></div>' : ''}<div class="game-menu">${list.map(([id, em, n, d]) => `<button class="gcard" data-game="${id}"><span>${em}</span><b>${n}</b><small>${d}</small>${b[id] ? `<i>рекорд: ${b[id]}</i>` : ''}</button>`).join('')}</div>`;
}
function frame(title, inner) { $('#gameBox').innerHTML = `<div class="row" style="margin-bottom:12px"><button class="btn" id="gBack">← Игры</button><b style="font-size:20px">${title}</b></div>${inner}`; $('#gBack').onclick = () => menu(); }

// ---------- 1. Словесный дождь ----------
const RSP = [['🐢 Медленно', 0.22, 1.7], ['🚶 Средне', 0.38, 1.3], ['🐇 Быстро', 0.6, 1]];
function rain() {
  const keys = useKeys(); const rsp = Math.min(2, Math.max(0, +C.S.get('rainSpd', 0) || 0)), RS = RSP[rsp];
  setTimeout(() => $('#rSpd') && $('#rSpd').addEventListener('click', (e) => { const b = e.target.closest('[data-s]'); if (!b) return; C.S.set('rainSpd', +b.dataset.s); stopGame(); rain(); }), 0);
  frame('🌧️ Словесный дождь', `<div class="row"><span class="pill" id="rScore">Очки: 0</span><span class="pill" id="rLives">❤️❤️❤️</span>${keysBtn()}<span class="seg" id="rSpd">${RSP.map((x, i) => `<button class="btn${i === rsp ? ' btn-primary' : ''}" data-s="${i}">${x[0]}</button>`).join('')}</span></div><div class="rain-field g" id="rField"></div>${keys ? '<input class="field ex-input" id="rIn" placeholder="Пишите перевод по-английски" autocomplete="off" autocorrect="off" autocapitalize="none" spellcheck="false" enterkeyhint="done" style="margin:12px auto 0; display:block">' : '<div class="rain-opts" id="rOpts"></div>'}`);
  if ($('#gKeys')) $('#gKeys').onclick = () => { C.S.set('gameKeys', !keys); stopGame(); rain(); };
  const pool = shuffle(wordPool()); let drops = [], score = 0, lives = 3, t = 0, speed = 0.045, next = 0, alive = true, last = performance.now(), target = null;
  const field = $('#rField'), inp = $('#rIn');
  if (inp) inp.focus();
  const spawn = () => { const w = pool[Math.floor(Math.random() * pool.length)]; const el = document.createElement('div'); el.className = 'drop'; el.innerHTML = `${w.em || ''} ${C.esc(w.ru)}`; el.style.left = (5 + Math.random() * 75) + '%'; field.appendChild(el); drops.push({ w, el, y: -8 }); };
  const hit = (d) => { if (inp) inp.value = ''; score += 10; d.el.classList.add('pop'); C.say(d.w.en); setTimeout(() => d.el.remove(), 300); drops = drops.filter((x) => x !== d); $('#rScore').textContent = 'Очки: ' + score; speed += 0.002; };
  // варианты: для самого нижнего слова — 4 английских слова
  const opts = () => {
    const box = $('#rOpts'); if (!box) return;
    const low = drops.reduce((a, d) => (!a || d.y > a.y ? d : a), null);
    if (low === target) return; target = low;
    if (!low) { box.innerHTML = ''; return; }
    low.el.classList.add('target'); drops.forEach((d) => d !== low && d.el.classList.remove('target'));
    box.innerHTML = shuffle([low.w.en, ...wrongEn(low.w, pool)]).map((o) => `<button class="opt" data-ro="${C.esc(o)}">${C.esc(o)}</button>`).join('');
    box.querySelectorAll('.opt').forEach((b) => b.onclick = () => { if (!target) return; if (norm(b.dataset.ro) === norm(target.w.en)) { hit(target); target = null; opts(); } else { b.classList.add('shake', 'bad'); setTimeout(() => b.classList.remove('shake'), 400); } });
  };
  // слово засчитывается сразу, как только набрано верно (клавиатуры телефонов не всегда присылают Enter)
  if (inp) {
    inp.oninput = () => { const v = norm(inp.value); const d = v && drops.find((x) => norm(x.w.en) === v); if (d) hit(d); };
    inp.onkeydown = (e) => {
      if (e.key !== 'Enter') return; const v = norm(inp.value);
      const d = drops.find((x) => norm(x.w.en) === v);
      if (d) hit(d); else { inp.classList.add('shake'); setTimeout(() => inp.classList.remove('shake'), 400); }
    };
  }
  const tick = (now) => {
    if (!alive) return; const dt = Math.min(0.05, (now - last) / 1000); last = now; t += dt;
    if (t > next) { spawn(); next = t + Math.max(1.2 * RS[2], (3 - score / 120) * RS[2]); }
    for (const d of drops) { d.y += speed * dt * 100 * RS[1]; d.el.style.top = d.y + '%'; }
    const fallen = drops.filter((d) => d.y > 92);
    fallen.forEach((d) => { d.el.classList.add('miss'); setTimeout(() => d.el.remove(), 400); lives--; C.toast(`${d.w.ru} = ${d.w.en}`); });
    drops = drops.filter((d) => d.y <= 92); if (!drops.includes(target)) target = null; opts(); $('#rLives').textContent = '❤️'.repeat(Math.max(0, lives)) || '💔';
    if (lives <= 0) { alive = false; end(); return; }
    requestAnimationFrame(tick);
  };
  const end = () => { const rec = best('rain', score); addXP(Math.round(score / 10)); field.innerHTML = `<div class="finish"><div class="big">🌧️</div><h2>Игра окончена</h2><p>Очки: <b>${score}</b>${rec ? ' — новый рекорд!' : ''}</p><button class="btn btn-primary" id="again">Ещё раз</button></div>`; $('#again').onclick = rain; };
  requestAnimationFrame(tick); stopGame = () => { alive = false; };
}

// ---------- 2. Скоростные пары ----------
function speed() {
  frame('⚡ Скоростные пары', `<div class="row"><span class="pill" id="sTime">⏱ 60</span><span class="pill" id="sScore">Пары: 0</span></div><div class="speed-grid" id="sGrid"></div>`);
  const pool = shuffle(wordPool()); let k = 0, score = 0, time = 60, sel = null, alive = true;
  const grid = $('#sGrid');
  const take = () => pool[k++ % pool.length];
  let pairs = Array.from({ length: 5 }, take);
  const draw = () => {
    const L = pairs.map((p, i) => ({ t: p.en, i, s: 'en' })), R = shuffle(pairs.map((p, i) => ({ t: p.ru, i, s: 'ru' })));
    grid.innerHTML = `<div>${L.map((x) => `<button class="mt" data-i="${x.i}" data-s="en">${C.esc(x.t)}</button>`).join('')}</div><div>${R.map((x) => `<button class="mt" data-i="${x.i}" data-s="ru">${C.esc(x.t)}</button>`).join('')}</div>`;
  };
  grid.onclick = (e) => {
    const b = e.target.closest('.mt'); if (!b || !alive) return;
    if (!sel || sel.dataset.s === b.dataset.s) { grid.querySelectorAll('.mt').forEach((x) => x.classList.remove('sel')); sel = b; b.classList.add('sel'); return; }
    if (sel.dataset.i === b.dataset.i) { score++; $('#sScore').textContent = 'Пары: ' + score; C.say(pairs[+b.dataset.i].en); pairs[+b.dataset.i] = take(); draw(); }
    else { [sel, b].forEach((x) => { x.classList.add('bad'); setTimeout(() => x.classList.remove('bad', 'sel'), 400); }); time = Math.max(0, time - 2); }
    sel = null;
  };
  draw();
  const iv = setInterval(() => { time--; $('#sTime').textContent = '⏱ ' + time; if (time <= 0) { clearInterval(iv); alive = false; const rec = best('speed', score); addXP(score); grid.innerHTML = `<div class="finish" style="grid-column:span 2"><div class="big">⚡</div><h2>${score} пар за минуту</h2>${rec ? '<p>Новый рекорд!</p>' : ''}<button class="btn btn-primary" id="again">Ещё раз</button></div>`; $('#again').onclick = speed; } }, 1000);
  stopGame = () => { clearInterval(iv); alive = false; };
}

// ---------- 3. Угадай на слух ----------
function listen() {
  frame('🎧 Угадай на слух', `<div class="row"><span class="pill" id="lQ">1 / 10</span><span class="pill" id="lScore">Верно: 0</span><button class="btn" id="lRep">🔊 Ещё раз</button></div><div class="cards" id="lCards" style="margin-top:20px"></div>`);
  const pool = wordPool().filter((w) => w.em); let q = 0, score = 0, cur;
  const round = () => {
    if (!$('#lCards')) return; // игру уже закрыли
    if (q >= 10) { const rec = best('listen', score); addXP(score * 2); $('#lCards').innerHTML = `<div class="finish"><div class="big">🎧</div><h2>${score} из 10</h2>${rec ? '<p>Новый рекорд!</p>' : ''}<button class="btn btn-primary" id="again">Ещё раз</button></div>`; $('#again').onclick = listen; return; }
    const opts = shuffle(pool).slice(0, 4); cur = opts[Math.floor(Math.random() * 4)];
    $('#lQ').textContent = `${q + 1} / 10`;
    $('#lCards').innerHTML = opts.map((o) => `<button class="wcard" data-o="${C.esc(o.en)}"><span>${o.em}</span><b>${C.esc(o.ru)}</b></button>`).join('');
    C.say(cur.en);
    $('#lCards').querySelectorAll('.wcard').forEach((b) => b.onclick = () => {
      const ok = b.dataset.o === cur.en; if (ok) score++;
      b.classList.add(ok ? 'ok' : 'bad'); $('#lCards').querySelector(`[data-o="${CSS.escape(cur.en)}"]`)?.classList.add('ok');
      $('#lScore').textContent = 'Верно: ' + score; q++; setTimeout(round, 900);
    });
  };
  $('#lRep').onclick = () => cur && C.say(cur.en, true);
  round();
}

// ---------- 4. Сценка с ИИ ----------
const SCENES = [
  ['cafe', '☕', 'Кафе', 'a friendly barista in a London cafe', ['Поздороваться', 'Заказать напиток', 'Спросить про десерт', 'Узнать пароль от Wi-Fi', 'Оплатить картой']],
  ['hotel', '🏨', 'Отель', 'a hotel receptionist', ['Сказать, что есть бронь', 'Узнать время завтрака', 'Попросить номер потише', 'Спросить, где лифт']],
  ['airport', '✈️', 'Аэропорт', 'an airline check-in agent', ['Показать паспорт', 'Сдать багаж', 'Попросить место у окна', 'Узнать номер выхода']],
  ['doctor', '🩺', 'У врача', 'a family doctor', ['Описать симптомы', 'Сказать, сколько дней болит', 'Спросить про лекарство', 'Узнать, когда прийти снова']],
  ['shop', '🛍️', 'Магазин одежды', 'a shop assistant', ['Попросить другой размер', 'Спросить цену', 'Узнать про скидку', 'Попросить чек']],
  ['street', '🗺️', 'На улице', 'a local person on the street', ['Вежливо обратиться', 'Спросить дорогу до музея', 'Уточнить, далеко ли', 'Поблагодарить']]
];
let scene = null;
function sceneMenu() {
  frame('🎭 Сценка с ИИ', `<div class="game-menu">${SCENES.map(([id, em, n, , goals]) => `<button class="gcard" data-scene="${id}"><span>${em}</span><b>${n}</b><small>${goals.length} заданий</small></button>`).join('')}</div>`);
}
function startScene(id) { startSceneObj(SCENES.find((x) => x[0] === id)); }
export function startSceneObj(s, onDone) {
  if (!C.GEM.ok()) { C.toast('Для сценок нужен ключ Gemini или офлайн-ИИ'); return; }
  scene = { s, done: new Set(), hist: [], onDone };
  frame(`${s[1]} Сценка: ${s[2]}`, `<div class="scene"><div class="g card"><div class="label">ВАШИ ЗАДАНИЯ</div><div id="goals"></div><div class="sub">Выберите вариант ответа, скажите в микрофон или напишите.</div></div><div class="g card" style="gap:10px"><div class="chat-log" id="scLog" style="max-height:420px"></div><div class="label">ВАРИАНТЫ ОТВЕТА</div><div class="sc-opts" id="scOpts"></div><div class="row" id="scInRow"><button class="mic" id="scMic" style="width:56px;height:56px"><svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" stroke-width="2"><rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5 11a7 7 0 0 0 14 0M12 18v3"/></svg></button><input class="field" id="scIn" placeholder="Ваша реплика…" style="flex:1"><button class="btn btn-primary" id="scSend">→</button></div></div></div>`);
  drawGoals();
  if (C.modes && C.modes().noType) { $('#scIn').hidden = true; $('#scSend').hidden = true; }
  $('#scSend').onclick = () => { const v = $('#scIn').value.trim(); if (v) { $('#scIn').value = ''; turn({ text: v }); } };
  $('#scIn').onkeydown = (e) => { if (e.key === 'Enter') $('#scSend').click(); };
  $('#scMic').onclick = async () => { $('#scMic').classList.add('on'); const a = await C.recordOnce(); $('#scMic').classList.remove('on'); if (a) turn(a); };
  turn({ text: '(start the scene: greet the customer first, one short line)' }, true);
}
function drawGoals() { $('#goals').innerHTML = scene.s[4].map((g, i) => `<div class="goal ${scene.done.has(i) ? 'ok' : ''}">${scene.done.has(i) ? '✅' : '⬜'} ${C.esc(g)}</div>`).join(''); }
async function turn(input, first) {
  const s = scene.s, log = $('#scLog');
  if (input.text && !first) log.insertAdjacentHTML('beforeend', `<div class="msg me">${C.esc(input.text)}</div>`);
  log.insertAdjacentHTML('beforeend', '<div class="msg ai" id="scWait">…</div>'); log.scrollTop = 1e9;
  try {
    const r = await C.ask({ system: `Role-play. You are ${s[3]}. The student (Russian speaker, level ${C.S.get('level', 'A2')}) is your customer/patient. Stay in character, reply in 1-2 short natural sentences. Student's tasks (numbered from 0): ${s[4].map((g, i) => i + ': ' + g).join('; ')}. Return ONLY JSON {"heard":"student's words","reply_en":"...","reply_ru":"...","done":[indices of tasks the student has completed so far in the conversation],"correction":null or {"right":"better English","explain_ru":"...","type":"articles|tenses|prepositions|word-order|vocabulary|pronouns|be|plural"},"options":[3 short English replies the student could say next: one that moves toward an unfinished task, one polite alternative, one simple question; each with Russian: {"en":"...","ru":"..."}]}`, history: scene.hist.slice(-12), text: input.text, audio: input.audio });
    $('#scWait')?.remove();
    if (input.audio && r.heard) log.insertAdjacentHTML('beforeend', `<div class="msg me">${C.esc(r.heard)}</div>`);
    if (r.correction?.right) logMistake(guessCat(r.heard || input.text || '', r.correction.right, r.correction.type), r.heard || input.text || '', r.correction.right, 'сценка');
    if (r.correction?.right) log.insertAdjacentHTML('beforeend', `<div class="msg fix"><b>Лучше:</b> ${C.esc(r.correction.right)}<br><span>${C.esc(r.correction.explain_ru || '')}</span></div>`);
    log.insertAdjacentHTML('beforeend', `<div class="msg ai">${C.esc(r.reply_en || '')}<small>${C.esc(r.reply_ru || '')}</small></div>`); log.scrollTop = 1e9;
    scene.hist.push({ role: 'user', text: r.heard || input.text || '' }, { role: 'model', text: r.reply_en || '' });
    (r.done || []).forEach((i) => scene.done.add(+i)); drawGoals();
    const op = (Array.isArray(r.options) ? r.options : []).map((o) => (typeof o === 'string' ? { en: o, ru: '' } : o)).filter((o) => o && o.en).slice(0, 3);
    $('#scOpts').innerHTML = op.map((o) => `<button class="opt" data-sco="${C.esc(o.en)}"><b>${C.esc(o.en)}</b>${o.ru ? `<small style="display:block;color:var(--mu)">${C.esc(o.ru)}</small>` : ''}</button>`).join('') || '<div class="sub">—</div>';
    $('#scOpts').querySelectorAll('.opt').forEach((b) => b.onclick = () => { $('#scOpts').innerHTML = ''; turn({ text: b.dataset.sco }); });
    C.speakAs(r.reply_en || '');
    if (scene.done.size >= s[4].length) { addXP(25); best('scene', (C.S.get('best', {}).scene || 0) + 1); log.insertAdjacentHTML('beforeend', '<div class="msg fix"><b>🎉 Все задания выполнены! +25 XP</b></div>'); scene.onDone && scene.onDone(); }
  } catch (e) { $('#scWait')?.remove(); log.insertAdjacentHTML('beforeend', `<div class="msg fix">Ошибка: ${C.esc(e.message)}</div>`); }
}


// ---------- 5б. Дуэль по коду (два устройства) ----------
function room() {
  const names = C.S.get('duelNames', ['Андрей', 'Друг']);
  frame('🌐 Дуэль по коду', `<div class="g card" id="rmBox" style="max-width:640px; margin:0 auto; gap:12px"></div>`);
  const box = () => $('#rmBox');
  let link = null, me = names[0], opp = 'Друг', q = null, gone = false;
  stopGame = () => { gone = true; if (link) link.close(); };
  const lobby = (msg = '') => {
    if (link) { link.close(); link = null; }
    box().innerHTML = `<div class="sub">10 слов, отвечайте на своём устройстве одновременно с другом. Кто точнее и быстрее — выигрывает. Нужен интернет на обоих устройствах.</div>
      <input class="field" id="rmName" value="${C.esc(me)}" placeholder="Ваше имя" maxlength="20">
      <button class="btn btn-primary" id="rmMake">🆕 Создать комнату</button>
      <div class="row"><input class="field" id="rmCode" placeholder="Код друга" maxlength="6" autocomplete="off" autocapitalize="characters" style="text-transform:uppercase"><button class="btn" id="rmJoin">Войти</button></div>
      <div class="sub" id="rmMsg">${msg}</div>`;
    const nm = () => { me = ($('#rmName').value || 'Игрок').trim().slice(0, 20); C.S.set('duelNames', [me, names[1]]); };
    $('#rmMake').onclick = async () => {
      nm(); $('#rmMsg').textContent = 'Создаю комнату…';
      try {
        link = await createRoom(); if (gone) return link.close();
        box().innerHTML = `<div class="sub">Отправьте этот код другу и ждите:</div><div class="room-code">${link.code}</div><div class="sub" id="rmMsg">⏳ Жду друга…</div><button class="btn" id="rmCancel">Отмена</button>`;
        $('#rmCancel').onclick = () => lobby();
        wire(true);
      } catch (e) { lobby('⚠️ ' + e.message); }
    };
    $('#rmJoin').onclick = async () => {
      nm(); if (cleanCode($('#rmCode').value).length !== 6) { $('#rmMsg').textContent = 'Введите код из 6 символов'; return; }
      $('#rmMsg').textContent = 'Подключаюсь…';
      try { link = await joinRoom($('#rmCode').value); if (gone) return link.close(); box().innerHTML = '<div class="sub" id="rmMsg">🔗 Соединено, жду начала…</div>'; wire(false); } catch (e) { lobby('⚠️ ' + e.message); }
    };
  };
  let game = null;
  const wire = (isHost) => {
    const hello = () => link.send({ t: 'hi', name: me });
    link.on('open', hello); if (link.isOpen) hello();
    link.on('data', (m) => {
      if (gone) return;
      if (m.t === 'hi') { opp = String(m.name || 'Друг').slice(0, 20); if (isHost) startAsHost(); }
      else if (m.t === 'start') begin(m.q);
      else if (m.t === 'prog' && game) { game.oppI = Math.min(10, +m.i || 0); game.oppSc = +m.sc || 0; paintOpp(); }
      else if (m.t === 'done' && game) { game.opp = { sc: +m.sc || 0, ms: +m.ms || 0 }; finish(); }
    });
    link.on('close', () => { if (gone) return; if (game && !game.over) { game.oppLeft = true; finish(); } else if (!game) lobby('Друг вышел из комнаты.'); });
  };
  const startAsHost = () => {
    const pool = wordPool(), qs = shuffle(pool).slice(0, 10).map((w) => ({ en: w.en, ru: w.ru, em: w.em || '', o: shuffle([w.en, ...wrongEn(w, pool)]) }));
    link.send({ t: 'start', q: qs }); begin(qs);
  };
  const begin = (qs) => {
    q = qs; game = { i: 0, sc: 0, ms: 0, oppI: 0, oppSc: 0, opp: null, over: false, mine: false };
    box().innerHTML = `<div class="duel-score"><span class="on" id="rmMe"></span><span class="sub" id="rmRound"></span><span id="rmOpp"></span></div><div class="ex-q" id="rmQ"></div><div class="ex-ru" id="rmRu"></div><div class="opts" id="rmOpts" style="width:100%"></div><div class="sub" id="rmRes"></div>`;
    paintOpp(); ask();
  };
  const paintOpp = () => { if (!$('#rmOpp')) return; $('#rmMe').textContent = `${me}: ${game.sc}`; $('#rmOpp').textContent = `${opp}: ${game.oppSc} (${game.oppI}/10)`; };
  const ask = () => {
    if (gone || !$('#rmOpts')) return;
    if (game.i >= q.length) { game.mine = true; link.send({ t: 'done', sc: game.sc, ms: game.ms }); finish(); return; }
    const w = q[game.i], t0 = Date.now();
    $('#rmRound').textContent = `слово ${game.i + 1} / ${q.length}`; $('#rmQ').textContent = 'Переведите на английский'; $('#rmRu').textContent = `${w.em} ${w.ru}`; $('#rmRes').textContent = '';
    $('#rmOpts').innerHTML = w.o.map((o) => `<button class="opt" data-o="${C.esc(o)}">${C.esc(o)}</button>`).join('');
    $('#rmOpts').querySelectorAll('.opt').forEach((b) => b.onclick = () => {
      $('#rmOpts').querySelectorAll('.opt').forEach((x) => { x.disabled = true; if (norm(x.dataset.o) === norm(w.en)) x.classList.add('good'); });
      const ok = norm(b.dataset.o) === norm(w.en), dt = Date.now() - t0; game.ms += dt;
      if (ok) game.sc += dt < 5000 ? 2 : 1; else b.classList.add('bad');
      $('#rmRes').innerHTML = ok ? (dt < 5000 ? '✅ Верно и быстро! +2' : '✅ Верно +1') : `❌ Правильно: <b>${C.esc(w.en)}</b>`; C.say(w.en);
      game.i++; link.send({ t: 'prog', i: game.i, sc: game.sc }); paintOpp(); setTimeout(ask, 1000);
    });
  };
  const finish = () => {
    if (!game || game.over) return;
    if (!game.mine && !game.oppLeft) return; // свои слова ещё не кончились
    if (!game.opp && !game.oppLeft) { box().innerHTML = `<div class="finish"><div class="big">⏳</div><h2>Вы закончили: ${game.sc} очк.</h2><p class="sub">Жду, пока ${C.esc(opp)} ответит на оставшиеся слова…</p></div>`; return; }
    game.over = true;
    const my = game.sc, th = game.opp ? game.opp.sc : game.oppSc;
    const win = game.oppLeft && !game.opp ? 'Друг вышел — игра окончена' : my === th ? (game.opp && game.ms !== game.opp.ms ? (game.ms < game.opp.ms ? 'Ничья по очкам, но вы быстрее! 🏆' : `Ничья по очкам, ${C.esc(opp)} быстрее`) : 'Ничья!') : my > th ? 'Вы победили! 🏆' : `Победил(а) ${C.esc(opp)}`;
    const h = C.S.get('duels', []); h.unshift({ p: [me, opp], sc: [my, th], at: Date.now() }); C.S.set('duels', h.slice(0, 20)); addXP(10); best('room', my);
    box().innerHTML = `<div class="finish"><div class="big">🏆</div><h2>${win}</h2><p>${C.esc(me)}: <b>${my}</b> · ${C.esc(opp)}: <b>${th}</b></p><button class="btn btn-primary" id="rmAgain">Играть ещё</button></div>`;
    $('#rmAgain').onclick = () => { game = null; lobby(); };
  };
  if (!p2pAvailable()) box().innerHTML = '<div class="sub">⚠️ Модуль связи не загрузился. Перезапустите программу.</div>'; else lobby();
}

// ---------- 5. Дуэль вдвоём ----------
function duel() {
  const names = C.S.get('duelNames', ['Андрей', 'Друг']);
  frame('🤝 Дуэль вдвоём', `<div class="row" style="max-width:640px;margin:0 auto 10px">${keysBtn()}</div><div class="g card" style="max-width:640px; margin:0 auto; gap:12px"><div class="sub">Отвечайте по очереди. 10 раундов: переводите слово, кто точнее и быстрее — получает очки.</div><div class="row"><input class="field" id="p1" value="${C.esc(names[0])}"><input class="field" id="p2" value="${C.esc(names[1])}"></div><button class="btn btn-primary" id="duelGo">Начать</button></div>`);
  if ($('#gKeys')) $('#gKeys').onclick = () => { C.S.set('gameKeys', !useKeys()); duel(); };
  $('#duelGo').onclick = () => {
    const P = [$('#p1').value || 'Игрок 1', $('#p2').value || 'Игрок 2']; C.S.set('duelNames', P);
    const pool = shuffle(wordPool()); let r = 0, sc = [0, 0], t0;
    const round = () => {
      if (!$('#gameBox .duel')) return; // игру уже закрыли
      if (r >= 20) { const win = sc[0] === sc[1] ? 'Ничья!' : `Победил(а) ${P[sc[0] > sc[1] ? 0 : 1]} 🏆`; const h = C.S.get('duels', []); h.unshift({ p: P, sc, at: Date.now() }); C.S.set('duels', h.slice(0, 20)); addXP(10);
        $('#gameBox .duel').innerHTML = `<div class="finish"><div class="big">🏆</div><h2>${win}</h2><p>${C.esc(P[0])}: <b>${sc[0]}</b> · ${C.esc(P[1])}: <b>${sc[1]}</b></p><button class="btn btn-primary" id="again">Реванш</button></div>`; $('#again').onclick = duel; return; }
      const who = r % 2, w = pool[r % pool.length]; t0 = Date.now();
      $('#gameBox .duel').innerHTML = `<div class="duel-score"><span class="${who === 0 ? 'on' : ''}">${C.esc(P[0])}: ${sc[0]}</span><span class="sub">раунд ${Math.floor(r / 2) + 1} / 10</span><span class="${who === 1 ? 'on' : ''}">${C.esc(P[1])}: ${sc[1]}</span></div><div class="ex-q">Ход: ${C.esc(P[who])}</div><div class="ex-ru">${w.em || ''} ${C.esc(w.ru)}</div>${useKeys() ? '<input class="field ex-input" id="dIn" placeholder="по-английски…" autocomplete="off" spellcheck="false">' : `<div class="opts" id="dOpts" style="width:100%">${shuffle([w.en, ...wrongEn(w, pool)]).map((o) => `<button class="opt" data-do="${C.esc(o)}">${C.esc(o)}</button>`).join('')}</div>`}<div class="sub" id="dRes"></div>`;
      const answer = (v) => { const ok = norm(v) === norm(w.en); const fast = (Date.now() - t0) < 5000; if (ok) sc[who] += fast ? 2 : 1; $('#dRes').innerHTML = ok ? `✅ Верно${fast ? ' и быстро! +2' : ' +1'}` : `❌ Правильно: <b>${C.esc(w.en)}</b>`; C.say(w.en); r++; setTimeout(round, 1300); };
      const inp = $('#dIn');
      if (inp) { inp.focus(); inp.onkeydown = (e) => { if (e.key !== 'Enter') return; inp.disabled = true; answer(inp.value); }; }
      else $('#dOpts').querySelectorAll('.opt').forEach((b) => b.onclick = () => { $('#dOpts').querySelectorAll('.opt').forEach((x) => { x.disabled = true; if (norm(x.dataset.do) === norm(w.en)) x.classList.add('good'); }); if (norm(b.dataset.do) !== norm(w.en)) b.classList.add('bad'); answer(b.dataset.do); });
    };
    $('#gameBox').insertAdjacentHTML('beforeend', '<div class="g card duel" style="max-width:640px; margin:14px auto; gap:14px; align-items:center"></div>');
    round();
  };
}

// ---------- 6. Диалог для двоих ----------
function script() {
  frame('📜 Диалог для двоих', `<div class="g card" style="gap:12px"><div class="row"><input class="field" id="scrTopic" placeholder="Ситуация: в кафе, у врача, знакомство на выставке…" style="flex:1"><button class="btn btn-primary" id="scrGo">Создать диалог</button></div><div class="sub">ИИ напишет диалог по ролям под ваш уровень. Читайте вслух вдвоём: A и B. Нажмите 🔊 — услышите образец.</div></div><div id="scrBox"></div>`);
  $('#scrGo').onclick = async () => {
    if (!C.GEM.ok()) return C.toast('Нужен ключ Gemini или офлайн-ИИ');
    $('#scrBox').innerHTML = '<div class="sub">ИИ пишет диалог…</div>';
    try {
      const r = await askJSONSure(`Write a natural dialogue for two English learners (level ${C.S.get('level', 'A2')}), situation: "${$('#scrTopic').value || 'meeting at a cafe'}". 12-16 lines, roles A and B. JSON: {"title":"...","roles":{"A":"who A is (Russian)","B":"who B is (Russian)"},"lines":[{"who":"A","en":"...","ru":"..."}],"words":[{"en":"...","ru":"..."}]}`, ['lines']);
      $('#scrBox').innerHTML = `<div class="g card" style="gap:8px; margin-top:14px"><h3>${C.esc(r.title || '')}</h3><div class="sub">A — ${C.esc(r.roles?.A || '')} · B — ${C.esc(r.roles?.B || '')}</div>${(r.lines || []).map((l) => `<div class="msg ${l.who === 'A' ? 'ai' : 'me'}"><b>${C.esc(l.who)}:</b> ${C.esc(l.en)} <button class="spk" data-say2="${C.esc(l.en)}" style="width:30px;height:30px;font-size:13px">🔊</button><small>${C.esc(l.ru)}</small></div>`).join('')}<button class="btn" id="scrWords">+ Слова диалога в словарь</button></div>`;
      $('#scrBox').querySelectorAll('[data-say2]').forEach((b) => b.onclick = () => C.say(b.dataset.say2));
      $('#scrWords').onclick = () => { const n = C.addWords((r.words || []).map((w) => ({ ...w, lvl: 'диалог' }))); C.toast('Добавлено слов: ' + n); };
      addXP(5);
    } catch (e) { $('#scrBox').innerHTML = '<div class="sub">Ошибка: ' + C.esc(e.message) + '</div>'; }
  };
}

// ================= ПРОГРЕСС И ДОСТИЖЕНИЯ =================
const ACH = [
  ['first', '🌱', 'Первый урок', (s) => s.units >= 1], ['units10', '📚', '10 уроков', (s) => s.units >= 10], ['a1', '🥉', 'Раздел A1 пройден', (s) => s.lvlDone.A1],
  ['a2', '🥈', 'Раздел A2 пройден', (s) => s.lvlDone.A2], ['words100', '🧠', '100 слов в словаре', (s) => s.words >= 100], ['words500', '🏛️', '500 слов', (s) => s.words >= 500],
  ['xp1000', '⚡', '1000 XP', (s) => s.xp >= 1000], ['streak7', '🔥', '7 дней подряд', (s) => s.streak >= 7], ['streak30', '🌋', '30 дней подряд', (s) => s.streak >= 30],
  ['video', '🎬', 'Разобрал видео', (s) => s.videos >= 1], ['reader', '📖', 'Прочитал 5 текстов', (s) => s.reads >= 5], ['scene', '🎭', 'Прошёл сценку', (s) => (s.best.scene || 0) >= 1],
  ['duel', '🤝', 'Дуэль с другом', (s) => s.duels >= 1], ['test', '🎯', 'Прошёл тест уровня', (s) => !!s.level]
];
function stats() {
  const p = C.S.get('prog', {}), units = Object.keys(p).filter((k) => p[k] > 0).length, lvlDone = {};
  for (const [l] of LEVELS) { const u = COURSE.filter((x) => x.lvl === l); lvlDone[l] = u.length && u.every((x) => p[x.id]); }
  return { units, lvlDone, words: Object.keys(C.S.get('srs', {})).length, xp: C.S.get('xp', 0), streak: C.S.get('streak', 0), videos: Object.keys(C.S.get('videoAI', {})).length, reads: Object.keys(C.S.get('readDone', {})).length, best: C.S.get('best', {}), duels: C.S.get('duels', []).length, level: C.S.get('level', null) };
}
function renderProgress() {
  const s = stats(), d = C.S.get('daily', {}), days = [];
  for (let i = 13; i >= 0; i--) { const dt = new Date(Date.now() - i * 864e5); days.push([dt.toLocaleDateString('ru-RU', { weekday: 'short' }), d[dt.toDateString()] || 0]); }
  const max = Math.max(C.S.get('goalXp', 30), ...days.map((x) => x[1]));
  const bars = days.map(([n, v], i) => `<g><rect x="${i * 46 + 8}" y="${170 - v / max * 150}" width="30" height="${Math.max(2, v / max * 150)}" rx="6" fill="var(--ac)" opacity="${i === 13 ? 1 : 0.6}"/><text x="${i * 46 + 23}" y="190" text-anchor="middle" font-size="11" fill="currentColor" opacity=".6">${n}</text>${v ? `<text x="${i * 46 + 23}" y="${164 - v / max * 150}" text-anchor="middle" font-size="11" fill="currentColor">${v}</text>` : ''}</g>`).join('');
  const goalXp = C.S.get('goalXp', 30), goalY = 170 - goalXp / max * 150;
  const p = C.S.get('prog', {});
  const lv = LEVELS.map(([l, n, col]) => { const u = COURSE.filter((x) => x.lvl === l); const done = u.filter((x) => p[x.id]).length; return `<div class="lvrow"><b style="color:${col}">${l}</b><div class="lbar"><i style="width:${u.length ? done / u.length * 100 : 0}%; background:${col}"></i></div><span class="sub">${done}/${u.length}</span></div>`; }).join('');
  const got = ACH.filter((a) => a[3](s));
  $('#progBox').innerHTML = `<div class="row" style="flex-wrap:wrap">${[['⚡', s.xp, 'XP'], ['🔥', s.streak, 'дней подряд'], ['📚', s.units, 'уроков'], ['🧠', s.words, 'слов'], ['🎬', s.videos, 'видео'], ['📖', s.reads, 'текстов']].map(([e, v, n]) => `<div class="stat"><b>${e} ${v}</b><span>${n}</span></div>`).join('')}</div>
  <div class="prog-grid"><div class="g card"><div class="label">XP ЗА 14 ДНЕЙ · цель ${goalXp} XP в день</div><svg viewBox="0 0 650 200" class="xp-chart">${bars}<line x1="0" x2="650" y1="${goalY}" y2="${goalY}" stroke="#FFB84D" stroke-dasharray="6 6" opacity=".7"/></svg></div>
  <div class="g card"><div class="label">РАЗДЕЛЫ КУРСА</div>${lv}</div></div>
  <div class="g card"><div class="label">ДОСТИЖЕНИЯ · ${got.length} из ${ACH.length}</div><div class="ach">${ACH.map((a) => `<div class="badge ${a[3](s) ? 'on' : ''}"><span>${a[1]}</span><small>${a[2]}</small></div>`).join('')}</div></div>`;
}

export function initGames(ctx) {
  C = ctx;
  document.addEventListener('click', (e) => {
    const g = e.target.closest('[data-game]'); if (g) ({ rain, speed, listen, scene: sceneMenu, duel, room, script })[g.dataset.game]();
    const s = e.target.closest('[data-scene]'); if (s) startScene(s.dataset.scene);
  });
}
export function onGamesView(v, id) { if (v === 'games') menu(id === 'pair' ? ['room', 'duel', 'script', 'scene'] : null); else stopGame(); if (v === 'progress') renderProgress(); }
