// Gemini Live — continuous audio on the documented BidiGenerateContent transport.
import { silenceMs,downsample,pcm16,sampleVoice,smoothMic,audioShape,makeLatency,makeLatencyStats,makeSequencer,decodeWsData,makePlaybackState,netPressure } from './voice-engine.js';
const WS='wss://generativelanguage.googleapis.com/ws/google.ai.generativelanguage.v1beta.GenerativeService.BidiGenerateContent';
export const LIVE_MODELS=['gemini-live-1','gemini-3.8-live','gemini-3.1-flash-live-preview'];
const b64=u=>{let s='';for(let i=0;i<u.length;i+=8192)s+=String.fromCharCode(...u.subarray(i,i+8192));return btoa(s);};
const unb64=s=>Uint8Array.from(atob(s),c=>c.charCodeAt(0));
export function geminiSetup(model,system,voice,preset){
  return {setup:{model:'models/'+model,systemInstruction:{parts:[{text:system}]},generationConfig:{responseModalities:['AUDIO'],speechConfig:{voiceConfig:{prebuiltVoiceConfig:{voiceName:voice}}}},inputAudioTranscription:{},outputAudioTranscription:{},realtimeInputConfig:{automaticActivityDetection:{disabled:false,prefixPaddingMs:180,silenceDurationMs:silenceMs(preset)}}}};
}
export async function startLive({key,system,voice,targets=[],preset='balanced',signal,onStatus=()=>{},onUser=()=>{},onAI=()=>{},onClose=()=>{},onLatency=()=>{},onModel=()=>{}}){
  let thinking=false,mic,inCtx,outCtx,proc,src,an,ws,raf,holdTimer,closed=false,ready=false,nextT=0,sources=[],uText='',aText='',state='',lastLoud=0,heard=false,netWarn=false,congestedSince=0,pendingFail=null,reason=null;
  const latency=makeLatency(),stats=makeLatencyStats(),seq=makeSequencer(),pb=makePlaybackState(400),status=t=>{if(t!==state){state=t;onStatus(t);}};
  const quiet=p=>{try{p?.catch?.(()=>{});}catch{}},cancelErr=()=>new Error('Подключение отменено'),now=()=>performance.now(),restStatus=()=>{state='';status(sources.length||pb.speaking?'Говорит…':'Слушаю вас…');};
  const mode=m=>{thinking=m==='think';targets.forEach(h=>h.setMode(m));};
  const clearVoice=()=>targets.forEach(h=>{h.voiceLevel=null;h.voiceShape=null;h.level=0;});
  const stopPlayback=()=>{clearTimeout(holdTimer);holdTimer=null;const old=sources;sources=[];nextT=0;for(const s of old){s.onended=null;try{s.stop();}catch{}try{s.disconnect();}catch{}}clearVoice();};
  const toListen=()=>{clearTimeout(holdTimer);holdTimer=null;if(closed)return;clearVoice();mode('listen');status('Слушаю вас…');};
  const armHold=()=>{clearTimeout(holdTimer);holdTimer=null;const d=pb.deadline();if(d===null)return;holdTimer=setTimeout(()=>{holdTimer=null;if(!closed&&pb.poll(now())==='listen')toListen();},Math.max(0,d-now())+5);};
  const stop=err=>{if(closed)return;closed=true;ready=false;reason=err||null;seq.cancel();try{pendingFail?.(err||cancelErr());}catch{}pendingFail=null;clearTimeout(holdTimer);signal?.removeEventListener('abort',cancel);if(raf)cancelAnimationFrame(raf);try{if(ws){ws.onmessage=null;ws.onopen=null;ws.onclose=null;ws.onerror=null;ws.close();}proc?.disconnect();src?.disconnect();}catch{}
  if(proc)proc.onaudioprocess=null;mic?.getTracks().forEach(t=>t.stop());stopPlayback();try{quiet(inCtx?.close());}catch{}try{quiet(outCtx?.close());}catch{}mode('idle');onClose(err);};
  const cancel=()=>stop(null);
  signal?.addEventListener('abort',cancel,{once:true});
  const flush=()=>{if(uText.trim())onUser(uText.trim());if(aText.trim())onAI(aText.trim());uText=aText='';};
  const play=(bytes,mime='')=>{
    if(closed||bytes.length<2)return;
    const rate=Number(/rate=(\d+)/.exec(mime)?.[1])||24000,n=bytes.length>>1,buf=outCtx.createBuffer(1,n,rate),ch=buf.getChannelData(0),dv=new DataView(bytes.buffer,bytes.byteOffset,n*2);
    for(let i=0;i<n;i++)ch[i]=dv.getInt16(i*2,true)/32768;
    const s=outCtx.createBufferSource();s.buffer=buf;s.connect(an);const t=Math.max(outCtx.currentTime+.025,nextT);s.start(t);nextT=t+buf.duration;sources.push(s);
    // 'frame_to_schedule': last local voice frame -> moment the first chunk was scheduled (not measured at the speaker).
    if(pb.chunk()==='speak'){if(heard){latency.frameEnded();heard=false;}const d=latency.audioDetail();if(d&&d.start==='frame'){const sm=stats.add('frame_to_schedule',d.ms);onLatency(d.ms,{kind:'frame_to_schedule',...sm});}mode('speak');if(!netWarn)status('Говорит…');}
    clearTimeout(holdTimer);holdTimer=null;
    s.onended=()=>{if(closed||!sources.includes(s))return;sources=sources.filter(x=>x!==s);if(!sources.length){targets.forEach(h=>{h.voiceLevel=0;h.voiceShape=audioShape(0,0,0,0);});if(pb.empty(now())==='listen')toListen();else armHold();}};
  };
  try{
    if(signal?.aborted)throw new Error('Подключение отменено');
    mic=await navigator.mediaDevices.getUserMedia({audio:{echoCancellation:true,noiseSuppression:true,autoGainControl:true,channelCount:1}});
    if(closed){mic.getTracks().forEach(t=>t.stop());throw new Error('Подключение отменено');}
    inCtx=new AudioContext({sampleRate:16000});outCtx=new AudioContext({sampleRate:24000});
    await Promise.all([inCtx.resume(),outCtx.resume()]); if(closed)throw cancelErr(); an=outCtx.createAnalyser();an.fftSize=512;an.connect(outCtx.destination);
    const time=new Uint8Array(an.fftSize),spectrum=new Uint8Array(an.frequencyBinCount);
    const tick=()=>{if(closed)return;if(sources.length){const f=sampleVoice(an,time,spectrum,outCtx.sampleRate);targets.forEach(h=>{h.voiceLevel=f.level;h.voiceShape=f.shape;});}raf=requestAnimationFrame(tick);};
    proc=inCtx.createScriptProcessor(1024,1,1);src=inCtx.createMediaStreamSource(mic);
    proc.onaudioprocess=e=>{
      const output=e.outputBuffer.getChannelData(0);output.fill(0);
      if(!ready||closed||ws?.readyState!==1)return;
      const f=e.inputBuffer.getChannelData(0);let p=0;for(const x of f)p+=x*x;
      const rms=Math.sqrt(p/f.length),now=performance.now();
      if(rms>.025){latency.speech();lastLoud=now;heard=true;if(thinking){thinking=false;mode('listen');}}else if(heard&&now-lastLoud>silenceMs(preset)){latency.frameEnded();heard=false;if(!sources.length&&!pb.speaking){thinking=true;mode('think');if(!netWarn)status('Готовит ответ…');}}
      targets.forEach(h=>{h.level=smoothMic(h.level,Math.min(1,rms*6));});
      const pr=netPressure(ws.bufferedAmount);
      if(pr==='fatal'){stop(new Error('Нестабильное соединение: переполнен аудиобуфер'));return;}
      if(pr==='congested'){ // frames are skipped, never silently: status + stop if it lasts
        if(!congestedSince)congestedSince=now;
        if(now-congestedSince>6000){stop(new Error('Слабая сеть: речь не отправляется уже несколько секунд'));return;}
        if(!netWarn){netWarn=true;state='';status('Слабая сеть: часть речи не отправлена');}
        return;
      }
      if(netWarn||congestedSince){netWarn=false;congestedSince=0;restStatus();}
      ws.send(JSON.stringify({realtimeInput:{audio:{data:b64(new Uint8Array(pcm16(downsample(f,inCtx.sampleRate)).buffer)),mimeType:'audio/pcm;rate=16000'}}}));
    };
    src.connect(proc);proc.connect(inCtx.destination);
    const connect=model=>new Promise((resolve,reject)=>{
      let done=false,settled=false;if(closed)return reject(cancelErr());status('Подключаюсь: '+model);seq.cancel();
      const socket=ws=new WebSocket(WS+'?key='+encodeURIComponent(key));socket.binaryType='arraybuffer';
      const finish=(err)=>{if(settled)return;settled=true;pendingFail=null;clearTimeout(timeout);signal?.removeEventListener('abort',abort);err?reject(err):resolve();};
      const abort=()=>{finish(new Error('Подключение отменено'));try{socket.close();}catch{}};
      const timeout=setTimeout(()=>{finish(new Error('Превышено время подключения'));try{socket.close();}catch{}},8000);
      signal?.addEventListener('abort',abort,{once:true});pendingFail=e=>finish(e);
      socket.onopen=()=>{if(!closed&&socket===ws)socket.send(JSON.stringify(geminiSetup(model,system,voice,preset)));};
      const handle=m=>{
        if(m.setupComplete!==undefined){ready=true;done=true;onModel(model);mode('listen');status('Слушаю вас…');finish();return;}
        const sc=m.serverContent;if(!sc)return;
        if(sc.interrupted){stopPlayback();pb.interrupt();flush();mode('listen');status('Слушаю вас…');return;}
        if(sc.inputTranscription?.text){if(aText)flush();uText+=sc.inputTranscription.text;}
        if(sc.outputTranscription?.text)aText+=sc.outputTranscription.text;
        for(const p of sc.modelTurn?.parts||[])if(p.inlineData?.data)play(unb64(p.inlineData.data),p.inlineData.mimeType);
        if(sc.turnComplete){flush();if(pb.turnComplete()==='listen')toListen();}
      };
      // Strictly ordered: each message (string / ArrayBuffer / Blob) is fully decoded and handled before the next one.
      socket.onmessage=ev=>{seq.push(async alive=>{if(socket!==ws||closed||!alive())return;const m=await decodeWsData(ev.data);if(!m||socket!==ws||closed||!alive())return;handle(m);});};
      socket.onerror=()=>{};socket.onclose=e=>{if(!done)finish(new Error('Gemini Live: '+(e.reason||'код '+e.code)));else if(!closed&&socket===ws)stop(new Error('Соединение завершено: '+e.code));};
    });
    let failure;for(const model of LIVE_MODELS){try{await connect(model);failure=null;break;}catch(e){failure=e;try{ws?.close();}catch{}if(closed||/key|permission|401|403|время подключения|отменено/i.test(e.message))break;}}
    if(failure)throw failure;if(closed)throw new Error('Подключение отменено');tick();
    return {stop:()=>stop(null),sendText:t=>ready&&ws?.readyState===1&&ws.send(JSON.stringify({realtimeInput:{text:t}}))};
  }catch(e){stop(null);throw closed&&reason?reason:e;}
}
