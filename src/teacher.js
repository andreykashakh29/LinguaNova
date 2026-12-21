// Локальный учитель: свой словарь/грамматика (мгновенные ответы) + маленькая локальная модель (короткие реплики, потоком).
// Никаких онлайн-ИИ: всё работает на устройстве. Если модель не скачана — отвечает только «мгновенный слой».
import { grammarFor } from './grammar.js';
import { OFF, refreshOffline, transcribe } from './offline-ai.js';
const N = () => window.native;
export const localReady = () => !!(N()?.llmChat && OFF.installed);
const has = (re, s) => re.test(s);
const first = (a) => (Array.isArray(a) ? a[Math.floor(Math.random() * a.length)] : a);
const EN = (en, ru, extra = {}) => ({ heard: '', student_lang: 'en', reply_en: en, reply_ru: ru, correction: null, instant: true, ...extra });
const RU = (ru, en, extra = {}) => ({ heard: '', student_lang: 'ru', reply_en: en, reply_ru: ru, correction: null, instant: true, ...extra });

// ---------- мгновенный слой: ответ за миллисекунды, без модели ----------
async function instant(msg) {
  const t = msg.trim(), low = t.toLowerCase().replace(/[!?.,]+$/g, '');
  if (!t) return null;
  if (has(/^(hi|hello|hey|good (morning|afternoon|evening))$/, low)) return EN(first(['Hello! Nice to see you. How are you today?', 'Hi! I am glad you are here. How is your day?']), 'Привет! Как у вас дела сегодня?');
  if (has(/^(привет|здравствуй|здравствуйте|добрый (день|вечер)|доброе утро)$/, low)) return RU('Здравствуйте! Давайте говорить по-английски.', 'Hello! How are you today?');
  if (has(/^(thanks|thank you)$/, low)) return EN('You are welcome! Shall we continue?', 'Пожалуйста! Продолжим?');
  if (has(/^(спасибо|благодарю)$/, low)) return RU('Пожалуйста! Продолжим?', 'You are welcome! Shall we continue?');
  if (has(/^(bye|goodbye|see you)$/, low) || has(/^(пока|до свидания)$/, low)) return EN('Goodbye! See you soon. Keep practising!', 'До свидания! До скорой встречи.');
  if (!N()?.kbWord) return null;
  // «как сказать X по-английски», «что значит X», «translate X», «what does X mean»
  let m = low.match(/^(?:как (?:сказать|будет|перевести)|переведи|перевод слова|как по-английски)\s+[«"]?(.+?)[»"]?(?:\s+по-английски)?$/);
  if (m) {
    const w = m[1].trim(), r = (await N().kbSearch(w, 3).catch(() => [])) || [];
    if (r.length) { const best = r[0]; const ph = await N().kbPhrases(best.en, 1).catch(() => []); const ex = ph && ph[0];
      return RU(`«${w}» по-английски — ${r.map((x) => x.en).join(', ')}.`, `${best.en}. ${ex ? ex[0] : 'Please repeat: ' + best.en + '.'}`, { options: ex ? [{ en: ex[0], ru: ex[1] }] : undefined }); }
  }
  m = low.match(/^(?:что значит|что означает|перевод)\s+[«"]?([a-z' -]+)[»"]?$/) || low.match(/^what does ([a-z' -]+) mean$/) || low.match(/^translate ([a-z' -]+)$/);
  if (m) {
    const e = await N().kbWord(m[1].trim()).catch(() => null);
    if (e && e.ru) return RU(`${e.base || e.en} [${e.ipa || ''}] — ${e.ru.split(',').slice(0, 3).join(',')}.`, `${e.base || e.en}. Say it with me: ${e.base || e.en}.`);
  }
  // грамматические вопросы: «объясни present perfect», «артикли»
  if (has(/(объясни|расскажи|правило|что такое|how to use|explain)/, low)) {
    const g = grammarFor(t)[0];
    if (g) return RU(`${g.t}. ${g.f}. ${g.ru}`.slice(0, 600), g.ex && g.ex[0] ? `For example: ${g.ex[0][0]}` : 'Let us practise.', { options: (g.ex || []).slice(0, 3).map((x) => ({ en: x[0], ru: x[1] })) });
  }
  // одно слово: перевод + пример (тренировка словаря)
  if (/^[a-z'-]{2,20}$/.test(low)) {
    const e = await N().kbWord(low).catch(() => null);
    if (e && e.ru) { const ph = await N().kbPhrases(low, 1).catch(() => []); const ex = ph && ph[0];
      return EN(`${e.base || e.en}. ${ex ? 'For example: ' + ex[0] + ' ' : ''}Can you make your own sentence?`, `${e.base || e.en} — ${e.ru.split(',')[0]}.${ex ? ' Пример: ' + ex[1] : ''} Составьте своё предложение.`); }
  }
  return null;
}

// ---------- сжатая подсказка для маленькой модели ----------
async function refText(msg) {
  try {
    const c = await N().kbContext(msg); const p = [];
    if (c.words.length) p.push('Words: ' + c.words.slice(0, 4).join('; '));
    const g = grammarFor(msg)[0]; if (g) p.push(`Grammar: ${g.t} — ${g.f}`);
    return p.length ? '\n' + p.join('\n') : '';
  } catch { return ''; }
}
function mkSystem(system, extra) {
  const lvl = (/English level ([A-C][12](?:-[A-C][12])?)/.exec(system) || [])[1] || 'A2';
  const topic = (/Current topic: ([^.]+)\./.exec(system) || [])[1] || 'free conversation';
  const preference = (/Teaching preference: ([^\n]+)/.exec(system) || [])[1] || '';
  return `You are a friendly English teacher talking to a Russian-speaking adult (level ${lvl}). Topic: ${topic}. ${preference}
Reply in simple spoken English: ONE or TWO short sentences, then ONE short question. Never write more than 30 words.
If the student's sentence has a mistake, begin with "Better: <corrected sentence>." and then reply. If the student writes in Russian, give the English phrase he should say and ask him to repeat it.${extra}`;
}

function parseReply(raw, heard) {
  let t = String(raw).replace(/\s+/g, ' ').trim(), correction = null;
  const m = /^Better:\s*(.+?[.!?])\s*(.*)$/.exec(t);
  if (m) { correction = { wrong: heard, right: m[1].replace(/^["“]|["”]$/g, ''), explain_ru: '', type: '' }; t = m[2] || m[1]; }
  const ru = /[а-яё]/i.test(heard) && !/[a-z]{3}/i.test(heard);
  return { heard, student_lang: ru ? 'ru' : 'en', reply_en: t, reply_ru: '', correction };
}

let chunkSeq = 0; const listeners = new Map(); let hooked = false;
function hook() { if (hooked || !N()?.onLlm) return; hooked = true; N().onLlm((type, s) => { if (type === 'chunk' && listeners.has(s.id)) listeners.get(s.id)(s.t); }); }

export async function teacherAsk({ system, history = [], text, audio, onPartial }) {
  let heard = text || '';
  if (audio) {
    if (!N()?.stt) throw new Error('NO_LOCAL');
    heard = await transcribe(audio);
    if (!heard.replace(/[^\p{L}]/gu, '')) return { heard: '', reply_en: '' };
  }
  const quick = await instant(heard);
  if (quick) { quick.heard = audio ? heard : ''; return quick; }
  if (!localReady()) throw new Error('NO_LOCAL');
  hook();
  const id = ++chunkSeq; let acc = '', sent = false;
  const lang = /[а-яё]/i.test(heard) && !/[a-z]{3}/i.test(heard) ? 'ru' : 'en';
  const emit = (done) => {
    if (!onPartial || acc.trim().length < 3) return;
    if (/^\s*Bet/i.test(acc) || /^\s*B\s*$/i.test(acc)) return;   // реплика с исправлением озвучится целиком в конце
    const body = JSON.stringify(acc.trim());
    onPartial('{"heard":' + JSON.stringify(audio ? heard : '') + ',"student_lang":"' + lang + '","reply_en":' + (done ? body : body.slice(0, -1)));
  };
  listeners.set(id, (t) => { acc += t; emit(false); });
  try {
    const out = await N().llmChat({ system: mkSystem(system, await refText(heard)), history: history.slice(-4), text: heard, json: false, maxTokens: 60 }, id);
    acc = String(out || acc); if (!sent) emit(true);
    const r = parseReply(acc, heard); if (audio) r.heard = heard;
    return r;
  } finally { listeners.delete(id); }
}

// предложить скачать «мозг» учителя один раз
export async function offerTeacherModel(S, toast) {
  await refreshOffline();
  if (OFF.installed || !N()?.llmDownload || S.get('teacherAsked', false)) return;
  S.set('teacherAsked', true);
  const st = await N().llmStatus().catch(() => null); const id = (st?.models || []).find((m) => /1\.5b/i.test(m.id))?.id || st?.models?.[0]?.id; if (!id) return;
  if (!confirm('Скачать «мозг» локального учителя (около 1 ГБ, один раз)? После этого он отвечает быстро и без интернета.')) return;
  toast('Скачиваю учителя… можно пользоваться программой'); try { await N().llmDownload(id); await refreshOffline(); N().llmWarm(); N().sttWarm && N().sttWarm(); toast('Локальный учитель готов'); } catch (e) { toast('Не скачалось: ' + e.message); }
}
