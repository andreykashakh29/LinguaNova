// 0.47: профиль ученика и локальная opt-in память учителя. Чистые функции: store = {get(k,d), set(k,v)}.
// Ничего не пишется при чтении; повреждённые данные заменяются безопасными значениями; старые настройки не переписываются.
export const PROFILE_VERSION = 1;
export const LEVELS = ['A1', 'A2', 'B1', 'B2', 'C1', 'C2'];
export const MINUTES = [5, 10, 15, 20, 30];
export const GOALS = [['travel', 'Путешествия'], ['talk', 'Свободный разговор'], ['work', 'Работа'], ['study', 'Учёба'], ['culture', 'Театр и звук'], ['exam', 'Экзамен']];
export const INTERESTS = [['daily', 'Повседневное'], ['travel', 'Путешествия'], ['work', 'Работа'], ['stage', 'Театр и звук'], ['study', 'Учёба'], ['med', 'Медицина'], ['psy', 'Психология'], ['music', 'Музыка']];
export const CORRECTIONS = [['after', 'После реплики'], ['now', 'Сразу']];
export const DIFFICULTY = [['easy', 'Проще'], ['normal', 'Обычная'], ['hard', 'Сложнее']];
const LANGS = ['ru', 'mix', 'en'];
const ids = (a) => a.map((x) => x[0]);

export function levelOf(v, fallback = 'A2') {
  const m = /(A1|A2|B1|B2|C1|C2)/i.exec(String(v || ''));
  return m ? m[1].toUpperCase() : fallback;
}
const pickOne = (v, list, d) => (list.includes(v) ? v : d);

export function defaultProfile() {
  return { v: PROFILE_VERSION, goal: 'talk', level: null, interests: ['daily', 'travel'], minutes: 10, correction: 'after', difficulty: 'normal' };
}
/** Проверка/нормализация произвольного объекта (из хранилища, импорта). Никогда не бросает. */
export function cleanProfile(raw) {
  const d = defaultProfile(), r = raw && typeof raw === 'object' && !Array.isArray(raw) ? raw : {};
  const interests = Array.isArray(r.interests) ? [...new Set(r.interests.filter((x) => ids(INTERESTS).includes(x)))].slice(0, 8) : d.interests;
  return {
    v: PROFILE_VERSION,
    goal: pickOne(r.goal, ids(GOALS), d.goal),
    level: LEVELS.includes(r.level) ? r.level : null,
    interests,
    minutes: MINUTES.includes(Number(r.minutes)) ? Number(r.minutes) : d.minutes,
    correction: pickOne(r.correction, ids(CORRECTIONS), d.correction),
    difficulty: pickOne(r.difficulty, ids(DIFFICULTY), d.difficulty)
  };
}
export function getProfile(store) { return cleanProfile(store.get('profile', null)); }
/** Эффективный уровень: явный выбор в профиле > прежний сохранённый (тест уровня) > A2 для нового профиля. */
export function effectiveLevel(store) {
  const p = getProfile(store);
  return p.level || levelOf(store.get('level', ''), 'A2');
}
/** Язык объяснений: прежняя настройка 'lang' сохраняется; новый профиль — русский-first ('mix'). */
export function explainLang(store) { const l = store.get('lang', 'mix'); return LANGS.includes(l) ? l : 'mix'; }
export function saveProfile(store, patch) {
  const next = cleanProfile({ ...getProfile(store), ...(patch || {}) });
  store.set('profile', next);
  if (patch && patch.level && LEVELS.includes(patch.level) && !store.get('level', '')) store.set('level', patch.level);
  return next;
}
/** Сложность разговора -> подсказка для учителя (одна короткая фраза). */
export function difficultyHint(d) {
  return d === 'easy' ? 'Keep the conversation easier than the level: shorter sentences, more repetition.'
    : d === 'hard' ? 'Challenge the student slightly above the level: longer answers and follow-up questions.' : '';
}

// ---------------- локальная память учителя (opt-in) ----------------
export const MEM_KEY = 'learnerMemory';
export const MEM_TTL_DAYS = 90, MEM_MAX_ITEMS = 40, MEM_MAX_SESSIONS = 60;
const DAY = 864e5;
const slug = (s, n = 40) => String(s == null ? '' : s).toLowerCase().replace(/\s+/g, ' ').replace(/[^\p{L}\p{N} '’-]/gu, '').trim().slice(0, n);
export const memoryEnabled = (store) => store.get('tutorMemory', false) === true;
const emptyMem = () => ({ v: 1, weak: {}, mastered: {}, words: {}, sessions: [] });
function cleanMap(m, now) {
  const out = {};
  if (!m || typeof m !== 'object' || Array.isArray(m)) return out;
  for (const [k, e] of Object.entries(m)) {
    const key = slug(k); if (!key || !e || typeof e !== 'object') continue;
    const n = Math.max(0, Math.min(9999, Math.floor(Number(e.n)) || 0)), t = Number(e.t);
    if (!n || !Number.isFinite(t) || t > now + DAY || now - t > MEM_TTL_DAYS * DAY) continue;
    out[key] = { n, t };
  }
  return Object.fromEntries(Object.entries(out).sort((a, b) => b[1].t - a[1].t).slice(0, MEM_MAX_ITEMS));
}
/** Безопасное чтение: любая порча -> пустая память, устаревшее удаляется. */
export function readMemory(store, now = Date.now()) {
  const raw = store.get(MEM_KEY, null);
  if (!raw || typeof raw !== 'object') return emptyMem();
  const sessions = (Array.isArray(raw.sessions) ? raw.sessions : []).map((s) => ({ d: String(s && s.d || '').slice(0, 10), min: Math.max(0, Math.min(240, Math.round(Number(s && s.min)) || 0)), topic: slug(s && s.topic, 24) }))
    .filter((s) => /^\d{4}-\d{2}-\d{2}$/.test(s.d) && now - Date.parse(s.d) < MEM_TTL_DAYS * DAY).slice(-MEM_MAX_SESSIONS);
  return { v: 1, weak: cleanMap(raw.weak, now), mastered: cleanMap(raw.mastered, now), words: cleanMap(raw.words, now), sessions };
}
function bump(store, field, key, now) {
  if (!memoryEnabled(store)) return false;
  const k = slug(key); if (!k) return false;
  const m = readMemory(store, now), e = m[field][k] || { n: 0, t: now };
  m[field][k] = { n: e.n + 1, t: now };
  m[field] = cleanMap(m[field], now);
  store.set(MEM_KEY, m); return true;
}
export const rememberWeak = (store, cat, now = Date.now()) => bump(store, 'weak', cat, now);
export const rememberMastered = (store, construct, now = Date.now()) => bump(store, 'mastered', construct, now);
export const rememberWord = (store, en, now = Date.now()) => bump(store, 'words', en, now);
/** Занятие: только день, минуты и тема из каталога — без текста разговора. */
export function rememberSession(store, minutes, topic, now = Date.now()) {
  if (!memoryEnabled(store)) return false;
  const m = readMemory(store, now), d = new Date(now), ds = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
  m.sessions.push({ d: ds, min: Math.max(0, Math.min(240, Math.round(minutes) || 0)), topic: slug(topic, 24) });
  m.sessions = m.sessions.slice(-MEM_MAX_SESSIONS);
  store.set(MEM_KEY, m); return true;
}
export function clearMemory(store) { store.set(MEM_KEY, emptyMem()); store.set('tutorStats', {}); }
const top = (o, n) => Object.entries(o).sort((a, b) => b[1].n - a[1].n || b[1].t - a[1].t).slice(0, n).map(([k, e]) => ({ k, n: e.n }));
export function memorySummary(store, now = Date.now()) {
  const m = readMemory(store, now);
  return { enabled: memoryEnabled(store), weak: top(m.weak, 5), mastered: top(m.mastered, 5), words: Object.keys(m.words).length, sessions: m.sessions.length, minutes: m.sessions.reduce((s, x) => s + x.min, 0) };
}
/** Компактный контекст для облачного учителя. Пустая строка, если память выключена. Без имени, аудио и текстов. */
export function memoryContext(store, now = Date.now()) {
  if (!memoryEnabled(store)) return '';
  const s = memorySummary(store, now), parts = [];
  if (s.weak.length) parts.push('weak topics: ' + s.weak.slice(0, 3).map((x) => x.k).join(', '));
  if (s.mastered.length) parts.push('mastered: ' + s.mastered.slice(0, 3).map((x) => x.k).join(', '));
  if (s.sessions) parts.push(`${s.sessions} practice sessions so far`);
  return parts.length ? ('Learner summary (local, opt-in): ' + parts.join('; ') + '.').slice(0, 300) : '';
}
/** Короткие дополнительные указания для учителя из профиля и (при согласии) компактной памяти. Имя не передаётся. */
export function teacherExtra(store, now = Date.now()) {
  const p = getProfile(store), parts = [];
  parts.push(p.correction === 'now' ? 'Correct mistakes immediately, briefly.' : 'Let the student finish speaking; correct after their turn, not in the middle.');
  const dh = difficultyHint(p.difficulty); if (dh) parts.push(dh);
  const g = GOALS.find((x) => x[0] === p.goal); if (g) parts.push('Learner goal: ' + g[0] + '.');
  if (p.interests.length) parts.push('Interests: ' + p.interests.join(', ') + '.');
  const m = memoryContext(store, now); if (m) parts.push(m);
  return parts.join(' ').slice(0, 600);
}
