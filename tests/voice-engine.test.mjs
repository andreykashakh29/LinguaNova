import assert from 'node:assert/strict';
import {VOICE_PRESETS,silenceMs,downsample,pcm16,audioShape,makeLatency,makeLatencyStats,makeSequencer,decodeWsData,makePlaybackState,netPressure,makeAudibleGate,makeErrorPolicy,connectionVerdict} from '../src/voice-engine.js';
import {geminiSetup} from '../src/live.js';import {openaiConfig} from '../src/openai-live.js';

// presets
assert.deepEqual(VOICE_PRESETS,{fast:500,balanced:600,patient:1150});
assert.equal(silenceMs('fast'),500);assert.equal(silenceMs('balanced'),600);assert.equal(silenceMs('patient'),1150);assert.equal(silenceMs('unknown'),600);
assert.equal(geminiSetup('m','t','Puck','fast').setup.realtimeInputConfig.automaticActivityDetection.silenceDurationMs,500);
assert.equal(geminiSetup('m','t','Puck').setup.realtimeInputConfig.automaticActivityDetection.silenceDurationMs,600);
const td=openaiConfig('t','patient').session.audio.input.turn_detection;
assert.equal(td.silence_duration_ms,1150);assert.equal(td.type,'server_vad');
assert.equal(openaiConfig('t','balanced').session.audio.input.turn_detection.silence_duration_ms,600);

// audio utils (unchanged behaviour)
assert.equal(downsample(new Float32Array(480),48000).length,160);
assert.deepEqual([...pcm16([-2,-1,0,1,2])],[-32768,-32768,0,32767,32767]);
assert.deepEqual(audioShape(0,2,3,4),[0,0,0,1,0,0]);
assert.ok(Math.abs(audioShape(.5,1,3,5).reduce((a,b)=>a+b,0)-1)<1e-8);
assert.notDeepEqual(audioShape(.5,8,1,1),audioShape(.5,1,1,8));

// latency with fake clock: legacy contract, single measurement
{let t=10;const l=makeLatency(()=>t);l.speech();t=100;l.ended();t=710;assert.equal(l.audio(),700);assert.equal(l.audio(),null);}
// frame-based start differs from event-based start
{let t=0;const l=makeLatency(()=>t);t=100;l.speech();t=900;l.frameEnded();t=1200;const d=l.audioDetail();assert.deepEqual(d,{ms:1100,start:'frame'});assert.equal(l.audioDetail(),null);
 t=2000;l.eventEnded();t=2300;assert.deepEqual(l.audioDetail(),{ms:300,start:'event'});}
// frameEnded without any voice frame must not invent a measurement
{let t=0;const l=makeLatency(()=>t);l.frameEnded();t=500;assert.equal(l.audioDetail(),null);}
// stale measurement is dropped and consumed
{let t=0;const l=makeLatency(()=>t,1000);l.eventEnded();t=5000;assert.equal(l.audioDetail(),null);t=5100;assert.equal(l.audioDetail(),null);}
// reset clears pending
{let t=0;const l=makeLatency(()=>t);l.eventEnded();l.reset();t=50;assert.equal(l.audioDetail(),null);}

// stats p50/p95, per kind, numbers only
{const s=makeLatencyStats();assert.equal(s.summary('a'),null);for(let i=1;i<=100;i++)s.add('a',i);s.add('b',7);
 assert.deepEqual(s.summary('a'),{kind:'a',count:100,p50:50,p95:95});assert.deepEqual(s.summary('b'),{kind:'b',count:1,p50:7,p95:7});
 assert.equal(s.add('a',NaN),null);assert.equal(s.add('a',-1),null);assert.equal(s.summary('a').count,100);
 const lim=makeLatencyStats(3);[1,2,3,4].forEach(x=>lim.add('k',x));assert.equal(lim.summary('k').count,3);assert.equal(lim.summary('k').p50,3);
 s.reset();assert.equal(s.summary('a'),null);}

// sequencer: strict order even if early tasks are slower; cancel skips queued work
{const out=[],q=makeSequencer(),sl=ms=>new Promise(r=>setTimeout(r,ms));
 q.push(async()=>{await sl(30);out.push(1);});q.push(async()=>{await sl(1);out.push(2);});q.push(()=>{out.push(3);});
 await q.push(()=>{});assert.deepEqual(out,[1,2,3]);
 q.push(async()=>{await sl(20);out.push(4);});q.push(()=>{out.push('late');});q.cancel();await sl(60);
 assert.ok(!out.includes('late'));
 const q2=makeSequencer();let seen;q2.push(async alive=>{const before=alive();q2.cancel();seen=[before,alive()];});await q2.push(()=>{});assert.deepEqual(seen,[true,false]);
 q2.push(()=>{out.push('after');});await q2.push(()=>{});assert.ok(out.includes('after'));}
// sequencer survives a throwing task
{const q=makeSequencer(),out=[];q.push(()=>{throw new Error('x');});await q.push(()=>{out.push('ok');});assert.deepEqual(out,['ok']);}

// ws decoding: string, ArrayBuffer, typed array, Blob, garbage
{const msg={serverContent:{turnComplete:true}},str=JSON.stringify(msg),bytes=new TextEncoder().encode(str);
 assert.deepEqual(await decodeWsData(str),msg);assert.deepEqual(await decodeWsData(bytes.buffer.slice(0)),msg);assert.deepEqual(await decodeWsData(bytes),msg);
 assert.deepEqual(await decodeWsData(new Blob([str])),msg);assert.equal(await decodeWsData('{bad'),null);assert.equal(await decodeWsData(42),null);assert.equal(await decodeWsData(null),null);}

// playback state: short pause keeps speaking; turnComplete releases immediately; interrupt resets
{const p=makePlaybackState(400);assert.equal(p.chunk(),'speak');assert.equal(p.chunk(),null);
 assert.equal(p.empty(1000),null);assert.equal(p.deadline(),1400);assert.equal(p.poll(1300),null);
 assert.equal(p.chunk(),null);assert.equal(p.deadline(),null); // gap closed by next chunk: no flicker
 p.empty(2000);assert.equal(p.poll(2400),'listen');assert.equal(p.speaking,false);assert.equal(p.poll(9999),null);
 // turnComplete while queue non-empty, release when it drains
 assert.equal(p.chunk(),'speak');assert.equal(p.turnComplete(),null);assert.equal(p.empty(3000),'listen');
 // queue empty first, then turnComplete -> immediate
 p.chunk();p.empty(4000);assert.equal(p.turnComplete(),'listen');
 // interrupt
 p.chunk();assert.equal(p.interrupt(),'listen');assert.equal(p.interrupt(),null);assert.equal(p.speaking,false);
 // new chunk after a completed turn starts a fresh episode
 assert.equal(p.chunk(),'speak');assert.equal(p.turnComplete(),null);p.chunk();p.empty(5000);assert.equal(p.poll(5000),null);}

// net pressure
assert.equal(netPressure(0),'ok');assert.equal(netPressure(127999),'ok');assert.equal(netPressure(128000),'congested');assert.equal(netPressure(512000),'fatal');

// audible gate: immediate on, delayed off, reset
{const g=makeAudibleGate(.045,400);assert.equal(g.update(.01,0),null);assert.equal(g.update(.2,100),'speak');assert.equal(g.update(.01,300),null);assert.equal(g.update(.01,499),null);
 assert.equal(g.update(.3,500),null);assert.equal(g.update(.01,899),null);assert.equal(g.update(.01,901),'listen');assert.equal(g.on,false);
 g.update(.5,1000);assert.equal(g.reset(),true);assert.equal(g.on,false);assert.equal(g.reset(),false);}

// error policy: transient vs fatal, never echoes message text
{const e=makeErrorPolicy(3,10000);
 assert.deepEqual(e.classify({error:{code:'response_cancel_not_active',message:'secret sk-123'}},0),{fatal:false,code:'response_cancel_not_active'});
 assert.equal(e.classify({error:{code:'x'}},1000).fatal,false);assert.equal(e.classify({error:{code:'x'}},2000).fatal,true);
 const e2=makeErrorPolicy(3,10000);for(const t of [0,20000,40000,60000])assert.equal(e2.classify({error:{}},t).fatal,false);
 assert.equal(makeErrorPolicy().classify({error:{code:'invalid_api_key'}},0).fatal,true);
 assert.equal(makeErrorPolicy().classify({error:{code:'insufficient_quota'}},0).fatal,true);
 assert.equal(makeErrorPolicy().classify({error:{code:'bad code with spaces sk-1'}},0).code,'');
 assert.deepEqual(makeErrorPolicy().classify({},0),{fatal:false,code:''});}

// connection verdict
assert.equal(connectionVerdict('connected'),'ok');assert.equal(connectionVerdict('connecting'),'ok');assert.equal(connectionVerdict('disconnected'),'grace');
assert.equal(connectionVerdict('failed'),'fatal');assert.equal(connectionVerdict('closed'),'fatal');

console.log('Voice engine tests passed');

await import('./live-integration.test.mjs');
