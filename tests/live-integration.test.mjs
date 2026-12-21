// Local integration tests for the REAL startLive / startOpenAILive with mocked browser APIs.
// No network, no browser, no keys. Timers inside the modules are scaled down (SCALE) so grace/timeout paths run fast.
import assert from 'node:assert/strict';

const realST = globalThis.setTimeout, realCT = globalThis.clearTimeout, SCALE = 50;
const unhandled = [];
process.on('unhandledRejection', (e) => unhandled.push(e));
globalThis.setTimeout = (f, d, ...a) => realST(f, Math.floor((d || 0) / SCALE), ...a);
globalThis.requestAnimationFrame = (cb) => realST(() => cb(performance.now()), 4);
globalThis.cancelAnimationFrame = (id) => realCT(id);
const sleep = (ms) => new Promise((r) => realST(r, ms));
const waitFor = async (cond, what, ms = 1500) => { const t0 = Date.now(); while (!cond()) { if (Date.now() - t0 > ms) throw new Error('timeout waiting for ' + what); await sleep(2); } };

let R;
function reset() {
  R = { tracks: [], ctxs: [], sockets: [], pcs: [], dcs: [], sources: [], procs: [], gates: {}, httpCalls: [], fetchCalls: [], loud: false, autoHttp: false };
}
const hold = (n) => { let r; R.gates[n] = new Promise((x) => { r = x; }); return r; };
const gate = (n) => R.gates[n];

class Ctx {
  constructor(o = {}) { this.sampleRate = o.sampleRate || 48000; this.currentTime = 0; this.closed = false; this.destination = {}; R.ctxs.push(this); }
  async resume() { await gate('resume'); }
  close() { this.closed = true; return Promise.resolve(); }
  createAnalyser() { const self = this; return { fftSize: 512, frequencyBinCount: 256, connect() {}, getByteTimeDomainData(a) { a.fill(R.loud ? 200 : 128); }, getByteFrequencyData(a) { a.fill(0); } }; }
  createScriptProcessor() { const p = { connect() {}, disconnect() {}, onaudioprocess: null }; R.procs.push(p); return p; }
  createMediaStreamSource() { return { connect() {}, disconnect() {} }; }
  createBuffer(c, n, rate) { return { duration: n / rate, getChannelData: () => new Float32Array(n) }; }
  createBufferSource() { const s = { connect() {}, disconnect() { this.disc = true; }, start(t) { this.started = t; }, stop() { this.stopped = true; }, onended: null }; R.sources.push(s); return s; }
}
class WS {
  constructor(url) { this.url = url; this.readyState = 0; this.bufferedAmount = 0; this.sent = []; R.sockets.push(this); }
  send(d) { this.sent.push(d); }
  close() { if (this.readyState === 3) return; this.readyState = 3; const h = this.onclose; if (h) realST(() => h({ code: 1000, reason: '' }), 0); }
  open() { this.readyState = 1; this.onopen?.(); }
  msg(o) { this.onmessage?.({ data: JSON.stringify(o) }); }
  serverClose(code, reason) { this.readyState = 3; this.onclose?.({ code, reason }); }
}
class DC { constructor() { this.readyState = 'connecting'; this.closed = false; R.dcs.push(this); } close() { this.closed = true; this.readyState = 'closed'; } }
class PC {
  constructor() { this.connectionState = 'new'; this.closed = false; R.pcs.push(this); }
  addTrack() {} createDataChannel() { return (this.dc = new DC()); }
  async createOffer() { await gate('offer'); return { type: 'offer', sdp: 'v=0 offer' }; }
  async setLocalDescription() {} async setRemoteDescription() { this.remoteSet = true; }
  close() { this.closed = true; }
}
globalThis.AudioContext = Ctx; globalThis.WebSocket = WS; globalThis.RTCPeerConnection = PC; globalThis.MediaStream = class { constructor(t) { this.t = t; } };
Object.defineProperty(globalThis, 'navigator', { configurable: true, writable: true, value: { mediaDevices: { async getUserMedia() { await gate('gum'); const t = { stopped: false, kind: 'audio', stop() { this.stopped = true; } }; R.tracks.push(t); return { getTracks: () => [t] }; } } } });
globalThis.window = { native: { async httpPost(url, headers, body) { R.httpCalls.push({ url, headers, body }); await gate('http'); return { status: 200, text: JSON.stringify({ value: 'tok' }) }; } } };
globalThis.fetch = (url, o) => new Promise((res, rej) => {
  R.fetchCalls.push({ url, o });
  o.signal.addEventListener('abort', () => rej(Object.assign(new Error('aborted'), { name: 'AbortError' })));
  const go = () => res({ ok: true, status: 200, text: async () => 'answer-sdp' });
  if (gate('fetch')) gate('fetch').then(go); else go();
});

const { startLive } = await import('../src/live.js');
const { startOpenAILive } = await import('../src/openai-live.js');

const target = () => ({ modes: [], level: 0, voiceLevel: null, voiceShape: null, setMode(m) { this.modes.push(m); } });
const collect = () => { const c = { status: [], user: [], ai: [], closed: [], models: [] }; return { c, cb: { onStatus: (t) => c.status.push(t), onUser: (t) => c.user.push(t), onAI: (t) => c.ai.push(t), onClose: (e) => c.closed.push(e), onModel: (m) => c.models.push(m) } }; };
const assertReleased = (label) => {
  assert.ok(R.tracks.every((t) => t.stopped), label + ': mic track not stopped');
  assert.ok(R.ctxs.every((c) => c.closed), label + ': AudioContext not closed');
  assert.ok(R.sockets.every((s) => s.readyState === 3), label + ': socket open');
  assert.ok(R.pcs.every((p) => p.closed), label + ': RTCPeerConnection open');
  assert.ok(R.dcs.every((d) => d.closed), label + ': DataChannel open');
  assert.ok(R.sources.every((s) => s.stopped || s.ended || !s.started), label + ': audio source still playing');
};
const rejects = async (p, re, label) => { let err; try { await p; } catch (e) { err = e; } assert.ok(err && re.test(err.message), label + ': expected rejection ' + re + ', got ' + (err && err.message)); return err; };
const b64audio = () => Buffer.from(new Int16Array(240).fill(1000).buffer).toString('base64');
const audioMsg = () => ({ serverContent: { modelTurn: { parts: [{ inlineData: { data: b64audio(), mimeType: 'audio/pcm;rate=24000' } }] } } });
const tests = [];
const test = (name, fn) => tests.push([name, fn]);

async function geminiConnected(extra = {}) {
  const t = target(), { c, cb } = collect();
  const p = startLive({ key: 'K', system: 'sys', voice: 'v', targets: [t], ...cb, ...extra });
  await waitFor(() => R.sockets.length === 1, 'socket');
  const ws = R.sockets[0]; ws.open();
  assert.ok(JSON.parse(ws.sent[0]).setup, 'setup sent');
  ws.msg({ setupComplete: {} });
  const h = await p;
  return { h, ws, t, c };
}

// ---------------- Gemini ----------------
test('gemini: normal connect, audio, user turn, stop releases everything', async () => {
  const { h, ws, t, c } = await geminiConnected();
  assert.equal(c.models.length, 1);
  assert.ok(c.status.includes('Слушаю вас…'));
  const proc = R.procs[0], frame = () => ({ inputBuffer: { getChannelData: () => new Float32Array(1024).fill(0.3) }, outputBuffer: { getChannelData: () => new Float32Array(1024) } });
  proc.onaudioprocess(frame());
  assert.equal(ws.sent.length, 2, 'mic frame sent as realtimeInput');
  assert.ok(JSON.parse(ws.sent[1]).realtimeInput.audio.data);
  ws.msg({ serverContent: { inputTranscription: { text: 'hello ' } } });
  ws.msg(audioMsg());
  await waitFor(() => R.sources.length === 1, 'play');
  assert.ok(t.modes.includes('speak'));
  ws.msg({ serverContent: { outputTranscription: { text: 'Hi!' }, turnComplete: true } });
  await waitFor(() => c.user.length === 1, 'flush');
  assert.deepEqual(c.user, ['hello']); assert.deepEqual(c.ai, ['Hi!']);
  const lateHandler = ws.onmessage;
  h.stop();
  assert.equal(c.closed.length, 1);
  assertReleased('gemini stop'); assert.equal(proc.onaudioprocess, null); assert.equal(ws.onmessage, null);
  assert.equal(t.modes.at(-1), 'idle');
  // late message from a stale socket must not schedule audio
  const before = R.sources.length;
  lateHandler?.({ data: JSON.stringify(audioMsg()) });
  await sleep(20);
  assert.equal(R.sources.length, before, 'no audio after stop');
  h.stop(); assert.equal(c.closed.length, 1, 'stop is idempotent');
});

test('gemini: user interruption stops queued audio at once', async () => {
  const { h, ws, t } = await geminiConnected();
  ws.msg(audioMsg()); ws.msg(audioMsg());
  await waitFor(() => R.sources.length === 2, 'two chunks');
  ws.msg({ serverContent: { interrupted: true } });
  await waitFor(() => t.modes.at(-1) === 'listen', 'listen');
  assert.ok(R.sources.every((s) => s.stopped && s.onended === null), 'sources stopped, onended cleared');
  ws.msg(audioMsg()); await waitFor(() => R.sources.length === 3, 'new reply after interruption');
  assert.equal(R.sources[2].stopped, undefined);
  h.stop(); assertReleased('interrupt');
});

test('gemini: short pause between chunks does not flip to listen; turnComplete does', async () => {
  const { h, ws, t } = await geminiConnected();
  ws.msg(audioMsg()); await waitFor(() => R.sources.length === 1, 'c1');
  R.sources[0].ended = true; R.sources[0].onended(); // queue empty, pause
  await sleep(3);
  ws.msg(audioMsg()); await waitFor(() => R.sources.length === 2, 'c2');
  assert.ok(!t.modes.slice(t.modes.indexOf('speak')).includes('listen'), 'no flicker on short pause');
  ws.msg({ serverContent: { turnComplete: true } }); await sleep(10);
  R.sources[1].ended = true; R.sources[1].onended();
  assert.equal(t.modes.at(-1), 'listen');
  h.stop(); assertReleased('pause');
});

test('gemini: congested network skips frames with status, then recovers', async () => {
  const { h, ws, c } = await geminiConnected();
  const proc = R.procs[0], frame = () => ({ inputBuffer: { getChannelData: () => new Float32Array(1024).fill(0.3) }, outputBuffer: { getChannelData: () => new Float32Array(1024) } });
  const n = ws.sent.length; ws.bufferedAmount = 200000; proc.onaudioprocess(frame());
  assert.equal(ws.sent.length, n); assert.ok(c.status.some((s) => /Слабая сеть/.test(s)));
  ws.bufferedAmount = 0; proc.onaudioprocess(frame()); assert.equal(ws.sent.length, n + 1, 'sending resumed');
  ws.bufferedAmount = 600000; proc.onaudioprocess(frame());
  assert.equal(c.closed.length, 1); assert.match(c.closed[0].message, /переполнен/); assertReleased('fatal buffer');
  void h;
});

test('gemini: cancel during getUserMedia creates nothing and frees the late microphone', async () => {
  const release = hold('gum'), ac = new AbortController(), { cb } = collect();
  const p = startLive({ key: 'K', system: 's', voice: 'v', signal: ac.signal, ...cb });
  await sleep(5); ac.abort(); release();
  await rejects(p, /отменено/, 'gum');
  assert.equal(R.tracks.length, 1); assert.equal(R.ctxs.length, 0); assert.equal(R.sockets.length, 0); assertReleased('gum');
});

test('gemini: cancel during AudioContext.resume builds no graph and opens no socket', async () => {
  const release = hold('resume'), ac = new AbortController(), { c, cb } = collect();
  const p = startLive({ key: 'K', system: 's', voice: 'v', signal: ac.signal, ...cb });
  await waitFor(() => R.ctxs.length === 2, 'contexts'); ac.abort(); release();
  await rejects(p, /отменено/, 'resume');
  assert.equal(R.procs.length, 0, 'no ScriptProcessor after stop'); assert.equal(R.sockets.length, 0); assert.equal(c.closed.length, 1); assertReleased('resume');
});

test('gemini: cancel while socket is connecting rejects fast and closes socket', async () => {
  const ac = new AbortController(), { cb } = collect(), t0 = Date.now();
  const p = startLive({ key: 'K', system: 's', voice: 'v', signal: ac.signal, ...cb });
  await waitFor(() => R.sockets.length === 1, 'socket'); ac.abort();
  await rejects(p, /отменено/, 'connect'); assert.ok(Date.now() - t0 < 120, 'rejected before the (scaled) 8 s timeout');
  assertReleased('connect cancel');
});

test('gemini: server closing during handshake rejects fast; next model is tried for non-key errors', async () => {
  const { c, cb } = collect();
  const p = startLive({ key: 'K', system: 's', voice: 'v', ...cb });
  await waitFor(() => R.sockets.length === 1, 's1'); R.sockets[0].open();
  R.sockets[0].serverClose(1011, 'boom');
  await waitFor(() => R.sockets.length === 2, 'fallback socket'); R.sockets[1].open(); R.sockets[1].msg({ setupComplete: {} });
  const h = await p; assert.equal(c.models[0], 'gemini-3.8-live'); h.stop(); assertReleased('fallback');
  // key error: no fallback, everything released
  const { cb: cb2 } = collect(), n = R.sockets.length;
  const p2 = startLive({ key: 'bad', system: 's', voice: 'v', ...cb2 });
  await waitFor(() => R.sockets.length === n + 1, 's'); R.sockets[n].serverClose(1008, 'API key not valid');
  await rejects(p2, /key/, 'key'); assert.equal(R.sockets.length, n + 1); assertReleased('key error');
});

test('gemini: connection lost after ready stops the session once', async () => {
  const { ws, c } = await geminiConnected();
  ws.serverClose(1006, ''); assert.equal(c.closed.length, 1); assert.match(c.closed[0].message, /завершено/); assertReleased('lost');
});

// ---------------- GPT ----------------
async function gptConnected(extra = {}) {
  const t = target(), { c, cb } = collect();
  const p = startOpenAILive({ key: 'sk-test', system: 'sys', targets: [t], ...cb, ...extra });
  await waitFor(() => R.dcs[0] && R.dcs[0].onopen, 'dc wait'); const dc = R.dcs[0]; dc.readyState = 'open'; dc.onopen();
  const h = await p; return { h, dc, pc: R.pcs[0], t, c };
}
const dcMsg = (dc, o) => dc.onmessage({ data: JSON.stringify(o) });

test('gpt: normal connect, events, interruption, stop', async () => {
  const { h, dc, pc, t, c } = await gptConnected();
  assert.equal(R.httpCalls.length, 1); assert.match(R.httpCalls[0].url, /client_secrets/);
  assert.equal(R.fetchCalls[0].o.headers.Authorization, 'Bearer tok'); assert.ok(pc.remoteSet);
  assert.deepEqual(c.models, ['gpt-realtime-2.1']);
  dcMsg(dc, { type: 'conversation.item.input_audio_transcription.completed', transcript: 'hi' });
  dcMsg(dc, { type: 'response.output_audio_transcript.done', transcript: 'Hello' });
  assert.deepEqual(c.user, ['hi']); assert.deepEqual(c.ai, ['Hello']);
  R.loud = true; await waitFor(() => t.modes.includes('speak'), 'speak');
  dcMsg(dc, { type: 'input_audio_buffer.speech_started' }); assert.equal(t.modes.at(-1), 'listen'); // barge-in
  R.loud = false;
  dcMsg(dc, { type: 'error', error: { code: 'rate_limit', message: 'secret text' } });
  assert.equal(c.closed.length, 0, 'transient error keeps session');
  assert.ok(!c.status.join('|').includes('secret text'));
  h.stop(); assert.equal(c.closed.length, 1); assertReleased('gpt stop'); assert.equal(dc.onmessage, null); assert.equal(pc.ontrack, null);
  const track = R.tracks[0]; assert.ok(track.stopped);
});

test('gpt: cancel during getUserMedia / resume leaves no pc, no key request', async () => {
  let release = hold('gum'), ac = new AbortController(); const { cb } = collect();
  let p = startOpenAILive({ key: 'k', system: 's', signal: ac.signal, ...cb });
  await sleep(5); ac.abort(); release(); await rejects(p, /отменено/, 'gum');
  assert.equal(R.ctxs.length, 0); assert.equal(R.pcs.length, 0); assert.equal(R.httpCalls.length, 0); assertReleased('gum');
  reset(); release = hold('resume'); ac = new AbortController();
  p = startOpenAILive({ key: 'k', system: 's', signal: ac.signal, ...cb });
  await waitFor(() => R.ctxs.length === 1, 'ctx'); ac.abort(); release(); await rejects(p, /отменено/, 'resume');
  assert.equal(R.pcs.length, 0, 'no RTCPeerConnection created after stop'); assert.equal(R.httpCalls.length, 0); assertReleased('resume');
});

test('gpt: cancel during createOffer / httpPost / fetch / data-channel wait', async () => {
  const { cb } = collect();
  // createOffer
  reset(); let release = hold('offer'), ac = new AbortController();
  let p = startOpenAILive({ key: 'k', system: 's', signal: ac.signal, ...cb });
  await waitFor(() => R.pcs.length === 1, 'pc'); await sleep(5); ac.abort(); release();
  await rejects(p, /отменено/, 'offer'); assert.equal(R.httpCalls.length, 0, 'key not sent after cancel'); assertReleased('offer');
  // httpPost
  reset(); release = hold('http'); ac = new AbortController();
  p = startOpenAILive({ key: 'k', system: 's', signal: ac.signal, ...cb });
  await waitFor(() => R.httpCalls.length === 1, 'http'); ac.abort(); release();
  await rejects(p, /отменено/, 'http'); assert.equal(R.fetchCalls.length, 0); assertReleased('http');
  // fetch (SDP)
  reset(); hold('fetch'); ac = new AbortController();
  p = startOpenAILive({ key: 'k', system: 's', signal: ac.signal, ...cb });
  await waitFor(() => R.fetchCalls.length === 1, 'fetch'); ac.abort();
  await rejects(p, /.+/, 'fetch'); assertReleased('fetch');
  // data channel wait: must reject fast, not after the 12 s timeout
  reset(); ac = new AbortController(); const t0 = Date.now();
  p = startOpenAILive({ key: 'k', system: 's', signal: ac.signal, ...cb });
  await waitFor(() => R.dcs[0] && R.dcs[0].onopen, 'dc wait'); ac.abort();
  await rejects(p, /отменено/, 'dc'); assert.ok(Date.now() - t0 < 150); assertReleased('dc wait');
});

test('gpt: fatal error / channel close / failed ICE during handshake reject quickly', async () => {
  const { c, cb } = collect(); let t0, p;
  const wait = () => waitFor(() => R.dcs[0] && R.dcs[0].onopen, 'dc wait');
  reset(); t0 = Date.now(); p = startOpenAILive({ key: 'k', system: 's', ...cb }); await wait();
  dcMsg(R.dcs[0], { type: 'error', error: { code: 'invalid_api_key' } });
  const e1 = await rejects(p, /GPT Realtime сообщил/, 'fatal err'); assert.ok(!/время ожидания/.test(e1.message)); assert.ok(Date.now() - t0 < 150); assertReleased('fatal');
  reset(); t0 = Date.now(); p = startOpenAILive({ key: 'k', system: 's', ...cb }); await wait();
  R.dcs[0].onclose(); await rejects(p, /Канал WebRTC закрылся/, 'dc close'); assert.ok(Date.now() - t0 < 150); assertReleased('dc close');
  reset(); t0 = Date.now(); p = startOpenAILive({ key: 'k', system: 's', ...cb }); await wait();
  R.pcs[0].connectionState = 'failed'; R.pcs[0].onconnectionstatechange(); await rejects(p, /WebRTC не установлено/, 'ice failed'); assert.ok(Date.now() - t0 < 150); assertReleased('ice');
  assert.ok(c.closed.length >= 0);
});

test('gpt: without any event the handshake times out (scaled) and releases', async () => {
  const { cb } = collect(); const p = startOpenAILive({ key: 'k', system: 's', ...cb });
  await rejects(p, /время ожидания/, 'timeout'); assertReleased('timeout');
});

test('gpt: short network pause survives, long one stops with a clear error', async () => {
  let { h, pc, c } = await gptConnected();
  pc.connectionState = 'disconnected'; pc.onconnectionstatechange(); assert.ok(c.status.some((s) => /нестабильна/.test(s)));
  await sleep(30); pc.connectionState = 'connected'; pc.onconnectionstatechange();
  await sleep(150); assert.equal(c.closed.length, 0, 'recovered within grace');
  assert.ok(c.status.at(-1) === 'Слушаю вас…');
  pc.connectionState = 'disconnected'; pc.onconnectionstatechange(); await sleep(180);
  assert.equal(c.closed.length, 1); assert.match(c.closed[0].message, /не восстановилось/); assertReleased('long pause');
  void h;
  reset(); ({ h, pc, c } = await gptConnected()); R.dcs[0].onclose(); assert.equal(c.closed.length, 1); assertReleased('dc closed after connect');
});

for (const [name, fn] of tests) { reset(); await fn(); await sleep(30); console.log('  ok - ' + name); }
await sleep(50);
assert.deepEqual(unhandled, [], 'unhandled promise rejections: ' + unhandled.map((e) => e && e.message).join('; '));
console.log('Live integration tests passed (' + tests.length + ' scenarios)');
