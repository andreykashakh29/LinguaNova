// Курсы «Медицинский английский» и «Психология на английском»: модули по шагам
import { DEEP, DEEP_UNITS, TRACK_NAMES, SECS, roleName as RN } from './deep.js';
import { clickable, bindWords } from './video.js';
import { scoreReading } from './speech.js';
import { printUnit } from './print.js';
import { startSceneObj } from './games.js';
let C, cur = null, step = 'words';
const $ = (s) => C.$(s);
const STEPS = [['words', '📖', 'Слова'], ['lesson', '🎯', 'Урок'], ['dialog', '💬', 'Диалог'], ['read', '📰', 'Текст'], ['quiz', '❓', 'Тест'], ['scene', '🎭', 'Сценка с ИИ'], ['paper', '🖨', 'На бумаге']];
const dp = () => C.S.get('deepProg', {});
export function mark(id, k) { const p = dp(); p[id] = p[id] || {}; if (!p[id][k]) { p[id][k] = Date.now(); C.S.set('deepProg', p); } if (k !== 'words') C.dayDone('deep'); }
const doneN = (id) => Object.keys(dp()[id] || {}).length;
export const deepUnits = () => DEEP_UNITS;
export function deepNext(track) { const m = DEEP.filter((x) => x.tr === track).find((x) => doneN(x.id) < 5) || DEEP.find((x) => x.tr === track); return m && { id: m.id, t: m.t, track }; }

// ---------- список модулей (в разделе «Курсы») ----------
export function renderDeepTracks() {
  return ['med', 'psy'].map((tr) => {
    const [em, name, desc] = TRACK_NAMES[tr], ms = DEEP.filter((m) => m.tr === tr), full = ms.filter((m) => doneN(m.id) >= 5).length, nx = deepNext(tr);
    const nxSec = nx && DEEP.find((m) => m.id === nx.id).sec;
    const secs = SECS.filter((s) => s.tr === tr).map((s, si) => {
      const list = ms.filter((m) => m.sec === s.id), dn = list.filter((m) => doneN(m.id) >= 5).length;
      return `<details class="deep-sec" ${s.id === nxSec ? 'open' : ''}><summary><span class="ds-e">${s.e}</span><b>${si + 1}. ${C.esc(s.t)}</b><small>${s.lvl}</small><span class="ds-bar"><i style="width:${Math.round(dn / list.length * 100)}%"></i></span><span class="pill">${dn}/${list.length}</span></summary>
      <div class="deep-grid">${list.map((m, i) => { const n = doneN(m.id); return `<button class="deep-mod ${n >= 5 ? 'done' : ''} ${m.id === nx?.id ? 'next' : ''}" data-deep="${m.id}" data-q="${C.esc((m.t + ' ' + m.words.map((w) => w.en + ' ' + w.ru).join(' ')).toLowerCase())}"><div class="ring sm" style="--p:${Math.round(Math.min(n, 7) / 7 * 100)}"><span>${m.e}</span></div><b>${i + 1}. ${C.esc(m.t)}</b><small>${m.lvl} · ${n}/7</small></button>`; }).join('')}</div></details>`;
    }).join('');
    return `<div class="g card deep-track ${tr}"><div class="row" style="flex-wrap:wrap"><span style="font-size:46px">${em}</span><div style="flex:1; min-width:200px"><b style="font-size:22px">${name}</b><div class="sub">${desc}</div></div><span class="pill">${full} / ${ms.length} модулей</span></div>
    <div class="row" style="flex-wrap:wrap">${nx ? `<button class="btn btn-primary" data-deep="${nx.id}">▶ Продолжить: ${C.esc(nx.t)}</button>` : ''}<input class="deep-search" data-dtr="${tr}" placeholder="🔍 Поиск темы или слова (например: kidney, тревога)"></div>${secs}</div>`;
  }).join('');
}
export function bindDeepSearch(root) {
  root.querySelectorAll('.deep-search').forEach((inp) => inp.oninput = () => {
    const q = inp.value.trim().toLowerCase(), card = inp.closest('.deep-track');
    card.querySelectorAll('.deep-sec').forEach((d) => { let any = false; d.querySelectorAll('.deep-mod').forEach((b) => { const ok = !q || b.dataset.q.includes(q); b.style.display = ok ? '' : 'none'; any ||= ok; }); d.style.display = any ? '' : 'none'; if (q) d.open = any; });
  });
}

// ---------- страница модуля ----------
export function openDeep(id) { cur = DEEP.find((m) => m.id === id); if (!cur) return; step = C.S.get('deepStep_' + id, 'words'); C.go('deep'); }
export function onDeepView(v) { if (v === 'deep' && cur) render(); }
function render() {
  const m = cur, p = dp()[m.id] || {}, sl = DEEP.filter((x) => x.sec === m.sec), idx = sl.indexOf(m), sec = SECS.find((s) => s.id === m.sec);
  setTimeout(() => $('#deepHead').scrollIntoView({ block: 'start' }), 0);
  $('#deepHead').innerHTML = `<button class="btn" data-nav="courses">← Курсы</button><div style="flex:1"><div class="sub">${TRACK_NAMES[m.tr][1]} · ${C.esc(sec?.t || '')} · модуль ${idx + 1} из ${sl.length} · ${m.lvl}</div><h1 style="margin:0">${m.e} ${C.esc(m.t)}</h1></div>`;
  $('#deepSteps').innerHTML = STEPS.map(([k, em, n], i) => `<button class="dstep ${k === step ? 'on' : ''} ${p[k] ? 'ok' : ''}" data-dstep="${k}"><span>${p[k] ? '✓' : em}</span>${i + 1}. ${n}</button>`).join('');
  C.S.set('deepStep_' + m.id, step);
  ({ words, lesson, dialog, read, quiz, scene, paper })[step]();
}
const nextBtn = () => { const i = STEPS.findIndex((s) => s[0] === step); return i < STEPS.length - 1 ? `<button class="btn btn-primary" data-dstep="${STEPS[i + 1][0]}">Дальше: ${STEPS[i + 1][2]} →</button>` : `<button class="btn btn-primary" id="dNextMod">Следующий модуль →</button>`; };
function words() {
  const m = cur;
  $('#deepBody').innerHTML = `<div class="g card" style="gap:8px"><div class="row"><div class="sub" style="flex:1">12 ключевых слов модуля. Нажмите 🔊, повторите вслух. Транскрипция — из офлайн-словаря.</div><button class="btn" id="dwAll">+ Все слова в повторение</button></div><div class="dw-list">${m.words.map((w) => `<div class="dw-row"><button class="spk" data-dsay="${C.esc(w.en)}">🔊</button><b>${C.esc(w.en)}</b><span class="ipa" data-ipa="${C.esc(w.en)}"></span><span>${C.esc(w.ru)}</span></div>`).join('')}</div><div class="label">ФРАЗЫ</div>${m.phrases.map((p) => `<div class="msg ai"><span>${C.esc(p.en)}</span> <button class="spk" data-dsay="${C.esc(p.en)}" style="width:30px;height:30px;font-size:13px">🔊</button><small>${C.esc(p.ru)}</small></div>`).join('')}<div class="row" style="justify-content:flex-end">${nextBtn()}</div></div>`;
  if (window.native?.kbWord) $('#deepBody').querySelectorAll('[data-ipa]').forEach(async (el) => { const w = el.dataset.ipa; if (w.includes(' ')) return; const x = await window.native.kbWord(w); if (x?.ipa) el.textContent = `[${x.ipa}]`; });
  $('#dwAll').onclick = () => { const n = C.addWords(m.words.map((w) => ({ ...w, lvl: m.t }))); C.toast('Добавлено слов: ' + n); mark(m.id, 'words'); };
  mark(m.id, 'words');
}
function lesson() { $('#deepBody').innerHTML = `<div class="g card" style="gap:12px; align-items:center; text-align:center"><div style="font-size:60px">🎯</div><h2>Урок-тренировка в стиле Duolingo</h2><p>Соединения, перевод, сбор фраз, аудирование, письмо и произношение — на словах и фразах этого модуля.</p><button class="btn btn-primary" id="dLes">Начать урок</button>${nextBtn()}</div>`; $('#dLes').onclick = () => { mark(cur.id, 'lesson'); C.startLesson(cur.id); }; }
function dialog() {
  const m = cur, meRole = m.my || 'P', roleName = (r) => RN(m, r);
  $('#deepBody').innerHTML = `<div class="g card" style="gap:8px"><div class="row"><div class="sub" style="flex:1">12 ключевых слов модуля. Нажмите 🔊, повторите вслух. Транскрипция — из офлайн-словаря.</div><button class="btn" id="dwAll">+ Все слова в повторение</button></div><div class="dw-list">${m.words.map((w) => `<div class="dw-row"><button class="spk" data-dsay="${C.esc(w.en)}">🔊</button><b>${C.esc(w.en)}</b><span class="ipa" data-ipa="${C.esc(w.en)}"></span><span>${C.esc(w.ru)}</span></div>`).join('')}</div><div class="label">ФРАЗЫ</div>${m.phrases.map((p) => `<div class="msg ai"><span>${C.esc(p.en)}</span> <button class="spk" data-dsay="${C.esc(p.en)}" style="width:30px;height:30px;font-size:13px">🔊</button><small>${C.esc(p.ru)}</small></div>`).join('')}<div class="row" style="justify-content:flex-end">${nextBtn()}</div></div>`;
  if (window.native?.kbWord) $('#deepBody').querySelectorAll('[data-ipa]').forEach(async (el) => { const w = el.dataset.ipa; if (w.includes(' ')) return; const x = await window.native.kbWord(w); if (x?.ipa) el.textContent = `[${x.ipa}]`; });
  $('#dwAll').onclick = () => { const n = C.addWords(m.words.map((w) => ({ ...w, lvl: m.t }))); C.toast('Добавлено слов: ' + n); mark(m.id, 'words'); };
  mark(m.id, 'words');
}
function lesson() { $('#deepBody').innerHTML = `<div class="g card" style="gap:12px; align-items:center; text-align:center"><div style="font-size:60px">🎯</div><h2>Урок-тренировка в стиле Duolingo</h2><p>Соединения, перевод, сбор фраз, аудирование, письмо и произношение — на словах и фразах этого модуля.</p><button class="btn btn-primary" id="dLes">Начать урок</button>${nextBtn()}</div>`; $('#dLes').onclick = () => { mark(cur.id, 'lesson'); C.startLesson(cur.id); }; }
function dialog() {
  const m = cur, OV = { med4: { D: 'Фармацевт', P: 'Покупатель' }, med5: { R: 'Регистратор' }, med12: { R: 'Диспетчер', P: 'Вы' }, psy4: { S: 'Сомнолог' }, psy5: { P: 'Психолог', C: 'Студент' }, psy8: { P: 'Психолог', C: 'Родитель' }, psy9: { P: 'Психолог' }, psy12: { S: 'Студент', P: 'Профессор' } };
  const meRole = m.tr === 'med' ? 'P' : (m.id === 'psy12' ? 'S' : 'C');
  const roleName = (r) => (OV[m.id] || {})[r] || { D: 'Врач', P: 'Пациент', T: 'Психолог', C: 'Клиент', R: 'Регистратор', S: 'Специалист' }[r] || r;
  $('#deepBody').innerHTML = `<div class="g card" style="gap:8px"><div class="row" style="flex-wrap:wrap"><button class="btn" id="dlPlay">▶ Прослушать диалог</button><button class="btn btn-primary" id="dlRole">🎙 Ролевое чтение: я — ${roleName(meRole)}</button><label class="row"><input type="checkbox" id="dlRu" checked> перевод</label></div><div class="sub">В ролевом чтении программа произносит реплики собеседника, а вы читаете свои вслух — она оценит каждую фразу.</div>
  <div id="dlBox">${m.dialogue.map((l, i) => `<div class="msg ${l.who === meRole ? 'me' : 'ai'} dl-line" data-li="${i}"><b>${roleName(l.who)}:</b> ${clickable(l.en)} <button class="spk" data-dsay="${C.esc(l.en)}" style="width:28px;height:28px;font-size:12px">🔊</button><small class="dl-ru">${C.esc(l.ru)}</small><div class="dl-sc"></div></div>`).join('')}</div><div class="row" style="justify-content:flex-end">${nextBtn()}</div></div>`;
  bindWords($('#dlBox'), (el) => el.closest('.dl-line')?.textContent || '');
  $('#dlRu').onchange = (e) => $('#dlBox').classList.toggle('hide-ru', !e.target.checked);
  let busy = false;
  const hl = (i) => $('#dlBox').querySelectorAll('.dl-line').forEach((x) => x.classList.toggle('now', +x.dataset.li === i));
  $('#dlPlay').onclick = async () => { if (busy) return; busy = true; for (let i = 0; i < m.dialogue.length; i++) { hl(i); await C.sayWait(m.dialogue[i].en, m.dialogue[i].who === meRole ? 'f' : 'm'); } hl(-1); busy = false; mark(m.id, 'dialog'); };
  $('#dlRole').onclick = async () => {
    if (busy) return; busy = true; let tot = 0, n = 0;
    for (let i = 0; i < m.dialogue.length; i++) {
      const l = m.dialogue[i]; hl(i); const el = $('#dlBox').querySelector(`[data-li="${i}"] .dl-sc`);
      if (l.who !== meRole) { await C.sayWait(l.en, 'm'); continue; }
      el.innerHTML = '<span class="sub">🎙 Ваша реплика — читайте…</span>';
      try { const r = await scoreReading(l.en); tot += r.score; n++; el.innerHTML = `<span class="pill">${r.score}%</span> ${r.html}`; } catch (e) { el.textContent = 'Ошибка: ' + e.message; break; }
    }
    hl(-1); busy = false; if (n) { mark(m.id, 'dialog'); C.addXP(Math.round(tot / n / 10)); C.toast(`Средняя оценка: ${Math.round(tot / n)}%`); }
  };
}
function read() {
  const m = cur;
  $('#deepBody').innerHTML = `<div class="g card" style="gap:10px"><div class="row"><h2 style="margin:0; flex:1">${C.esc(m.reading.title)}</h2><button class="btn" id="drAloud">🔊 Читать вслух</button><button class="btn" id="drTr">🌐 Перевод</button></div><div class="sub">Нажмите на любое слово — перевод, транскрипция и «+ в словарь».</div><div class="read-text" id="drText">${m.reading.text.split('\n').map((p) => `<p>${clickable(p)}</p>`).join('')}</div><div id="drRu"></div><div class="row" style="justify-content:flex-end"><button class="btn" id="drDone">✓ Прочитано</button>${nextBtn()}</div></div>`;
  bindWords($('#drText'), (el) => el.closest('p')?.textContent || '');
  $('#drAloud').onclick = () => C.sayWait(m.reading.text, 'm');
  $('#drTr').onclick = async () => { if (!C.GEM.ok()) return C.toast('Нужен ключ Gemini или офлайн-ИИ'); $('#drRu').innerHTML = '<div class="sub">Перевожу…</div>'; try { const r = await C.askJSON(`Translate into natural Russian. JSON: {"ru":"..."}\n${m.reading.text}`); $('#drRu').innerHTML = `<div class="msg ai">${C.esc(r.ru || '')}</div>`; } catch (e) { $('#drRu').innerHTML = '<div class="sub">Ошибка: ' + C.esc(e.message) + '</div>'; } };
  $('#drDone').onclick = () => { mark(m.id, 'read'); C.addXP(10); C.toast('+10 XP'); render(); };
}
function quiz() {
  const m = cur; let i = 0, ok = 0;
  const show = () => {
    if (i >= m.quiz.length) { if (ok >= m.quiz.length - 1) mark(m.id, 'quiz'); C.addXP(ok * 3); $('#deepBody').innerHTML = `<div class="g card finish"><div class="big">${ok === m.quiz.length ? '🏆' : '❓'}</div><h2>${ok} из ${m.quiz.length}</h2><p>${ok >= m.quiz.length - 1 ? 'Отлично, вы поняли текст!' : 'Перечитайте текст и попробуйте ещё раз.'}</p><div class="row"><button class="btn" data-dstep="quiz">Ещё раз</button>${nextBtn()}</div></div>`; return; }
    const q = m.quiz[i];
    $('#deepBody').innerHTML = `<div class="g card" style="gap:12px"><div class="sub">Вопрос ${i + 1} из ${m.quiz.length} · по тексту «${C.esc(m.reading.title)}»</div><div class="ex-q" style="font-size:21px">${C.esc(q.q)}</div><div class="cards">${q.o.map((o, k) => `<button class="wcard" data-qo="${k}"><b>${C.esc(o)}</b></button>`).join('')}</div></div>`;
    $('#deepBody').querySelectorAll('[data-qo]').forEach((b) => b.onclick = () => { const g = +b.dataset.qo === q.a; if (g) ok++; b.classList.add(g ? 'ok' : 'bad'); $('#deepBody').querySelector(`[data-qo="${q.a}"]`).classList.add('ok'); setTimeout(() => { i++; show(); }, 900); });
  };
  show();
}
function scene() {
  const m = cur, goals = m.phrases.slice(0, 5).map((p) => p.ru.replace(/\.$/, ''));
  $('#deepBody').innerHTML = `<div class="g card" style="gap:12px"><h2 style="margin:0">🎭 Живая сценка с ИИ</h2><p>ИИ играет роль: <b>${C.esc(m.ai)}</b>. Вы — ${C.esc(m.me)}. Задача — естественно сказать в разговоре:</p>${goals.map((g) => `<div class="goal">⬜ ${C.esc(g)}</div>`).join('')}<div class="sub">Говорите голосом или пишите. ИИ отметит выполненные задания и мягко поправит ошибки (они попадут в карту слабых мест).</div><div class="row"><button class="btn btn-primary" id="dScene">Начать сценку</button>${nextBtn()}</div></div>`;
  $('#dScene').onclick = () => { C.go('games'); setTimeout(() => startSceneObj([m.id, m.e, m.t, `${m.ai}. Topic: ${m.t}. Use vocabulary like: ${m.words.map((w) => w.en).join(', ')}`, goals.map((g) => 'Сказать: ' + g)], () => mark(m.id, 'scene')), 30); };
}
function paper() {
  const m = cur, u = DEEP_UNITS.find((x) => x.id === m.id);
  $('#deepBody').innerHTML = `<div class="g card" style="gap:12px"><h2 style="margin:0">🖨 Работа на бумаге</h2><p>Распечатайте лист, выполните задания ручкой, затем сфотографируйте — программа прочитает почерк, проверит и объяснит ошибки.</p>
  <div class="paper-opts"><button class="pk" id="pW"><span>📘</span><b>Рабочий лист</b><small>слова, перевод, составление фраз, пропуски</small></button><button class="pk" id="pT"><span>📝</span><b>Тест</b><small>12 заданий + ответы</small></button><button class="pk" id="pD"><span>✍️</span><b>Диктант</b><small>учитель диктует фразы модуля</small></button><button class="pk" id="pP"><span>📷</span><b>Проверить по фото</b><small>после выполнения</small></button></div><div class="row" style="justify-content:flex-end">${nextBtn()}</div></div>`;
  $('#pW').onclick = () => { printUnit(u, 'lesson'); mark(m.id, 'paper'); };
  $('#pT').onclick = () => { printUnit(u, 'test'); mark(m.id, 'paper'); };
  $('#pD').onclick = () => { C.S.set('dSrc', m.id); C.goSpeech('dict'); };
  $('#pP').onclick = () => C.goSpeech('photo');
}
export function initDeep(ctx) {
  C = ctx;
  document.addEventListener('click', (e) => {
    const d = e.target.closest('[data-deep]'); if (d) openDeep(d.dataset.deep);
    const s = e.target.closest('[data-dstep]'); if (s && cur) { step = s.dataset.dstep; render(); window.scrollTo?.(0, 0); }
    const sy = e.target.closest('[data-dsay]'); if (sy) C.say(sy.dataset.dsay);
    const nm = e.target.closest('#dNextMod'); if (nm) { const list = DEEP.filter((x) => x.tr === cur.tr), i = list.indexOf(cur); if (list[i + 1]) { cur = list[i + 1]; step = 'words'; render(); } else C.go('courses'); }
  });
}
