// 0.51: единый источник данных словаря и интервальное повторение (SM-2 с 4 оценками).
// Карточки: { en, ru, em, lvl, ctx, ef, iv (дни), reps, lapses, due (мс), added, last, prev }. Ключ — нормализованный en (как раньше: lowercase).
// Чистые функции; время передаётся параметром now. Старые карточки и расписание сохраняются.
const DAY = 864e5, MIN = 6e4;
export const GRADES = [['Снова', 0], ['Трудно', 1], ['Хорошо', 2], ['Легко', 3]];
export const keyOf = (en) => String(en == null ? '' : en).toLowerCase().replace(/\s+/g, ' ').trim();
const nr = (s) => String(s == null ? '' : s).toLowerCase().replace(/ё/g, 'е').replace(/\s+/g, ' ').trim();
const num = (v, d) => (Number.isFinite(Number(v)) && v !== null && v !== '' ? Number(v) : d);
export const startOfDay = (ms, plusDays = 0) => { const d = new Date(ms); d.setHours(0, 0, 0, 0); d.setDate(d.getDate() + plusDays); return d.getTime(); };

/** Починка одной карточки: неверные даты/числа заменяются разумными значениями. Возвращает null, если нет слова. */
export function fixCard(c, now = Date.now()) {
  if (!c || typeof c !== 'object' || !keyOf(c.en)) return null;
  const iv = Math.max(0, Math.min(3650, num(c.iv, 0))), reps = Math.max(0, Math.floor(num(c.reps, 0))), added = num(c.added, now);
  let due = num(c.due, now); if (!(due > 1e11) || due > now + 5 * 365 * DAY) due = iv >= 1 ? startOfDay(now, Math.round(iv)) : now;
  const o = { ...c, en: String(c.en).trim(), ru: String(c.ru == null ? '' : c.ru), em: String(c.em || ''), lvl: String(c.lvl || ''), ef: Math.max(1.3, Math.min(3, num(c.ef, 2.5))), iv, reps, lapses: Math.max(0, Math.floor(num(c.lapses, 0))), due, added: added > 1e11 ? added : now };
  if (c.last != null) o.last = num(c.last, undefined);
  return o;
}
/** Слияние двух карточек одного слова: расписание берётся у более изученной, значения (ru) объединяются без потерь. */
export function mergeCards(a, b) {
  const adv = (b.reps + b.lapses) > (a.reps + a.lapses) ? b : a, oth = adv === a ? b : a;
  const rus = []; for (const x of [adv.ru, oth.ru]) for (const part of String(x).split(' / ')) if (part.trim() && !rus.some((r) => nr(r) === nr(part))) rus.push(part.trim());
  return { ...oth, ...adv, ru: rus.slice(0, 3).join(' / '), em: adv.em || oth.em, lvl: adv.lvl || oth.lvl, ctx: adv.ctx || oth.ctx || undefined, added: Math.min(a.added, b.added) };
}
/** Миграция всего словаря: ключи нормализуются, дубли сливаются, плохие записи отбрасываются. Не бросает. */
export function migrate(map, now = Date.now()) {
  const out = {}; let changed = false;
  if (!map || typeof map !== 'object' || Array.isArray(map)) return { map: {}, changed: map != null && !(typeof map === 'object' && !Array.isArray(map)), dropped: 0 };
  let dropped = 0;
  for (const [k, raw] of Object.entries(map)) {
    const c = fixCard(raw, now); if (!c) { dropped++; changed = true; continue; }
    const key = keyOf(c.en); if (key !== k || JSON.stringify(c) !== JSON.stringify(raw)) changed = true;
    out[key] = out[key] ? (changed = true, mergeCards(out[key], c)) : c;
  }
  return { map: out, changed, dropped };
}
/** Добавление слов/фраз. Новая карточка — расписание «сейчас»; существующая не сбрасывается, новое значение дописывается. */
export function addCards(map, list, now = Date.now()) {
  const m = { ...(map || {}) }; let added = 0, merged = 0;
  for (const w of Array.isArray(list) ? list : []) {
    if (!w || !keyOf(w.en)) continue;
    const k = keyOf(w.en), ru = String(w.ru || '').trim(), ex = m[k];
    if (!ex) { m[k] = { en: String(w.en).replace(/\s+/g, ' ').trim(), ru, em: w.em || '', lvl: w.lvl || '', ...(w.ctx ? { ctx: String(w.ctx).slice(0, 200) } : {}), ef: 2.5, iv: 0, reps: 0, due: now, added: now }; added++; continue; }
    const rus = String(ex.ru || '').split(' / ').filter(Boolean);
    if (ru && !rus.some((r) => nr(r) === nr(ru)) && rus.length < 3) { m[k] = { ...ex, ru: [...rus, ru].join(' / ') }; merged++; }
    if (w.ctx && !ex.ctx) m[k] = { ...m[k], ctx: String(w.ctx).slice(0, 200) };
  }
  return { map: m, added, merged };
}

/** Новое состояние карточки после оценки q: 0 Снова, 1 Трудно, 2 Хорошо, 3 Легко. Прежнее состояние кладётся в prev (для отмены). */
export function schedule(card, q, now = Date.now()) {
  const c = fixCard(card, now); if (!c) return card;
  if (![0, 1, 2, 3].includes(q)) return c;
  const prev = { ef: c.ef, iv: c.iv, reps: c.reps, lapses: c.lapses, due: c.due, last: c.last };
  let { ef, iv, reps, lapses } = c, due;
  if (q === 0) { reps = 0; iv = 0; ef = Math.max(1.3, ef - 0.2); lapses++; due = now + MIN; }
  else {
    const before = iv;
    if (reps === 0) iv = q === 1 ? 0.5 : q === 2 ? 1 : 4;
    else if (reps === 1) iv = q === 1 ? 2 : q === 2 ? 3 : 6;
    else iv = Math.round(iv * (q === 1 ? 1.2 : q === 2 ? ef : ef * 1.3));
    if (q >= 2 && reps >= 1) iv = Math.max(iv, Math.floor(before) + 1); // хорошая оценка не уменьшает интервал
    ef = Math.max(1.3, Math.min(3, ef + (q === 1 ? -0.15 : q === 3 ? 0.15 : 0))); reps++;
    due = iv < 1 ? now + Math.round(iv * DAY) : startOfDay(now, Math.round(iv)); // с суток — по локальному календарному дню
  }
  return { ...c, ef, iv, reps, lapses, due, last: now, prev };
}
export const undoCard = (card) => { if (!card || !card.prev) return card; const { prev, ...rest } = card; const o = { ...rest, ...prev }; if (prev.last == null) delete o.last; return o; };
/** Отложить карточку до завтра (локальный день) без изменения истории. */
export const postpone = (card, now = Date.now()) => { const c = fixCard(card, now); return c ? { ...c, due: startOfDay(now, 1), prev: { ef: c.ef, iv: c.iv, reps: c.reps, lapses: c.lapses, due: c.due, last: c.last } } : card; };
export function intervalText(card, q, now = Date.now()) {
  const x = schedule(card, q, now), ms = x.due - now;
  if (x.iv >= 1) return Math.round(x.iv) + ' дн'; // номинальный интервал (срок наступает с начала локального дня)
  if (ms < 6 * 36e5 && ms < DAY / 4) return ms < 3 * MIN ? '1 мин' : Math.max(1, Math.round(ms / MIN)) + ' мин';
  if (ms < DAY) return Math.max(1, Math.round(ms / 36e5)) + ' ч';
  return Math.max(1, Math.round(ms / 36e5)) + ' ч';
}
export const previews = (card, now = Date.now()) => GRADES.map(([name, q]) => ({ name, q, text: intervalText(card, q, now) }));

export const isDue = (c, now = Date.now()) => num(c && c.due, 0) <= now;
export function status(c, now = Date.now()) {
  if (num(c.iv, 0) >= 21) return 'mastered';
  if (!c.reps && !c.lapses && !c.last) return 'new';
  return 'learning';
}
export const STATUS_FILTERS = [['all', 'Все'], ['new', 'Новые'], ['learning', 'Учатся'], ['due', 'К повторению'], ['mastered', 'Освоены']];
export const matchesStatus = (c, f, now = Date.now()) => f === 'all' || !f ? true : f === 'due' ? isDue(c, now) : status(c, now) === f;
export function search(cards, { q = '', status: st = 'all', theme = '' } = {}, now = Date.now()) {
  const t = nr(q);
  return (Array.isArray(cards) ? cards : Object.values(cards || {})).filter((c) => c && c.en && matchesStatus(c, st, now) && (!theme || (c.lvl || 'без темы') === theme) && (!t || nr(c.en).includes(t) || nr(c.ru).includes(t)));
}
export const counts = (cards, now = Date.now()) => { const l = Object.values(cards || {}).filter((c) => c && c.en), o = { all: l.length, new: 0, learning: 0, due: 0, mastered: 0 }; for (const c of l) { o[status(c, now)]++; if (isDue(c, now)) o.due++; } return o; };
export const dueList = (map, now = Date.now()) => Object.values(map || {}).filter((c) => c && c.en && isDue(c, now)).sort((a, b) => num(a.due, 0) - num(b.due, 0));
