import assert from 'node:assert/strict';
import * as CP from '../src/course-path.js';
import { COURSE } from '../src/course.js';
import { SCENARIOS } from '../src/tutor-memory.js';
const mk = (init = {}) => { const m = new Map(Object.entries(init).map(([k, v]) => [k, JSON.stringify(v)])); return { get: (k, d) => { try { return m.has(k) ? JSON.parse(m.get(k)) : d; } catch { return d; } }, set: (k, v) => m.set(k, JSON.stringify(v)), raw: m }; };
const ids = new Set(COURSE.map((u) => u.id));
assert.equal(ids.size, COURSE.length, 'unit ids unique');
for (const g of CP.A2_ROUTE) for (const id of g.units) { assert.ok(ids.has(id), 'route unit exists ' + id); assert.equal(COURSE.find((u) => u.id === id).lvl, 'A2'); }
const used = CP.A2_ROUTE.flatMap((g) => g.units); assert.equal(new Set(used).size, used.length, 'no unit in two groups');
for (const [u, sc] of Object.entries(CP.UNIT_SCENARIO)) { assert.ok(ids.has(u), u); assert.ok(SCENARIOS.some((s) => s[0] === sc), sc); }
for (const u of COURSE.filter((x) => x.id === 'a2-work' || x.id === 'a2-questions')) assert.ok(u.words.length >= 8 && u.phrases.length >= 5);
// honest coverage
const cov = CP.coverage(COURSE); assert.equal(cov.length, 6);
assert.equal(cov.find((c) => c.lvl === 'C2').status, 'none'); assert.match(cov.find((c) => c.lvl === 'C2').note, /нет/);
assert.equal(cov.find((c) => c.lvl === 'A2').status, 'solid'); assert.equal(CP.coverage([]).every((c) => c.status === 'none'), true);
assert.equal(CP.coverage(null).length, 6);
// lesson outline structure
const o = CP.lessonOutline(COURSE.find((u) => u.id === 'a2-hotel'));
assert.ok(o.goal && o.explain && o.examples.length === 3 && o.examples.every((e) => e.en && e.ru)); assert.ok(o.practiceCount >= 3 && o.practiceCount <= 5); assert.equal(o.scenario, 'hotel');
// steps: resume, no data loss on repeat
const s = mk(); assert.equal(CP.unitProgress(s, 'x').resume, 'goal');
CP.markStep(s, 'x', 'goal', 1); CP.markStep(s, 'x', 'explain', 2); CP.markStep(s, 'x', 'goal', 99);
assert.equal(s.get('lessonSteps').x.goal, 1); assert.equal(CP.unitProgress(s, 'x').resume, 'examples'); assert.equal(CP.unitProgress(s, 'x').pct, 33);
assert.equal(CP.markStep(s, 'x', 'bogus'), false); assert.equal(CP.markStep(s, '', 'goal'), false);
s.raw.set('lessonSteps', '[1]'); assert.equal(CP.unitProgress(s, 'x').done, 0);
// XP only first completion
const p = mk(); assert.deepEqual(CP.completeUnit(p, 'a2-hotel'), { first: true, runs: 1 }); assert.deepEqual(CP.completeUnit(p, 'a2-hotel'), { first: false, runs: 2 });
p.raw.set('prog', '"bad"'); assert.equal(CP.completeUnit(p, 'q').first, true);
// route progress & next step
const r = mk({ prog: { 'a2-housework': 1, 'a2-flat': 2 } }); const rp = CP.routeProgress(r, COURSE);
assert.equal(rp[0].done, 2); assert.equal(rp[0].next, 'a2-character'); assert.equal(CP.nextRouteStep(r, COURSE).unitId, 'a2-character');
const all = mk({ prog: Object.fromEntries(used.map((i) => [i, 1])) }); assert.equal(CP.nextRouteStep(all, COURSE), null);
assert.equal(CP.routeProgress(mk(), []).every((g) => g.total === 0), true);
console.log('course-path tests ok');
