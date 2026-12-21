import assert from 'node:assert/strict';
import { SCENARIOS } from '../src/tutor-memory.js';
import { SCENARIO_META } from '../src/scenario-data.js';
import * as S from '../src/scenario-session.js';
const mk = (init = {}) => { const m = new Map(Object.entries(init).map(([k, v]) => [k, JSON.stringify(v)])); return { get: (k, d) => { try { return m.has(k) ? JSON.parse(m.get(k)) : d; } catch { return d; } }, set: (k, v) => m.set(k, JSON.stringify(v)), raw: m }; };
assert.ok(SCENARIOS.length >= 25);
for (const [id, , group] of SCENARIOS) {
  const m = SCENARIO_META[id]; assert.ok(m, 'meta for ' + id);
  assert.match(m.level, /^(A1|A2|B1|B2|C1)$/); assert.ok(m.task.length > 15); assert.ok(m.goals.length >= 2 && m.goals.length <= 4, id + ' goals');
  assert.ok(m.phrases.length >= 4 && m.phrases.every((p) => p.en && p.ru && /[a-z]/i.test(p.en) && /[а-яё]/i.test(p.ru)), id + ' phrases');
}
assert.deepEqual(Object.keys(SCENARIO_META).filter((k) => !SCENARIOS.some((s) => s[0] === k)), []);
for (const g of ['Повседневное общение', 'Путешествия', 'Работа', 'Театр и звук', 'Обучение']) assert.ok(SCENARIOS.some((s) => s[2] === g), g);
// session lifecycle
const st = mk(); assert.equal(S.readSession(st), null); assert.equal(S.startSession(st, 'nope'), null);
let s = S.startSession(st, 'cafe', 'train', { now: 5 }); assert.equal(s.status, 'active'); assert.equal(s.mode, 'train');
S.addTurn(st); S.addTurn(st); s = S.toggleGoal(st, 0); assert.deepEqual(s.goals, [0]); s = S.toggleGoal(st, 0); assert.deepEqual(s.goals, []); S.toggleGoal(st, 99); assert.deepEqual(S.readSession(st).goals, []);
s = S.pauseSession(st); assert.equal(s.status, 'paused'); assert.equal(S.addTurn(st).turns, 2, 'no turns while paused');
s = S.resumeSession(st); assert.equal(s.status, 'active'); assert.equal(s.turns, 2, 'continue keeps progress');
S.endSession(st); assert.equal(S.resumeSession(st), null, 'ended not resumed'); S.clearSession(st); assert.equal(S.readSession(st), null);
st.raw.set(S.SESSION_KEY, '{"id":"cafe","mode":"x","goals":[0,0,9,"a"],"turns":-5}'); const bad = S.readSession(st); assert.equal(bad.mode, 'free'); assert.deepEqual(bad.goals, [0]); assert.equal(bad.turns, 0);
st.raw.set(S.SESSION_KEY, '{{'); assert.equal(S.readSession(st), null);
assert.ok(!JSON.stringify(st.raw.get(S.SESSION_KEY) || '').includes('transcript'));
// hint
assert.match(S.scenarioHint('cafe', 'train'), /one at a time/); assert.match(S.scenarioHint('cafe', 'free'), /lead/); assert.equal(S.scenarioHint('x', 'free'), '');
// template drill (honest label, deterministic checking)
assert.match(S.TEMPLATE_LABEL, /не ИИ/); const d0 = S.drillItem('cafe', 0), d5 = S.drillItem('cafe', 4); assert.ok(d0.ru && d0.en); assert.equal(d5.en, d0.en);
assert.equal(S.checkAnswer('Can I see the menu?', 'can i see the menu').ok, true); assert.equal(S.checkAnswer('Can I see the menu?', 'can i see the menus').close, true);
assert.equal(S.checkAnswer('Can I see the menu?', 'give me food').ok, false); assert.equal(S.checkAnswer('x', '').empty, true);
// review
const r = S.buildReview({ id: 'cafe', turns: 5, goals: [0, 2] }, [{ w: 'I want coffee', r: 'I would like a coffee' }, { w: '', r: '' }]);
assert.equal(r.goalsDone, 2); assert.equal(r.left.length, 1); assert.equal(r.fixes.length, 1); assert.match(r.text, /2 из 3/);
assert.match(S.buildReview({ id: 'cafe', turns: 1, goals: [] }).text, /Слишком мало/); assert.equal(S.buildReview(null), null);
console.log('scenarios tests ok');
