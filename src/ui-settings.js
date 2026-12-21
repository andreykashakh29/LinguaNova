// Чистые UI-помощники (без DOM и сети): темы, интенсивность анимации, имя пользователя, приветствие.
// Хранение и применение делает app.js; здесь только проверка и нормализация значений.

export const DEFAULT_THEME = 'studio';
export const THEMES = [
  ['studio', 'Studio'], ['amoled', 'AMOLED'], ['neon', 'Неон'], ['light', 'Светлая'], ['pastel', 'Пастель'], ['calm', 'Спокойная'],
  ['cosmos', 'Космос'], ['gold', 'Джарвис-золото'], ['midnight', 'Полночь'], ['ocean', 'Океан'], ['orchid', 'Орхидея'], ['sand', 'Песок']
];
export const THEME_IDS = THEMES.map(([id]) => id);

export const DEFAULT_MOTION = 'full';
export const MOTIONS = [['full', 'Полная'], ['low', 'Спокойная'], ['off', 'Минимальная']];
export const MOTION_IDS = MOTIONS.map(([id]) => id);

export const NAME_MAX = 24;

/** Неизвестный или повреждённый id темы -> Studio. Сохранённые старые id (amoled, gold...) остаются как есть. */
export function resolveTheme(id) {
  return typeof id === 'string' && THEME_IDS.includes(id) ? id : DEFAULT_THEME;
}

/** Некорректное значение -> по умолчанию; без сохранённого выбора учитывается prefers-reduced-motion. */
export function resolveMotion(value, reducedMotion = false) {
  if (typeof value === 'string' && MOTION_IDS.includes(value)) return value;
  return reducedMotion ? 'low' : DEFAULT_MOTION;
}

/** Имя: только буквы, цифры, пробел, апостроф, точка и дефис; до NAME_MAX символов. Всё остальное отбрасывается. */
export function cleanName(value) {
  if (typeof value !== 'string') return '';
  const kept = value.normalize('NFC').replace(/[^\p{L}\p{N}\s'’.-]/gu, '').replace(/\s+/g, ' ').trim();
  return Array.from(kept).slice(0, NAME_MAX).join('').trim();
}

/** Без имени — привычное «Добрый день! Готов к практике?». */
export function greetingText(hour, name) {
  const part = hour < 12 ? 'Доброе утро' : hour < 18 ? 'Добрый день' : 'Добрый вечер';
  const n = cleanName(name);
  return (n ? `${part}, ${n}` : part) + '! Готов к практике?';
}
