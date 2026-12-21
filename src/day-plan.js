// 0.47: единый адаптивный план на сегодня. Чистая логика: данные приходят снаружи, действия — строки (action, arg).
// Баланс: повторение / новая тема / слабое место / произношение / разговор, в пределах времени ученика.
export const dayKey = (date = new Date()) => { const d = new Date(date); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`; };

/** candidates in priority order; each has group for balance. */
export function candidates({ level = 'A2', due = 0, next = null, weak = null, pronSound = null, day = 0, testDone = true, deep = null } = {}) {
  const C = [];
  if (!testDone) C.push({ k: 'test', g: 'new', m: 10, em: '🧭', t: 'Тест уровня (20 вопросов)', why: 'Тест подберёт уровень, пока выбран ' + level + ' по умолчанию.', action: 'go', arg: 'test' });
  if (due > 0) C.push({ k: 'review', g: 'rep', m: Math.min(12, Math.max(3, Math.ceil(due / 3))), em: '🧠', t: `Повторить слова: ${due}`, why: 'Слова пора повторить — так они остаются в памяти.', action: 'go', arg: 'words' });
  if (weak) C.push({ k: 'weak', g: 'weak', m: 5, em: '🎯', t: `Слабое место: ${weak.name}`, why: `Здесь недавно были ошибки (${weak.n}), короткая тренировка поможет.`, action: 'weak', arg: weak.cat });
  if (next) C.push({ k: 'lesson', g: 'new', m: 10, em: '📘', t: `Урок: ${next.t}`, why: next.note || `Следующий шаг курса для уровня ${level} — новая тема вашего пути.`, action: 'lesson', arg: next.id });
  if (pronSound) C.push({ k: 'pron', g: 'pron', m: 7, em: '👄', t: `Произношение: ${pronSound.name}`, why: pronSound.weak ? 'Этот звук чаще всего вызывает ошибки.' : 'Короткая практика звука на сегодня.', action: 'pron', arg: pronSound.id });
  C.push({ k: 'talk', g: 'talk', m: 5, em: '💬', t: 'Разговор с учителем: 5 минут', why: 'Применить выученное в живой речи.', action: 'go', arg: 'tutor' });
  C.push({ k: 'shadow', g: 'pron', m: 7, em: '🎧', t: 'Шэдоуинг: 5 фраз', why: 'Повторение за диктором тренирует ритм.', action: 'shadow', arg: '' });
  C.push(day % 2 ? { k: 'dict', g: 'listen', m: 8, em: '✍️', t: 'Диктант на слух', why: 'Слух и письмо вместе.', action: 'dict', arg: '' } : { k: 'paper', g: 'listen', m: 12, em: '📄', t: 'Письменный лист: распечатать и проверить фото', why: 'Письменная практика без экрана.', action: 'paper', arg: '' });
  if (deep) C.push({ k: 'deep', g: 'new', m: 15, em: deep.track === 'med' ? '⚕️' : '🧠', t: `${deep.track === 'med' ? 'Медицина' : 'Психология'}: ${deep.t}`, why: 'Профессиональная тема из вашего курса.', action: 'deep', arg: deep.id });
  return C;
}

/**
 * Выбор элементов по бюджету. Выполненные всегда остаются (прогресс дня не пропадает), пропущенные заменяются.
 * Один элемент на группу сначала, потом добор до времени.
 */
export function pickPlan(cands, { minutes = 10, done = {}, skipped = {} } = {}) {
  const budget = Math.max(5, minutes), by = new Map(cands.map((c) => [c.k, c]));
  const chosen = [], used = new Set(), groups = new Set();
  const add = (c) => { chosen.push(c); used.add(c.k); groups.add(c.g); };
  for (const k of Object.keys(done)) if (by.has(k)) add(by.get(k));
  let spent = chosen.reduce((s, c) => s + c.m, 0);
  const ok = (c) => !used.has(c.k) && !skipped[c.k];
  for (const c of cands) { if (!ok(c) || groups.has(c.g)) continue; if (spent + c.m <= budget || !chosen.length) { add(c); spent += c.m; } }
  // не пусто: если ничего не влезло, берём самый короткий доступный
  if (!chosen.length) { const r = cands.filter(ok).sort((a, b) => a.m - b.m)[0]; if (r) add(r); }
  const order = new Map(cands.map((c, i) => [c.k, i]));
  return chosen.sort((a, b) => order.get(a.k) - order.get(b.k));
}
/** Замена: следующий доступный кандидат вместо ключа (для «Сменить»). Возвращает новый skipped. */
export function skipKey(skipped, key) { return { ...skipped, [key]: true }; }

const MAP_KEY = 'planState'; // { 'YYYY-MM-DD': { skipped:{}, awarded:{} } }, хранится 14 дней
const readState = (store) => { const s = store.get(MAP_KEY, {}); return s && typeof s === 'object' && !Array.isArray(s) ? s : {}; };
export function daySkipped(store, date = new Date()) { const e = readState(store)[dayKey(date)]; return e && e.skipped && typeof e.skipped === 'object' ? e.skipped : {}; }
export function skipToday(store, key, date = new Date()) {
  const all = readState(store), k = dayKey(date), e = all[k] || { skipped: {}, awarded: {} };
  e.skipped = { ...(e.skipped || {}), [String(key)]: true }; all[k] = e; trim(all); store.set(MAP_KEY, all);
}
export function unskipToday(store, date = new Date()) { const all = readState(store), k = dayKey(date); if (all[k]) { all[k].skipped = {}; store.set(MAP_KEY, all); } }
function trim(all) { const keys = Object.keys(all).sort().slice(-14); for (const k of Object.keys(all)) if (!keys.includes(k)) delete all[k]; }
/**
 * XP не больше одного раза за (локальный день, ключ). Возвращает true, если награду нужно начислить сейчас.
 * Ключ может содержать id урока: 'lesson:a2-hotel'.
 */
export function claimXp(store, key, date = new Date()) {
  const all = readState(store), k = dayKey(date), e = all[k] || { skipped: {}, awarded: {} };
  e.awarded = e.awarded && typeof e.awarded === 'object' ? e.awarded : {};
  if (e.awarded[key]) return false;
  e.awarded[key] = 1; all[k] = e; trim(all); store.set(MAP_KEY, all); return true;
}
/** Единые значения XP дня для всех виджетов главной: «X / цель» и полоса не превышают цель, фактический XP (got) не теряется. */
export function dayXp(store, date = new Date()) {
  const g = Number(store.get('goalXp', 30)), goal = Number.isFinite(g) && g >= 1 ? Math.floor(g) : 30, d = store.get('daily', {});
  const v = d && typeof d === 'object' && !Array.isArray(d) ? Number(d[new Date(date).toDateString()]) : 0, got = Number.isFinite(v) && v > 0 ? v : 0;
  return { goal, got, shown: Math.min(got, goal), over: Math.max(0, got - goal), pct: Math.min(100, Math.round(got / goal * 100)), done: got >= goal };
}
export function planSummary(items, done = {}) {
  const n = items.filter((i) => done[i.k]).length;
  return { total: items.length, done: n, minutes: items.reduce((s, i) => s + i.m, 0), pct: items.length ? Math.round(n / items.length * 100) : 0 };
}
