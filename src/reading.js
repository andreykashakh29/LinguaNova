import { askJSONSure } from './gemini.js';
// Чтение: адаптированные тексты по уровням, перевод по клику, озвучка, свои тексты и книги (.txt)
import { clickable, bindWords } from './video.js';
let C;
const $ = (s) => C.$(s);

const LIB = [
  { id: 'r-a1-morning', lvl: 'A1', t: 'My Morning', e: '☀️', text: `I wake up at seven o'clock. I open the window and look at the sky. Today the sky is blue. I go to the kitchen and make coffee. I like black coffee with no sugar. I eat bread with cheese. Then I take my pencil and my sketchbook. I draw my cat. My cat is very lazy. She sleeps on the chair all morning. I am happy because I have time to draw.` },
  { id: 'r-a1-friend', lvl: 'A1', t: 'My Friend Sam', e: '🤝', text: `This is my friend Sam. He is thirty years old. He is a doctor. He works in a big hospital in the city. Sam is tall and he has short black hair. He likes football and music. On Saturday we play football in the park. After the game we drink tea and talk. Sam wants to learn English too. We study together every Sunday.` },
  { id: 'r-a2-trip', lvl: 'A2', t: 'A Trip to the Mountains', e: '⛰️', text: `Last summer my brother and I went to the mountains. We took a train early in the morning. The journey was long, but the views were beautiful. When we arrived, we found a small hotel near a lake. The owner was a friendly old woman. She gave us a map and showed us the best paths. The next day we walked for six hours. We saw waterfalls, wild flowers and even a deer. In the evening my legs were tired, but I felt really happy. I made many sketches of the lake. I want to go there again next year.` },
  { id: 'r-a2-cafe', lvl: 'A2', t: 'The Little Cafe', e: '☕', text: `There is a little cafe on the corner of my street. It has only six tables, so it is often full. The waiter, Tom, knows all the regular customers. When I come in, he usually says, "The usual?" and I answer, "Yes, please." My usual is a cappuccino and an apple pie. Sometimes I sit by the window and watch people outside. A man walks his dog, children run to school, an old couple holds hands. I think it is the best place in the city to draw people.` },
  { id: 'r-b1-habits', lvl: 'B1', t: 'How Habits Work', e: '🔁', text: `Psychologists say that a habit has three parts: a cue, a routine and a reward. The cue is the trigger that tells your brain to start the behaviour, for example, feeling tired after work. The routine is the behaviour itself, like eating something sweet. The reward is the good feeling you get afterwards. If you want to change a bad habit, you don't have to fight it directly. Instead, keep the same cue and the same reward, but change the routine. When you feel tired, you could go for a short walk or draw a quick sketch. At first it feels strange, but after a few weeks the new routine becomes automatic.` },
  { id: 'r-b1-heart', lvl: 'B1', t: 'Your Heart', e: '🫀', text: `Your heart is a muscle about the size of your fist. It beats around one hundred thousand times a day and pumps blood through your whole body. The blood carries oxygen from your lungs to every cell. When you exercise, your heart beats faster because your muscles need more oxygen. Doctors measure your heart rate and your blood pressure to check how healthy your heart is. Regular exercise, good sleep and less stress can keep your heart strong for many years.` },
  { id: 'r-b2-light', lvl: 'B2', t: 'Drawing Light', e: '🎨', text: `Beginners often think that drawing is about lines, but experienced artists know that it is really about light. A sphere becomes three-dimensional the moment you understand where the light comes from and how it wraps around the form. The brightest area, called the highlight, faces the light source directly, while the core shadow sits on the side turned away from it. Between them lies a gradual transition of tones. Interestingly, the shadow is rarely completely dark: light bounces off nearby surfaces and creates what painters call reflected light. Learning to observe these subtle changes trains not only your hand but also your perception.` },
  { id: 'r-c1-memory', lvl: 'C1', t: 'The Unreliable Memory', e: '🧠', text: `We tend to think of memory as a kind of video recording that we can replay whenever we wish. Decades of research, however, suggest that remembering is a reconstructive process. Each time we recall an event, we rebuild it from fragments, filling the gaps with expectations, emotions and information acquired later. This is why eyewitness testimony, albeit sincere, can be remarkably inaccurate. Far from being a flaw, this flexibility may be adaptive: a memory that updates itself allows us to integrate new knowledge and imagine possible futures. Nevertheless, it should make us humble about the certainty with which we describe our own past.` }
];

const texts = () => [...LIB, ...C.S.get('myTexts', [])];
let cur = null, page = 0;
const PAGE = 2600;

function renderLib() {
  const read = C.S.get('readDone', {});
  $('#readLib').innerHTML = texts().map((t) => `<button class="rcard" data-read="${t.id}"><span class="rem">${t.e || '📄'}</span><div><b>${C.esc(t.t)}</b><small>${t.lvl} · ${Math.max(1, Math.round(t.text.split(/\s+/).length / 120))} мин${read[t.id] ? ' · ✓ прочитано' : ''}</small></div>${t.mine ? `<i data-deltext="${t.id}">✕</i>` : ''}</button>`).join('');
}
function openText(id) {
  cur = texts().find((t) => t.id === id); if (!cur) return; page = 0;
  $('#readList').hidden = true; $('#readView').hidden = false; showPage();
}
function pages() { const out = []; let rest = cur.text; while (rest.length > PAGE) { let cut = rest.lastIndexOf('. ', PAGE); if (cut < PAGE * 0.5) cut = PAGE; out.push(rest.slice(0, cut + 1)); rest = rest.slice(cut + 1).trim(); } out.push(rest); return out; }
function showPage() {
  const ps = pages(), txt = ps[page];
  $('#readTitle').textContent = `${cur.e || '📄'} ${cur.t} · ${cur.lvl}`;
  const tr = (C.S.get('readTr', {})[cur.id + ':' + page]) || null;
  const sents = txt.match(/[^.!?]+[.!?]+["”]?\s*|[^.!?]+$/g) || [txt];
  $('#readText').innerHTML = sents.map((s, i) => `<span class="rs" data-i="${i}">${clickable(s)}${tr && tr[i] ? `<span class="rs-ru">${C.esc(tr[i])}</span>` : ''}</span>`).join(' ');
  $('#readPager').innerHTML = ps.length > 1 ? `<button class="btn" id="pgPrev" ${page ? '' : 'disabled'}>←</button><span class="sub">стр. ${page + 1} из ${ps.length}</span><button class="btn" id="pgNext" ${page < ps.length - 1 ? '' : 'disabled'}>→</button>` : '';
  if ($('#pgPrev')) { $('#pgPrev').onclick = () => { page--; showPage(); }; $('#pgNext').onclick = () => { page++; showPage(); }; }
  $('#readQs').innerHTML = '';
}
async function translateAll() {
  if (!C.GEM.ok()) return C.toast('Нужен ключ Gemini или офлайн-ИИ');
  const ps = pages(), txt = ps[page]; const sents = txt.match(/[^.!?]+[.!?]+["”]?\s*|[^.!?]+$/g) || [txt];
  C.toast('Перевожу текст…');
  try {
    const r = await C.askJSON(`Translate each English sentence into natural Russian. Keep the same number of items and order. JSON: {"ru":["..."]}\nSentences:\n${JSON.stringify(sents.map((s) => s.trim()))}`);
    const all = C.S.get('readTr', {}); all[cur.id + ':' + page] = r.ru || []; C.S.set('readTr', all); showPage();
  } catch (e) { C.toast('Ошибка: ' + e.message); }
}
async function questions() {
  if (!C.GEM.ok()) return C.toast('Нужен ключ Gemini или офлайн-ИИ');
  $('#readQs').innerHTML = '<div class="sub">ИИ готовит вопросы…</div>';
  try {
    const r = await C.askJSON(`Make 5 reading comprehension questions (simple English, level ${cur.lvl}) for this text. JSON: {"quiz":[{"q":"...","o":["4 options"],"a":0,"e_ru":"short explanation in Russian"}]}\nText:\n${pages()[page]}`);
    $('#readQs').innerHTML = (r.quiz || []).map((q, i) => `<div class="qz" data-qi="${i}"><b>${i + 1}. ${C.esc(q.q)}</b>${q.o.map((o, k) => `<button class="opt" data-ra="${k}">${C.esc(o)}</button>`).join('')}<div class="sub qe" hidden>${C.esc(q.e_ru || '')}</div></div>`).join('');
    $('#readQs').querySelectorAll('.qz').forEach((qz) => qz.querySelectorAll('[data-ra]').forEach((b) => b.onclick = () => { if (qz.dataset.done) return; qz.dataset.done = 1; const q = r.quiz[+qz.dataset.qi]; const ok = +b.dataset.ra === +q.a; b.classList.add(ok ? 'ok' : 'bad'); qz.querySelectorAll('[data-ra]')[+q.a].classList.add('ok'); qz.querySelector('.qe').hidden = false; if (ok) { C.S.set('xp', C.S.get('xp', 0) + 2); C.refreshHome(); } }));
  } catch (e) { $('#readQs').innerHTML = '<div class="sub">Ошибка: ' + C.esc(e.message) + '</div>'; }
}
function addMine(t) { t.text = String(t.text || '').slice(0, 900000); try { C.S.set('myTexts', [...C.S.get('myTexts', []), { id: 'my-' + Date.now(), mine: true, e: '📄', ...t }]); } catch { C.toast('Слишком большой файл — удалите старые книги'); } renderLib(); }
async function generate() {
  if (!C.GEM.ok()) return C.toast('Нужен ключ Gemini или офлайн-ИИ');
  const topic = $('#genTopic').value.trim(), lvl = $('#genLvl').value;
  C.toast('ИИ пишет текст…');
  try {
    const r = await askJSONSure(`Write an original, engaging reading text for a Russian-speaking adult learner of English, CEFR level ${lvl}, topic: "${topic || 'travel and everyday life'}". 150-${lvl[0] === 'A' ? 220 : 380} words, natural language for this level. JSON: {"title":"English title","emoji":"one emoji","text":"..."}`, ['title', 'text']);
    addMine({ t: r.title || topic, e: r.emoji || '✨', lvl, text: r.text || '' }); $('#genTopic').value = ''; C.toast('Текст добавлен в библиотеку');
  } catch (e) { C.toast('Ошибка: ' + e.message); }
}
async function adapt() {
  const raw = $('#ownText').value.trim(); if (!raw) return C.toast('Вставьте текст');
  const lvl = $('#genLvl').value;
  if ($('#adaptChk').checked) {
    if (!C.GEM.ok()) return C.toast('Нужен ключ Gemini или офлайн-ИИ');
    C.toast('ИИ адаптирует текст…');
    try { const r = await askJSONSure(`Adapt this English text for level ${lvl}: simplify vocabulary and grammar, keep the meaning and story. JSON: {"title":"short title","text":"..."}\nText:\n${raw.slice(0, 8000)}`, ['text']); addMine({ t: r.title || 'Мой текст', lvl, text: r.text }); }
    catch (e) { return C.toast('Ошибка: ' + e.message); }
  } else addMine({ t: raw.split(/\s+/).slice(0, 5).join(' ') + '…', lvl: 'мой', text: raw });
  $('#ownText').value = '';
}

export function initReading(ctx) {
  C = ctx;
  document.addEventListener('click', (e) => {
    const d = e.target.closest('[data-deltext]'); if (d) { e.stopPropagation(); C.S.set('myTexts', C.S.get('myTexts', []).filter((t) => t.id !== d.dataset.deltext)); renderLib(); return; }
    const r = e.target.closest('[data-read]'); if (r) openText(r.dataset.read);
  });
  bindWords($('#readText'), (w) => w.closest('.rs')?.textContent);
  $('#readBack').onclick = () => { $('#readView').hidden = true; $('#readList').hidden = false; renderLib(); };
  $('#readTr').onclick = translateAll;
  $('#readAloud').onclick = () => C.say(pages()[page].slice(0, 1100));
  $('#readQ').onclick = questions;
  $('#readDone').onclick = () => { const d = C.S.get('readDone', {}); if (!d[cur.id]) { d[cur.id] = Date.now(); C.S.set('readDone', d); C.S.set('xp', C.S.get('xp', 0) + 10); C.refreshHome(); C.toast('+10 XP за чтение'); } };
  $('#genBtn').onclick = generate;
  $('#ownBtn').onclick = adapt;
  $('#txtFile').onchange = (e) => { const f = e.target.files[0]; if (!f) return; const rd = new FileReader(); rd.onload = () => { addMine({ t: f.name.replace(/\.txt$/i, ''), lvl: 'книга', e: '📚', text: String(rd.result).replace(/\r/g, '').replace(/\n{2,}/g, '\n') }); C.toast('Книга добавлена'); }; rd.readAsText(f); e.target.value = ''; };
}
export function onReadView() { renderLib(); }
export const READING_LIB = LIB;
