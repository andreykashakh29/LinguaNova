import assert from 'node:assert/strict';
import * as R from '../src/srs.js';
const NOW = new Date(2026, 5, 10, 15, 0).getTime(), DAY = 864e5;
const card = (o = {}) => ({ en: 'Hello', ru: 'привет', ef: 2.5, iv: 0, reps: 0, due: NOW, added: NOW - DAY, ...o });
// grades & intervals
let c = card(); const p = R.previews(c, NOW); assert.deepEqual(p.map((x) => x.name), ['Снова', 'Трудно', 'Хорошо', 'Легко']); assert.equal(p[0].text, '1 мин'); assert.equal(p[3].text, '4 дн'); assert.equal(p[2].text, '1 дн'); assert.equal(p[1].text, '12 ч');
const again = R.schedule(card({ reps: 5, iv: 20, ef: 2.5 }), 0, NOW); assert.equal(again.reps, 0); assert.equal(again.lapses, 1); assert.equal(again.due, NOW + 6e4); assert.ok(again.ef < 2.5);
const good1 = R.schedule(c, 2, NOW); assert.equal(good1.iv, 1); assert.equal(good1.due, new Date(2026, 5, 11).getTime(), 'due at local midnight');
const good2 = R.schedule(good1, 2, NOW); assert.equal(good2.iv, 3); const good3 = R.schedule(good2, 2, NOW); assert.ok(good3.iv > good2.iv);
const hard = R.schedule(c, 1, NOW); assert.equal(hard.iv, 0.5); assert.equal(hard.due, NOW + DAY / 2);
const easy = R.schedule(good3, 3, NOW); assert.ok(easy.iv > good3.iv); assert.ok(easy.ef > good3.ef);
for (const q of [1, 2, 3]) assert.ok(R.schedule(card({ reps: 4, iv: 10 }), q, NOW).iv >= (q === 1 ? 10 : 11) || q === 1);
assert.equal(R.schedule(c, 9, NOW).iv, 0, 'unknown grade is ignored');
// undo restores schedule exactly
const before = card({ reps: 3, iv: 6, ef: 2.2, due: NOW - 1000, last: NOW - 7 * DAY, lapses: 1 }); const after = R.schedule(before, 3, NOW); assert.notEqual(after.iv, before.iv);
const back = R.undoCard(after); for (const k of ['ef', 'iv', 'reps', 'lapses', 'due', 'last']) assert.equal(back[k], before[k], k); assert.equal(back.prev, undefined);
assert.equal(R.undoCard(card()).en, 'Hello'); const nl = R.undoCard(R.schedule(card(), 2, NOW)); assert.equal('last' in nl, false);
// postpone
const pp = R.postpone(card({ reps: 2, iv: 3 }), NOW); assert.equal(pp.due, new Date(2026, 5, 11).getTime()); assert.equal(pp.reps, 2); assert.equal(R.undoCard(pp).due, NOW);
// bad dates / bad numbers
assert.equal(R.fixCard({ en: '', ru: 'x' }), null); assert.equal(R.fixCard(null), null);
const bad = R.fixCard({ en: 'a', ru: 'b', due: 'tomorrow', ef: 'NaN', iv: -5, reps: -2, added: 'x' }, NOW); assert.equal(bad.due, NOW); assert.equal(bad.ef, 2.5); assert.equal(bad.iv, 0); assert.equal(bad.reps, 0);
assert.equal(R.fixCard({ en: 'a', due: NOW + 99999 * DAY, iv: 3 }, NOW).due, new Date(2026, 5, 13).getTime()); assert.ok(R.schedule({ en: 'a', due: NaN }, 2, NOW).due >= NOW);
// migrate: normalise keys, merge duplicates keeping schedule and both meanings, drop junk
const m = R.migrate({ 'Hello ': card({ en: 'Hello ', reps: 4, iv: 9, due: NOW + 3 * DAY }), hello: card({ en: 'hello', ru: 'здравствуйте', reps: 0 }), junk: 5, nothing: { ru: 'x' }, ok: { en: 'ok', ru: 'ок', due: NOW, ef: 2.5, iv: 0, reps: 0, added: NOW } }, NOW);
assert.equal(Object.keys(m.map).length, 2); assert.equal(m.dropped, 2); assert.equal(m.map.hello.reps, 4); assert.equal(m.map.hello.iv, 9); assert.match(m.map.hello.ru, /привет/); assert.match(m.map.hello.ru, /здравствуйте/); assert.equal(m.changed, true);
const clean = R.migrate({ ok: { en: 'ok', ru: 'ок', due: NOW, ef: 2.5, iv: 0, reps: 0, lapses: 0, added: NOW, em: '', lvl: '' } }, NOW); assert.equal(clean.changed, false);
assert.deepEqual(R.migrate(null, NOW).map, {}); assert.deepEqual(R.migrate([1], NOW).map, {}); assert.deepEqual(R.migrate('x', NOW).map, {});
// addCards: dedupe w/o losing meanings or schedule
let a = R.addCards({}, [{ en: ' Take  off ', ru: 'взлетать' }, { en: 'take off', ru: 'снимать' }, { en: 'TAKE OFF', ru: 'Взлетать' }, { en: '', ru: 'x' }, null, { en: 'run', ru: 'бежать', ctx: 'I run daily.' }], NOW);
assert.equal(a.added, 2); assert.equal(a.merged, 1); assert.equal(a.map['take off'].ru, 'взлетать / снимать'); assert.equal(a.map.run.ctx, 'I run daily.');
const sch = { ...a.map['take off'], reps: 3, iv: 8, due: NOW + 8 * DAY }; const a2 = R.addCards({ 'take off': sch }, [{ en: 'take off', ru: 'сниматься' }], NOW); assert.equal(a2.map['take off'].reps, 3); assert.equal(a2.map['take off'].due, NOW + 8 * DAY);
assert.deepEqual(R.addCards(null, 'bad', NOW).map, {});
// status filters & search EN/RU
const L = { a: card({ en: 'apple', ru: 'яблоко', lvl: 'Еда' }), b: card({ en: 'bread', ru: 'хлеб', lvl: 'Еда', reps: 2, iv: 3, due: NOW + 3 * DAY, last: NOW }), c: card({ en: 'cat', ru: 'кот', lvl: 'Животные', iv: 30, reps: 6, due: NOW + 30 * DAY }), d: card({ en: 'dog', ru: 'пёс', lvl: 'Животные', reps: 1, iv: 1, due: NOW - 5, last: NOW - DAY }) };
const cnt = R.counts(L, NOW); assert.deepEqual(cnt, { all: 4, new: 1, learning: 2, due: 2, mastered: 1 });
assert.deepEqual(R.search(L, { status: 'mastered' }, NOW).map((x) => x.en), ['cat']); assert.deepEqual(R.search(L, { status: 'due' }, NOW).map((x) => x.en).sort(), ['apple', 'dog']);
assert.deepEqual(R.search(L, { q: 'ХЛЕ' }, NOW).map((x) => x.en), ['bread']); assert.deepEqual(R.search(L, { q: 'pes' }, NOW), []); assert.deepEqual(R.search(L, { q: 'пес' }, NOW).map((x) => x.en), ['dog'], 'ё/е');
assert.deepEqual(R.search(L, { theme: 'Животные', status: 'learning' }, NOW).map((x) => x.en), ['dog']); assert.deepEqual(R.dueList(L, NOW).map((x) => x.en), ['dog', 'apple'].sort((x, y) => L[x[0]].due - L[y[0]].due) && ['dog', 'apple']);
assert.deepEqual(R.search(null, {}, NOW), []);
console.log('srs tests ok');
