// 0.49: сессия сценария (старт, пауза, выход, продолжение), шаблонная практика без ИИ, разбор по завершении.
// Чистая логика. Полные стенограммы не хранятся: только id, режим, число реплик, отмеченные цели.
import { SCENARIO_META } from './scenario-data.js';
export const SESSION_KEY = 'scenarioSession';
const MODES = ['free', 'train'];
const meta = (id) => (typeof id === 'string' && Object.prototype.hasOwnProperty.call(SCENARIO_META, id) ? SCENARIO_META[id] : null); // own-property: 'constructor', '__proto__' и т. п. — неизвестный id
export function readSession(store) {
  const s = store.get(SESSION_KEY, null);
  if (!s || typeof s !== 'object' || Array.isArray(s) || !meta(s.id)) return null;
  const m = meta(s.id), goals = Array.isArray(s.goals) ? [...new Set(s.goals.map(Number).filter((i) => Number.isInteger(i) && i >= 0 && i < m.goals.length))] : [];
  return { id: s.id, mode: MODES.includes(s.mode) ? s.mode : 'free', status: ['active', 'paused', 'ended'].includes(s.status) ? s.status : 'paused', turns: Math.max(0, Math.min(999, Math.floor(Number(s.turns)) || 0)), goals, template: !!s.template, drill: Math.max(0, Math.floor(Number(s.drill)) || 0), startedAt: Number(s.startedAt) || 0, errors: Math.max(0, Math.floor(Number(s.errors)) || 0) };
}
const save = (store, s) => { store.set(SESSION_KEY, s); return s; };
export function startSession(store, id, mode = 'free', { template = false, now = Date.now() } = {}) {
  if (!meta(id)) return null;
  return save(store, { id, mode: MODES.includes(mode) ? mode : 'free', status: 'active', turns: 0, goals: [], template: !!template, drill: 0, startedAt: now, errors: 0 });
}
export function pauseSession(store) { const s = readSession(store); if (!s || s.status !== 'active') return s; return save(store, { ...s, status: 'paused' }); }
export function resumeSession(store) { const s = readSession(store); if (!s || s.status === 'ended') return null; return save(store, { ...s, status: 'active' }); }
export function addTurn(store) { const s = readSession(store); if (!s || s.status !== 'active') return s; return save(store, { ...s, turns: s.turns + 1 }); }
export function toggleGoal(store, i) {
  const s = readSession(store); if (!s || s.status === 'ended') return s;
  const goals = s.goals.includes(i) ? s.goals.filter((x) => x !== i) : [...s.goals, i].filter((x) => x >= 0 && x < meta(s.id).goals.length);
  return save(store, { ...s, goals });
}
export function endSession(store) { const s = readSession(store); if (!s) return null; return save(store, { ...s, status: 'ended' }); }
export function clearSession(store) { store.set(SESSION_KEY, null); }

/** Подсказка в системный промпт: задача, цели и режим. Без персональных данных. */
export function scenarioHint(id, mode) {
  const m = meta(id); if (!m) return '';
  const base = `Role-play task: ${m.task.replace(/\(.*?\)/g, '').trim()} Student goals: ${m.goals.join('; ')}. `;
  return (base + (mode === 'train'
    ? 'Training mode: guide the student through the goals one at a time, wait for their attempt before helping, keep each turn short.'
    : 'Free mode: let the student lead the conversation, answer naturally, do not lecture.')).slice(0, 520);
}

// ----- шаблонная практика (НЕ ИИ): русская ситуация -> английская фраза из каталога -----
const norm = (s) => String(s).toLowerCase().replace(/[’`]/g, "'").replace(/[^a-z0-9' ]/g, ' ').replace(/\s+/g, ' ').trim();
// Расстояние Левенштейна: две строки матрицы, O(n*m) только в пределах MAX_ANSWER (см. checkAnswer).
function lev(a, b) { let prev = Array.from({ length: b.length + 1 }, (_, j) => j); for (let i = 1; i <= a.length; i++) { const cur = [i]; for (let j = 1; j <= b.length; j++) cur[j] = Math.min(prev[j] + 1, cur[j - 1] + 1, prev[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1)); prev = cur; } return prev[b.length]; }
/** Максимальная длина ответа/эталона (символов) для сравнения; больше — отказ без вычислений. */
export const MAX_ANSWER = 300;
export const TEMPLATE_LABEL = 'Шаблонная практика: это заготовленные фразы, а не ИИ-собеседник. Для живого разговора подключите ИИ в настройках.';
export function drillItem(id, i) {
  const m = meta(id); if (!m || !m.phrases.length) return null;
  const p = m.phrases[((i % m.phrases.length) + m.phrases.length) % m.phrases.length];
  return { n: i + 1, total: m.phrases.length, ru: p.ru, en: p.en };
}
/** ok — совпадает; close — одна-две опечатки; иначе — неверно. Это сравнение текста, не оценка произношения. */
export function checkAnswer(expected, got) {
  if (got == null) got = '';
  if (typeof got === 'string' && got.length > MAX_ANSWER * 4) return { ok: false, close: false, tooLong: true }; // не нормализуем огромный ввод
  const a = norm(expected).slice(0, MAX_ANSWER * 2), b = norm(got);
  if (!b) return { ok: false, close: false, empty: true };
  if (a === b) return { ok: true, close: false };
  if (b.length > MAX_ANSWER || a.length > MAX_ANSWER) return { ok: false, close: false, tooLong: true };
  const lim = Math.max(1, Math.floor(a.length * 0.12));
  if (Math.abs(a.length - b.length) > lim) return { ok: false, close: false, distance: Math.abs(a.length - b.length) }; // разница длин уже больше допуска
  const d = lev(a, b), close = d <= lim;
  return { ok: close, close, distance: d };
}
/** Разбор: что сделано, какие цели не отмечены, ошибки сессии, полезные фразы для словаря. */
export function buildReview(session, sessionMistakes = []) {
  const m = session && meta(session.id); if (!m) return null;
  const done = session.goals.map((i) => m.goals[i]).filter(Boolean), left = m.goals.filter((_, i) => !session.goals.includes(i));
  const fixes = (Array.isArray(sessionMistakes) ? sessionMistakes : []).slice(0, 5).map((x) => ({ wrong: String(x.w || '').slice(0, 140), right: String(x.r || '').slice(0, 140) })).filter((x) => x.right);
  const enough = session.turns >= 3;
  return { id: session.id, turns: session.turns, goalsDone: done.length, goalsTotal: m.goals.length, done, left, fixes, phrases: m.phrases,
    text: !enough ? 'Слишком мало реплик для вывода — продолжите или повторите сценарий.' : left.length ? `Выполнено целей: ${done.length} из ${m.goals.length}. В следующий раз попробуйте: ${left[0].toLowerCase()}.` : 'Все цели отмечены. Повторите сценарий с более сложным режимом.' };
}
