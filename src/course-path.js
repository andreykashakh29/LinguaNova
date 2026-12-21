// 0.48: путь A1–C2, A2-маршрут из существующих уроков, структура занятия и честный прогресс по шагам.
// Чистая логика: store = {get,set}; units = массив COURSE (+ пользовательские).
export const PATH_LEVELS = ['A1', 'A2', 'B1', 'B2', 'C1', 'C2'];
export const STEPS = [['goal', 'Цель'], ['explain', 'Объяснение'], ['examples', 'Примеры'], ['practice', 'Практика'], ['talk', 'Разговор'], ['review', 'Итоги']];

/** Маршрут A2: темы из существующих уроков (id проверяются тестом). */
export const A2_ROUTE = [
  { id: 'daily', t: 'Повседневная жизнь', goal: 'Рассказывать о доме, быте, привычках и людях.', units: ['a2-housework', 'a2-flat', 'a2-character', 'a2-appearance', 'a2-sport', 'a2-healthy', 'a2-weather-talk'] },
  { id: 'questions', t: 'Вопросы и просьбы', goal: 'Задавать вопросы, просить о помощи и приглашать.', units: ['a2-questions', 'a2-directions', 'a2-cafe', 'a2-shop', 'a2-invitation', 'a2-should'] },
  { id: 'tenses', t: 'Времена', goal: 'Говорить о прошлом, настоящем и планах.', units: ['a2-continuous', 'a2-past', 'a2-past-simple', 'a2-future', 'a2-compare'] },
  { id: 'work', t: 'Работа', goal: 'Рассказать о работе, встречах и сроках.', units: ['a2-work', 'a2-bank', 'a2-post', 'a2-internet'] },
  { id: 'travel', t: 'Путешествия', goal: 'Справиться в поездке: транспорт, отель, помощь.', units: ['a2-airport', 'a2-hotel', 'a2-train', 'a2-taxi', 'a2-sightseeing', 'a2-holiday', 'a2-doctor', 'a2-pharmacy', 'a2-emergency'] }
];
/** Уроки → сценарий разговора из каталога SCENARIOS (для шага «Разговор»). */
export const UNIT_SCENARIO = { 'a2-airport': 'airport', 'a2-hotel': 'hotel', 'a2-cafe': 'cafe', 'a2-shop': 'shop', 'a2-doctor': 'doctor', 'a2-directions': 'city', 'a2-train': 'train', 'a2-taxi': 'taxi', 'a2-pharmacy': 'pharmacy', 'a2-work': 'meeting', 'a2-past': 'story', 'a2-past-simple': 'story', 'a2-future': 'future', 'a2-plans': 'future', 'a2-invitation': 'friend', 'a2-sport': 'hobbies', 'a2-internet': 'phone', 'a2-post': 'delivery', 'b2-work': 'interview', 'a1-hello': 'meet' };

const SOLID = 25; // от стольки уроков уровень считаем реально покрытым
export function coverage(units) {
  return PATH_LEVELS.map((lvl) => {
    const us = (units || []).filter((u) => u && u.lvl === lvl);
    const words = us.reduce((s, u) => s + (u.words ? u.words.length : 0), 0), phrases = us.reduce((s, u) => s + (u.phrases ? u.phrases.length : 0), 0);
    const status = us.length === 0 ? 'none' : us.length >= SOLID ? 'solid' : 'partial';
    const note = status === 'none' ? 'Материалов пока нет — уровень не заявляется как пройденный.' : status === 'partial' ? 'Часть материалов, не полный курс.' : 'Есть уроки, слова и фразы.';
    return { lvl, units: us.length, words, phrases, status, note };
  });
}
const sp = (store) => { const p = store.get('lessonSteps', {}); return p && typeof p === 'object' && !Array.isArray(p) ? p : {}; };
/** Краткое русское объяснение строится из самих данных урока (без выдуманных правил). */
export function lessonOutline(u) {
  const words = (u.words || []).slice(0, 10), phrases = (u.phrases || []);
  const ex = phrases.slice(0, 3).map((p) => ({ en: p.en, ru: p.ru }));
  return {
    id: u.id, title: u.t, lvl: u.lvl,
    goal: `К концу урока вы сможете использовать ${phrases.length} полезных фраз по теме «${u.t}».`,
    explain: `Тема «${u.t}». Выучите ключевые слова: ${words.slice(0, 5).map((w) => `${w.en} — ${w.ru}`).join('; ')}. Затем посмотрите, как они работают во фразах.`,
    examples: ex, practiceCount: Math.min(5, Math.max(3, Math.ceil(words.length / 2))), scenario: UNIT_SCENARIO[u.id] || null
  };
}
export function markStep(store, unitId, step, now = Date.now()) {
  if (!STEPS.some((s) => s[0] === step) || !unitId) return false;
  const all = sp(store), cur = all[unitId] && typeof all[unitId] === 'object' ? all[unitId] : {};
  if (!cur[step]) cur[step] = now; all[unitId] = cur; store.set('lessonSteps', all); return true;
}
export function unitProgress(store, unitId) {
  const cur = sp(store)[unitId] || {}, done = STEPS.filter(([k]) => cur[k]).length;
  const resume = STEPS.find(([k]) => !cur[k]);
  return { done, total: STEPS.length, pct: Math.round(done / STEPS.length * 100), resume: resume ? resume[0] : null };
}
/** Завершение урока: прогресс prog[u.id] растёт всегда, XP — только при первом прохождении. */
export function completeUnit(store, unitId) {
  const p = store.get('prog', {}); const prog = p && typeof p === 'object' && !Array.isArray(p) ? p : {};
  const first = !(prog[unitId] > 0); prog[unitId] = (Number(prog[unitId]) || 0) + 1; store.set('prog', prog);
  return { first, runs: prog[unitId] };
}
/** Маршрут A2 с реальным прогрессом по завершённым урокам. */
export function routeProgress(store, units, route = A2_ROUTE) {
  const prog = store.get('prog', {}) || {}, have = new Set((units || []).map((u) => u.id));
  return route.map((g) => {
    const ids = g.units.filter((id) => have.has(id)), done = ids.filter((id) => prog[id] > 0).length;
    return { ...g, ids, done, total: ids.length, next: ids.find((id) => !(prog[id] > 0)) || null };
  });
}
/** Следующий шаг пути: незавершённый урок A2-маршрута (в порядке групп), иначе null. */
export function nextRouteStep(store, units, route = A2_ROUTE) {
  const rp = routeProgress(store, units, route); const g = rp.find((x) => x.next);
  return g ? { group: g.t, unitId: g.next } : null;
}

/** Урок дня по эффективному уровню (профиль > тест > A2). Прогресс не меняется. fallback/note — честное пояснение, если уровень покрыт частично. */
export function pickNextUnit(list, p, lvl) {
  const order = PATH_LEVELS, done = (u) => (Number(p && p[u.id]) || 0) > 0, at = (l) => list.filter((u) => u.lvl === l), pend = (l) => at(l).find((u) => !done(u));
  let u = null;
  if (lvl === 'A2') { const nx = nextRouteStep({ get: (k, d) => (k === 'prog' ? p : d) }, list); u = nx && list.find((x) => x.id === nx.unitId) || null; }
  if (!u) u = pend(lvl) || null;
  if (u) return { unit: u, level: lvl, fallback: false, note: '' };
  const i = order.indexOf(lvl), up = order.slice(i + 1), down = order.slice(0, Math.max(0, i)).reverse();
  if (!at(lvl).length) { // уровня нет в курсе: ближайший ниже с непройденным, затем выше
    const alt = [...down, ...up].find((l) => pend(l));
    if (alt) return { unit: pend(alt), level: alt, fallback: true, note: `Для уровня ${lvl} уроков пока нет — показан ближайший доступный: ${alt}.` };
  } else { const alt = up.find((l) => pend(l)); if (alt) return { unit: pend(alt), level: alt, fallback: true, note: `Все уроки ${lvl} пройдены — следующий уровень: ${alt}.` }; }
  const any = list.find((x) => !done(x)); if (any) return { unit: any, level: any.lvl, fallback: true, note: `Подходящих уроков для ${lvl} нет — показан доступный: ${any.lvl}.` };
  const rep = at(lvl)[0] || list[0]; return { unit: rep, level: rep && rep.lvl, fallback: true, note: 'Все уроки пройдены — можно повторить.' };
}
