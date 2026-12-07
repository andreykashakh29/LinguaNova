// «Живой разговор»: Gemini Live API по WebSocket — речь идёт потоком в обе стороны, ответ начинается за ~1 секунду, можно перебивать.
const WS = 'wss://generativelanguage.googleapis.com/ws/google.ai.generativelanguage.v1beta.GenerativeService.BidiGenerateContent';
export const LIVE_MODELS = ['gemini-3.8-live', 'gemini-live-2.5-flash-native-audio'];

const b64 = (u8) => { let s = ''; for (let i = 0; i < u8.length; i += 0x8000) s += String.fromCharCode.apply(null, u8.subarray(i, i + 0x8000)); return btoa(s); };
const unb64 = (s) => { const b = atob(s), u = new Uint8Array(b.length); for (let i = 0; i < b.length; i++) u[i] = b.charCodeAt(i); return u; };

// Разные версии API кладут настройки голоса в разные места — пробуем оба варианта
function setups(model, system, voice) {
  const base = { model: 'models/' + model, systemInstruction: { parts: [{ text: system }] }, inputAudioTranscription: {}, outputAudioTranscription: {} };
  return [
    { setup: { ...base, generationConfig: { responseModalities: ['AUDIO'], speechConfig: { voiceConfig: { prebuiltVoiceConfig: { voiceName: voice } } } } } },
    { setup: { ...base, responseModalities: ['AUDIO'] } }
  ];
}

// opts: { key, system, voice, targets, onStatus(t), onUser(t), onAI(t), onClose(err) }
export async function startLive(opts) {
  const { key, system, voice, targets = [], onStatus = () => {}, onUser = () => {}, onAI = () => {}, onClose = () => {} } = opts;
  const mic = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: true, noiseSuppression: true, autoGainControl: true, channelCount: 1 } });
  const inCtx = new AudioContext({ sampleRate: 16000 }), outCtx = new AudioContext({ sampleRate: 24000 });
  const an = outCtx.createAnalyser(); an.fftSize = 512; an.connect(outCtx.destination);
  const lv = new Uint8Array(an.fftSize);
  let ws, ready = false, closed = false, nextT = 0, sources = [], uText = '', aText = '', tries = [], modelIdx = 0, cfgIdx = 0, rafOn = false;

  const stopPlayback = () => { sources.forEach((s) => { try { s.stop(); } catch {} }); sources = []; nextT = 0; };
  const level = () => {
    if (closed) return;
    an.getByteTimeDomainData(lv); let s = 0; for (const x of lv) { const d = (x - 128) / 128; s += d * d; }
    const l = sources.length ? Math.min(1, Math.sqrt(s / lv.length) * 5.5) : 0;
    targets.forEach((h) => { h.voiceLevel = l; });
    requestAnimationFrame(level);
  };
  const play = (u8) => {
    const n = u8.length >> 1, buf = outCtx.createBuffer(1, n, 24000), ch = buf.getChannelData(0), dv = new DataView(u8.buffer, u8.byteOffset, n * 2);
    for (let i = 0; i < n; i++) ch[i] = dv.getInt16(i * 2, true) / 32768;
    const src = outCtx.createBufferSource(); src.buffer = buf; src.connect(an);
    const t = Math.max(outCtx.currentTime + 0.02, nextT); src.start(t); nextT = t + buf.duration;
    sources.push(src); src.onended = () => { sources = sources.filter((x) => x !== src); if (!sources.length && !closed) { targets.forEach((h) => { h.voiceLevel = null; h.setMode('listen'); }); onStatus('Слушаю вас…'); } };
    targets.forEach((h) => h.setMode('speak')); onStatus('Говорит…');
  };
  const flush = () => { if (uText.trim()) onUser(uText.trim()); if (aText.trim()) onAI(aText.trim()); uText = aText = ''; };

  const proc = inCtx.createScriptProcessor(2048, 1, 1), src = inCtx.createMediaStreamSource(mic);
  proc.onaudioprocess = (e) => {
    if (!ready || !ws || ws.readyState !== 1) return;
    const f = e.inputBuffer.getChannelData(0), pcm = new Int16Array(f.length); let s = 0;
    for (let i = 0; i < f.length; i++) { const v = Math.max(-1, Math.min(1, f[i])); pcm[i] = v < 0 ? v * 32768 : v * 32767; s += v * v; }
    targets.forEach((h) => { h.level += (Math.min(1, Math.sqrt(s / f.length) * 6) - h.level) * 0.3; });
    ws.send(JSON.stringify({ realtimeInput: { audio: { data: b64(new Uint8Array(pcm.buffer)), mimeType: 'audio/pcm;rate=16000' } } }));
  };
  src.connect(proc); proc.connect(inCtx.destination);

  const stop = (err) => {
    if (closed) return; closed = true;
    try { ws && ws.close(); } catch {} try { proc.disconnect(); src.disconnect(); } catch {}
    mic.getTracks().forEach((t) => t.stop()); stopPlayback(); try { inCtx.close(); outCtx.close(); } catch {}
    targets.forEach((h) => { h.voiceLevel = null; h.level = 0; h.setMode('idle'); });
    onClose(err);
  };

  const connect = () => new Promise((res, rej) => {
    onStatus('Подключаюсь…');
    ws = new WebSocket(WS + '?key=' + encodeURIComponent(key));
    let done = false;
    ws.onopen = () => ws.send(JSON.stringify(setups(LIVE_MODELS[modelIdx], system, voice)[cfgIdx]));
    ws.onmessage = async (ev) => {
      let m; try { m = JSON.parse(typeof ev.data === 'string' ? ev.data : await ev.data.text()); } catch { return; }
      if (m.setupComplete !== undefined) { ready = true; done = true; targets.forEach((h) => h.setMode('listen')); onStatus('Слушаю вас…'); res(); return; }
      const sc = m.serverContent; if (!sc) return;
      if (sc.interrupted) { stopPlayback(); flush(); }
      for (const p of sc.modelTurn?.parts || []) if (p.inlineData?.data) play(unb64(p.inlineData.data));
      if (sc.inputTranscription?.text) { if (aText) flush(); uText += sc.inputTranscription.text; }
      if (sc.outputTranscription?.text) aText += sc.outputTranscription.text;
      if (sc.turnComplete) flush();
    };
    ws.onerror = () => {};
    ws.onclose = (e) => { if (!done) rej(new Error(e.reason || 'код ' + e.code)); else if (!closed) stop(e.reason && !/^$/.test(e.reason) ? new Error(e.reason) : null); };
  });

  // перебор моделей и вариантов настройки, пока одна не заработает
  let lastErr;
  outer: for (modelIdx = 0; modelIdx < LIVE_MODELS.length; modelIdx++) for (cfgIdx = 0; cfgIdx < 2; cfgIdx++) {
    try { await connect(); lastErr = null; break outer; } catch (e) { lastErr = e; try { ws.close(); } catch {} if (/API key|permission|PERMISSION|403|401|key/i.test(e.message)) break outer; }
  }
  if (lastErr) { stop(null); throw new Error('Живой режим недоступен: ' + (lastErr.message || 'нет связи') + '. Проверьте ключ Gemini.'); }
  if (!rafOn) { rafOn = true; level(); }
  return { stop: () => stop(null), sendText: (t) => ws.readyState === 1 && ws.send(JSON.stringify({ realtimeInput: { text: t } })) };
}
