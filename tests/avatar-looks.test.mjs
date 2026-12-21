// Abstract avatar looks: ids, migration, helpers and UI wiring (static checks of app.js/index.html; no browser).
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { AVATAR_LOOKS, AVATAR_STYLE_IDS, resolveAvatarLook, clamp01, envelope, fibonacciPoints } from '../src/avatar-looks.js';

// six looks, stable ids (human = FLOW, crystal = PRISM), default HOPE
assert.deepEqual(Object.keys(AVATAR_LOOKS), ['hope', 'nexus', 'human', 'quantum', 'aura', 'crystal']);
assert.deepEqual([...AVATAR_STYLE_IDS], ['hope', 'nexus', 'human', 'quantum', 'aura']);
assert.deepEqual(Object.values(AVATAR_LOOKS).map((l) => l.title), ['HOPE', 'NEXUS', 'FLOW', 'QUANTUM', 'AURA', 'PRISM']);
assert.ok(Object.isFrozen(AVATAR_LOOKS) && Object.isFrozen(AVATAR_STYLE_IDS));
const KINDS = new Set(['core', 'lattice', 'flow', 'cloud', 'orbit', 'prism']);
for (const [id, l] of Object.entries(AVATAR_LOOKS)) {
  assert.ok(l.title && l.description && /[а-яё]/i.test(l.description), id + ': Russian description');
  assert.ok(KINDS.has(l.kind), id + ': kind');
  for (const c of [l.color, l.secondary]) assert.match(c, /^#[0-9a-f]{6}$/i, id + ': hex colour (parsed by rgba())');
  for (const k of ['skin', 'iris', 'scene', 'rim', 'scan', 'wire', 'points', 'metal', 'rough', 'clearcoat']) assert.ok(!(k in l), id + ': no face/material leftovers: ' + k);
}
assert.equal(new Set(Object.values(AVATAR_LOOKS).map((l) => l.kind)).size, 6, 'six different visual kinds');
// migration and fallback (stored ids are preserved)
for (const [from, to] of [['projection', 'quantum'], ['mesh', 'hope'], ['symbiosis', 'hope'], ['crystal', 'crystal'], ['hope', 'hope'], ['nexus', 'nexus'], ['human', 'human'], ['aura', 'aura'], ['quantum', 'quantum'],
  [undefined, 'hope'], [null, 'hope'], ['', 'hope'], ['nope', 'hope'], ['toString', 'hope'], ['__proto__', 'hope'], ['constructor', 'hope'], [42, 'hope'], [{}, 'hope'], [[], 'hope']]) assert.equal(resolveAvatarLook(from), to, String(from));
// helpers
assert.equal(clamp01(NaN), 0); assert.equal(clamp01(Infinity), 0); assert.equal(clamp01(-1), 0); assert.equal(clamp01(2), 1); assert.equal(clamp01(.4), .4);
{ let v = 0; for (let i = 0; i < 40; i++) v = envelope(v, 1, .016); assert.ok(v > .9 && v <= 1); let d = 1; for (let i = 0; i < 40; i++) d = envelope(d, 0, .016); assert.ok(d < .5);
  assert.equal(envelope(.3, NaN, .016) <= .3, true); assert.equal(envelope(.3, .9, 0), .3, 'dt 0 changes nothing'); assert.equal(envelope(.3, .9, -5), .3, 'negative dt is clamped'); }
{ const p = fibonacciPoints(460); assert.equal(p.length, 460); for (const [x, y, z] of p) assert.ok(Math.abs(Math.hypot(x, y, z) - 1) < 1e-9); assert.deepEqual(fibonacciPoints(0), []); }

// ---- UI wiring ----
const app = fs.readFileSync(new URL('../src/app.js', import.meta.url), 'utf8'), html = fs.readFileSync(new URL('../src/index.html', import.meta.url), 'utf8');
assert.match(app, /import \{[^}]*AVATAR_LOOKS[^}]*resolveAvatarLook[^}]*\} from '\.\/avatar-looks\.js'/);
assert.match(app, /const AVATARS = Object\.keys\(AVATAR_LOOKS\)\.map\(\(k\) => \[k, AVATAR_LOOKS\[k\]\.title, AVATAR_LOOKS\[k\]\.description\]\)/, 'all six names + descriptions come from AVATAR_LOOKS');
assert.doesNotMatch(app, /AVATAR_RU/); for (const old of ['титановый андроид', 'естественный портрет', 'цифровой свет', 'стеклянный кристалл']) assert.ok(!app.includes(old), 'old face-era description: ' + old);
assert.match(app, /S\.get\('avatar', 'hope'\)/); assert.doesNotMatch(app, /S\.get\('avatar', '(mesh|projection)'\)/);
assert.match(app, /\$\('#avatarPick'\)\.innerHTML = html; \$\('#avatarList'\)\.innerHTML = html/);
assert.match(app, /aria-pressed="\$\{k === cur\}"/); assert.match(app, /type="button" class="sw avatar-sw/); assert.match(app, /data-avatar="\$\{k\}"/);
assert.match(app, /if \(live \|\| livePending\)/, 'no re-render during a live conversation');
assert.match(app, /prev\.voiceShape/, 'state carried over on rebuild');
assert.match(app, /S\.get\('avatar', null\) !== currentAvatar\(\)\) S\.set\('avatar', currentAvatar\(\)\)/, 'stored id migration');
assert.ok(html.includes('id="avatarPick"') && html.includes('id="avatarList"'));
// no face wording in tutor visuals (teachers/personas/exercises are unrelated and untouched)
const emos = app.slice(app.indexOf('const EMOS ='), app.indexOf('\n', app.indexOf('const EMOS =')));
assert.doesNotMatch(emos, /Улыб|Моргн|Мимик|Лицо|Удивлен|Радость/i);
for (const id of ['smile', 'happy', 'surprise', 'think', 'empathy', 'nod', 'wrong']) assert.ok(emos.includes("'" + id + "'"), 'reaction id kept for react()/nod() compatibility: ' + id);
assert.match(html, /РЕАКЦИИ ОБРАЗА/); assert.doesNotMatch(html, /ЭМОЦИИ \(ПРОВЕРКА\)/);
assert.doesNotMatch(app.match(/face: '[^']*'/)[0], /h\.01/, 'navigation icon is no longer a face (eyes/mouth)');
for (const f of ['src/avatar.js', 'src/avatar-looks.js']) assert.doesNotMatch(fs.readFileSync(new URL('../' + f, import.meta.url), 'utf8'), /\b(mouth|blink|iris|skin|lips)\b/i, f + ': no face model'); for (const f of ['src/avatar.js', 'src/avatar-looks.js']) assert.doesNotMatch(fs.readFileSync(new URL('../' + f, import.meta.url), 'utf8'), /\bTHREE\b|import .* from '\.\/(holo|face-data)/, f + ': no 3D engine / face data');
console.log('avatar-looks tests ok');
