// Shared voice timing and audio-driven mouth shapes. No audio is retained.
export const VOICE_PRESETS={fast:500,balanced:750,patient:1150};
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
export function makeLatency(clock=()=>performance.now()){
  let last=null,start=null;return {speech(){last=clock();},ended(){start=last??clock();},audio(){if(start===null)return null;const d=Math.max(0,Math.round(clock()-start));start=null;last=null;return d;},reset(){last=null;start=null;}};
}
