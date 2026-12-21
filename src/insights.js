// 0.50: учёт ошибок без дублей, попытки и реальное улучшение, метрики времени/упражнений за 7/30 дней.
// Чистая логика над простыми структурами. Аудио не хранится. Проценты «качества произношения» здесь не вычисляются.
const DAY = 864e5;
const norm = (s) => String(s == null ? '' : s).toLowerCase().replace(/[’`]/g, "'").replace(/[^\p{L}\p{N}' ]/gu, ' ').replace(/\s+/g, ' ').trim();
export const KIND_OF = (cat) => /^pron:/.test(cat) ? 'pronunciation' : cat === 'vocabulary' || cat === 'spelling' ? 'vocab' : cat === 'word-order' ? 'order' : cat === 'listening' ? 'listening' : 'grammar';
export const KINDS = [['grammar', 'Грамматика'], ['vocab', 'Лексика'], ['order', 'Порядок слов'], ['listening', 'Слух'], ['pronunciation', 'Произношение']];

/** Добавить ошибку в список. Нет «различия» (w == r) — не записываем. Повтор той же пары — увеличиваем счётчик n. */
export function addMistake(list, e, now = Date.now()) {
  const arr = Array.isArray(list) ? list.filter((x) => x && typeof x === 'object') : [];
  const c = String(e.c || 'vocabulary'), w = String(e.w || '').slice(0, 140), r = String(e.r || '').slice(0, 140);
  if (!norm(r) || norm(r) === norm(w)) return { list: arr, added: false, reason: 'no-difference' };
  const key = c + '|' + norm(w) + '|' + norm(r), i = arr.findIndex((x) => x.c + '|' + norm(x.w) + '|' + norm(x.r) === key);
  if (i >= 0) { const o = arr[i]; arr[i] = { ...o, n: (Number(o.n) || 1) + 1, t: now, s: e.s || o.s }; return { list: arr.slice(-1500), added: false, merged: true }; }
  arr.push({ c, w, r, s: e.s || '', t: now, n: 1 });
  return { list: arr.slice(-1500), added: true };
}
/** Попытки по категории: [{t, ok}], последние 40. */
export function recordAttempt(att, cat, ok, now = Date.now()) {
  const a = att && typeof att === 'object' && !Array.isArray(att) ? { ...att } : {};
  const l = Array.isArray(a[cat]) ? a[cat].filter((x) => x && Number.isFinite(x.t)) : [];
  l.push({ t: now, ok: !!ok }); a[cat] = l.slice(-40); return a;
}
export const MIN_ATTEMPTS = 6;
/** Улучшение — по реальным попыткам: доля успехов в первой и второй половине. Мало данных — честно «нет данных». */
export function improvement(att, cat) {
  const l = att && Array.isArray(att[cat]) ? att[cat] : [];
  if (l.length < MIN_ATTEMPTS) return { status: 'nodata', attempts: l.length, need: MIN_ATTEMPTS };
  const h = Math.floor(l.length / 2), rate = (x) => x.filter((y) => y.ok).length / x.length, a = rate(l.slice(0, h)), b = rate(l.slice(h));
  const d = Math.round((b - a) * 100);
  return { status: d >= 15 ? 'better' : d <= -15 ? 'worse' : 'same', attempts: l.length, before: Math.round(a * 100), after: Math.round(b * 100) };
}
export const improvementText = (i) => i.status === 'nodata' ? `Пока мало попыток (${i.attempts} из ${i.need}) — вывод об улучшении не делаем.` : i.status === 'better' ? `Лучше: верных ответов ${i.before}% → ${i.after}% по ${i.attempts} попыткам.` : i.status === 'worse' ? `Стало хуже: ${i.before}% → ${i.after}% по ${i.attempts} попыткам. Стоит повторить.` : `Без заметных изменений (${i.attempts} попыток).`;

/** Что именно измерено при оценке произношения — не выдаём распознавание текста за фонемную оценку. */
export function pronunciationBasis(kind) {
  return kind === 'ai-audio' ? 'Приблизительная оценка ИИ по аудио. Это не фонемный анализ и не точный балл.'
    : kind === 'text-match' ? 'Совпадение распознанного текста с фразой. Это не оценка звуков: распознавание может ошибаться.'
      : 'Оценка недоступна.';
}

// ---- активность ----
const dk = (d) => { const x = new Date(d); return `${x.getFullYear()}-${String(x.getMonth() + 1).padStart(2, '0')}-${String(x.getDate()).padStart(2, '0')}`; };
export const dayKeyLocal = dk;
const rd = (store, k) => { const v = store.get(k, {}); return v && typeof v === 'object' && !Array.isArray(v) ? v : {}; };
function trimDays(m, keep = 400) { const ks = Object.keys(m).sort(); for (const k of ks.slice(0, Math.max(0, ks.length - keep))) delete m[k]; return m; }
/** Секунды активного времени (за один вызов не более 120 с — защита от «забытого» окна). */
export function addTime(store, secs, date = new Date()) {
  const s = Math.max(0, Math.min(120, Number(secs) || 0)); if (!s) return;
  const m = rd(store, 'timeLog'), k = dk(date); m[k] = (Number(m[k]) || 0) + s; store.set('timeLog', trimDays(m));
}
export const EVENTS = ['exercise', 'lesson', 'review', 'attempt'];
export function countEvent(store, kind, date = new Date(), n = 1) {
  if (!EVENTS.includes(kind)) return;
  const m = rd(store, 'eventLog'), k = dk(date), e = m[k] && typeof m[k] === 'object' ? m[k] : {};
  e[kind] = (Number(e[kind]) || 0) + n; m[k] = e; store.set('eventLog', trimDays(m));
}
/** Метрики за N локальных дней (включая сегодня). Нулевые данные -> enough:false (пустое состояние). */
export function rangeStats(store, days = 7, now = new Date(), { srs = {}, mistakeList = [], attempts = {} } = {}) {
  const t = rd(store, 'timeLog'), ev = rd(store, 'eventLog'), xpMap = rd(store, 'daily'), rows = [];
  for (let i = days - 1; i >= 0; i--) {
    const d = new Date(now); d.setDate(d.getDate() - i);
    const e = ev[dk(d)] || {};
    rows.push({ day: dk(d), secs: Number(t[dk(d)]) || 0, xp: Number(xpMap[d.toDateString()]) || 0, exercise: Number(e.exercise) || 0, lesson: Number(e.lesson) || 0, review: Number(e.review) || 0, attempt: Number(e.attempt) || 0 });
  }
  const sum = (k) => rows.reduce((s, r) => s + r[k], 0), from = now.getTime() - days * DAY;
  const cards = Object.values(srs || {}).filter((c) => c && typeof c === 'object');
  const dueNow = cards.filter((c) => Number(c.due) <= now.getTime()).length, mastered = cards.filter((c) => Number(c.iv) >= 21).length;
  const att = Object.values(attempts || {}).flat().filter((a) => a && a.t >= from), weak = {};
  for (const m of mistakeList || []) if (m && m.t >= from) weak[m.c] = (weak[m.c] || 0) + (Number(m.n) || 1);
  const activeDays = rows.filter((r) => r.secs || r.exercise || r.lesson || r.review || r.attempt || r.xp).length;
  return { days, rows, minutes: Math.round(sum('secs') / 60), exercises: sum('exercise'), lessons: sum('lesson'), reviews: sum('review'), attempts: att.length, correct: att.filter((a) => a.ok).length,
    xp: sum('xp'), activeDays, learned: mastered, learning: cards.length - mastered, due: dueNow, weak: Object.entries(weak).sort((a, b) => b[1] - a[1]).slice(0, 5), enough: activeDays >= 1 };
}
/** Текстовое описание графика для скринридера. */
export function chartText(rows, key, unit) { const nz = rows.filter((r) => r[key]); return nz.length ? `${unit}: ` + rows.map((r) => `${r.day.slice(5)} — ${key === 'secs' ? Math.round(r[key] / 60) : r[key]}`).join('; ') : 'Нет данных за период.'; }
/** Хранилище поверх localStorage с тем же префиксом, что и в app.js (для модулей без доступа к ctx). */
export const lsStore = {
  get(k, d) { try { const v = localStorage.getItem('ln_' + k); return v == null ? d : JSON.parse(v); } catch { return d; } },
  set(k, v) { try { localStorage.setItem('ln_' + k, JSON.stringify(v)); } catch {} }
};
