// Shared voice timing and audio-driven mouth shapes. No audio is retained.
export const VOICE_PRESETS={fast:500,balanced:600,patient:1150};
export function silenceMs(preset){return VOICE_PRESETS[preset]||VOICE_PRESETS.balanced;}
export function downsample(input,from,to=16000){
  if(from===to)return input;
  const count=Math.max(1,Math.round(input.length*to/from)),out=new Float32Array(count);
  for(let i=0;i<count;i++){const pos=i*from/to,j=Math.floor(pos),a=input[Math.min(j,input.length-1)]||0,b=input[Math.min(j+1,input.length-1)]||0;out[i]=a+(b-a)*(pos-j);}
  return out;
}
export function pcm16(input){const out=new Int16Array(input.length);for(let i=0;i<input.length;i++){const x=Math.max(-1,Math.min(1,input[i]));out[i]=x<0?x*32768:x*32767;}return out;}
export function audioShape(level,low,mid,high){
  if(level<0.025)return [0,0,0,1,0,0];
  const total=low+mid+high||1,l=low/total,m=mid/total,h=high/total;
  const w=[m*.9+l*.35,m*.8,h*.12+l*.95,0,h*.8,h*.55+m*.15], sum=w.reduce((s,x)=>s+x,0)||1;
  return w.map(x=>x/sum);
}
export function sampleVoice(an, time, spectrum, rate){
  an.getByteTimeDomainData(time);let power=0;for(const x of time){const d=(x-128)/128;power+=d*d;}
  const level=Math.min(1,Math.sqrt(power/time.length)*5.5);
  an.getByteFrequencyData(spectrum);const e=[0,0,0],n=[0,0,0];
  for(let i=1;i<spectrum.length;i++){const f=i*rate/an.fftSize;if(f<160||f>7000)continue;const k=f<750?0:f<2400?1:2;e[k]+=Math.pow(spectrum[i]/255,2);n[k]++;}
  return {level,shape:audioShape(level,...e.map((x,i)=>x/Math.max(1,n[i])))};
}
// --- Latency -------------------------------------------------------------
// Two DIFFERENT starting points, never to be mixed in one comparison:
//  'frame' = last loud local mic frame (includes the silence wait before end of speech);
//  'event' = moment a server "speech ended" event arrived (silence wait is already spent).
// Each measurement is returned once; stale ones (> maxMs) are dropped. Nothing but numbers is kept.
export function makeLatency(clock=()=>performance.now(),maxMs=30000){
  let last=null,start=null,kind=null;
  return {
    speech(){last=clock();},
    frameEnded(){if(last!==null){start=last;kind='frame';}},      // only if a real voice frame was seen
    eventEnded(){start=clock();kind='event';},                     // server end-of-speech event
    ended(){if(last!==null){start=last;kind='frame';}else{start=clock();kind='event';}}, // legacy
    audioDetail(){if(start===null)return null;const ms=Math.max(0,Math.round(clock()-start)),k=kind;start=null;kind=null;last=null;return ms>maxMs?null:{ms,start:k};},
    audio(){const d=this.audioDetail();return d?d.ms:null;},
    reset(){last=null;start=null;kind=null;}
  };
}
// Per-session p50/p95 per kind (nearest-rank). Stores numbers only: no audio, no text.
export function makeLatencyStats(limit=200){
  const data=new Map();
  const pct=(a,q)=>{const s=[...a].sort((x,y)=>x-y);return s[Math.min(s.length-1,Math.max(0,Math.ceil(q*s.length)-1))];};
  return {
    add(kind,ms){if(!Number.isFinite(ms)||ms<0)return null;let a=data.get(kind);if(!a)data.set(kind,a=[]);a.push(ms);if(a.length>limit)a.shift();return this.summary(kind);},
    summary(kind){const a=data.get(kind);return a&&a.length?{kind,count:a.length,p50:pct(a,.5),p95:pct(a,.95)}:null;},
    reset(){data.clear();}
  };
}
// --- Ordered async work (Gemini WebSocket messages) ----------------------
export function makeSequencer(){
  let chain=Promise.resolve(),gen=0;
  return {
    push(fn){const g=gen,alive=()=>g===gen;chain=chain.then(()=>alive()?fn(alive):undefined).catch(()=>{});return chain;},
    cancel(){gen++;}
  };
}
export async function decodeWsData(data){
  try{
    if(typeof data==='string')return JSON.parse(data);
    if(data instanceof ArrayBuffer)return JSON.parse(new TextDecoder().decode(data));
    if(ArrayBuffer.isView(data))return JSON.parse(new TextDecoder().decode(data));
    if(data&&typeof data.text==='function')return JSON.parse(await data.text());
  }catch{}
  return null;
}
// --- Gemini speak/listen state ------------------------------------------
// Leaves "speaking" only when the play queue is empty AND (turnComplete seen OR hold ms of silence passed).
export function makePlaybackState(hold=400){
  let speaking=false,emptyAt=null,turnDone=false;
  const release=()=>{speaking=false;emptyAt=null;turnDone=false;return 'listen';};
  return {
    get speaking(){return speaking;},
    chunk(){emptyAt=null;turnDone=false;if(!speaking){speaking=true;return 'speak';}return null;},
    empty(now){if(!speaking)return null;emptyAt=now;return turnDone?release():null;},
    turnComplete(){if(!speaking)return null;turnDone=true;return emptyAt!==null?release():null;},
    poll(now){return speaking&&emptyAt!==null&&now-emptyAt>=hold?release():null;},
    deadline(){return speaking&&emptyAt!==null?emptyAt+hold:null;},
    interrupt(){const was=speaking;release();return was?'listen':null;}
  };
}
// Outgoing network pressure from WebSocket.bufferedAmount.
export function netPressure(buffered,soft=128000,hard=512000){return buffered>=hard?'fatal':buffered>=soft?'congested':'ok';}
// --- GPT helpers -----------------------------------------------------------
// Avatar gate: becomes audible immediately, leaves only after `hold` ms below threshold.
export function makeAudibleGate(threshold=.045,hold=400){
  let on=false,lastAbove=0;
  return {
    get on(){return on;},
    update(level,now){if(level>threshold){lastAbove=now;if(!on){on=true;return 'speak';}return null;}if(on&&now-lastAbove>hold){on=false;return 'listen';}return null;},
    reset(){const was=on;on=false;return was;}
  };
}
// Realtime error events: transient unless clearly unrecoverable or repeated. Never returns server message text.
const FATAL_CODE=/(api_key|auth|quota|billing|model_not_found|session_expired|permission|forbidden)/i;
export function makeErrorPolicy(limit=3,windowMs=10000){
  const times=[];
  return {
    classify(m,now){
      const code=String(m?.error?.code||m?.error?.type||''),safe=/^[a-z0-9_.-]{1,64}$/i.test(code)?code:'';
      if(FATAL_CODE.test(code))return {fatal:true,code:safe};
      times.push(now);while(times.length&&now-times[0]>windowMs)times.shift();
      return {fatal:times.length>=limit,code:safe};
    }
  };
}
// WebRTC connectionState -> action: 'ok' | 'grace' (wait, then stop) | 'fatal'
export function connectionVerdict(state){return state==='failed'||state==='closed'?'fatal':state==='disconnected'?'grace':'ok';}
