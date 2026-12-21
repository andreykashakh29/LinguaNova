// OpenAI Browser Realtime: standard key goes only through the existing native API bridge.
import {silenceMs,sampleVoice,micLevel,smoothMic,makeLatency,makeLatencyStats,makeAudibleGate,makeErrorPolicy,connectionVerdict} from './voice-engine.js';
export const OPENAI_REALTIME_MODEL='gpt-realtime-2.1';
export function openaiConfig(system,preset,voice='marin'){return {session:{type:'realtime',model:OPENAI_REALTIME_MODEL,instructions:system,audio:{input:{transcription:{model:'gpt-4o-mini-transcribe'},turn_detection:{type:'server_vad',threshold:.5,prefix_padding_ms:300,silence_duration_ms:silenceMs(preset),create_response:true,interrupt_response:true}},output:{voice}}}};}
export async function startOpenAILive({key,system,voice='marin',preset,targets=[],signal,onStatus=()=>{},onUser=()=>{},onAI=()=>{},onClose=()=>{},onLatency=()=>{},onModel=()=>{}}){
  let mic,pc,dc,ctx,an,micAn,micSrc,remote,raf,graceTimer,ac,closed=false,connected=false,state='',warned=false,reason=null,failWait=null,timedOut=false;
  const cancelErr=()=>new Error('Подключение отменено'),quiet=p=>{try{p?.catch?.(()=>{});}catch{}},timing=makeLatency(),stats=makeLatencyStats(),gate=makeAudibleGate(.045,400),errors=makeErrorPolicy(3,10000),status=t=>{if(t!==state){state=t;onStatus(t);}},mode=m=>targets.forEach(h=>h.setMode(m));
  const stop=err=>{if(closed)return;closed=true;reason=err||null;signal?.removeEventListener('abort',cancel);try{failWait?.(err||cancelErr());}catch{}failWait=null;if(raf)cancelAnimationFrame(raf);clearTimeout(graceTimer);try{ac?.abort();}catch{}
    if(dc){dc.onmessage=dc.onclose=dc.onopen=dc.onerror=null;}if(pc){pc.ontrack=pc.onconnectionstatechange=null;}
    try{remote?.disconnect();}catch{}try{micSrc?.disconnect();}catch{}try{dc?.close();pc?.close();}catch{}mic?.getTracks().forEach(t=>t.stop());try{quiet(ctx?.close());}catch{}targets.forEach(h=>{h.voiceLevel=null;h.voiceShape=null;h.level=0;});mode('idle');onClose(err);};
  const cancel=()=>stop(null);signal?.addEventListener('abort',cancel,{once:true});
  try{
    if(!window.native?.httpPost)throw new Error('GPT Live доступен через установленное приложение');
    if(signal?.aborted)throw new Error('Подключение отменено');
    status('Подключаюсь к GPT…');
    mic=await navigator.mediaDevices.getUserMedia({audio:{echoCancellation:true,noiseSuppression:true,autoGainControl:true}});
    if(closed){mic.getTracks().forEach(t=>t.stop());throw new Error('Подключение отменено');}
    ctx=new AudioContext();await ctx.resume();if(closed)throw cancelErr();an=ctx.createAnalyser();an.fftSize=512;an.connect(ctx.destination);
    // Local microphone meter: analyser only, NEVER connected to the destination (the mic is never played back, nothing is recorded).
    micAn=ctx.createAnalyser();micAn.fftSize=512;micSrc=ctx.createMediaStreamSource(mic);micSrc.connect(micAn);
    pc=new RTCPeerConnection();mic.getTracks().forEach(t=>pc.addTrack(t,mic));dc=pc.createDataChannel('oai-events');
    pc.ontrack=e=>{if(closed||e.track.kind!=='audio')return;remote=ctx.createMediaStreamSource(e.streams[0]||new MediaStream([e.track]));remote.connect(an);};
    pc.onconnectionstatechange=()=>{if(closed)return;const v=connectionVerdict(pc.connectionState);
      if(!connected){if(v==='fatal')stop(new Error('GPT: соединение WebRTC не установлено'));return;}
      if(v==='fatal'){stop(new Error('Соединение GPT завершено'));}
      else if(v==='grace'){if(!graceTimer){warned=true;state='';status('Связь нестабильна, ждём восстановления…');graceTimer=setTimeout(()=>{graceTimer=null;if(!closed&&pc.connectionState!=='connected')stop(new Error('Соединение GPT потеряно (не восстановилось за 5 с)'));},5000);}}
      else if(graceTimer){clearTimeout(graceTimer);graceTimer=null;if(warned){warned=false;state='';status(gate.on?'Говорит…':'Слушаю вас…');}}};
    dc.onmessage=e=>{let m;try{m=JSON.parse(e.data);}catch{return;}switch(m.type){
      case 'input_audio_buffer.speech_started':timing.reset();timing.speech();gate.reset();mode('listen');status('Слушаю вас…');break;
      case 'input_audio_buffer.speech_stopped':timing.reset();timing.eventEnded();mode('think');status('Готовит ответ…');break;
      case 'conversation.item.input_audio_transcription.completed':if(m.transcript)onUser(m.transcript);break;
      case 'response.output_audio_transcript.done':case 'response.audio_transcript.done':if(m.transcript)onAI(m.transcript);break;
      case 'error':{const r=errors.classify(m,performance.now());
        // Message text is never kept or shown: it may echo request data. Only a sanitized code is used.
        if(r.fatal)stop(new Error('GPT Realtime сообщил об ошибке'+(r.code?' ('+r.code+')':'')+'. Проверьте модель, доступ и ключ.'));
        else{state='';status('Временная ошибка GPT'+(r.code?' ('+r.code+')':'')+', сессия продолжается');}break;}
    }};
    const offer=await pc.createOffer();if(closed)throw cancelErr();await pc.setLocalDescription(offer);if(closed)throw cancelErr();
    const auth=await window.native.httpPost('https://api.openai.com/v1/realtime/client_secrets',{Authorization:'Bearer '+key,'Content-Type':'application/json'},JSON.stringify(openaiConfig(system,preset,voice)));
    if(closed)throw new Error('Подключение отменено');
    if(auth.status<200||auth.status>=300)throw new Error('GPT: не удалось создать сессию (HTTP '+auth.status+'). Проверьте доступ к API и баланс.');
    const j=JSON.parse(auth.text),token=j.value||j.client_secret?.value;if(!token)throw new Error('GPT не вернул временный ключ');
    ac=new AbortController();const timer=setTimeout(()=>{timedOut=true;ac.abort();},12000);const abort=()=>ac.abort();signal?.addEventListener('abort',abort,{once:true});
    try{const r=await fetch('https://api.openai.com/v1/realtime/calls',{method:'POST',body:offer.sdp,headers:{Authorization:'Bearer '+token,'Content-Type':'application/sdp'},signal:ac.signal});if(!r.ok)throw new Error('GPT: ошибка WebRTC (HTTP '+r.status+')');const sdp=await r.text();if(closed)throw cancelErr();await pc.setRemoteDescription({type:'answer',sdp});}catch(e){if(timedOut&&!closed)throw new Error('GPT: время ожидания WebRTC истекло');throw e;}finally{clearTimeout(timer);signal?.removeEventListener('abort',abort);}
    await new Promise((resolve,reject)=>{if(closed)return reject(cancelErr());if(dc.readyState==='open')return resolve();const finish=e=>{failWait=null;clearTimeout(t);signal?.removeEventListener('abort',abortWait);e?reject(e):resolve();};const abortWait=()=>finish(new Error('Подключение отменено'));const t=setTimeout(()=>finish(new Error('GPT: время ожидания WebRTC истекло')),12000);signal?.addEventListener('abort',abortWait,{once:true});failWait=finish;dc.onopen=()=>finish();dc.onclose=()=>finish(new Error('Канал WebRTC закрылся'));});
    if(closed)throw new Error('Подключение отменено');connected=true;dc.onopen=null;dc.onclose=()=>{if(!closed)stop(new Error('Канал данных GPT закрыт'));};onModel(OPENAI_REALTIME_MODEL);status('Слушаю вас…');mode('listen');
    const time=new Uint8Array(an.fftSize),freq=new Uint8Array(an.frequencyBinCount),mtime=new Uint8Array(micAn.fftSize),tick=()=>{if(closed)return;{const ml=micLevel(micAn,mtime);targets.forEach(h=>{h.level=smoothMic(h.level,ml);});}const f=sampleVoice(an,time,freq,ctx.sampleRate),now=performance.now();
      const tr=gate.update(f.level,now);
      // 'event_to_audible': server speech_stopped event -> output level seen on the analyser (silence wait not included).
      if(tr==='speak'){const d=timing.audioDetail();if(d&&d.start==='event'){const sm=stats.add('event_to_audible',d.ms);onLatency(d.ms,{kind:'event_to_audible',...sm});}mode('speak');if(!warned)status('Говорит…');}
      else if(tr==='listen'){mode('listen');if(!warned)status('Слушаю вас…');}
      targets.forEach(h=>{h.voiceLevel=gate.on?f.level:0;h.voiceShape=f.shape;});raf=requestAnimationFrame(tick);
    };tick();return {stop:()=>stop(null)};
  }catch(e){stop(null);throw closed&&reason?reason:e;}
}
