import assert from 'node:assert/strict';
import * as I from '../src/insights.js';
const mk = (init = {}) => { const m = new Map(Object.entries(init).map(([k, v]) => [k, JSON.stringify(v)])); return { get: (k, d) => { try { return m.has(k) ? JSON.parse(m.get(k)) : d; } catch { return d; } }, set: (k, v) => m.set(k, JSON.stringify(v)), raw: m }; };
// mistakes: dedupe, no-difference, merge counts
let r = I.addMistake([], { c: 'articles', w: 'I have dog', r: 'I have a dog', s: 'урок' }, 10); assert.equal(r.added, true);
r = I.addMistake(r.list, { c: 'articles', w: ' i have  DOG ', r: 'I have a dog' }, 20); assert.equal(r.added, false); assert.equal(r.list.length, 1); assert.equal(r.list[0].n, 2); assert.equal(r.list[0].t, 20);
r = I.addMistake(r.list, { c: 'articles', w: 'I have dog', r: 'I have the dog' }, 30); assert.equal(r.list.length, 2, 'different correction kept');
assert.equal(I.addMistake(r.list, { c: 'be', w: 'Hello', r: 'hello!' }).added, false); assert.equal(I.addMistake(r.list, { c: 'be', w: 'x', r: '' }).added, false);
assert.equal(I.addMistake('garbage', { c: 'be', w: 'a', r: 'b' }).list.length, 1); assert.equal(I.addMistake([null, 5, { c: 'a', w: 'q', r: 'z', t: 1 }], { c: 'a', w: 'q', r: 'z' }).list.length, 1);
assert.equal(I.KIND_OF('pron:th'), 'pronunciation'); assert.equal(I.KIND_OF('word-order'), 'order'); assert.equal(I.KIND_OF('articles'), 'grammar'); assert.equal(I.KIND_OF('listening'), 'listening'); assert.equal(I.KIND_OF('vocabulary'), 'vocab');
// attempts / improvement
let att = {}; for (let i = 0; i < 5; i++) att = I.recordAttempt(att, 'tenses', false, i); assert.equal(I.improvement(att, 'tenses').status, 'nodata');
assert.match(I.improvementText(I.improvement(att, 'tenses')), /Пока мало/);
for (let i = 5; i < 12; i++) att = I.recordAttempt(att, 'tenses', true, i); assert.equal(I.improvement(att, 'tenses').status, 'better');
let w = {}; for (let i = 0; i < 6; i++) w = I.recordAttempt(w, 'x', i < 3, i); assert.equal(I.improvement(w, 'x').status, 'worse');
for (let i = 0; i < 100; i++) att = I.recordAttempt(att, 'tenses', true, 100 + i); assert.equal(att.tenses.length, 40);
assert.equal(I.recordAttempt('bad', 'a', true).a.length, 1); assert.equal(I.improvement(null, 'a').status, 'nodata');
// pronunciation honesty
assert.match(I.pronunciationBasis('text-match'), /не оценка звуков/); assert.match(I.pronunciationBasis('ai-audio'), /не фонемный/); assert.equal(I.pronunciationBasis('?'), 'Оценка недоступна.');
// time & events, local days
const s = mk(); const d = new Date(2026, 5, 10, 23, 30);
I.addTime(s, 30, d); I.addTime(s, 9999, d); I.addTime(s, -5, d); I.addTime(s, NaN, d); assert.equal(s.get('timeLog')['2026-06-10'], 150);
I.countEvent(s, 'exercise', d, 3); I.countEvent(s, 'bogus', d); I.countEvent(s, 'review', new Date(2026, 5, 11, 0, 5)); assert.equal(s.get('eventLog')['2026-06-10'].exercise, 3); assert.equal(s.get('eventLog')['2026-06-11'].review, 1);
s.set('daily', { [d.toDateString()]: 40 });
const now = new Date(2026, 5, 12, 9, 0);
const st = I.rangeStats(s, 7, now, { srs: { a: { due: 1, iv: 30 }, b: { due: now.getTime() + 1e9, iv: 2 }, c: { due: 0, iv: 0 }, z: null }, mistakeList: [{ c: 'be', t: now.getTime() - 864e5, n: 3 }, { c: 'be', t: 1 }], attempts: { be: [{ t: now.getTime() - 1000, ok: true }, { t: 5, ok: false }] } });
assert.equal(st.rows.length, 7); assert.equal(st.minutes, 3); assert.equal(st.exercises, 3); assert.equal(st.reviews, 1); assert.equal(st.xp, 40); assert.equal(st.learned, 1); assert.equal(st.due, 2); assert.equal(st.attempts, 1); assert.equal(st.correct, 1); assert.deepEqual(st.weak, [['be', 3]]); assert.equal(st.enough, true);
assert.equal(I.rangeStats(s, 7, new Date(2026, 8, 1)).enough, false, 'empty state outside data'); assert.equal(I.rangeStats(mk(), 30, now).enough, false);
assert.equal(I.rangeStats(s, 30, now).rows.length, 30); assert.match(I.chartText(I.rangeStats(mk(), 7, now).rows, 'secs', 'Минуты'), /Нет данных/); assert.match(I.chartText(st.rows, 'exercise', 'Упражнения'), /06-10 — 3/);
s.raw.set('timeLog', '[1]'); I.addTime(s, 10, d); assert.equal(s.get('timeLog')['2026-06-10'], 10);
console.log('insights tests ok');
