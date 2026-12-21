// OpenAI Browser Realtime: standard key goes only through the existing native API bridge.
import {silenceMs,sampleVoice,makeLatency} from './voice-engine.js';
export const OPENAI_REALTIME_MODEL='gpt-realtime-2.1';
export function openaiConfig(system,preset,voice='marin'){return {session:{type:'realtime',model:OPENAI_REALTIME_MODEL,instructions:system,audio:{input:{transcription:{model:'gpt-4o-mini-transcribe'},turn_detection:{type:'server_vad',threshold:.5,prefix_padding_ms:300,silence_duration_ms:silenceMs(preset),create_response:true,interrupt_response:true}},output:{voice}}}};}
export async function startOpenAILive({key,system,voice='marin',preset,targets=[],signal,onStatus=()=>{},onUser=()=>{},onAI=()=>{},onClose=()=>{},onLatency=()=>{},onModel=()=>{}}){
  let mic,pc,dc,ctx,an,remote,raf,closed=false,connected=false,state='',audible=false,lastAudible=0;
  const timing=makeLatency(),status=t=>{if(t!==state){state=t;onStatus(t);}},mode=m=>targets.forEach(h=>h.setMode(m));
  const stop=err=>{if(closed)return;closed=true;signal?.removeEventListener('abort',cancel);if(raf)cancelAnimationFrame(raf);try{dc?.close();pc?.close();}catch{}mic?.getTracks().forEach(t=>t.stop());ctx?.close().catch(()=>{});targets.forEach(h=>{h.voiceLevel=null;h.voiceShape=null;h.level=0;});mode('idle');onClose(err);};
  const cancel=()=>stop(null);signal?.addEventListener('abort',cancel,{once:true});
  try{
    if(!window.native?.httpPost)throw new Error('GPT Live доступен через установленное приложение');
    if(signal?.aborted)throw new Error('Подключение отменено');
    status('Подключаюсь к GPT…');
    mic=await navigator.mediaDevices.getUserMedia({audio:{echoCancellation:true,noiseSuppression:true,autoGainControl:true}});
    if(closed){mic.getTracks().forEach(t=>t.stop());throw new Error('Подключение отменено');}
    ctx=new AudioContext();await ctx.resume();an=ctx.createAnalyser();an.fftSize=512;an.connect(ctx.destination);
    pc=new RTCPeerConnection();mic.getTracks().forEach(t=>pc.addTrack(t,mic));dc=pc.createDataChannel('oai-events');
    pc.ontrack=e=>{if(e.track.kind!=='audio')return;remote=ctx.createMediaStreamSource(e.streams[0]||new MediaStream([e.track]));remote.connect(an);};
    pc.onconnectionstatechange=()=>{if(connected&&['failed','closed'].includes(pc.connectionState))stop(new Error('Соединение GPT завершено'));};
    dc.onmessage=e=>{let m;try{m=JSON.parse(e.data);}catch{return;}switch(m.type){
      case 'input_audio_buffer.speech_started':timing.reset();timing.speech();mode('listen');status('Слушаю вас…');break;
      case 'input_audio_buffer.speech_stopped':timing.reset();timing.ended();status('Готовит ответ…');break;
      case 'conversation.item.input_audio_transcription.completed':if(m.transcript)onUser(m.transcript);break;
      case 'response.output_audio_transcript.done':case 'response.audio_transcript.done':if(m.transcript)onAI(m.transcript);break;
      case 'error':stop(new Error('GPT Realtime сообщил об ошибке. Проверьте модель, доступ и ключ.'));break;
    }};
    const offer=await pc.createOffer();await pc.setLocalDescription(offer);
    const auth=await window.native.httpPost('https://api.openai.com/v1/realtime/client_secrets',{Authorization:'Bearer '+key,'Content-Type':'application/json'},JSON.stringify(openaiConfig(system,preset,voice)));
    if(closed)throw new Error('Подключение отменено');
    if(auth.status<200||auth.status>=300)throw new Error('GPT: не удалось создать сессию (HTTP '+auth.status+'). Проверьте доступ к API и баланс.');
    const j=JSON.parse(auth.text),token=j.value||j.client_secret?.value;if(!token)throw new Error('GPT не вернул временный ключ');
    const ac=new AbortController(),timer=setTimeout(()=>ac.abort(),12000);const abort=()=>ac.abort();signal?.addEventListener('abort',abort,{once:true});
    try{const r=await fetch('https://api.openai.com/v1/realtime/calls',{method:'POST',body:offer.sdp,headers:{Authorization:'Bearer '+token,'Content-Type':'application/sdp'},signal:ac.signal});if(!r.ok)throw new Error('GPT: ошибка WebRTC (HTTP '+r.status+')');await pc.setRemoteDescription({type:'answer',sdp:await r.text()});}finally{clearTimeout(timer);signal?.removeEventListener('abort',abort);}
    await new Promise((resolve,reject)=>{if(dc.readyState==='open')return resolve();const finish=e=>{clearTimeout(t);signal?.removeEventListener('abort',abortWait);e?reject(e):resolve();};const abortWait=()=>finish(new Error('Подключение отменено'));const t=setTimeout(()=>finish(new Error('GPT: время ожидания WebRTC истекло')),12000);signal?.addEventListener('abort',abortWait,{once:true});dc.onopen=()=>finish();dc.onclose=()=>finish(new Error('Канал WebRTC закрылся'));});
    if(closed)throw new Error('Подключение отменено');connected=true;onModel(OPENAI_REALTIME_MODEL);status('Слушаю вас…');mode('listen');
    const time=new Uint8Array(an.fftSize),freq=new Uint8Array(an.frequencyBinCount),tick=()=>{if(closed)return;const f=sampleVoice(an,time,freq,ctx.sampleRate),now=performance.now();
      if(f.level>.045){lastAudible=now;if(!audible){audible=true;const d=timing.audio();if(d!==null)onLatency(d);mode('speak');status('Говорит…');}}
      else if(audible&&now-lastAudible>180){audible=false;mode('listen');status('Слушаю вас…');}
      targets.forEach(h=>{h.voiceLevel=audible?f.level:0;h.voiceShape=f.shape;});raf=requestAnimationFrame(tick);
    };tick();return {stop:()=>stop(null)};
  }catch(e){stop(null);throw e;}
}
