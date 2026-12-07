// Офлайн-учитель: локальная модель + база знаний (словарь, фразы, грамматика) + распознавание речи Whisper
import { grammarFor } from './grammar.js';
export const OFF = { installed: false, active: null };
const N = () => window.native;
export async function refreshOffline() {
  if (!N()?.llmStatus) return OFF;
  try { const s = await N().llmStatus(); OFF.installed = !!(s.active && s.installed.includes(s.active)); OFF.active = s.active; OFF.status = s; } catch {}
  return OFF;
}
export const aiMode = () => { try { return JSON.parse(localStorage.getItem('ln_aiMode')) || 'auto'; } catch { return 'auto'; } };

// аудио (base64 webm) → 16 кГц моно → Whisper
export async function transcribe(audio) {
  const bin = atob(audio.data), u8 = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) u8[i] = bin.charCodeAt(i);
  const ctx = new AudioContext({ sampleRate: 16000 });
  try { const buf = await ctx.decodeAudioData(u8.buffer); return await N().stt(buf.getChannelData(0), null); } finally { ctx.close(); }
}

// Справка из офлайн-базы для модели (RAG)
async function reference(text) {
  const parts = [];
  try {
    const c = await N().kbContext(text);
    if (c.words.length) parts.push('Dictionary:\n' + c.words.join('\n'));
    if (c.phrases.length) parts.push('Example sentences:\n' + c.phrases.map((p) => `${p[0]} — ${p[1]}`).join('\n'));
  } catch {}
  for (const g of grammarFor(text)) parts.push(`Grammar "${g.t}": ${g.f}. ${g.ru} Examples: ${g.ex.map((e) => e[0]).join(' ')}`);
  return parts.length ? `\n\nOFFLINE REFERENCE (use it to give correct translations and explanations):\n${parts.join('\n\n')}` : '';
}
function parse(t) { const s = t.indexOf('{'), e = t.lastIndexOf('}'); try { return JSON.parse(t.slice(s, e + 1)); } catch { return { reply_en: String(t).trim(), reply_ru: '' }; } }

export async function offlineAsk({ system, history = [], text, audio }) {
  let heard = '';
  if (audio) { heard = await transcribe(audio); if (!heard.replace(/[^\p{L}]/gu, '')) return { heard: '', reply_en: '' }; }
  const msg = [text, heard && `The student said: "${heard}"`].filter(Boolean).join('\n');
  const sys = system.replace(/If audio is attached[^.]*\.[^.]*pronunciation\./, '') + await reference(msg) + '\nReply with one valid JSON object only. Keep sentences short and simple.';
  const out = await N().llmChat({ system: sys, history: history.slice(-6), text: msg, json: true, maxTokens: 450 });
  const r = parse(out);
  if (audio) r.heard = heard;
  return r;
}
export async function offlineAskJSON(prompt) {
  const out = await N().llmChat({ system: 'You are an expert English teacher for Russian speakers. Answer with one valid JSON object exactly in the requested format.' + await reference(prompt), history: [], text: prompt, json: true, maxTokens: 1400 });
  return parse(out);
}
export async function offlineTranslate(word) {
  const e = await N().kbWord(word);
  if (!e) throw new Error('Нет в офлайн-словаре');
  return { ru: e.ru || (e.full || '').split('\n')[0], base: e.base || e.en, ipa: e.ipa, note_ru: e.form ? `${e.form}: ${e.formNote}` : '' };
}
