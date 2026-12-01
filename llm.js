// Офлайн-ИИ: локальная языковая модель (GGUF) через node-llama-cpp. Работает без интернета на процессоре/видеокарте.
const path = require('path'), fs = require('fs');
const MODELS = {
  'qwen3-4b': { name: 'Qwen3 4B — умнее (2,5 ГБ, нужно 8+ ГБ ОЗУ)', uri: 'hf:unsloth/Qwen3-4B-Instruct-2507-GGUF:Q4_K_M', size: 2.5e9 },
  'qwen2.5-1.5b': { name: 'Qwen2.5 1.5B — быстрее (1 ГБ)', uri: 'hf:bartowski/Qwen2.5-1.5B-Instruct-GGUF:Q4_K_M', size: 1.1e9 }
};
let lib = null, llama = null, model = null, ctx = null, loadedId = null, loading = null, jsonGrammar = null;
let state = { state: 'idle', progress: 0, error: '' }, dl = null;
const dir = (app) => path.join(app.getPath('userData'), 'llm');
const L = () => lib || (lib = import('node-llama-cpp'));
const cfgFile = (app) => path.join(dir(app), 'installed.json');
const installed = (app) => { try { return JSON.parse(fs.readFileSync(cfgFile(app), 'utf8')); } catch { return {}; } };

async function download(app, id, onProgress) {
  if (dl) return dl;
  const m = MODELS[id]; if (!m) throw new Error('Нет такой модели');
  fs.mkdirSync(dir(app), { recursive: true });
  state = { state: 'downloading', progress: 0, error: '', id };
  dl = (async () => {
    const { createModelDownloader } = await L();
    const d = await createModelDownloader({ modelUri: m.uri, dirPath: dir(app), onProgress: (s) => { state.progress = s.totalSize ? s.downloadedSize / s.totalSize : 0; onProgress && onProgress(state); } });
    const file = await d.download();
    const inst = installed(app); inst[id] = file; inst.active = id; fs.writeFileSync(cfgFile(app), JSON.stringify(inst));
    state = { state: 'idle', progress: 1, error: '' };
    return file;
  })().catch((e) => { state = { state: 'error', progress: 0, error: String(e.message || e) }; throw e; }).finally(() => { dl = null; });
  return dl;
}

async function load(app) {
  const inst = installed(app), id = inst.active;
  if (!id || !inst[id] || !fs.existsSync(inst[id])) throw new Error('NO_MODEL');
  if (model && loadedId === id) return;
  if (loading) return loading;
  state = { ...state, state: 'loading' };
  loading = (async () => {
    const { getLlama } = await L();
    llama = llama || await getLlama({ gpu: 'auto', build: 'never' });
    if (model) { await ctx?.dispose(); await model.dispose(); }
    model = await llama.loadModel({ modelPath: inst[id] });
    ctx = await model.createContext({ contextSize: 4096, sequences: 1 });
    jsonGrammar = await llama.getGrammarFor('json');
    loadedId = id; state = { state: 'ready', progress: 1, error: '', id, gpu: llama.gpu || 'cpu' };
  })().catch((e) => { state = { state: 'error', progress: 0, error: String(e.message || e) }; throw e; }).finally(() => { loading = null; });
  return loading;
}

let queue = Promise.resolve();
// Один запрос: system + история + сообщение → текст (или JSON по грамматике)
function chat(app, { system, history = [], text, json = true, maxTokens = 500 }, onChunk) {
  const run = async () => {
    await load(app);
    const { LlamaChatSession } = await L();
    const session = new LlamaChatSession({ contextSequence: ctx.getSequence(), systemPrompt: system });
    try {
      session.setChatHistory([{ type: 'system', text: system }, ...history.map((h) => h.role === 'user' ? { type: 'user', text: h.text || '' } : { type: 'model', response: [h.text || ''] })]);
      return await session.prompt(text, { maxTokens, temperature: json ? 0.4 : 0.7, grammar: json ? jsonGrammar : undefined, onTextChunk: onChunk });
    } finally { session.dispose({ disposeSequence: true }); }
  };
  const p = queue.then(run, run); queue = p.catch(() => {}); return p;
}

function status(app) { const inst = installed(app); return { ...state, active: inst.active || null, installed: Object.keys(MODELS).filter((k) => inst[k] && fs.existsSync(inst[k])), models: Object.entries(MODELS).map(([id, m]) => ({ id, name: m.name, size: m.size })) }; }
function setActive(app, id) { const inst = installed(app); if (!inst[id]) return false; inst.active = id; fs.writeFileSync(cfgFile(app), JSON.stringify(inst)); return true; }
function remove(app, id) { const inst = installed(app); if (inst[id]) { try { fs.unlinkSync(inst[id]); } catch {} delete inst[id]; if (inst.active === id) inst.active = Object.keys(MODELS).find((k) => inst[k]) || null; fs.writeFileSync(cfgFile(app), JSON.stringify(inst)); } if (loadedId === id) { model = null; loadedId = null; } return true; }
module.exports = { download, load, chat, status, setActive, remove, MODELS };
