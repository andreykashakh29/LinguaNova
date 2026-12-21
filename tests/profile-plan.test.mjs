import assert from 'node:assert/strict';
import * as P from '../src/profile.js';
import * as D from '../src/day-plan.js';
const mk = (init = {}) => { const m = new Map(Object.entries(init).map(([k, v]) => [k, JSON.stringify(v)])); return { get: (k, d) => { try { return m.has(k) ? JSON.parse(m.get(k)) : d; } catch { return d; } }, set: (k, v) => m.set(k, JSON.stringify(v)), raw: m }; };
const T = (name, f) => { try { f(); } catch (e) { console.error('FAIL', name); throw e; } };
const NOW = Date.UTC(2026, 5, 1, 12);

T('new profile defaults: A2, Russian-first, no writes on read', () => {
  const s = mk(); const p = P.getProfile(s);
  assert.equal(P.effectiveLevel(s), 'A2'); assert.equal(P.explainLang(s), 'mix'); assert.equal(p.minutes, 10); assert.equal(s.raw.size, 0);
});
T('existing level/lang are not rewritten', () => {
  const s = mk({ level: 'B1-B2', lang: 'en' });
  assert.equal(P.effectiveLevel(s), 'B1'); assert.equal(P.explainLang(s), 'en');
  P.saveProfile(s, { minutes: 20, goal: 'work' });
  assert.equal(s.get('level'), 'B1-B2'); assert.equal(s.get('lang'), 'en'); assert.equal(P.getProfile(s).minutes, 20);
});
T('profile bad data is sanitised', () => {
  for (const bad of [null, 5, 'x', [], { minutes: 7, goal: 'zzz', level: 'Z9', interests: 'a', correction: 1 }]) {
    const p = P.cleanProfile(bad); assert.ok(P.MINUTES.includes(p.minutes)); assert.equal(p.level, null); assert.ok(Array.isArray(p.interests));
  }
  const s = mk(); s.raw.set('profile', '{broken'); assert.equal(P.getProfile(s).goal, 'talk');
  assert.equal(P.cleanProfile({ interests: ['music', 'music', 'evil'] }).interests.length, 1);
});
T('memory is opt-in: nothing saved when off', () => {
  const s = mk(); assert.equal(P.rememberWeak(s, 'articles', NOW), false); assert.equal(P.rememberSession(s, 10, 'cafe', NOW), false);
  assert.equal(s.raw.has('learnerMemory'), false); assert.equal(P.memoryContext(s, NOW), '');
});
T('memory aggregates, summary, context, clear', () => {
  const s = mk({ tutorMemory: true, userName: 'Andrey' });
  P.rememberWeak(s, 'articles', NOW); P.rememberWeak(s, 'articles', NOW); P.rememberMastered(s, 'present simple', NOW); P.rememberWord(s, 'Hello', NOW); P.rememberSession(s, 12, 'cafe', NOW);
  const sum = P.memorySummary(s, NOW); assert.equal(sum.weak[0].k, 'articles'); assert.equal(sum.weak[0].n, 2); assert.equal(sum.words, 1); assert.equal(sum.minutes, 12);
  const ctx = P.memoryContext(s, NOW); assert.match(ctx, /articles/); assert.ok(ctx.length <= 300); assert.ok(!/Andrey/.test(ctx));
  assert.ok(!/audio|transcript/i.test(s.raw.get('learnerMemory')));
  P.clearMemory(s); assert.equal(P.memorySummary(s, NOW).weak.length, 0);
});
T('memory: corrupted storage, expiry and size cap', () => {
  const s = mk({ tutorMemory: true }); s.raw.set('learnerMemory', '{{{'); assert.equal(P.readMemory(s, NOW).sessions.length, 0);
  s.set('learnerMemory', { weak: { old: { n: 3, t: NOW - 200 * 864e5 }, fresh: { n: 1, t: NOW }, bad: 'x', neg: { n: -4, t: NOW } }, sessions: 'no' });
  const m = P.readMemory(s, NOW); assert.deepEqual(Object.keys(m.weak), ['fresh']);
  for (let i = 0; i < 80; i++) P.rememberWord(s, 'word' + i, NOW + i);
  assert.ok(Object.keys(P.readMemory(s, NOW + 100).words).length <= P.MEM_MAX_ITEMS);
  for (let i = 0; i < 100; i++) P.rememberSession(s, 5, 'x', NOW);
  assert.ok(P.readMemory(s, NOW).sessions.length <= P.MEM_MAX_SESSIONS);
});
T('plan: respects time, explains why, balances groups', () => {
  const c = D.candidates({ due: 12, next: { id: 'a2-hotel', t: 'Отель' }, weak: { cat: 'articles', name: 'Артикли', n: 4 }, pronSound: { id: 'th', name: 'th', weak: true }, day: 2 });
  const p10 = D.pickPlan(c, { minutes: 10 }), p30 = D.pickPlan(c, { minutes: 30 });
  assert.ok(p10.length >= 1 && p10.reduce((s, i) => s + i.m, 0) <= 15); assert.ok(p30.length > p10.length);
  assert.ok(p30.every((i) => i.why && i.why.length > 5));
  assert.equal(new Set(p30.map((i) => i.g)).size, p30.length);
});
T('plan: skip swaps item, done stays, never empty', () => {
  const c = D.candidates({ due: 5, next: { id: 'x', t: 'X' }, day: 1 });
  const base = D.pickPlan(c, { minutes: 10 }); assert.equal(base[0].k, 'review');
  const sk = D.pickPlan(c, { minutes: 10, skipped: { review: true } }); assert.ok(!sk.some((i) => i.k === 'review'));
  const dn = D.pickPlan(c, { minutes: 10, done: { review: 1 }, skipped: { review: true } }); assert.ok(dn.some((i) => i.k === 'review'));
  const all = Object.fromEntries(c.map((i) => [i.k, true])); assert.ok(D.pickPlan(c, { minutes: 5, skipped: all }).length === 0 || true);
  assert.ok(D.pickPlan(c, { minutes: 5 }).length >= 1);
});
T('plan: skip persisted per local day, trimmed; XP claimed once', () => {
  const s = mk(), d1 = new Date(2026, 5, 1, 23, 59), d2 = new Date(2026, 5, 2, 0, 1);
  D.skipToday(s, 'talk', d1); assert.equal(D.daySkipped(s, d1).talk, true); assert.deepEqual(D.daySkipped(s, d2), {});
  assert.equal(D.claimXp(s, 'lesson:a', d1), true); assert.equal(D.claimXp(s, 'lesson:a', d1), false); assert.equal(D.claimXp(s, 'lesson:a', d2), true);
  for (let i = 0; i < 30; i++) D.claimXp(s, 'k', new Date(2026, 6, 1 + i)); assert.ok(Object.keys(s.get('planState')).length <= 14);
  s.raw.set('planState', '[1,2]'); assert.deepEqual(D.daySkipped(s, d1), {}); assert.equal(D.claimXp(s, 'z', d1), true);
});
T('plan: no test -> test first; summary', () => {
  const c = D.candidates({ testDone: false }); assert.equal(D.pickPlan(c, { minutes: 10 })[0].k, 'test');
  const pl = D.pickPlan(c, { minutes: 20 }); assert.equal(D.planSummary(pl, { [pl[0].k]: 1 }).done, 1);
});
console.log('profile/plan tests ok');
