import assert from 'node:assert/strict';
import { createTutorActions, ACTIONS } from '../src/tutor-actions.js';
import { engineSummary } from '../src/engine-summary.js';
import * as D from '../src/data-transfer.js';
const mk = (init = {}) => { const m = new Map(Object.entries(init).map(([k, v]) => [k, JSON.stringify(v)])); return { get: (k, d) => { try { return m.has(k) ? JSON.parse(m.get(k)) : d; } catch { return d; } }, set: (k, v) => m.set(k, JSON.stringify(v)), del: (k) => m.delete(k), raw: m }; };
const tick = () => new Promise((r) => setTimeout(r, 5));
// ---- tutor actions ----
const deps = (o = {}) => { const said = [], added = []; return { said, added, last: () => ({ en: 'I would like a coffee.', ru: 'Я бы хотел кофе.' }), aiOk: () => true, ask: async () => 'result', say: (t, s) => said.push([t, s]), addWords: (l) => { added.push(...l); return l.length; }, chatBusy: () => false, level: () => 'A2', ...o }; };
assert.deepEqual(ACTIONS.map((a) => a.label), ['Объясни проще', 'Другой пример', 'Переведи', 'Дай 3 задания', 'Добавить фразу в словарь', 'Повтори медленнее']);
let d = deps(), a = createTutorActions(d);
assert.equal((await a.run('slow')).local, true); assert.deepEqual(d.said[0], ['I would like a coffee.', true]);
assert.equal((await a.run('save')).text, 'Фраза добавлена в словарь.'); assert.equal(d.added[0].ru, 'Я бы хотел кофе.');
assert.equal((await a.run('translate')).text, 'Я бы хотел кофе.');
assert.equal((await a.run('simpler')).text, 'result'); assert.equal((await a.run('nope')).status, 'blocked');
// empty context / no AI / chat busy: honest messages, no fake generation
a = createTutorActions(deps({ last: () => ({}) })); assert.match((await a.run('simpler')).text, /Сначала получите ответ/);
let asked = 0; a = createTutorActions(deps({ aiOk: () => false, ask: async () => { asked++; return 'fake'; } })); const na = await a.run('tasks'); assert.equal(na.status, 'blocked'); assert.match(na.text, /нужен ИИ/); assert.equal(asked, 0);
assert.equal((await a.run('slow')).status, 'done', 'local actions work without AI');
assert.equal((await createTutorActions(deps({ last: () => ({ en: 'Hi', ru: '' }), aiOk: () => false })).run('save')).status, 'blocked');
assert.match((await createTutorActions(deps({ chatBusy: () => true })).run('example')).text, /отвечает/);
// double click -> only one request; cancel ignores late result; errors don't leave it stuck
let calls = 0, release; a = createTutorActions(deps({ ask: () => { calls++; return new Promise((r) => { release = r; }); } }));
const p1 = a.run('example'); await tick(); assert.equal(a.busy(), true); const second = await a.run('example'); assert.equal(second.status, 'blocked'); assert.equal(calls, 1);
assert.equal(a.cancel(), true); release('late'); assert.equal((await p1).status, 'cancelled'); assert.equal(a.busy(), false); assert.equal(a.cancel(), false);
a = createTutorActions(deps({ ask: async () => { throw new Error('boom'); } })); const er = await a.run('tasks'); assert.equal(er.status, 'error'); assert.match(er.text, /boom/); assert.equal(a.busy(), false);
a = createTutorActions(deps({ ask: async () => '   ' })); assert.equal((await a.run('tasks')).status, 'error');
// ---- engine summary ----
let e = engineSummary({}); assert.equal(e.engine, 'none'); assert.equal(e.caps.find((c) => c.name.startsWith('Уроки')).ok, true); assert.equal(e.caps.find((c) => c.name.startsWith('Живой')).ok, false);
e = engineSummary({ gemini: 'AIza..', memory: false }); assert.equal(e.engine, 'cloud'); assert.ok(e.privacy.some((x) => /Память учителя выключена/.test(x))); assert.ok(e.caps.find((c) => c.name.startsWith('Живой')).ok);
assert.equal(engineSummary({ gemini: 'x', online: false }).caps[0].ok, false);
assert.equal(engineSummary({ offlineInstalled: true }).engine, 'local'); assert.ok(engineSummary({ offlineInstalled: true }).privacy.some((x) => /не отправляется/.test(x)));
assert.equal(engineSummary({ gemini: 'x', aiMode: 'offline' }).engine, 'none'); assert.equal(engineSummary({ gemini: 'x', offlineInstalled: true }).engine, 'both'); assert.ok(engineSummary({ memory: true, gemini: 'x' }).privacy.some((x) => /без имени/.test(x)));
// ---- export / import ----
const secretStore = mk({ gemini: 'AIzaSyDUMMYDUMMYDUMMYDUMMYDUMMY1234', altAI: { key: 'sk-abcdefabcdefabcdefabcdef' }, altMore: { openai: { key: 'sk-zzz' } }, userName: 'Andrey', learnerMemory: { weak: {} }, chat: [{ text: 'hi' }], xp: 120, prog: { a: 1 }, srs: { hello: { en: 'hello', ru: 'привет', due: 1e12, ef: 2.5, iv: 3, reps: 2, added: 1e12 } }, profile: { v: 1, minutes: 20 }, mistakes: [{ c: 'be', w: 'I am agree', r: 'I agree', t: 1e12 }] });
const ex = D.buildExport(secretStore, 0); const txt = JSON.stringify(ex);
assert.equal(ex.schema, 1); assert.equal(ex.app, 'LinguaNova'); for (const bad of ['gemini', 'altAI', 'altMore', 'userName', 'learnerMemory', 'chat', 'AIza', 'sk-']) assert.ok(!txt.includes(bad), 'no ' + bad);
assert.deepEqual(Object.keys(ex.data).sort(), ['mistakes', 'profile', 'prog', 'srs', 'xp']);
// a poisoned safe key is dropped on export
const poisoned = mk({ customUnits: [{ id: 'x', note: 'sk-abcdefabcdefabcdefabcdef' }], xp: 1 }); assert.deepEqual(Object.keys(D.buildExport(poisoned).data), ['xp']);
// preview: errors never write
const target = mk({ xp: 300, prog: { a: 1, b: 2 } });
const bads = ['', '   ', '{bad', '[]', '{"app":"Other","schema":1,"data":{}}', '{"app":"LinguaNova","schema":99,"data":{"xp":1}}', '{"app":"LinguaNova","data":{"xp":1}}', '{"app":"LinguaNova","schema":1}', '{"app":"LinguaNova","schema":1,"data":{"xp":"lots"}}', '{"app":"LinguaNova","schema":1,"data":{"gemini":"x"}}', '{"app":"LinguaNova","schema":1,"data":{"customUnits":[{"k":"sk-abcdefabcdefabcdefabcdef"}]}}'];
for (const b of bads) { const pv = D.previewImport(b, target); assert.equal(pv.ok, false, b); assert.ok(pv.errors.length, b); assert.equal(D.applyImport(target, pv).ok, false); }
assert.equal(target.get('xp'), 300); assert.equal(target.raw.has('importBackup'), false);
assert.equal(D.previewImport('x'.repeat(D.MAX_BYTES + 1), target).ok, false);
const pg = D.previewImport('{"app":"LinguaNova","schema":1,"data":{"gemini":"k","xp":5}}', target); assert.equal(pg.ok, true); assert.deepEqual(pg.ignored, ['gemini']);
// round trip with merge + backup + undo
const dst = mk({ xp: 500, prog: { a: 3, z: 1 }, level: 'B1' });
const pv = D.previewImport(JSON.stringify(ex), dst); assert.equal(pv.ok, true); assert.ok(pv.summary.some((s) => s.key === 'srs' && s.state === 'new')); assert.ok(pv.summary.some((s) => s.key === 'xp' && s.state === 'merge'));
const ap = D.applyImport(dst, pv, 7); assert.equal(ap.ok, true); assert.equal(dst.get('xp'), 500, 'higher local xp kept'); assert.deepEqual(dst.get('prog'), { a: 3, z: 1 }); assert.equal(dst.get('srs').hello.ru, 'привет'); assert.equal(dst.get('mistakes').length, 1); assert.equal(dst.get('level'), 'B1'); assert.equal(D.hasBackup(dst), true);
assert.equal(D.undoImport(dst), true); assert.equal(dst.get('srs', 'gone'), 'gone', 'new keys removed on undo'); assert.equal(dst.get('mistakes', 'gone'), 'gone'); assert.equal(dst.get('xp'), 500); assert.equal(D.hasBackup(dst), false); assert.equal(D.undoImport(dst), false);
// merging an existing word keeps the more advanced schedule and both meanings
const m2 = mk({ srs: { hello: { en: 'hello', ru: 'здравствуйте', due: 1e12, ef: 2.5, iv: 30, reps: 8, lapses: 0, added: 1e12 } } }); D.applyImport(m2, D.previewImport(JSON.stringify(ex), m2)); const h = m2.get('srs').hello; assert.equal(h.reps, 8); assert.match(h.ru, /привет/); assert.match(h.ru, /здравствуйте/);
// failed write -> previous data restored
const flaky = mk({ xp: 1, prog: { a: 1 } }); const origSet = flaky.set; let n = 0; flaky.set = (k, v) => { if (k === 'prog' && ++n === 1) throw new Error('disk full'); return origSet(k, v); };
const fr = D.applyImport(flaky, D.previewImport(JSON.stringify({ app: 'LinguaNova', schema: 1, data: { xp: 999, prog: { a: 9 } } }), flaky)); assert.equal(fr.ok, false); assert.match(fr.error, /восстановлены/); assert.equal(flaky.get('xp'), 1); assert.deepEqual(flaky.get('prog'), { a: 1 });
console.log('tools52 tests ok');
