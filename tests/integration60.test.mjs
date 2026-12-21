// 0.60: целостность проекта (без сети и ключей): синтаксис, импорты, id в DOM, версии, миграция старых данных, Russian-first.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { fileURLToPath, pathToFileURL } from 'node:url';
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..'), src = path.join(root, 'src');
const walk = (d) => fs.readdirSync(d, { withFileTypes: true }).flatMap((e) => e.isDirectory() ? (e.name === 'vendor' ? [] : walk(path.join(d, e.name))) : e.name.endsWith('.js') ? [path.join(d, e.name)] : []);
const files = walk(src); assert.ok(files.length > 40);
// 1. синтаксис каждого модуля (копия .mjs во временной папке)
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'ln-syntax-'));
for (const f of files) { const t = path.join(tmp, path.relative(src, f).replace(/[\\/]/g, '_') + '.mjs'); fs.copyFileSync(f, t); const r = spawnSync(process.execPath, ['--check', t], { encoding: 'utf8' }); assert.equal(r.status, 0, 'syntax ' + path.relative(root, f) + '\n' + r.stderr); }
fs.rmSync(tmp, { recursive: true, force: true });
// 2. импорты: файл существует и именованные экспорты есть
const exportsOf = (f) => { const s = fs.readFileSync(f, 'utf8'), set = new Set(); for (const m of s.matchAll(/export\s+(?:async\s+)?(?:const|let|var|function\*?|class)\s+([A-Za-z0-9_$]+)/g)) set.add(m[1]);
  for (const m of s.matchAll(/export\s*\{([^}]*)\}/g)) m[1].split(',').forEach((x) => { const n = x.trim().split(/\s+as\s+/).pop(); if (n) set.add(n); }); if (/export\s+default/.test(s)) set.add('default'); return set; };
let checked = 0;
for (const f of files) {
  const s = fs.readFileSync(f, 'utf8');
  for (const m of s.matchAll(/import\s+([^'";]+?)\s+from\s+['"](\.[^'"]+)['"]/g)) {
    const target = path.resolve(path.dirname(f), m[2]); assert.ok(fs.existsSync(target), `${path.relative(root, f)}: missing ${m[2]}`);
    const ex = exportsOf(target), clause = m[1].trim(); checked++;
    const named = /\{([^}]*)\}/.exec(clause); if (named) for (const n of named[1].split(',').map((x) => x.trim().split(/\s+as\s+/)[0]).filter(Boolean)) assert.ok(ex.has(n), `${path.relative(root, f)} imports ${n} from ${m[2]}`);
    if (/^[A-Za-z_$]/.test(clause)) assert.ok(ex.has('default'), `${path.relative(root, f)} default import from ${m[2]}`);
  }
}
assert.ok(checked > 80, 'import edges checked: ' + checked);
// 3. index.html: уникальные id, нужные контейнеры, порядок css
const html = fs.readFileSync(path.join(src, 'index.html'), 'utf8'), ids = [...html.matchAll(/\sid="([^"]+)"/g)].map((m) => m[1]);
assert.deepEqual(ids.filter((x, i) => ids.indexOf(x) !== i), [], 'duplicate ids');
for (const id of ['studioProfile', 'studioTools', 'tutorActions', 'scenarioStudio', 'studioProgress', 'coursePath', 'wStatus', 'wPending', 'newCtx', 'planToday', 'planHead', 'progBox', 'wordList', 'reviewBox', 'exBox', 'chatLog', 'topicPick', 'themeList']) assert.ok(ids.includes(id), 'id ' + id);
assert.ok(html.indexOf('revolution.css') < html.indexOf('learning-studio.css'), 'learning-studio.css after revolution.css');
const views = [...html.matchAll(/data-view="([a-z]+)"/g)].map((m) => m[1]); for (const v of ['home', 'tutor', 'lessons', 'lesson', 'words', 'video', 'reading', 'print', 'speech', 'weak', 'deep', 'library', 'games', 'courses', 'progress', 'settings']) assert.ok(views.includes(v), 'view ' + v);
// id, которые модули запрашивают статически
const need = new Set(); for (const f of ['studio-settings.js', 'studio-scenario.js', 'studio-progress.js', 'studio-tools.js']) for (const m of fs.readFileSync(path.join(src, f), 'utf8').matchAll(/\$\('#([A-Za-z0-9_-]+)'\)/g)) need.add(m[1]);
const dynamic = new Set(['memToggle', 'memClear', 'memView', 'scDrillIn', 'scDrillCheck', 'scDrillShow', 'scFb', 'scStart', 'scPause', 'scResume', 'scEnd', 'tactOut', 'tactCancel', 'dtPreview', 'dtApply', 'dtCancel', 'dtUndo', 'dtExport', 'dtFile', 'tutorMemory']);
for (const id of need) assert.ok(ids.includes(id) || dynamic.has(id), 'unresolved id #' + id);
// 4. CSS без сети; нет http(s) ассетов
const css = fs.readFileSync(path.join(src, 'learning-studio.css'), 'utf8'); assert.ok(!/https?:\/\//.test(css) && !/@import/.test(css));
for (const cls of ['ln-studio', 'ln-grid', 'ln-panel', 'ln-kicker', 'ln-title', 'ln-caption', 'ln-metric', 'ln-meter', 'ln-step-list', 'ln-step', 'ln-pill', 'ln-choice', 'ln-feedback', 'ln-empty']) assert.ok(css.includes('.' + cls), cls);
assert.ok(/prefers-reduced-motion/.test(css + fs.readFileSync(path.join(src, 'revolution.css'), 'utf8')));
// 5. версия и appId не менялись; ESM не включён глобально
const pkg = JSON.parse(fs.readFileSync(path.join(root, 'package.json'), 'utf8')); assert.equal(pkg.version, '0.60.0'); assert.equal(pkg.build.appId, 'com.linguanova.app'); assert.notEqual(pkg.type, 'module');
// 6. модули не требуют ключей/сети при импорте и не содержат секретов
const secretRe = /AIza[0-9A-Za-z_-]{30,}|sk-[A-Za-z0-9]{30,}|gsk_[A-Za-z0-9]{30,}/; for (const f of files) assert.ok(!secretRe.test(fs.readFileSync(f, 'utf8')), 'secret-like string in ' + path.relative(root, f));
globalThis.fetch = () => { throw new Error('network is forbidden in tests'); };
// 7. миграция старых данных проходит через все новые модули без потерь и без исключений
const imp = (n) => import(pathToFileURL(path.join(src, n)).href);
const [P, D, CP, SR, I, SS, DT] = await Promise.all(['profile.js', 'day-plan.js', 'course-path.js', 'srs.js', 'insights.js', 'scenario-session.js', 'data-transfer.js'].map(imp));
const mkS = (o) => { const m = new Map(Object.entries(o).map(([k, v]) => [k, JSON.stringify(v)])); return { get: (k, d) => { try { return m.has(k) ? JSON.parse(m.get(k)) : d; } catch { return d; } }, set: (k, v) => m.set(k, JSON.stringify(v)), del: (k) => m.delete(k), m }; };
const legacy = { level: 'B1-B2', lang: 'ru', xp: 420, streak: 5, lastDay: 'Mon Jun 08 2026', daily: { 'Mon Jun 08 2026': 40 }, prog: { 'a1-hello': 2 }, planDone: { 'Mon Jun 08 2026': { review: 1 } }, tutorMemory: true, tutorStats: { turns: 3, topics: { cafe: 2 }, cats: { articles: 2 } },
  srs: { Hello: { en: 'Hello', ru: 'привет', ef: 2.4, iv: 6, reps: 3, due: 1.9e12, added: 1.7e12 }, bad: { en: '', ru: 'x' } }, mistakes: [{ c: 'articles', w: 'I have dog', r: 'I have a dog', s: 'урок', t: 1.78e12 }] };
const L = mkS(legacy); const before = JSON.stringify(legacy);
assert.equal(P.effectiveLevel(L), 'B1'); assert.equal(P.explainLang(L), 'ru'); assert.equal(P.getProfile(L).minutes, 10); assert.equal(CP.completeUnit(L, 'a1-hello').first, false);
const mg = SR.migrate(L.get('srs')); assert.deepEqual(Object.keys(mg.map), ['hello']); assert.equal(mg.map.hello.iv, 6); assert.equal(mg.map.hello.reps, 3); assert.equal(I.addMistake(L.get('mistakes'), { c: 'articles', w: 'I have dog', r: 'I have a dog' }).list[0].n, 2);
assert.equal(L.get('xp'), 420); assert.equal(L.get('streak'), 5); assert.equal(L.get('level'), 'B1-B2'); assert.equal(L.get('tutorStats').turns, 3);
assert.equal(DT.previewImport(JSON.stringify(DT.buildExport(L)), mkS({})).ok, true);
// 8. Russian-first и параметры учителя
const TM = await imp('tutor-memory.js'); const sp = TM.buildSystemPrompt({ lang: 'mix', level: 'A2', mode: 'text', extra: P.teacherExtra(mkS({ tutorMemory: true })) });
assert.match(sp, /RUSSIAN FIRST/); assert.match(sp, /correct after their turn|Correct mistakes immediately/); assert.ok(!/undefined|\[object/.test(sp));
assert.equal(P.explainLang(mkS({})), 'mix'); assert.equal(P.effectiveLevel(mkS({})), 'A2');
console.log('integration60 tests ok (' + files.length + ' modules, ' + checked + ' import edges)');
