// 0.47/0.52: настройки обучения (профиль, память учителя, сводка движка, перенос данных). Только DOM-обвязка над чистыми модулями.
import { LEVELS, MINUTES, GOALS, INTERESTS, CORRECTIONS, DIFFICULTY, getProfile, saveProfile, effectiveLevel, memorySummary, clearMemory } from './profile.js';
let C;
const chips = (name, list, cur, multi) => list.map(([id, t]) => `<button type="button" class="chip ${(multi ? cur.includes(id) : cur === id) ? 'on' : ''}" data-pf="${name}" data-v="${id}" aria-pressed="${multi ? cur.includes(id) : cur === id}">${C.esc(t)}</button>`).join('');
export function renderProfile() {
  const box = C.$('#studioProfile'); if (!box) return;
  const p = getProfile(C.S), lvl = effectiveLevel(C.S), mem = memorySummary(C.S);
  box.innerHTML = `<div class="ln-panel"><div class="ln-kicker">ПРОФИЛЬ УЧЕНИКА</div><h2 class="ln-title">Как вам удобно учиться</h2>
    <p class="ln-caption">Эти настройки хранятся только на этом устройстве. Уровень: <b>${lvl}</b>${p.level ? '' : ' (из теста уровня или по умолчанию A2)'}.</p>
    <div class="ln-kicker">Уровень</div><div class="row">${chips('level', LEVELS.map((l) => [l, l]), p.level || lvl)}</div>
    <div class="ln-kicker">Цель</div><div class="row">${chips('goal', GOALS, p.goal)}</div>
    <div class="ln-kicker">Темы и интересы</div><div class="row">${chips('interests', INTERESTS, p.interests, true)}</div>
    <div class="ln-kicker">Время занятий в день</div><div class="row">${chips('minutes', MINUTES.map((m) => [String(m), m + ' мин']), String(p.minutes))}</div>
    <div class="ln-kicker">Исправлять ошибки</div><div class="row">${chips('correction', CORRECTIONS, p.correction)}</div>
    <div class="ln-kicker">Сложность разговора</div><div class="row">${chips('difficulty', DIFFICULTY, p.difficulty)}</div>
    <p class="ln-caption">Язык объяснений выбирается ниже, в блоке «Язык объяснений».</p></div>
  <div class="ln-panel"><div class="ln-kicker">ПАМЯТЬ УЧИТЕЛЯ</div><h2 class="ln-title">Помнить мои слабые темы</h2>
    <label class="row"><input type="checkbox" id="memToggle" ${mem.enabled ? 'checked' : ''}> <span>Включить локальную память (по умолчанию выключена)</span></label>
    <p class="ln-caption">Сохраняются только счётчики: слабые темы, освоенные конструкции, число слов и занятий. Без аудио, имени, ключей и текста разговоров. Данные старше 90 дней удаляются. Если включено, облачному учителю уходит только короткая сводка вида «слабые темы: articles», без имени. Без памяти учитель работает так же полноценно.</p>
    <div id="memView" class="ln-caption" aria-live="polite">${mem.enabled ? (mem.weak.length || mem.mastered.length || mem.sessions ? `Слабые: ${mem.weak.map((x) => C.esc(x.k) + ' ×' + x.n).join(', ') || '—'}. Освоено: ${mem.mastered.map((x) => C.esc(x.k)).join(', ') || '—'}. Слов: ${mem.words}. Занятий: ${mem.sessions} (${mem.minutes} мин).` : 'Пока пусто — память наполнится по мере занятий.') : 'Память выключена.'}</div>
    <div class="row"><button type="button" class="btn" id="memClear">Очистить память</button></div></div>`;
  box.onclick = (e) => {
    const b = e.target.closest('[data-pf]'); if (!b) return;
    const k = b.dataset.pf, v = b.dataset.v, cur = getProfile(C.S);
    if (k === 'interests') { const s = new Set(cur.interests); s.has(v) ? s.delete(v) : s.add(v); saveProfile(C.S, { interests: [...s] }); }
    else if (k === 'minutes') saveProfile(C.S, { minutes: +v });
    else saveProfile(C.S, { [k]: v });
    renderProfile(); C.refreshHome && C.refreshHome();
  };
  const t = box.querySelector('#memToggle');
  t.onchange = () => { C.S.set('tutorMemory', t.checked); const o = C.$('#tutorMemory'); if (o) o.checked = t.checked; renderProfile(); C.toast(t.checked ? 'Память включена' : 'Память выключена (данные остались, можно очистить)'); };
  box.querySelector('#memClear').onclick = () => { clearMemory(C.S); renderProfile(); C.toast('Память очищена'); };
}
export function initStudioSettings(ctx) { C = ctx; renderProfile(); }
