// Офлайн-распознавание речи: Whisper (onnx, через transformers.js) — английский и русский
const path = require('path'), fs = require('fs');
const MODEL_ID = 'onnx-community/whisper-base';
let pipe = null, loading = null, state = 'idle', lastError = '';
function load(app, modelsDir) {
  if (pipe) return Promise.resolve(pipe);
  if (loading) return loading;
  state = 'loading';
  loading = (async () => {
    const { pipeline, env } = require('@huggingface/transformers');
    env.localModelPath = modelsDir + path.sep; env.allowLocalModels = true; env.allowRemoteModels = true;
    env.cacheDir = path.join(app.getPath('userData'), 'voice-models');
    pipe = await pipeline('automatic-speech-recognition', MODEL_ID, { dtype: { encoder_model: 'q8', decoder_model_merged: 'q8' }, device: 'cpu' });
    state = 'ready'; return pipe;
  })().catch((e) => { state = 'error'; lastError = String(e.message || e); loading = null; throw e; });
  return loading;
}
async function transcribe(app, modelsDir, audio, language) {
  const p = await load(app, modelsDir);
  const opts = { task: 'transcribe', chunk_length_s: 30 };
  if (language) opts.language = language;
  const r = await p(audio instanceof Float32Array ? audio : Float32Array.from(audio), opts);
  return String(r.text || '').trim();
}
const status = () => ({ state, error: lastError });
module.exports = { load, transcribe, status, MODEL_ID };
