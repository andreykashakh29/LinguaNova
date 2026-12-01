// Учёт ошибок по категориям — основа «Карты слабых мест»
export const CATS = {
  articles: ['Артикли a/an/the', 'articles'], tenses: ['Времена глаголов', 'present-simple'], 'verb-forms': ['Формы глаголов', 'irregular'],
  prepositions: ['Предлоги', 'prepositions'], 'word-order': ['Порядок слов и вопросы', 'questions'], plural: ['Множественное число', 'plural'],
  pronouns: ['Местоимения', 'pronouns'], be: ['Глагол to be', 'be'], modals: ['Модальные глаголы', 'modals'],
  vocabulary: ['Выбор слова', null], spelling: ['Орфография', null], listening: ['Понимание на слух', null],
  'pron:th': ['Звук th [θ ð]', 'pron'], 'pron:w': ['Звук w', 'pron'], 'pron:r': ['Звук r', 'pron'], 'pron:h': ['Звук h', 'pron'],
  'pron:vowels': ['Долгие/краткие гласные', 'pron'], 'pron:ae': ['Звук æ (cat)', 'pron'], 'pron:ng': ['Звук ŋ (-ing)', 'pron'],
  'pron:final': ['Звонкие на конце слова', 'pron'], 'pron:rhythm': ['Ритм и интонация', 'pron']
};
const KEY = 'ln_mistakes';
const load = () => { try { return JSON.parse(localStorage.getItem(KEY)) || []; } catch { return []; } };
export function logMistake(cat, wrong, right, src) {
  if (!CATS[cat]) cat = /^pron/.test(cat) ? 'pron:rhythm' : 'vocabulary';
  const m = load(); m.push({ c: cat, w: String(wrong || '').slice(0, 140), r: String(right || '').slice(0, 140), s: src || '', t: Date.now() });
  try { localStorage.setItem(KEY, JSON.stringify(m.slice(-1500))); } catch {}
}
export function logPractice(cat, ok) { // успешная тренировка ослабляет «вес» категории
  const p = (() => { try { return JSON.parse(localStorage.getItem('ln_practice')) || {}; } catch { return {}; } })();
  p[cat] = (p[cat] || 0) + (ok ? 1 : 0); localStorage.setItem('ln_practice', JSON.stringify(p));
}
export function mistakes() { return load(); }
// вес категории: свежие ошибки важнее, тренировки уменьшают вес
export function weakMap() {
  const now = Date.now(), m = load(), prac = (() => { try { return JSON.parse(localStorage.getItem('ln_practice')) || {}; } catch { return {}; } })();
  const w = {};
  for (const x of m) { const age = (now - x.t) / 864e5; w[x.c] = w[x.c] || { cat: x.c, n: 0, score: 0, ex: [] }; w[x.c].n++; w[x.c].score += Math.exp(-age / 14); w[x.c].ex.push(x); }
  return Object.values(w).map((x) => ({ ...x, score: Math.max(0, x.score - (prac[x.cat] || 0) * 0.5), ex: x.ex.slice(-5).reverse() })).sort((a, b) => b.score - a.score);
}
// сопоставление текста ошибки с категорией (для исправлений учителя)
export function guessCat(wrong, right, hint) {
  const h = String(hint || '').toLowerCase();
  for (const k of Object.keys(CATS)) if (h && h.includes(k.replace('pron:', ''))) return k;
  if (/артикл|article/.test(h)) return 'articles';
  if (/предлог|preposition/.test(h)) return 'prepositions';
  if (/врем|tense/.test(h)) return 'tenses';
  if (/порядок|order|вопрос/.test(h)) return 'word-order';
  const a = ` ${String(wrong).toLowerCase()} `, b = ` ${String(right).toLowerCase()} `;
  const diff = b.split(/\s+/).filter((x) => x && !a.includes(` ${x} `));
  if (diff.some((x) => /^(a|an|the)$/.test(x))) return 'articles';
  if (diff.some((x) => /^(in|on|at|to|for|of|from|with|by|about)$/.test(x))) return 'prepositions';
  if (diff.some((x) => /^(am|is|are|was|were)$/.test(x))) return 'be';
  if (diff.some((x) => /^(do|does|did|have|has|had|will|been)$/.test(x) || /(ed|s)$/.test(x))) return 'tenses';
  if (diff.some((x) => /^(me|him|her|us|them|my|his|their|our)$/.test(x))) return 'pronouns';
  if (diff.length === 0) return 'word-order';
  return 'vocabulary';
}
