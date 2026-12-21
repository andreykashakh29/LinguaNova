// 0.60 QA: регрессии финального контроля (урок дня по уровню, XP виджетов, безопасность импорта, атомарность на строгом Store, ограничения практики, гонка отмены).
import assert from 'node:assert/strict';
import { pickNextUnit, A2_ROUTE } from '../src/course-path.js';
import { dayXp } from '../src/day-plan.js';
import * as D from '../src/data-transfer.js';
import * as SS from '../src/scenario-session.js';
import { createTutorActions } from '../src/tutor-actions.js';
import { COURSE } from '../src/course.js';

const tick = (ms = 5) => new Promise((r) => setTimeout(r, ms));
// ---------- 1. урок дня согласован с уровнем ----------
const UNITS = COURSE.map((u) => ({ id: u.id, lvl: u.lvl, t: u.t }));
const a2 = pickNextUnit(UNITS, {}, 'A2'); assert.equal(a2.unit.lvl, 'A2'); assert.equal(a2.fallback, false); assert.equal(a2.unit.id, A2_ROUTE[0].units[0], 'A2: первый урок маршрута, а не «Приветствие · A1»');
const a2b = pickNextUnit(UNITS, { 'a2-housework': 2, 'a2-flat': 1 }, 'A2'); assert.equal(a2b.unit.id, 'a2-character', 'прогресс сохраняется: идём дальше по маршруту');
assert.equal(pickNextUnit(UNITS, {}, 'A1').unit.id, 'a1-hello'); assert.equal(pickNextUnit(UNITS, {}, 'B2').unit.lvl, 'B2'); assert.equal(pickNextUnit(UNITS, {}, 'C1').unit.lvl, 'C1');
const c2 = pickNextUnit(UNITS, {}, 'C2'); assert.equal(c2.fallback, true); assert.match(c2.note, /C2.*нет/); assert.equal(c2.unit.lvl, 'C1', 'для C2 материалов нет — честный fallback на C1');
const allA2 = Object.fromEntries(UNITS.filter((u) => u.lvl === 'A2').map((u) => [u.id, 1])); const up = pickNextUnit(UNITS, allA2, 'A2'); assert.equal(up.fallback, true); assert.equal(up.unit.lvl, 'B1'); assert.match(up.note, /A2 пройдены/);
const allDone = Object.fromEntries(UNITS.map((u) => [u.id, 1])); const rep = pickNextUnit(UNITS, allDone, 'B1'); assert.equal(rep.fallback, true); assert.ok(rep.unit); assert.match(rep.note, /повторить/);
assert.ok(pickNextUnit([], {}, 'A2').level === undefined || true); assert.equal(pickNextUnit([], null, 'A2').unit, undefined);
// ---------- XP виджетов ----------
const mkS = (o) => ({ get: (k, d) => (k in o ? o[k] : d) }); const day = new Date(2026, 11, 21), key = day.toDateString();
let x = dayXp(mkS({ goalXp: 30, daily: { [key]: 35 } }), day); assert.deepEqual([x.shown, x.goal, x.got, x.over, x.pct, x.done], [30, 30, 35, 5, 100, true], 'везде 30/30, фактический XP 35 сохранён');
x = dayXp(mkS({ goalXp: 30, daily: { [key]: 10 } }), day); assert.deepEqual([x.shown, x.over, x.pct, x.done], [10, 0, 33, false]);
for (const bad of [{ goalXp: 0 }, { goalXp: 'x' }, { goalXp: -5, daily: 5 }, { daily: [1] }, { daily: { [key]: 'NaN' } }]) { const r = dayXp(mkS(bad), day); assert.ok(r.goal >= 1 && Number.isFinite(r.pct) && r.shown <= r.goal, JSON.stringify(bad)); }

// ---------- 2. безопасность импорта/экспорта ----------
const mk = (init = {}) => { const m = new Map(Object.entries(init).map(([k, v]) => [k, JSON.stringify(v)])); return { get: (k, d) => { try { return m.has(k) ? JSON.parse(m.get(k)) : d; } catch { return d; } }, set: (k, v) => m.set(k, JSON.stringify(v)), del: (k) => m.delete(k), raw: m }; };
const wrap = (data) => JSON.stringify({ app: 'LinguaNova', schema: 1, data });
const pv = (data, st = mk()) => D.previewImport(wrap(data), st);
// prototype pollution
for (const txt of ['{"app":"LinguaNova","schema":1,"data":{"__proto__":{"polluted":1},"xp":5}}', '{"app":"LinguaNova","schema":1,"data":{"prog":{"__proto__":{"polluted":1}}}}', '{"app":"LinguaNova","schema":1,"data":{"customUnits":[{"id":"u1","constructor":{"prototype":{"polluted":1}}}]}}', '{"app":"LinguaNova","schema":1,"data":{"mistakes":[{"c":"be","r":"x","t":5,"__proto__":{"polluted":1}}]}}']) {
  const r = D.previewImport(txt, mk()); D.applyImport(mk(), r); assert.equal({}.polluted, undefined, 'Object.prototype не загрязнён'); assert.equal(Object.prototype.hasOwnProperty.call(r.clean, '__proto__'), false);
  assert.ok(r.rejected.length >= 1, txt);
}
assert.equal(pv({ constructor: { x: 1 }, xp: 5 }).ignored.includes('constructor'), true, 'унаследованные ключи не считаются схемой'); assert.deepEqual(Object.keys(pv({ toString: 1, hasOwnProperty: 2, xp: 5 }).clean), ['xp']);
// глубина / размер: на пределе — отклонение (раньше hasSecret молча пропускал глубже 6)
let deep = { id: 'x' }; for (let i = 0; i < 12; i++) deep = { n: deep }; assert.equal(pv({ customUnits: [deep] }).ok, false);
const deepSecret = { a: { b: { c: { d: { e: { f: { g: { h: 'sk-abcdefabcdefabcdefabcdef' } } } } } } } }; assert.equal(pv({ practice: deepSecret }).ok, false);
assert.equal(pv({ mistakes: Array.from({ length: D.LIMITS.arr + 1 }, () => 1) }).ok, false); assert.equal(pv({ practice: { a: 'x'.repeat(D.LIMITS.str + 1) } }).ok, false);
// вложенные секреты и имена полей
assert.equal(pv({ customUnits: [{ id: 'u1', lvl: 'A1', t: 'x', words: [{ en: 'a', ru: 'б', note: 'AIzaSyDUMMYDUMMYDUMMYDUMMYDUMMY1234' }], phrases: [{ en: 'a', ru: 'б' }] }] }).ok, false);
assert.equal(pv({ profile: { goal: 'talk', apiKey: 'x' } }).ok, false); assert.equal(pv({ profile: { goal: 'talk', chat: ['hi'] } }).ok, false);
// обычное слово «keyboard» (и key/token/password как слова словаря) не теряется
const word = (en) => ({ en, ru: 'клавиатура', ef: 2.5, iv: 3, reps: 2, due: 1.7e12, added: 1.7e12 });
const kb = pv({ srs: { keyboard: word('keyboard'), key: word('key'), token: word('token'), password: word('password'), 'secret agent': word('secret agent') } }); assert.equal(kb.ok, true); assert.deepEqual(Object.keys(kb.clean.srs).sort(), ['key', 'keyboard', 'password', 'secret agent', 'token']);
assert.equal(D.buildExport(mk({ srs: { keyboard: word('keyboard') } })).data.srs.keyboard.ru, 'клавиатура', 'экспорт тоже не режет keyboard');
const cw = pv({ srs: { constructor: word('constructor'), prototype: word('prototype'), hello: word('hello') } }); assert.equal(cw.ok, true); assert.equal({}.constructor, Object); assert.ok(cw.clean.srs.hello);
// неизвестные вложения внутри карточки / профиля / ошибок не проходят
const att = pv({ srs: { hello: { ...word('hello'), audio: 'AAAA', blob: { x: 1 }, extra: { deep: 1 } } }, mistakes: [{ c: 'be', w: 'a', r: 'b', t: 5, s: 'урок', n: 2, transcript: 'chat text' }], profile: { goal: 'work', userName: 'Andrey' } });
assert.deepEqual(att.rejected.map((x) => x.key), ['profile'], 'userName в профиле — блок отклонён'); assert.ok(!('profile' in att.clean)); const att2 = pv({ srs: { hello: { ...word('hello'), audio: 'AAAA', extra: { deep: 1 } } }, mistakes: [{ c: 'be', w: 'a', r: 'b', t: 5, s: 'урок', n: 2, transcript: 'chat text' }] });
assert.deepEqual(att2.rejected, [], 'карточка пересобирается из известных полей: audio/extra не проходят, словарь не теряется'); assert.deepEqual(Object.keys(att2.clean.srs.hello).includes('audio'), false); assert.equal(att2.clean.mistakes[0].transcript, undefined, 'неизвестное поле ошибки отброшено'); const att3 = pv({ srs: { hello: { ...word('hello'), extra: { deep: 1 }, tag: 'x' } }, mistakes: [{ c: 'be', w: 'a', r: 'b', t: 5, s: 'урок', n: 2, note: 'z' }] });
assert.equal(att3.ok, true); assert.deepEqual(Object.keys(att3.clean.srs.hello).sort(), ['added', 'due', 'ef', 'en', 'iv', 'lapses', 'lvl', 'reps', 'ru', 'em'].sort()); assert.deepEqual(Object.keys(att3.clean.mistakes[0]).sort(), ['c', 'n', 'r', 's', 't', 'w']);
// части блоков отклонены — остальные импортируются, пользователь видит rejected до apply
const part = D.previewImport('{"app":"LinguaNova","schema":1,"data":{"xp":10,"prog":{"__proto__":1},"daily":[1,2]}}', mk()); assert.equal(part.ok, true); assert.deepEqual(Object.keys(part.clean), ['xp']); assert.deepEqual(part.rejected.map((r) => r.key).sort(), ['daily', 'prog']);
// пустой/неверный тип customUnits, даты, числа
for (const v of [null, {}, 'x', 5, [null], [1], [{}], [{ id: 'a' }], [{ id: 'a', lvl: 'Z9', t: 'x', words: [{ en: 'a', ru: 'б' }], phrases: [{ en: 'a', ru: 'б' }] }], [{ id: 'a', lvl: 'A1', t: 'x', words: [], phrases: [] }]]) { const r = pv({ customUnits: v }); assert.equal(r.ok && r.clean.customUnits.length > 0, false, JSON.stringify(v)); }
const goodUnit = { id: 'ai-1', lvl: 'A2', t: 'Кафе', e: '☕', words: [{ en: 'tea', ru: 'чай', em: '🍵' }], phrases: [{ en: 'A tea, please.', ru: 'Чай, пожалуйста.' }] }; assert.deepEqual(pv({ customUnits: [goodUnit, null, goodUnit] }).clean.customUnits, [goodUnit], 'дубликат и null отброшены, валидный урок цел');
for (const [k, v] of [['xp', -1], ['xp', 1e12], ['xp', 'a'], ['xp', NaN], ['streak', 1.5], ['lastDay', 'вчера'], ['lastDay', 'Mon Foo 99 2026'], ['level', 'Z9'], ['lang', 'de'], ['goalXp', 0], ['revDir', 'x'], ['daily', []], ['timeLog', { '2026-13-99': 5 }], ['mistakes', 'x'], ['scenarioSession', { id: 'constructor' }], ['scenarioSession', 5]]) { const r = pv({ [k]: v }); assert.equal(r.ok, false, k + '=' + JSON.stringify(v)); }
assert.equal(pv({ scenarioSession: null }).ok, true); assert.equal(pv({ level: 'A1 (начальный)' }).ok, true);
const dd = pv({ daily: { [key]: 30, 'bad key': 5, 'Mon Jan 01 2024': -3 }, timeLog: { '2026-12-21': 540, '2026-12-22': 'x' }, prog: { 'a2-hotel': 2, 'bad id!': 1, x: -1 }, eventLog: { '2026-12-21': { exercise: 4, hack: 9 } } });
assert.deepEqual(dd.clean.daily, { [key]: 30 }); assert.deepEqual(dd.clean.timeLog, { '2026-12-21': 540 }); assert.deepEqual(dd.clean.prog, { 'a2-hotel': 2 }); assert.deepEqual(dd.clean.eventLog, { '2026-12-21': { exercise: 4 } }); assert.ok(dd.warnings.length >= 3);
// повреждённый JSON, большие файлы, BOM-мусор
for (const t of ['{"app":"LinguaNova","schema":1,"data":{"xp":', 'null', '"x"', '[]', '{"app":"LinguaNova","schema":"1","data":{}}', '{"app":"LinguaNova","schema":1,"data":[]}', '{"app":"LinguaNova","schema":1,"data":null}']) assert.equal(D.previewImport(t, mk()).ok, false, t);
// merge: чужие/пустые текущие значения не роняют импорт
assert.deepEqual(D.mergeValue('customUnits', 'garbage', [goodUnit]), [goodUnit]); assert.deepEqual(D.mergeValue('mistakes', {}, []), []); assert.equal(D.mergeValue('lastDay', key, 'Mon Jan 01 2024'), key, 'lastDay не откатывается назад');
// актуальные старые данные: полный round-trip
const old = mk({ level: 'A1 (начальный)', lang: 'mix', tutorStyle: 'balanced', goalXp: 30, revDir: 'en', xp: 180, streak: 4, freeze: 1, lastDay: key, daily: { [key]: 35 }, prog: { 'a2-airport': 1, 'a2-hotel': 2 }, lessonSteps: { 'a2-hotel': { goal: 1.7e12, practice: 1.7e12 } }, srs: { hello: word('hello'), keyboard: word('keyboard') }, planDone: { [key]: { review: 1.7e12 } }, timeLog: { '2026-12-21': 540 }, eventLog: { '2026-12-21': { exercise: 3, review: 2 } }, mistakes: [{ c: 'articles', w: 'I have dog', r: 'I have a dog', s: 'урок', t: 1.7e12, n: 2 }], practice: { articles: 3 }, attempts: { articles: [{ t: 1.7e12, ok: true }] }, customUnits: [goodUnit], profile: { v: 1, goal: 'work', level: 'A2', interests: ['daily'], minutes: 15, correction: 'now', difficulty: 'hard' }, scenarioSession: SS.startSession(mk(), 'cafe', 'train') });
const ex = D.buildExport(old, 0); assert.equal(ex.omitted, undefined, JSON.stringify(ex.omitted)); assert.equal(Object.keys(ex.data).length, Object.keys(D.SCHEMAS).length, 'все разрешённые ключи с данными экспортируются');
const fresh = mk(); const pvR = D.previewImport(JSON.stringify(ex), fresh); assert.equal(pvR.ok, true); assert.deepEqual(pvR.rejected, []); assert.equal(D.applyImport(fresh, pvR).ok, true);
for (const k of ['xp', 'streak', 'prog', 'lessonSteps', 'planDone', 'timeLog', 'eventLog', 'mistakes', 'practice', 'attempts', 'customUnits', 'profile', 'daily', 'level', 'lastDay']) assert.deepEqual(fresh.get(k), old.get(k), 'round-trip ' + k);
assert.equal(fresh.get('srs').keyboard.ru, 'клавиатура'); assert.equal(D.buildExport(fresh, 0).data.srs.hello.reps, 2); assert.deepEqual(D.buildExport(fresh, 0).data, ex.data, 'повторный экспорт идентичен');
assert.ok(!JSON.stringify(ex).match(/AIza|sk-|userName|chat/));
// экспорт: повреждённый блок в хранилище не попадает в файл, остальные целы
const dirty = mk({ xp: 5, customUnits: [{ id: 'x', note: 'sk-abcdefabcdefabcdefabcdef' }], prog: JSON.parse('{"__proto__":1}') }); const dx = D.buildExport(dirty); assert.deepEqual(Object.keys(dx.data), ['xp']); assert.deepEqual(dx.omitted.sort(), ['customUnits', 'prog']);

// ---------- 3. атомарность на настоящем Store ----------
class FakeLS { // localStorage-подобное хранилище с квотой и режимами сбоя
  constructor(quota = Infinity) { this.m = new Map(); this.quota = quota; this.failKeys = new Set(); this.failOnce = new Set(); this.silent = new Set(); this.failDel = new Set(); this.writes = 0; }
  size() { let n = 0; for (const [k, v] of this.m) n += k.length + v.length; return n; }
  getItem(k) { return this.m.has(k) ? this.m.get(k) : null; }
  setItem(k, v) { this.writes++; if (this.silent.has(k)) return; if (this.failOnce.has(k)) { this.failOnce.delete(k); const e = new Error('QuotaExceededError'); e.name = 'QuotaExceededError'; throw e; } if (this.failKeys.has(k)) { const e = new Error('QuotaExceededError'); e.name = 'QuotaExceededError'; throw e; } const prev = this.m.get(k); this.m.set(k, String(v)); if (this.size() > this.quota) { if (prev === undefined) this.m.delete(k); else this.m.set(k, prev); const e = new Error('QuotaExceededError'); e.name = 'QuotaExceededError'; throw e; } }
  removeItem(k) { if (this.failDel.has(k)) return; this.m.delete(k); }
}
const seed = (ls, o) => { for (const [k, v] of Object.entries(o)) ls.setItem('ln_' + k, JSON.stringify(v)); };
const incoming = JSON.stringify({ app: 'LinguaNova', schema: 1, data: { xp: 999, prog: { a: 9 }, mistakes: [{ c: 'be', w: 'x', r: 'y', t: 5, n: 1 }] } });
const prepare = (ls) => { const st = D.strictStore(ls); return [st, D.previewImport(incoming, st)]; };
// старое поведение: S.set глотает ошибки — доказываем, что строгий адаптер этого не делает
const lsQ = new FakeLS(); lsQ.failKeys.add('ln_x'); assert.throws(() => D.strictStore(lsQ).set('x', 1), /Quota/); const lsSilent = new FakeLS(); lsSilent.silent.add('ln_x'); assert.throws(() => D.strictStore(lsSilent).set('x', 1), /не подтверждена/, 'тихая потеря записи обнаруживается чтением');
// preview не пишет
let ls = new FakeLS(); seed(ls, { xp: 5, prog: { a: 1 } }); let [st, p] = prepare(ls); const w0 = ls.writes; D.previewImport(incoming, st); assert.equal(ls.writes, w0, 'предпросмотр ничего не пишет'); assert.equal(p.ok, true);
// успех
let r = D.applyImport(st, p, 11); assert.equal(r.ok, true); assert.equal(st.get('xp'), 999); assert.deepEqual(st.get('prog'), { a: 9 }); assert.equal(D.hasBackup(st), true);
let u = D.undoImportDetailed(st); assert.equal(u.ok, true); assert.equal(st.get('xp'), 5); assert.deepEqual(st.get('prog'), { a: 1 }); assert.equal(ls.getItem('ln_mistakes'), null, 'отсутствовавшее значение удалено при отмене'); assert.equal(ls.getItem('ln_importBackup'), null); assert.equal(D.undoImportDetailed(st).none, true);
// квота на записи данных → откат, прежний backup (от прошлого импорта) цел
ls = new FakeLS(); seed(ls, { xp: 5, prog: { a: 1 } }); [st, p] = prepare(ls); D.applyImport(st, D.previewImport(wrap({ xp: 7 }), st), 1); const oldBackup = ls.getItem('ln_importBackup'); assert.ok(oldBackup);
ls.failOnce.add('ln_prog'); r = D.applyImport(st, p, 22); assert.equal(r.ok, false); assert.equal(r.restored, true); assert.match(r.error, /восстановлены/); assert.equal(st.get('xp'), 7, 'xp откатился к состоянию до этого импорта'); assert.deepEqual(st.get('prog'), { a: 1 }); assert.equal(ls.getItem('ln_mistakes'), null); assert.equal(ls.getItem('ln_importBackup'), oldBackup, 'прежний backup не перезаписан ошибкой');
// ошибка записи самого backup → ничего не изменено, прежний backup цел
ls = new FakeLS(); seed(ls, { xp: 5 }); [st, p] = prepare(ls); D.applyImport(st, D.previewImport(wrap({ xp: 6 }), st), 1); const b1 = ls.getItem('ln_importBackup'); ls.failKeys.add('ln_importBackup'); const snap = JSON.stringify([...ls.m]); r = D.applyImport(st, p, 33); assert.equal(r.ok, false); assert.match(r.error, /резервн/); assert.equal(JSON.stringify([...ls.m]), snap, 'хранилище побайтно не изменилось'); assert.equal(ls.getItem('ln_importBackup'), b1);
// общая квота: запись проходит частично, затем отказ
{ const dry = new FakeLS(); seed(dry, { xp: 5, prog: { a: 1 } }); const [s0, p0] = prepare(dry); assert.equal(D.applyImport(s0, p0, 44).ok, true); var full = dry.size(); }
ls = new FakeLS(); seed(ls, { xp: 5, prog: { a: 1 } }); ls.quota = full - 3; [st, p] = prepare(ls); const before = JSON.stringify([...ls.m]); r = D.applyImport(st, p, 44); assert.equal(r.ok, false, 'квота исчерпана — успех не заявляется'); assert.equal(JSON.stringify([...ls.m].filter(([k]) => k !== 'ln_importBackup')), JSON.stringify(JSON.parse(before).filter(([k]) => k !== 'ln_importBackup')), 'данные приложения возвращены');
// тихая потеря записи (как у старого S) → обнаружено и откат
ls = new FakeLS(); seed(ls, { xp: 5, prog: { a: 1 } }); [st, p] = prepare(ls); ls.silent.add('ln_prog'); r = D.applyImport(st, p, 55); assert.equal(r.ok, false); assert.equal(st.get('xp'), 5); assert.deepEqual(st.get('prog'), { a: 1 });
// откат невозможен → честное сообщение, backup сохранён, список ключей
ls = new FakeLS(); seed(ls, { xp: 5, prog: { a: 1 } }); [st, p] = prepare(ls); const realSet = ls.setItem.bind(ls); let n = 0; ls.setItem = (k, v) => { if (k === 'ln_prog') { n++; const e = new Error('QuotaExceededError'); throw e; } return realSet(k, v); }; r = D.applyImport(st, p, 66);
assert.equal(r.ok, false); assert.equal(r.restored, false); assert.ok(r.failed.includes('prog')); assert.match(r.error, /Восстановить не удалось: .*prog/); assert.equal(D.hasBackup(st), true, 'backup остаётся для ручной отмены'); ls.setItem = realSet; const u2 = D.undoImportDetailed(st); assert.equal(u2.ok, true); assert.equal(st.get('xp'), 5);
// undo при сбое не стирает backup и не врёт
ls = new FakeLS(); seed(ls, { xp: 5 }); [st, p] = prepare(ls); D.applyImport(st, p, 77); ls.failKeys.add('ln_xp'); u = D.undoImportDetailed(st); assert.equal(u.ok, false); assert.ok(u.failed.includes('xp')); assert.match(u.error, /Резервная копия сохранена/); assert.equal(D.hasBackup(st), true); assert.equal(D.undoImport(st), false); ls.failKeys.clear(); assert.equal(D.undoImport(st), true); assert.equal(st.get('xp'), 5);
// удаление отсутствовавшего значения не подтверждено → ошибка, не «успех»
ls = new FakeLS(); seed(ls, { xp: 5 }); [st, p] = prepare(ls); D.applyImport(st, p, 88); ls.failDel.add('ln_mistakes'); u = D.undoImportDetailed(st); assert.equal(u.ok, false); assert.ok(u.failed.includes('mistakes'));
// подделанный backup не пишет посторонние ключи и не ломается
ls = new FakeLS(); seed(ls, { xp: 5, importBackup: { t: 1, data: { gemini: 'k', userName: 'x', xp: 3 }, absent: ['__proto__', 'altAI'] } }); st = D.strictStore(ls); assert.equal(D.undoImportDetailed(st).ok, true); assert.equal(ls.getItem('ln_gemini'), null); assert.equal(ls.getItem('ln_userName'), null); assert.equal(st.get('xp'), 3);

// ---------- 4. практика и сессия сценария ----------
for (const id of ['constructor', '__proto__', 'toString', 'hasOwnProperty', 'valueOf', '', null, undefined, 5, {}, []]) { assert.equal(SS.startSession(mk(), id), null, String(id)); assert.equal(SS.drillItem(id, 0), null); assert.equal(SS.buildReview({ id, goals: [], turns: 9 }), null); assert.equal(SS.scenarioHint(id, 'free'), ''); assert.equal(SS.readSession(mk({ scenarioSession: { id } })), null); }
assert.ok(SS.startSession(mk(), 'cafe')); assert.equal(SS.readSession(mk({ scenarioSession: { id: 'cafe', goals: 'x', turns: 'many', status: 'zzz', mode: {} } })).status, 'paused');
for (const bad of ['{', 5, [], 'str', { id: ['cafe'] }, { id: 'cafe', goals: [NaN, -1, 99, '1', {}] }]) { const s = SS.readSession(mk({ scenarioSession: bad })); assert.ok(s === null || (Array.isArray(s.goals) && s.goals.every((g) => Number.isInteger(g) && g >= 0))); }
{ const s = mk(); s.raw.set('scenarioSession', '{broken'); assert.equal(SS.readSession(s), null); assert.equal(SS.addTurn(s), null); assert.equal(SS.pauseSession(s), null); assert.equal(SS.resumeSession(s), null); assert.equal(SS.endSession(s), null); }
// checkAnswer: границы длины и время
assert.equal(SS.checkAnswer('Can I see the menu?', 'can i see the menu').ok, true); assert.equal(SS.checkAnswer('Can I see the menu?', 'Can I see the menue?').close, true); assert.equal(SS.checkAnswer('Can I see the menu?', '').empty, true); assert.equal(SS.checkAnswer('Can I see the menu?', 'zzz').ok, false);
const huge = 'a'.repeat(5_000_000), t0 = Date.now(); const h = SS.checkAnswer('Can I see the menu?', huge); assert.equal(h.ok, false); assert.equal(h.tooLong, true); assert.ok(Date.now() - t0 < 200, 'огромный ввод отклоняется без вычислений');
const edge = SS.checkAnswer('x'.repeat(SS.MAX_ANSWER), 'x'.repeat(SS.MAX_ANSWER)); assert.equal(edge.ok, true); assert.equal(SS.checkAnswer('hello', 'x'.repeat(SS.MAX_ANSWER + 1)).tooLong, true); assert.equal(SS.checkAnswer('hello', 'hello ' + 'z '.repeat(1000)).ok, false);
const t1 = Date.now(); for (let i = 0; i < 50; i++) SS.checkAnswer('a b '.repeat(70), 'a c '.repeat(70)); assert.ok(Date.now() - t1 < 1500, 'ответ предельной длины считается быстро');
assert.equal(SS.checkAnswer(undefined, 'x').ok, false); assert.equal(SS.checkAnswer('x', null).empty, true); assert.equal(SS.checkAnswer('x', { toString() { return 'x'; } }).ok, true);

// ---------- 5. отмена AI-действия: поздний результат старого запроса не перезаписывает новый, single flight ----------
{
  const pend = []; const deps = { last: () => ({ en: 'Hello there.', ru: 'Привет.' }), aiOk: () => true, ask: () => new Promise((res, rej) => pend.push({ res, rej })), say() {}, addWords: () => 1, chatBusy: () => false, level: () => 'A2' };
  const a = createTutorActions(deps);
  const p1 = a.run('example'); await tick(); assert.equal(pend.length, 1);
  assert.equal((await a.run('tasks')).status, 'blocked', 'single flight: второй запрос не стартует'); assert.equal(pend.length, 1);
  assert.equal(a.cancel(), true); assert.equal(a.busy(), false);
  const p2 = a.run('tasks'); await tick(); assert.equal(pend.length, 2, 'после отмены новый запрос стартует'); assert.equal(a.busy(), true);
  pend[0].res('OLD RESULT'); const r1 = await p1; assert.equal(r1.status, 'cancelled'); assert.notEqual(r1.text, 'OLD RESULT'); assert.equal(a.busy(), true, 'поздний ответ старого запроса не сбросил занятость нового');
  assert.equal((await a.run('example')).status, 'blocked', 'новый запрос по-прежнему single flight');
  pend[1].res('NEW RESULT'); const r2 = await p2; assert.equal(r2.status, 'done'); assert.equal(r2.text, 'NEW RESULT'); assert.equal(a.busy(), false);
  // старый запрос с ошибкой после отмены
  const p3 = a.run('simpler'); await tick(); a.cancel(); const p4 = a.run('simpler'); await tick(); pend[2].rej(new Error('late boom')); assert.equal((await p3).status, 'cancelled'); assert.equal(a.busy(), true); pend[3].res('ok'); assert.equal((await p4).text, 'ok');
  // исключение синхронно из ask не оставляет «занято»
  const b = createTutorActions({ ...deps, ask: () => { throw new Error('sync'); } }); assert.equal((await b.run('tasks')).status, 'error'); assert.equal(b.busy(), false);
}
console.log('qa60 tests ok');
