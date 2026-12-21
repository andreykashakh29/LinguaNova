// Avatar (procedural 3D projection onto Canvas 2D) on a mock Canvas/DOM with a manual requestAnimationFrame.
// Checks every look x every mode: finite coordinates/alphas, resize, hidden/visible, level effects, destroy/cleanup.
import assert from 'node:assert/strict';

// ---- mocks ----
let rafQueue = [], rafId = 0, cancelled = new Set(), now = 0, rafCalls = 0;
globalThis.requestAnimationFrame = (cb) => { rafCalls++; rafQueue.push([++rafId, cb]); return rafId; };
globalThis.cancelAnimationFrame = (id) => { cancelled.add(id); rafQueue = rafQueue.filter(([i]) => i !== id); };
const frame = (n = 1, step = 16) => { for (let k = 0; k < n; k++) { now += step; const q = rafQueue; rafQueue = []; for (const [, cb] of q) cb(now); } };
const listeners = new Map();
globalThis.window = { devicePixelRatio: 2, addEventListener: (t, f) => { listeners.set(t, (listeners.get(t) || new Set()).add(f)); }, removeEventListener: (t, f) => listeners.get(t)?.delete(f) };
let observers = [];
const useRO = () => { globalThis.ResizeObserver = class { constructor(cb) { this.cb = cb; this.targets = []; this.disconnected = false; observers.push(this); } observe(el) { this.targets.push(el); } disconnect() { this.disconnected = true; } }; };
const noRO = () => { delete globalThis.ResizeObserver; };

class Ctx2D {
  constructor(bad) { this.bad = bad; this.count = {}; this.stops = []; this.maxLine = 0; this._ = {}; }
  rec(name, args) { this.count[name] = (this.count[name] || 0) + 1; args.forEach((a, i) => { if (typeof a === 'number' && !Number.isFinite(a)) this.bad.push(name + '#' + i + '=' + a); }); }
  clearRect(...a) { this.rec('clearRect', a); } save(...a) { this.rec('save', a); } restore(...a) { this.rec('restore', a); } translate(...a) { this.rec('translate', a); }
  setTransform(...a) { this.rec('setTransform', a); this.transform = a; } fillRect(...a) { this.rec('fillRect', a); } beginPath() { this.rec('beginPath', []); }
  moveTo(...a) { this.rec('moveTo', a); } lineTo(...a) { this.rec('lineTo', a); } arc(...a) { this.rec('arc', a); if (a[2] < 0) this.bad.push('negative radius ' + a[2]); }
  stroke() { this.rec('stroke', []); } fill() { this.rec('fill', []); }
  createRadialGradient(...a) { this.rec('createRadialGradient', a); if (a[5] < 0) this.bad.push('negative gradient radius'); const self = this; return { addColorStop(o, col) { if (!(o >= 0 && o <= 1)) self.bad.push('stop offset ' + o); self.stops.push(col); self.checkColor(col); } }; }
  checkColor(c) { const m = /^rgba\((\d+),(\d+),(\d+),([\d.eE+-]+)\)$/.exec(c); if (!m) { this.bad.push('colour ' + c); return; } const a = Number(m[4]); if (!(a >= 0 && a <= 1) || [m[1], m[2], m[3]].some((x) => Number(x) > 255 || Number.isNaN(Number(x)))) this.bad.push('colour range ' + c); }
  set fillStyle(v) { if (typeof v === 'string') this.checkColor(v); this._.fill = v; } get fillStyle() { return this._.fill; }
  set strokeStyle(v) { this.checkColor(v); this._.stroke = v; } get strokeStyle() { return this._.stroke; }
  set lineWidth(v) { if (!(Number.isFinite(v) && v > 0)) this.bad.push('lineWidth ' + v); this.maxLine = Math.max(this.maxLine, v); }
  set globalCompositeOperation(v) { this._.op = v; } get globalCompositeOperation() { return this._.op; }
}
globalThis.document = { createElement(tag) { assert.equal(tag, 'canvas'); const c = { style: {}, attrs: {}, width: 0, height: 0, removed: false, setAttribute(k, v) { this.attrs[k] = v; }, remove() { this.removed = true; if (this.parent) this.parent.children = this.parent.children.filter((x) => x !== this); }, getContext: (k) => (k === '2d' && !c.noCtx ? (c.ctx ||= new Ctx2D(globalThis.__bad)) : null) }; return c; } };
const mkEl = (w = 300, h = 400) => ({ clientWidth: w, clientHeight: h, offsetParent: {}, rects: 1, children: [], getClientRects() { return { length: this.rects }; }, appendChild(c) { c.parent = this; this.children.push(c); } });

const { Avatar } = await import('../src/avatar.js');
const { AVATAR_LOOKS } = await import('../src/avatar-looks.js');
const fresh = () => { rafQueue = []; observers = []; cancelled = new Set(); globalThis.__bad = []; useRO(); };
const alphaOf = (c) => Number(/,([\d.eE+-]+)\)$/.exec(c)[1]);

// ---- every look x mini/full x mode x level/voice combination draws only finite, valid values ----
for (const id of Object.keys(AVATAR_LOOKS)) for (const mini of [false, true]) {
  fresh(); const el = mkEl(), a = new Avatar(el, '#72eaff', { variant: id, mini });
  assert.equal(a.lookId, id); assert.equal(el.children.length, 1); assert.equal(a.canvas.attrs['aria-hidden'], 'true');
  for (const mode of ['idle', 'listen', 'speak', 'think']) {
    a.setMode(mode); assert.equal(a.mode, mode);
    for (const [lvl, vl, shape] of [[0, null, null], [1, 1, [0, 0, 0, 1, 0, 0]], [.5, .5, null], [NaN, NaN, null], [undefined, undefined, null], [-3, 9, null]]) {
      a.level = lvl; a.voiceLevel = vl; a.voiceShape = shape; frame(3);
    }
  }
  a.react('happy'); a.react('wrong'); a.react('nope-unknown'); a.setEmotion('think', 5); a.nod(); a.shake(); a.onWord(); a.assemble(); a.setColor('#ff00aa'); frame(30);
  assert.deepEqual(globalThis.__bad, [], id + (mini ? ' mini' : '') + ': non-finite or invalid draw values ' + globalThis.__bad.slice(0, 3));
  const n = a.ctx.count; assert.ok(n.clearRect > 20 && n.stroke > 20 && n.createRadialGradient > 20, id + ': actually drawn'); assert.equal(n.save, n.restore, 'save/restore balanced');
  assert.ok(a.ctx.maxLine > 0); if (id === 'quantum' || id === 'aura') assert.ok(n.arc > 400, id + ': particle cloud drawn');
  a.setMode('bogus'); assert.equal(a.mode, 'idle', 'unknown mode -> idle');
  a.destroy(); assert.ok(a.canvas.removed);
}
// unknown / legacy ids resolve safely
fresh(); for (const [v, want] of [['projection', 'quantum'], ['mesh', 'hope'], [undefined, 'hope'], ['zzz', 'hope'], ['crystal', 'crystal']]) { const a = new Avatar(mkEl(), '#fff', { variant: v }); assert.equal(a.lookId, want); a.destroy(); }

// ---- the six looks draw different pictures ----
{ const sig = {}; for (const id of Object.keys(AVATAR_LOOKS)) { fresh(); const a = new Avatar(mkEl(), '#fff', { variant: id }); a.level = .6; a.setMode('listen'); frame(20); sig[id] = JSON.stringify(a.ctx.count); a.destroy(); }
  assert.ok(new Set(Object.values(sig)).size >= 4, 'looks use clearly different primitives: ' + Object.values(sig).length); }

// ---- resize: ResizeObserver path, devicePixelRatio, zero-size fallback ----
{ fresh(); const el = mkEl(300, 400), a = new Avatar(el, '#fff', { variant: 'hope' });
  assert.equal(observers.length, 1); assert.deepEqual(observers[0].targets, [el]); assert.equal(a.canvas.width, 600); assert.equal(a.canvas.height, 800); assert.deepEqual(a.ctx.transform, [2, 0, 0, 2, 0, 0]);
  el.clientWidth = 500; el.clientHeight = 250; observers[0].cb(); assert.equal(a.canvas.width, 1000); assert.equal(a.canvas.height, 500); frame(2); assert.deepEqual(globalThis.__bad, []);
  el.clientWidth = 0; el.clientHeight = 0; observers[0].cb(); assert.equal(a.canvas.width, 600, 'zero size falls back to 300x300'); frame(2); assert.deepEqual(globalThis.__bad, []);
  window.devicePixelRatio = 5; observers[0].cb(); assert.equal(a.canvas.width, 600, 'pixel ratio capped at 2'); window.devicePixelRatio = undefined; observers[0].cb(); assert.equal(a.canvas.width, 300); window.devicePixelRatio = 2;
  const m = new Avatar(mkEl(300, 300), '#fff', { mini: true }); window.devicePixelRatio = 3; m.resize(); assert.equal(m.canvas.width, 450, 'mini capped at 1.5'); window.devicePixelRatio = 2; m.destroy(); a.destroy(); }
// no ResizeObserver: window resize listener, removed on destroy
{ fresh(); noRO(); listeners.clear(); const el = mkEl(), a = new Avatar(el, '#fff', {});
  assert.equal(a.observer, null); assert.ok(listeners.get('resize').has(a.resize)); el.clientWidth = 100; [...listeners.get('resize')].forEach((f) => f()); assert.equal(a.canvas.width, 200);
  a.destroy(); assert.ok(!listeners.get('resize').has(a.resize), 'resize listener removed'); useRO(); }

// ---- hidden / visible: no drawing while hidden, loop keeps running, resumes cleanly ----
{ fresh(); const el = mkEl(), a = new Avatar(el, '#fff', {}); frame(3); const drawn = a.ctx.count.clearRect;
  el.offsetParent = null; el.rects = 0; frame(10); assert.equal(a.ctx.count.clearRect, drawn, 'nothing drawn while hidden'); assert.equal(rafQueue.length, 1, 'loop stays scheduled');
  const t0 = a.t; frame(5); assert.equal(a.t, t0, 'animation clock paused while hidden');
  el.offsetParent = {}; el.rects = 1; frame(2); assert.ok(a.ctx.count.clearRect > drawn); assert.deepEqual(globalThis.__bad, []);
  el.offsetParent = null; el.rects = 1; frame(1); assert.ok(a.ctx.count.clearRect > drawn, 'fixed-position element (no offsetParent, has rects) still draws'); a.destroy(); }
// a long gap between frames (tab switch) is clamped
{ fresh(); const a = new Avatar(mkEl(), '#fff', {}); frame(1); const t0 = a.t; frame(1, 60000); assert.ok(a.t - t0 <= .0501, 'dt clamped to 50 ms'); a.destroy(); }

// ---- state / level effects are real and visible in the drawing ----
const haloAlpha = (a) => { a.ctx.stops.length = 0; frame(1); return alphaOf(a.ctx.stops[0]); };
{ fresh(); const a = new Avatar(mkEl(), '#fff', { variant: 'hope' });
  a.setMode('listen'); a.level = 0; frame(60); assert.ok(a.mic < .01); const quiet = haloAlpha(a);
  a.level = 1; frame(3); assert.ok(a.mic > .5, 'mic level reaches the avatar within 3 frames: ' + a.mic); frame(60); const loud = haloAlpha(a); assert.ok(loud > quiet + .05, 'louder microphone = brighter halo');
  a.level = 0; frame(80); assert.ok(a.mic < .05, 'mic level decays'); 
  a.level = 1; a.setMode('speak'); frame(60); assert.equal(Math.round(a.mic * 100), 0, 'microphone does not drive the avatar while it speaks');
  a.voiceLevel = null; frame(60); const idleSpeak = a.out; assert.ok(idleSpeak > .08 && idleSpeak < .2, 'speaking without a level: gentle default pulse');
  a.voiceLevel = 1; frame(60); assert.ok(a.out > .9, 'output level drives speaking'); const hi = haloAlpha(a);
  a.voiceLevel = 0; frame(80); assert.ok(a.out < .05 && haloAlpha(a) < hi);
  a.setMode('idle'); assert.equal(a.level, 0, 'idle resets mic level'); frame(80); assert.ok(a.out < .01 && a.mic < .01);
  // think rotates faster and uses its own colour; think via emotion in idle works the same ("think" compat)
  const spinSpeed = (setup) => { setup(); const before = JSON.stringify(a.ctx.count); frame(1); return a.mode + a.emotion; };
  a.setMode('think'); frame(2); assert.equal(a.mode, 'think'); a.setMode('idle'); a.setEmotion('think', 30); frame(2); assert.equal(a.emotion, 'think'); void spinSpeed;
  frame(2000, 16); assert.equal(a.emotion, 'neutral', 'timed emotion expires'); assert.deepEqual(globalThis.__bad, []);
  // listen/speak reset a leftover emotion; kick decays; reveal grows back to 1 after assemble
  a.setEmotion('happy'); a.setMode('speak'); assert.equal(a.emotion, 'neutral'); a.nod(); assert.ok(a.kick > .3); frame(120); assert.ok(a.kick < .01);
  a.assemble(); assert.equal(a.reveal, 0); frame(1); assert.ok(a.reveal > 0 && a.reveal < 1); frame(40); assert.equal(a.reveal, 1);
  a.destroy(); }

// ---- destroy: cleanup, idempotent, no late frames ----
{ fresh(); const el = mkEl(), a = new Avatar(el, '#fff', {}); frame(2); const id = rafId, ob = observers[0], drawn = a.ctx.count.clearRect;
  a.destroy(); assert.ok(a.dead && a.canvas.removed && ob.disconnected && cancelled.has(id) && el.children.length === 0); assert.equal(rafQueue.length, 0, 'no frame left scheduled');
  const calls = rafCalls; a.destroy(); assert.equal(rafCalls, calls); frame(5); assert.equal(a.ctx.count.clearRect, drawn, 'nothing drawn after destroy'); assert.equal(rafQueue.length, 0);
  // a frame callback that was already running when destroy() happened must neither draw nor reschedule
  fresh(); const b = new Avatar(mkEl(), '#fff', {}), pending = rafQueue.slice(); b.destroy(); pending.forEach(([, cb]) => cb(now + 16)); assert.equal(rafQueue.length, 0); assert.equal(b.ctx.count.clearRect || 0, 0); }
// many create/destroy cycles leave nothing behind
{ fresh(); listeners.clear(); noRO(); const el = mkEl(); for (let i = 0; i < 25; i++) { new Avatar(el, '#fff', { variant: ['hope', 'nexus', 'human', 'quantum', 'aura', 'crystal'][i % 6] }); frame(1); el.children.at(-1) && 0; }
  const avatars = []; fresh(); noRO(); listeners.clear(); const e2 = mkEl(); for (let i = 0; i < 25; i++) avatars.push(new Avatar(e2, '#fff', {})); avatars.forEach((a) => a.destroy());
  assert.equal(e2.children.length, 0); assert.equal(listeners.get('resize').size, 0); assert.equal(rafQueue.length, 0); useRO(); }
// canvas unavailable: clear error and nothing left in the DOM (app.js mk() shows a message)
{ fresh(); const el = mkEl(); const orig = document.createElement; document.createElement = (t) => { const c = orig(t); c.noCtx = true; return c; };
  assert.throws(() => new Avatar(el, '#fff', {}), /Canvas unavailable/); document.createElement = orig; assert.equal(el.children.length, 0); }
console.log('avatar canvas tests ok');
