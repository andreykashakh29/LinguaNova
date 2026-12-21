// 0.49: карточка сценария в разделе «Учитель»: уровень, задача, цели, фразы, старт/пауза/выход, шаблонная практика, разбор.
import { SCENARIO_META, MODES } from './scenario-data.js';
import * as SS from './scenario-session.js';
import { mistakes } from './mistakes.js';
let C, sel = 'free', mode = 'free', drillFb = '';
const draft = () => { const s = SS.readSession(C.S); return s && s.status !== 'ended' ? s : null; };
export function selectScenario(id) { if (SCENARIO_META[id]) { sel = id; const s = draft(); if (s && s.id !== id) SS.clearSession(C.S); render(); } }
export function onTurn() { const s = draft(); if (s && s.status === 'active' && !s.template) { SS.addTurn(C.S); render(); } }
function review(s) {
  const since = s.startedAt || 0, ms = mistakes().filter((m) => m.t >= since && m.s === 'разговор');
  const r = SS.buildReview(s, ms); if (!r) return '';
  return `<div class="ln-panel" aria-live="polite"><div class="ln-kicker">РАЗБОР</div><p class="ln-caption">${C.esc(r.text)}</p>
    ${r.fixes.length ? `<ul class="ln-step-list">${r.fixes.map((f) => `<li class="ln-step"><span>${f.wrong ? '<s>' + C.esc(f.wrong) + '</s> → ' : ''}<b>${C.esc(f.right)}</b></span></li>`).join('')}</ul>` : ''}
    <div class="ln-kicker">ФРАЗЫ СЦЕНАРИЯ — добавить в словарь осознанно</div>
    <ul class="ln-step-list">${r.phrases.map((p, i) => `<li class="ln-step"><span><b>${C.esc(p.en)}</b><br><span class="ln-caption">${C.esc(p.ru)}</span></span><button type="button" class="btn" data-sc-add="${i}">В словарь</button></li>`).join('')}</ul></div>`;
}
export function render() {
  const box = C.$('#scenarioStudio'); if (!box) return;
  const m = SCENARIO_META[sel] || SCENARIO_META.free, title = (C.scenarios().find((s) => s[0] === sel) || [0, sel])[1], s = draft(), ended = SS.readSession(C.S);
  const active = s && s.id === sel ? s : null, running = active && active.status === 'active', paused = active && active.status === 'paused';
  let body = '';
  if (active && active.template) {
    const d = SS.drillItem(sel, active.drill);
    body = `<div class="ln-panel"><div class="ln-pill">Шаблонная практика</div><p class="ln-caption">${C.esc(SS.TEMPLATE_LABEL)}</p>
      <div class="ln-kicker">Фраза ${d.n}: скажите по-английски</div><p class="ln-title">${C.esc(d.ru)}</p>
      <div class="row"><input class="field" id="scDrillIn" maxlength="300" placeholder="Введите по-английски" aria-label="Ответ по-английски" style="flex:1"><button type="button" class="btn btn-primary" id="scDrillCheck">Проверить</button><button type="button" class="btn" id="scDrillShow">Показать</button></div>
      <div class="ln-feedback" id="scFb" aria-live="polite">${C.esc(drillFb)}</div><p class="ln-caption">Сравнивается текст ответа, не произношение.</p></div>`;
  }
  const goals = `<ul class="ln-step-list">${m.goals.map((g, i) => `<li class="ln-step"><label><input type="checkbox" data-sc-goal="${i}" ${active && active.goals.includes(i) ? 'checked' : ''} ${active ? '' : 'disabled'}> ${C.esc(g)}</label></li>`).join('')}</ul>`;
  const ctrl = !active
    ? `<div class="row">${MODES.map(([id, t]) => `<button type="button" class="chip ${mode === id ? 'on' : ''}" data-sc-mode="${id}" aria-pressed="${mode === id}">${C.esc(t)}</button>`).join('')}</div>
       <div class="row"><button type="button" class="btn btn-primary" id="scStart">Начать сценарий</button></div>${C.aiOk() ? '' : '<p class="ln-caption">ИИ не подключён: будет шаблонная практика по заготовленным фразам.</p>'}`
    : `<div class="row">${running ? '<button type="button" class="btn" id="scPause">Пауза</button>' : '<button type="button" class="btn btn-primary" id="scResume">Продолжить</button>'}<button type="button" class="btn" id="scEnd">Завершить с разбором</button></div>
       <p class="ln-caption">${paused ? 'Пауза: микрофон и ответы остановлены.' : active.template ? 'Шаблонная практика идёт.' : `Реплик: ${active.turns}. Отмечайте выполненные цели.`}</p>`;
  box.innerHTML = `<div class="ln-panel"><div class="ln-kicker">СЦЕНАРИЙ · ${C.esc(m.level)}</div><h2 class="ln-title">${C.esc(title)}</h2><p class="ln-caption">${C.esc(m.task)}</p>
    <div class="ln-kicker">Цели</div>${goals}
    <div class="ln-kicker">Полезные фразы</div><ul class="ln-step-list">${m.phrases.map((p) => `<li class="ln-step"><span><b>${C.esc(p.en)}</b><br><span class="ln-caption">${C.esc(p.ru)}</span></span><button type="button" class="spk" data-say="${C.esc(p.en)}" aria-label="Озвучить">🔊</button></li>`).join('')}</ul>
    ${ctrl}</div>${body}${ended && ended.status === 'ended' && ended.id === sel ? review(ended) : ''}`;
}
function ensureAI() { return C.aiOk(); }
export function initScenarioStudio(ctx) {
  C = ctx; render();
  document.addEventListener('ln:turn', (e) => { if (e.detail && e.detail.tutor) onTurn(); });
  document.addEventListener('click', (e) => {
    const t = e.target; if (!t.closest || !t.closest('#scenarioStudio')) return;
    const b = (q) => t.closest(q);
    if (b('[data-sc-mode]')) { mode = b('[data-sc-mode]').dataset.scMode; render(); }
    else if (b('#scStart')) {
      const tpl = !ensureAI(); SS.startSession(C.S, sel, mode, { template: tpl }); drillFb = '';
      if (!tpl) C.beginTopic(sel); render(); setTimeout(() => C.$('#scDrillIn')?.focus(), 0);
    }
    else if (b('#scPause')) { SS.pauseSession(C.S); C.pauseTutor(true); render(); }
    else if (b('#scResume')) { SS.resumeSession(C.S); C.pauseTutor(false); render(); }
    else if (b('#scEnd')) { C.pauseTutor(true); const s = SS.readSession(C.S); SS.endSession(C.S); if (s && s.turns >= 3 && C.dayDone) C.dayDone('talk'); C.pauseTutor(false, true); render(); }
    else if (b('[data-sc-add]')) { const p = SCENARIO_META[sel].phrases[+b('[data-sc-add]').dataset.scAdd]; const n = C.addWords([{ en: p.en, ru: p.ru, lvl: 'Сценарий' }]); C.toast(n ? 'Добавлено в словарь' : 'Уже есть в словаре'); }
    else if (b('#scDrillShow')) { const s = draft(); const d = s && SS.drillItem(sel, s.drill); if (d) { drillFb = 'Ответ: ' + d.en; C.say(d.en); render(); } }
    else if (b('#scDrillCheck')) {
      const s = draft(); if (!s || !s.template) return; const d = SS.drillItem(sel, s.drill), r = SS.checkAnswer(d.en, C.$('#scDrillIn').value);
      if (r.empty) { drillFb = 'Введите ответ или нажмите «Показать».'; render(); return; }
      if (r.tooLong) { drillFb = `Ответ слишком длинный (максимум ${SS.MAX_ANSWER} символов) — сократите его.`; render(); return; }
      if (r.ok) { drillFb = r.close ? `Почти верно: ${d.en}` : 'Верно!'; const cur = SS.readSession(C.S); C.S.set(SS.SESSION_KEY, { ...cur, drill: cur.drill + 1, turns: cur.turns + 1 }); }
      else { drillFb = `Не совпало. Правильно: ${d.en}`; const cur = SS.readSession(C.S); C.S.set(SS.SESSION_KEY, { ...cur, errors: cur.errors + 1 }); }
      render();
    }
  });
  document.addEventListener('change', (e) => { const g = e.target.closest && e.target.closest('[data-sc-goal]'); if (g) { SS.toggleGoal(C.S, +g.dataset.scGoal); render(); } });
}
