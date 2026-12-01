// Офлайн нейроголоса Kokoro-82M (работают без интернета, на процессоре)
const path = require('path');
const fs = require('fs');

const MODEL_ID = 'onnx-community/Kokoro-82M-v1.0-ONNX';
let loading = null, state = 'idle', lastError = '';

function modelsDir(app) {
  return app && app.isPackaged ? path.join(process.resourcesPath, 'models') : path.join(__dirname, 'models');
}

function load(app) {
  if (loading) return loading;
  state = 'loading';
  loading = (async () => {
    const { KokoroTTS } = require('kokoro-js');
    const { env } = require('@huggingface/transformers');
    const dir = modelsDir(app);
    const local = fs.existsSync(path.join(dir, MODEL_ID, 'onnx', 'model_quantized.onnx'));
    env.localModelPath = dir + path.sep;
    env.allowLocalModels = true;
    env.allowRemoteModels = !local; // модели нет в сборке — один раз скачается из интернета
    if (app) env.cacheDir = path.join(app.getPath('userData'), 'voice-models');
    const tts = await KokoroTTS.from_pretrained(MODEL_ID, { dtype: 'q8', device: 'cpu' });
    state = 'ready';
    return tts;
  })().catch((e) => { state = 'error'; lastError = String(e && e.message || e); loading = null; throw e; });
  return loading;
}

async function speak(app, text, voice = 'af_heart', speed = 1) {
  const tts = await load(app);
  const out = await tts.generate(String(text).slice(0, 1200), { voice, speed: Math.max(0.5, Math.min(2, speed)) });
  return { audio: out.audio, rate: out.sampling_rate };
}

function status() { return { state, error: lastError }; }

module.exports = { load, speak, status, modelsDir, MODEL_ID };
