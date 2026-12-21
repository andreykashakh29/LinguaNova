import { SCENARIOS, searchScenarios, recordTutor, tutorFocus, tutorInstruction, buildSystemPrompt, replyPlan } from './tutor-memory.js';
import { awardActivity, visibleStreak } from './activity.js';
import { Orb, ORB_STYLES } from './holo.js';
import { Avatar } from './avatar.js';
import { AVATAR_STYLE_IDS, AVATAR_LOOKS, resolveAvatarLook } from './avatar-looks.js';
import { dayXp as dayXpOf } from './day-plan.js';
import { initLearn, onView, nextUnit, nextUnitInfo, a1Unit, learnStats, startLesson, addWords } from './learn.js';
import { initVideo, onVideoView } from './video.js';
import { COURSE } from './course.js';
import { initExtras } from './extras.js';
import { syncRemote } from './remote.js';
import { packBuffer, packVoice, PACK_RU } from './voicepack.js';
import { stretch } from './stretch.js';
import { ruFor } from './trmap.js';
import { cachedTts, allCached, getClip, countClips, clearClips, voiceUnits } from './voicecache.js';
import { initReading, onReadView } from './reading.js';
import { initPrint, onPrintView } from './print.js';
import { initGames, onGamesView } from './games.js';
import { initLibrary, onLibraryView } from './library.js';
import { OFF, refreshOffline } from './offline-ai.js';
import { offerTeacherModel } from './teacher.js';
import { initYandex } from './yandex.js';
import { logMistake, guessCat, setMistakeHook } from './mistakes.js';
import { initSpeech, onSpeechView } from './speech.js';
import { startLive } from './live.js';
import { startOpenAILive } from './openai-live.js';
import { silenceMs, sampleVoice, isEcho, earlyStep, makeStageTimer, smoothMic } from './voice-engine.js';
import { initPlan, renderPlan as renderDayPlan, renderWeak, dayDone } from './plan.js';
import { initDeep, onDeepView, openDeep, deepNext, deepUnits, renderDeepTracks, bindDeepSearch } from './deepcourse.js';
import { READING_LIB } from './reading.js';
import { GEM, VOICES, ask, askJSON, tts, toBuffer, blobToB64, askVideo, translateWord, checkKey, askJSONSure, PROVIDERS, checkAlt, partialField, groqSttReady, groqSTT } from './gemini.js';
import { QUESTIONS, levelFromScore } from './test.js';
import { effectiveLevel, teacherExtra, rememberSession, clearMemory, rememberWeak } from './profile.js';
import { initStudioSettings } from './studio-settings.js';
import { initScenarioStudio, selectScenario } from './studio-scenario.js';
import { initStudioProgress, renderStudioProgress } from './studio-progress.js';
import { initStudioTools } from './studio-tools.js';
import { aiMode } from './offline-ai.js';
import { readSession, scenarioHint } from './scenario-session.js';
import { THEMES, MOTIONS, resolveTheme, resolveMotion, cleanName, greetingText } from './ui-settings.js';

// ---------- хранилище ----------
const S = {
  get(k, d) { try { const v = localStorage.getItem('ln_' + k); return v == null ? d : JSON.parse(v); } catch { return d; } },
  set(k, v) { try { localStorage.setItem('ln_' + k, JSON.stringify(v)); } catch {} },
  del(k) { try { localStorage.removeItem('ln_' + k); } catch {} },
  award(n) { return awardActivity(this, n); }
};
const $ = (s) => document.querySelector(s);
const css = (v) => getComputedStyle(document.body).getPropertyValue(v).trim();
function toast(msg) { const t = $('#toast'); t.textContent = msg; t.classList.add('show'); clearTimeout(t._h); t._h = setTimeout(() => t.classList.remove('show'), 2200); }

// ---------- иконки ----------
const I = {
  home: 'M3 11l9-7 9 7v9a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1z',
  face: 'M12 9a3 3 0 1 0 0 6 3 3 0 0 0 0-6zM12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18zM3.5 9c5 3 12 3 17 0',
  orb: 'M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18zM3 12h18M12 3c3 3 3 15 0 18M12 3c-3 3-3 15 0 18',
  test: 'M9 11l2 2 4-4M5 4h14v16H5z',
  lessons: 'M4 5a2 2 0 0 1 2-2h13v16H6a2 2 0 0 0-2 2zM4 21V5',
  video: 'M4 5h16v14H4zM10 9l5 3-5 3z',
  words: 'M5 4h10l4 4v12H5zM9 12h6M9 16h6',
  book: 'M2 5h7a3 3 0 0 1 3 3v12a2 2 0 0 0-2-2H2zM22 5h-7a3 3 0 0 0-3 3v12a2 2 0 0 1 2-2h8z',
  game: 'M6 12h4M8 10v4M15 11h.01M18 13h.01M3 8h18v9a3 3 0 0 1-3 3h-1l-3-3h-4l-3 3H6a3 3 0 0 1-3-3z',
  pair: 'M8 11a3 3 0 1 0 0-6 3 3 0 0 0 0 6zM2 20c0-3 3-5 6-5s6 2 6 5M17 11a3 3 0 1 0 0-6M22 20c0-3-2-5-5-5',
  courses: 'M12 3l10 5-10 5L2 8zM6 10v5c3 2 9 2 12 0v-5',
  chart: 'M4 20V10M10 20V4M16 20v-7M22 20H2',
  mic: 'M9 3h6v11H9zM5 11a7 7 0 0 0 14 0M12 18v3',
  target: 'M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18zM12 7a5 5 0 1 0 0 10 5 5 0 0 0 0-10zM12 11h.01',
  print: 'M6 9V3h12v6M6 18H4v-7h16v7h-2M8 14h8v7H8z',
  gear: 'M12 15a3 3 0 1 0 0-6 3 3 0 0 0 0 6zM19.4 15a1.7 1.7 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-2.9 1.2V21a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-2.9-1.2l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1A1.7 1.7 0 0 0 3 15H3a2 2 0 1 1 0-4h.1a1.7 1.7 0 0 0 1.2-2.9l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1A1.7 1.7 0 0 0 10 4.1V4a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 2.9 1.2l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1A1.7 1.7 0 0 0 21 11h.1a2 2 0 1 1 0 4z'
};
const svg = (d) => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="${d}"/></svg>`;

const NAV = [
  { id: 'home', name: 'Главная', ic: 'home' },
  { sep: 'УЧИТЕЛЯ' },
  { id: 'tutor', name: 'Учитель', ic: 'face' },
  { sep: 'ОБУЧЕНИЕ' },
  { id: 'test', name: 'Тест уровня', ic: 'test' },
  { id: 'lessons', name: 'Уроки A1 → C1', ic: 'lessons' },
  { id: 'video', name: 'Видеоуроки', ic: 'video' },
  { id: 'words', name: 'Словарь и повторение', ic: 'words' },
  { id: 'reading', name: 'Чтение книг', ic: 'book' },
  { id: 'library', name: 'Справочник (офлайн)', ic: 'words' },
  { id: 'speech', name: 'Речевая лаборатория', ic: 'mic' },
  { id: 'weak', name: 'Карта слабых мест', ic: 'target' },
  { id: 'courses', name: 'Курсы: медицина, психология', ic: 'courses' },
  { id: 'games', name: 'Сценки и мини-игры', ic: 'game' },
  { id: 'yandex', name: 'Яндекс: поиск, Алиса, музыка', ic: 'video' },
  { id: 'pair', name: 'Учимся вдвоём', ic: 'pair' },
  { sep: 'ЕЩЁ' },
  { id: 'progress', name: 'Прогресс', ic: 'chart' },
  { id: 'print', name: 'Печать', ic: 'print' },
  { id: 'settings', name: 'Настройки', ic: 'gear' }
];

const nav = $('#nav');
NAV.forEach((n) => {
  if (n.sep) { nav.insertAdjacentHTML('beforeend', `<div class="nav-sep">${n.sep}</div>`); return; }
  const b = document.createElement('button');
  b.className = 'nav-item'; b.dataset.id = n.id;
  b.innerHTML = `<span class="nav-ico">${svg(I[n.ic])}</span><span>${n.name}</span>`;
  b.onclick = () => go(n.id);
  nav.appendChild(b);
});

const navSearch = $('#navSearch');
const navItems = [...nav.querySelectorAll('.nav-item')];
const aliases = { home:'план сегодня цель', tutor:'ии ai разговор учитель чат', test:'уровень экзамен', lessons:'грамматика задания курс английский', words:'слова лексика карточки srs', reading:'книги тексты рассказы', library:'правила грамматика справочник', speech:'произношение диктант аудирование голос shadowing', weak:'ошибки повторение', courses:'медицина психология medical psychology', games:'игры сценарии ролевая', pair:'друг дуэль вместе', print:'pdf печать буклет', progress:'xp статистика достижения', settings:'тема голос модель ключ' };
function filterNav() {
  const query = navSearch.value.toLowerCase().trim().split(/\s+/).filter(Boolean);
  let count = 0;
  for (const b of navItems) {
    const hay = (b.textContent + ' ' + (aliases[b.dataset.id] || '')).toLowerCase();
    b.hidden = !query.every(q => hay.includes(q));
    if (!b.hidden) count++;
  }
  nav.querySelectorAll('.nav-sep').forEach(s => s.hidden = query.length > 0);
  $('#navEmpty').hidden = count > 0;
  document.body.classList.toggle('nav-filtered', query.length > 0);
}
navSearch.addEventListener('input', filterNav);
navSearch.addEventListener('keydown', e => {
  if (e.key === 'Enter') navItems.find(b => !b.hidden)?.click();
  if (e.key === 'Escape') { navSearch.value = ''; filterNav(); navSearch.blur(); }
});
document.addEventListener('keydown', e => {
  if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') { e.preventDefault(); navSearch.focus(); navSearch.select(); }
});
// Запасная навигация для узкого окна без мобильной оболочки (CSS показывает кнопку только там)
const navToggle = $('#navToggle');
function setNavCompact(open) { document.body.classList.toggle('nav-compact-open', open); if (navToggle) navToggle.setAttribute('aria-expanded', open ? 'true' : 'false'); }
if (navToggle) navToggle.addEventListener('click', () => setNavCompact(!document.body.classList.contains('nav-compact-open')));
let goSub = null; let yandexUI = null;
function go(id) {
  if (navSearch.value) { navSearch.value = ''; filterNav(); }
  document.querySelector('.view-wrap').scrollTop = 0;
  setNavCompact(false);
  if (window.__stopLive && document.querySelector(".view.active")?.dataset.view !== id) window.__stopLive();
  cancelSpeech(); // смена вкладки — ассистент замолкает
  let view = id === 'pair' ? 'games' : id;
  if (id.startsWith('soon:')) {
    const n = NAV.find((x) => x.id === id);
    $('#soonTitle').textContent = n.name;
    $('#soonText').innerHTML = `${n.text}<small>Появится на этапе ${n.stage}.</small>`;
    view = 'soon';
  }
  document.querySelectorAll('.view').forEach((v) => v.classList.toggle('active', v.dataset.view === view));
  document.querySelectorAll('.nav-item').forEach(b => { const active = b.dataset.id === id; b.classList.toggle('active', active); if (active) b.setAttribute('aria-current', 'page'); else b.removeAttribute('aria-current'); });
  if (view === 'test' && !testState.started) startTest();
  if (view === 'tutor' && mainFace) mainFace.assemble();
  if (view === 'test' && testFace) testFace.assemble();
  onView(view); if (view === 'video') onVideoView(); if (view === 'reading') onReadView(); if (view === 'print') onPrintView(); onGamesView(view, id); if (view === 'progress') renderStudioProgress(); onLibraryView(view); onSpeechView(view, goSub); goSub = null; onDeepView(view); if (view === 'weak') renderWeak(); if (view === 'home') renderDayPlan(); if (view === 'settings') { renderAI(); renderVoiceBox(); } if (view === 'courses') renderCourses();
  if (view === 'yandex' && yandexUI) yandexUI.onView();
  holos.forEach((h) => h.resize());
}
document.addEventListener('click', (e) => { const g = e.target.closest('[data-go]'); if (g) go(g.dataset.go); });

// ---------- темы и анимации ----------
const ANIMS = [['anim-glow', 'Пульс-свечение'], ['anim-wave', 'Звуковая волна'], ['anim-shine', 'Голографический блик'], ['anim-live', 'Живая иконка']];
const LANGS = [['ru', 'По-русски'], ['mix', 'С русского на английский'], ['en', 'Только английский']];

function applyTheme(t) {
  t = resolveTheme(t); // неизвестный id -> Studio; сохранённые старые id остаются
  document.body.dataset.theme = t; S.set('theme', t);
  requestAnimationFrame(() => { faceHolos.forEach((h) => h.setColor(css('--ac'))); orbHolos.forEach((h) => h.setStyle && h.setStyle(orbStyle())); renderOrbColors(); });
  renderSwatches();
}
const reducedMotion = () => { try { return !!(window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches); } catch { return false; } };
function applyMotion(m) { m = resolveMotion(m, reducedMotion()); document.body.dataset.motion = m; S.set('motion', m); renderSwatches(); }
function applyAnim(a) { if (!ANIMS.some(([k]) => k === a)) a = 'anim-glow'; ANIMS.forEach(([k]) => document.body.classList.remove(k)); document.body.classList.add(a); S.set('anim', a); renderSwatches(); }
function renderSwatches() {
  let th = S.get('theme', 'studio'), an = S.get('anim', 'anim-glow'), la = S.get('lang', 'mix');
  th = resolveTheme(th);
  const pr = (on) => `type="button" aria-pressed="${on ? 'true' : 'false'}"`;
  $('#themeList').innerHTML = THEMES.map(([k, n]) => `<button ${pr(k === th)} class="sw ${k === th ? 'on' : ''}" data-theme-pick="${k}">${n}</button>`).join('');
  $('#animList').innerHTML = ANIMS.map(([k, n]) => `<button ${pr(k === an)} class="sw ${k === an ? 'on' : ''} ${k === an ? 'btn-primary' : ''}" data-anim-pick="${k}">${n}</button>`).join('');
  const mo = resolveMotion(S.get('motion', null), reducedMotion());
  $('#motionList').innerHTML = MOTIONS.map(([k, n]) => `<button ${pr(k === mo)} class="sw ${k === mo ? 'on' : ''}" data-motion-pick="${k}">${n}</button>`).join('');
  $('#goalList').innerHTML = [15, 30, 50, 100].map((g) => `<button ${pr(g === S.get('goalXp', 30))} class="sw ${g === S.get('goalXp', 30) ? 'on' : ''}" data-goal-pick="${g}">${g} XP</button>`).join('');
  $('#langList').innerHTML = LANGS.map(([k, n]) => `<button ${pr(k === la)} class="sw ${k === la ? 'on' : ''}" data-lang-pick="${k}">${n}</button>`).join('');
}
document.addEventListener('click', (e) => {
  const gp = e.target.closest('[data-goal-pick]'); if (gp) { S.set('goalXp', +gp.dataset.goalPick); renderSwatches(); refreshHome(); }
  const t = e.target.closest('[data-theme-pick]'); if (t) applyTheme(t.dataset.themePick);
  const a = e.target.closest('[data-anim-pick]'); if (a) applyAnim(a.dataset.animPick);
  const mp = e.target.closest('[data-motion-pick]'); if (mp) applyMotion(mp.dataset.motionPick);
  const l = e.target.closest('[data-lang-pick]'); if (l) { S.set('lang', l.dataset.langPick); renderSwatches(); }
});
const userNameEl = $('#userName');
if (userNameEl) {
  userNameEl.value = cleanName(S.get('userName', ''));
  userNameEl.addEventListener('input', () => { S.set('userName', cleanName(userNameEl.value)); refreshHome(); });
  userNameEl.addEventListener('change', () => { userNameEl.value = cleanName(userNameEl.value); });
}
$('#gemKey').value = S.get('gemini', '');
$('#saveKey').onclick = () => { S.set('gemini', $('#gemKey').value.trim()); GEM.key = S.get('gemini', ''); toast('Ключ сохранён'); };

// ---------- голограммы ----------
const faceHolos = [], orbHolos = [], holos = [];
function mk(Cls, el, color, opts, list) { try { const h = new Cls(el, color, opts); list.push(h); holos.push(h); return h; } catch (e) { el.innerHTML = '<div class="sub" style="padding:20px">3D недоступно: обновите драйвер видеокарты.</div>'; return null; } }

// ---------- учителя: мужские, женские и мультяшные ----------
const TUTORS = [
  { group: 'm', kvoice: 'am_michael', id: 'alex', name: 'Алекс', en: 'Alex', lang: 'en-US', gvoice: 'Achird', style: 'warm, friendly and encouraging, natural pace', persona: 'You are Alex, a friendly and patient male English tutor from the USA, about 30 years old. You speak naturally, like a supportive friend.', voice: /(Guy|David|Mark|Christopher|Eric|Male)/i, hello: ['Hello! I\'m Alex, your English mentor. Let\'s practise together!', 'Привет! Я Алекс, твой наставник. Давай практиковаться вместе!'] },
  { group: 'm', kvoice: 'bm_george', id: 'james', name: 'Джеймс', en: 'James', lang: 'en-GB', gvoice: 'Sadaltager', style: 'calm, polite and articulate British manner', persona: 'You are James, a polite male English teacher from London. You use British English and teach clear pronunciation.', voice: /(George|Ryan|Thomas|Male)/i, hello: ['Good afternoon! I\'m James from London. Shall we begin?', 'Добрый день! Я Джеймс из Лондона. Начнём?'] },
  { group: 'm', kvoice: 'am_puck', id: 'mike', name: 'Майк', en: 'Mike', lang: 'en-US', gvoice: 'Puck', style: 'casual, upbeat and relaxed', persona: 'You are Mike, a cheerful young American guy who chats in casual everyday English and teaches common slang and phrasal verbs.', voice: /(Davis|Andrew|Brian|Mark|Male)/i, hello: ['Hey there! I\'m Mike. Let\'s chat like real friends!', 'Привет! Я Майк. Давай болтать как настоящие друзья!'] },
  { group: 'm', kvoice: 'bm_fable', id: 'richards', name: 'Доктор Ричардс', en: 'Doctor Richards', lang: 'en-GB', gvoice: 'Charon', style: 'calm, reassuring and professional', persona: 'You are Doctor Richards, an experienced male British doctor who teaches medical and psychological English: symptoms, anatomy, emotions, doctor-patient dialogues.', voice: /(George|Ryan|Male)/i, hello: ['Hello, I\'m Doctor Richards. I\'ll help you with medical English.', 'Здравствуйте, я доктор Ричардс. Помогу с медицинским английским.'] },
  { group: 'f', kvoice: 'af_heart', id: 'sophia', name: 'Софи', en: 'Sophie', lang: 'en-US', gvoice: 'Aoede', style: 'warm, bright and friendly', persona: 'You are Sophie, a warm and cheerful female English tutor from California. You are patient and love travel stories.', voice: /(Aria|Jenny|Zira|Female)/i, hello: ['Hi! I\'m Sophie. I can\'t wait to hear about your travels!', 'Привет! Я Софи. Мне не терпится услышать о твоих путешествиях!'] },
  { group: 'f', kvoice: 'bf_emma', id: 'emma', name: 'Эмма', en: 'Emma', lang: 'en-GB', gvoice: 'Kore', style: 'clear, kind and confident British teacher', persona: 'You are Emma, a kind female English teacher from Oxford. You speak clear British English and gently correct pronunciation.', voice: /(Hazel|Libby|Sonia|Female)/i, hello: ['Hello, I\'m Emma from Oxford. Lovely to meet you!', 'Здравствуйте, я Эмма из Оксфорда. Рада знакомству!'] },
];
let tutor = TUTORS.find((t) => t.id === S.get('tutor', 'alex')) || TUTORS[0];
function renderTutors() {
  const grp = (g, title) => `<div class="tgroup"><span>${title}</span>${TUTORS.filter((t) => t.group === g).map((t) => `<button class="sw ${t.id === tutor.id ? 'on' : ''}" data-tutor="${t.id}">${t.name}</button>`).join('')}</div>`;
  $('#tutorPick').innerHTML = grp('m', 'Мужчины') + grp('f', 'Женщины');
  document.querySelectorAll('.tName').forEach((e) => e.textContent = e.closest('h1') ? tutor.name : tutor.name.toUpperCase());
}
document.addEventListener('click', (e) => { const b = e.target.closest('[data-tutor]'); if (b) { tutor = TUTORS.find((t) => t.id === b.dataset.tutor); S.set('tutor', tutor.id); renderTutors(); mainFace && mainFace.assemble(); if (typeof tutorChat !== 'undefined') { tutorChat.who = tutor; tutorChat.history = []; } speak(tutor.hello[0], tutor.hello[1], faceHolos, '#faceStatus', null); } });

// ---------- голос: Gemini (естественный) или Windows (запасной) ----------
function pickVoice(lang, re) {
  const vs = speechSynthesis.getVoices().filter((v) => v.lang.replace('_', '-').startsWith(lang.slice(0, 2)));
  return vs.find((v) => v.lang === lang && re.test(v.name)) || vs.find((v) => re.test(v.name)) || vs.find((v) => v.lang === lang) || vs[0];
}
let audioCtx = null, playing = null;
let cancelSeq = 0, activeStage = null; // cancelSeq растёт при любой отмене пользователем: очередь реплик не продолжается
const cancelSpeech = () => { cancelSeq++; stopSpeech(); };
function stopSpeech() { speechSynthesis.cancel(); if (audioCtx && audioCtx.state === 'suspended') audioCtx.resume(); if (playing) { playing.stopped = true; try { playing.src.stop(); } catch {} playing = null; } showSpeakCtl(false); }
// Плавающие кнопки: пауза/продолжить и стоп — видны, пока ИИ говорит
function showSpeakCtl(on) { const b = $('#speakCtl'); if (!b) return; b.hidden = !on; if (on) $('#speakPause').textContent = '⏸'; }
function pauseSpeech() { const b = $('#speakPause'); if (speechSynthesis.speaking) { if (speechSynthesis.paused) { speechSynthesis.resume(); b.textContent = '⏸'; } else { speechSynthesis.pause(); b.textContent = '▶'; } return; } if (!audioCtx) return; if (audioCtx.state === 'running') { audioCtx.suspend(); b.textContent = '▶'; } else { audioCtx.resume(); b.textContent = '⏸'; } }
document.addEventListener('click', (e) => { if (e.target.closest('#speakStop')) cancelSpeech(); else if (e.target.closest('#speakPause')) pauseSpeech(); });
document.addEventListener('keydown', (e) => { if (e.key === 'Escape') cancelSpeech(); });
function setStatus(sel, t) { if (sel) $(sel).textContent = t; }
function speakingStart(targets, sel) { activeStage && activeStage.mark('first_audio'); showSpeakCtl(true); targets.forEach((h) => h.setMode('speak')); setStatus(sel, 'Говорит…'); }
function speakingEnd(targets, sel) { showSpeakCtl(false); targets.forEach((h) => { h.voiceLevel = null; h.voiceShape = null; h.setMode('idle'); }); setStatus(sel, 'Готов к разговору'); }

function speakWindows(en, targets, sel, who) {
  return new Promise((res) => {
    const u = new SpeechSynthesisUtterance(en);
    u.lang = who.lang; u.rate = 0.95;  const v = pickVoice(who.lang, who.voice); if (v) u.voice = v;
    u.onboundary = () => targets.forEach((h) => h.onWord && h.onWord());
    u.onstart = () => speakingStart(targets, sel);
    u.onend = u.onerror = () => { speakingEnd(targets, sel); res(); };
    speechSynthesis.speak(u);
  });
}
// Воспроизведение готового звука с «живыми» губами по громкости
function playBuf(buf, targets, rate = 1) {
  if (rate < 0.9) { try { buf = stretch(audioCtx, buf, rate); rate = 1; } catch (e) { console.warn('stretch', e); } }   // медленнее без понижения тона
  return new Promise((res) => {
    const src = audioCtx.createBufferSource(); src.buffer = buf; src.playbackRate.value = rate;
    const an = audioCtx.createAnalyser(); an.fftSize = 512; src.connect(an); an.connect(audioCtx.destination);
    const data = new Uint8Array(an.fftSize), spectrum = new Uint8Array(an.frequencyBinCount); playing = { src, stopped: false };
    let words = 0;
    const tick = () => {
      if (!playing || playing.src !== src) return;
      const f = sampleVoice(an,data,spectrum,audioCtx.sampleRate), lvl=f.level;
      targets.forEach((h) => { h.voiceLevel = lvl; h.voiceShape = f.shape; });
      if (lvl > 0.25 && ++words % 9 === 0) targets.forEach((h) => h.onWord && h.onWord());
      requestAnimationFrame(tick);
    };
    src.onended = () => res(playing && playing.src === src && !playing.stopped);
    src.start(); tick();
  });
}
const splitSentences = (en) => { const p = (en.match(/[^.!?]+[.!?]*\s*/g) || [en]).map((x) => x.trim()).filter(Boolean); const out = []; for (const x of p) { if (out.length > 0 && out[out.length - 1].length < 28) out[out.length - 1] += ' ' + x; else out.push(x); } return out; };
// Произносим по фразам: первая звучит, пока готовится следующая — ответ начинается быстрее
// Все предложения готовятся параллельно (до 3 сразу), пока звучит первое — между фразами нет пауз.
async function speakParts(parts, targets, sel, rate, gen) {
  const jobs = new Array(parts.length); let nextStart = 0, active = 0, stopped = false;
  const pump = () => { while (!stopped && active < 3 && nextStart < parts.length) { const i = nextStart++; active++; jobs[i] = gen(parts[i]).finally(() => { active--; pump(); }); jobs[i].catch(() => {}); } };
  pump();
  let started = false;
  try {
    for (let i = 0; i < parts.length; i++) {
      let buf;
      try { buf = await jobs[i]; } catch (e) { if (!started) throw e; break; } // первая фраза не получилась — выше сменят голос; позже — просто договариваем, что есть
      if (!started) { speakingStart(targets, sel); started = true; }
      if (!(await playBuf(buf, targets, rate))) break;
    }
  } finally { stopped = true; }
}
async function speakGemini(en, targets, sel, who, style) {
  setStatus(sel, 'Готовит голос…');
  audioCtx = audioCtx || new AudioContext();
  const voice = S.get('voice_' + who.id, who.gvoice);
  await speakParts(splitSentences(en), targets, sel, who.pitch || 1, async (s) => toBuffer(audioCtx, await cachedTts(s, voice, style || who.style)));
}
const offlineReady = () => !!(window.native && window.native.tts);
// Локальный прогрев голоса: первая английская фраза готовится, пока звучит русская часть. Только локальный синтез, без сети; кэш ограничен.
const warmTts = new Map();
function prewarmOffline(text, who) {
  if (!text || modes().noListen || S.get('voiceMode', 'offline') === 'windows' || !offlineReady()) return;
  audioCtx = audioCtx || new AudioContext();
  const voice = S.get('kvoice_' + who.id, who.kvoice), k = voice + '|' + text; if (warmTts.has(k)) return;
  warmTts.set(k, offlineBuf(text, voice, who)); warmTts.get(k).catch(() => warmTts.delete(k));
  while (warmTts.size > 4) warmTts.delete(warmTts.keys().next().value);
}
const offlineBuf = async (s, voice, who) => (await packBuffer(audioCtx, s, packVoice(voice)).catch(() => null)) || window.native.tts(s, voice, (who.kspeed || 1) / (who.pitch || 1)).then((r) => { const b = audioCtx.createBuffer(1, r.audio.length, r.rate); b.copyToChannel(Float32Array.from(r.audio), 0); return b; });
async function speakOffline(en, targets, sel, who) {
  if (!offlineReady()) throw new Error('офлайн-голоса работают только в установленной программе');
  setStatus(sel, 'Готовит голос…');
  audioCtx = audioCtx || new AudioContext();
  const voice = S.get('kvoice_' + who.id, who.kvoice), pitch = who.pitch || 1;
  const gen = async (s) => { const k = voice + '|' + s, w = warmTts.get(k); if (w) { warmTts.delete(k); try { return await w; } catch {} } return offlineBuf(s, voice, who); };
  await speakParts(splitSentences(en), targets, sel, pitch, gen);
}
async function speak(en, ru, targets, sel, saySel, who = tutor, style) {
  if (saySel) $(saySel).innerHTML = `${esc(en)}<small>${esc(ru || '')}</small>`;
  stopSpeech();
  if (modes().noListen) return;
  let mode = S.get('voiceMode', 'offline'); if (mode === 'gemini') mode = 'offline';
  const chain = mode === 'windows' ? [] : mode === 'offline' ? ['offline'] : ['gemini', 'offline'];
  for (const eng of chain) {
    if (eng === 'gemini' && (!GEM.key || !navigator.onLine) && !(await allCached(splitSentences(en), S.get('voice_' + who.id, who.gvoice)))) continue;
    if (eng === 'offline' && !offlineReady()) continue;
    try {
      if (eng === 'gemini') await speakGemini(en, targets, sel, who, style); else await speakOffline(en, targets, sel, who);
      playing = null; speakingEnd(targets, sel); return;
    } catch (e) {
      console.warn(eng, e);
      if (eng === 'gemini') toast(offlineReady() ? 'Нет связи с Gemini — говорит офлайн-голос' : 'Голос Gemini недоступен — включён голос Windows');
      else toast('Офлайн-голос недоступен — включён голос Windows');
    }
  }
  playing = null;
  await speakWindows(en, targets, sel, who);
}
// Русская часть ответа: голос Gemini (говорит по-русски) или системный русский голос
async function speakRu(ru, targets, sel, who) {
  if (modes().noListen) return;
  ru = ru.replace(/По-английски:.*$/s, '').trim(); if (!ru) return;
  stopSpeech();
  if (S.get('voiceMode', 'offline') === 'gemini' && ((GEM.key && navigator.onLine) || await allCached(splitSentences(ru), S.get('voice_' + who.id, who.gvoice)))) {
    try { await speakGemini(ru, targets, sel, who, 'calm, friendly, in Russian'); playing = null; speakingEnd(targets, sel); return; } catch (e) { console.warn('ru tts', e); }
  }
  { audioCtx = audioCtx || new AudioContext(); const parts = splitSentences(ru);
    const bufs = await Promise.all(parts.map((p) => packBuffer(audioCtx, p, PACK_RU).catch(() => null)));
    if (bufs.every(Boolean)) { try { speakingStart(targets, sel); for (const b of bufs) if (!(await playBuf(b, targets, 1))) break; playing = null; speakingEnd(targets, sel); return; } catch (e) { console.warn('ru pack', e); } } }
  playing = null;
  await new Promise((res) => { const u = new SpeechSynthesisUtterance(ru); u.lang = 'ru-RU'; u.rate = 1; const v = pickVoice('ru-RU', /./); if (v) u.voice = v; u.onstart = () => speakingStart(targets, sel); u.onend = u.onerror = () => { speakingEnd(targets, sel); res(); }; speechSynthesis.speak(u); setTimeout(res, 20000); });
}
const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

// ---------- микрофон с записью и автоостановкой после паузы ----------
let mic = null;
// Распознавание Google на телефоне (русский+английский, текст сразу) — точнее, чем отправка звука
const sttLang = () => S.get('sttLang', 'ru-RU');
let nativeSR = null;
const nativeSpeech = async () => { if (nativeSR === null) nativeSR = !!(window.native && window.native.listen && (await window.native.listenOk())); return nativeSR && S.get('nativeSR', true); };
async function listenNative(targets, btn, sel, onInput, lang) {
  const m = mic = { native: true, btn, targets, sel, on: true };
  btn.classList.add('on'); targets.forEach((h) => h.setMode('listen')); setStatus(sel, 'Слушаю… говорите (' + (lang.startsWith('ru') ? 'RU+EN' : 'EN') + ')');
  try {
    const text = await window.native.listen({ lang, onPartial: (t) => { if (mic === m) setStatus(sel, '🎙 ' + t); }, onLevel: (l) => { targets.forEach((h) => { h.level = smoothMic(h.level, l); }); btn.style.setProperty('--lvl', Math.min(1, l * 1.6).toFixed(2)); } });
    if (mic !== m || m.cancel) return;
    finishMic();
    if (!text) { setStatus(sel, 'Не расслышал — нажмите микрофон и скажите ещё раз'); return; }
    onInput({ text, spoken: true });
  } catch (e) {
    if (mic !== m || m.cancel) return;
    finishMic();
    setStatus(sel, /nomatch|timeout/i.test(e.message) ? 'Не расслышал — нажмите микрофон и скажите ещё раз' : 'Микрофон: ' + e.message);
  }
}
async function startListening(targets, btn, sel, onInput, lang) {
  window.__stopLive?.(); cancelSpeech(); stopMic();
  if (await nativeSpeech()) return listenNative(targets, btn, sel, onInput, lang || sttLang());
  const onAudio = (audio) => onInput({ audio });
  try {
    const stream = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: true, noiseSuppression: true } });
    const ctx = new AudioContext(), an = ctx.createAnalyser(); an.fftSize = 512;
    ctx.createMediaStreamSource(stream).connect(an);
    const rec = new MediaRecorder(stream, { mimeType: MediaRecorder.isTypeSupported('audio/webm;codecs=opus') ? 'audio/webm;codecs=opus' : '' });
    const chunks = []; rec.ondataavailable = (e) => e.data.size && chunks.push(e.data);
    const buf = new Uint8Array(an.fftSize);
    mic = { stream, ctx, btn, targets, sel, on: true, rec, spoke: false, quiet: 0, t0: performance.now(), onAudio };
    rec.onstop = async () => { if (!mic || mic.cancel) return; const m = mic; finishMic(m.spoke); if (!m.spoke) { setStatus(sel, 'Ничего не услышал — попробуйте ещё раз'); return; } m.onAudio(await blobToB64(new Blob(chunks, { type: rec.mimeType || 'audio/webm' }))); };
    rec.start();
    btn.classList.add('on'); targets.forEach((h) => h.setMode('listen')); setStatus(sel, 'Слушаю… (говорите, пауза — отправка)');
    let last = performance.now();
    const tick = () => {
      if (!mic || !mic.on) return;
      const now = performance.now(), dt = now - last; last = now;
      an.getByteTimeDomainData(buf); let s = 0; for (const x of buf) { const d = (x - 128) / 128; s += d * d; }
      const lvl = Math.min(1, Math.sqrt(s / buf.length) * 6);
      targets.forEach((h) => { h.level = smoothMic(h.level, lvl); }); btn.style.setProperty('--lvl', Math.min(1, lvl * 1.6).toFixed(2));
      const el = now - mic.t0;
      if (el < 350) { mic.floor = Math.max(mic.floor || 0, lvl); requestAnimationFrame(tick); return; } // замер фонового шума
      const thr = Math.max(0.05, (mic.floor || 0) * 1.8);
      if (lvl > thr) { mic.loud = (mic.loud || 0) + dt; if (mic.loud > 100) mic.spoke = true; mic.quiet = 0; } else if (mic.spoke) mic.quiet += dt;
      if ((mic.spoke && mic.quiet > silenceMs(S.get('voicePreset', 'balanced'))) || now - mic.t0 > 45000) { if (mic.spoke) targets.forEach((h) => h.setMode('think')); mic.on = false; rec.stop(); return; } // конец речи → сразу «думает»
      requestAnimationFrame(tick);
    };
    tick();
  } catch (e) { toast('Нет доступа к микрофону'); }
}
function finishMic(think = false) {
  if (!mic) return;
  mic.on = false; if (!mic.native) { mic.stream.getTracks().forEach((t) => t.stop()); mic.ctx.close(); }
  mic.btn.classList.remove('on'); mic.btn.style.setProperty('--lvl', 0); mic.targets.forEach((h) => { h.level = 0; h.setMode(think ? 'think' : 'idle'); }); mic = null;
}
function stopMic() { if (!mic) return; mic.cancel = true; if (mic.native) window.native.listenStop(); else try { mic.rec.state !== 'inactive' && mic.rec.stop(); } catch {} finishMic(); }

// ---------- разговор с ИИ ----------
const TOPICS = SCENARIOS.map(([id,name]) => [id,name]);
const TOPIC_EN = Object.fromEntries(SCENARIOS.map(([id,name,group,description]) => [id,description]));
// Один источник правил языка и порядка ответа (text/live): tutor-memory.js → buildSystemPrompt.
function scenarioExtra(topic) { const s = readSession(S); return s && s.status !== 'ended' && !s.template && s.id === topic ? ' ' + scenarioHint(s.id, s.mode) : ''; }
function systemFor(who, topic) {
  return buildSystemPrompt({ persona: who.persona, topicText: TOPIC_EN[topic] || TOPIC_EN.free, level: effectiveLevel(S), lang: S.get('lang', 'mix'), style: S.get('tutorStyle', 'balanced'), mode: 'text', focus: focusCats(), extra: teacherExtra(S) + scenarioExtra(topic) });
}
const focusCats = () => (S.get('tutorMemory', false) ? tutorFocus(S).cats.map(([c]) => c) : []);

// isEcho — в voice-engine.js (латиница и кириллица)
const thinkOn = (h) => (h.react ? h.setEmotion('think', 60) : h.setMode('think'));
const thinkOff = (h) => { if (h.react) { h.setEmotion('neutral'); if (h.mode === 'think') h.setMode('idle'); } else h.setMode('idle'); };
function makeChat(who, opts) {
  const chat = { who, history: [], topic: 'free', busy: false, ...opts };
  chat.log = (html, cls = '') => { if (!chat.logEl) return; chat.logEl.insertAdjacentHTML('beforeend', `<div class="msg ${cls}">${html}</div>`); chat.logEl.scrollTop = 1e9; };
  chat.send = async (input) => {
    if (chat.paused) { toast('Сценарий на паузе — нажмите «Продолжить»'); return; }
    if (chat.busy) { chat.targets.forEach(thinkOff); return; }
    window.__stopLive?.();
    GEM.key = S.get('gemini', '');
    if (!GEM.ok()) { toast('Вставьте ключ Gemini или скачайте офлайн-ИИ в Настройках'); go('settings'); chat.targets.forEach(thinkOff); return; }
    chat.busy = true;
    const my = cancelSeq, lang = S.get('lang', 'mix'), stage = (activeStage = makeStageTimer()); stage.mark('send');
    chat.targets.forEach(thinkOn);
    setStatus(chat.sel, 'Думает…');
    try {
      const who = chat.who;
      if (input.audio && groqSttReady() && S.get('groqStt', true)) { // быстрое распознавание: Whisper на Groq вместо отправки аудио в Gemini
        try {
          const t = await groqSTT(input.audio);
          if (!t || isEcho(t, chat.lastSpoken)) {
            chat.busy = false; chat.targets.forEach(thinkOff);
            setStatus(chat.sel, 'Не расслышал — скажите ещё раз');
            if (chat.auto && S.get('autoListen', true)) startListening(chat.targets, chat.btn, chat.sel, (inp) => chat.send(inp));
            return;
          }
          input = { text: t, spoken: true }; stage.mark('stt');
        } catch (e) { console.warn('groq stt', e); }
      }
      if (input.text && !input.systemStart) chat.log(esc(input.text), 'me');
      let early = null, earlyText = '', warmed = false;
      const onPartial = (acc) => { // потоковый ответ: голос стартует только по ПОЛНОМУ полю JSON (в режиме «с русского» — только русское, английское не раньше)
        stage.mark('first_chunk');
        const f = { lang: partialField(acc, 'student_lang'), heard: partialField(acc, 'heard'), ru: partialField(acc, 'reply_ru'), en: partialField(acc, 'reply_en') };
        if (!early && my === cancelSeq) {
          const st = earlyStep(f, { lang, audio: !!input.audio, lastSpoken: chat.lastSpoken, noListen: modes().noListen });
          if (st) { earlyText = st.text; stage.mark('early_voice'); early = (st.kind === 'ru' ? speakRu(st.text, chat.targets, chat.sel, who) : speak(st.text, '', chat.targets, chat.sel, null, who, null)).catch(() => {}); }
        }
        // пока звучит русская часть, локально готовим первую английскую фразу (без сети, кэш ограничен)
        if (!warmed && lang === 'mix' && early && f.en && f.en.done && f.en.text.trim()) { warmed = true; prewarmOffline(splitSentences(f.en.text.trim())[0], who); }
      };
      const r = await ask({ system: systemFor(who, chat.topic), history: chat.history.slice(-10), text: input.text, audio: input.audio, onPartial, chat: true });
      stage.mark('reply_done');
      const heard = r.heard || input.text || '';
      if (input.audio && (!heard.trim() || isEcho(heard, chat.lastSpoken))) { // эхо из колонок или тишина — просто слушаем дальше
        chat.busy = false; chat.targets.forEach(thinkOff);
        setStatus(chat.sel, 'Не расслышал — скажите ещё раз'); toast('Не расслышал — повторите, пожалуйста');
        if (chat.auto && S.get('autoListen', true)) startListening(chat.targets, chat.btn, chat.sel, (inp) => chat.send(inp));
        return;
      }
      if (!r.reply_en && !r.reply_ru) r.reply_ru = 'Не поняла ответ ИИ — повторите, пожалуйста.';
      const plan = replyPlan({ lang, r, heard, noListen: modes().noListen }), ruFirst = plan.ruFirst;
      chat.lastReply = r.reply_en || ''; chat.lastRu = r.reply_ru || '';
      chat.lastSpoken = plan.steps.length ? [...plan.steps.map((x) => x.text), plan.steps.map((x) => x.text).join(' ')] : (r.reply_en || ''); // эхо: по каждой части (RU, EN) и по целому
      if (input.audio && heard) chat.log(esc(heard), 'me');
      chat.history.push({ role: 'user', text: heard || '(audio)' }, { role: 'model', text: lang === 'mix' && r.reply_ru ? (r.reply_ru + ' ' + (r.reply_en || '')).trim() : (r.reply_en || '') });
      if (chat.history.length > 20) chat.history.splice(0, chat.history.length - 20); // история ограничена
      const category = r.correction?.right ? guessCat(r.correction.wrong || heard, r.correction.right, r.correction.type) : null;
      if (category && !input.systemStart) logMistake(category, r.correction.wrong || heard, r.correction.right, 'разговор');
      if (!input.systemStart && heard && (r.reply_en || r.reply_ru)) { recordTutor(S, chat.topic, category); renderTutorSummary(); }
      if (!input.systemStart && r.correction && r.correction.right) chat.log(`<b>Исправление:</b> <s>${esc(r.correction.wrong || '')}</s> → <b>${esc(r.correction.right)}</b><br><span>${esc(r.correction.explain_ru || '')}</span>`, 'fix');
      if (r.pronunciation_ru) chat.log(`<b>Произношение:</b> ${esc(r.pronunciation_ru)}`, 'fix');
      chat.log(ruFirst ? `${esc(r.reply_ru || '')}<small>🇬🇧 ${esc(r.reply_en || '')}</small>` : `${esc(r.reply_en || '')}<small>${esc(r.reply_ru || '')}</small>`, 'ai');
      if (Array.isArray(r.new_words) && r.new_words.length) { const w = S.get('words', []); r.new_words.forEach((x) => x && x.en && !w.some((y) => y.en === x.en) && w.push({ en: x.en, ru: x.ru, added: Date.now() })); S.set('words', w); }
      if (chat.onReply) chat.onReply(r);
      if (!input.systemStart && heard) { S.award(5); refreshHome(); chat.turns = (chat.turns || 0) + 1; document.dispatchEvent(new CustomEvent('ln:turn', { detail: { tutor: chat === tutorChat } })); if (chat.turns === 5) rememberSession(S, 5, chat.topic); if (chat.turns >= 5) dayDone('talk'); }
      if (!early) chat.targets.forEach(thinkOff);
      const emo = r.emotion && r.emotion !== 'neutral' ? r.emotion : null;
      if (r.correction && r.correction.right) chat.targets.forEach((h) => h.react && h.react('empathy'));
      let i = 0; // порядок голоса задаёт replyPlan: «с русского» — сначала русский, потом английский; «только английский» — без русского голоса
      if (early) { if (plan.steps[0] && plan.steps[0].text.trim() === earlyText.trim()) { await early; i = 1; } else stopSpeech(); }
      for (; i < plan.steps.length && my === cancelSeq; i++) { const st = plan.steps[i]; if (st.lang === 'ru') await speakRu(st.text, chat.targets, chat.sel, chat.who); else await speak(st.text, '', chat.targets, chat.sel, null, chat.who, r.style); }
      chat.targets.forEach(thinkOff);
      stage.mark('speech_done'); console.info('[latency ms, обычный режим]', stage.report()); // только числа, без текста
      if (emo) chat.targets.forEach((h) => h.react && h.react(emo));
      if (my === cancelSeq && chat.auto && S.get('autoListen', true)) setTimeout(() => { if (!chat.busy && !mic && !playing) startListening(chat.targets, chat.btn, chat.sel, (inp) => chat.send(inp)); }, 600);
    } catch (e) {
      console.warn(e);
      chat.targets.forEach(thinkOff);
      setStatus(chat.sel, (GEM.lastRoute === 'offline' ? 'Офлайн-ИИ: ' : '') + String(e.message || 'Ошибка связи').slice(0, 70));
      chat.log('Не удалось получить ответ: ' + esc(e.message) + '. Проверьте ключ и интернет.', 'fix');
    }
    chat.busy = false;
  };
  return chat;
}

// ---------- Нова ----------
const NOVA = { kvoice: 'af_heart', id: 'nova', name: 'Нова', lang: 'en-US', gvoice: 'Sulafat', style: 'warm, lively and curious', persona: 'You are Nova, a warm and curious female conversation partner (an AI hologram). You do free-flowing conversation practice: react with interest, share short opinions, ask follow-up questions. Corrections are brief.', voice: /(Aria|Jenny|Zira|Female)/i };
const NOVA_LINES_UNUSED = [
  ['Hi, I\'m Nova. Tell me about your last trip!', 'Привет, я Нова. Расскажи о своей последней поездке!'],
  ['What do you usually do on weekends?', 'Что ты обычно делаешь по выходным?'],
  ['Describe your favourite place in your city.', 'Опиши своё любимое место в городе.'],
  ['If you could visit any country, where would you go?', 'Если бы ты мог поехать в любую страну, куда бы ты поехал?']
];
const orbStyle = () => S.get('orbStyle', 'solar');
function renderOrbColors() {
  const cur = orbStyle();
  $('#orbColors').innerHTML = ORB_STYLES.map(([id, n, c1, c2]) => `<button class="sw orb-sw ${id === cur ? 'on' : ''}" data-orb="${id}"><i style="background:linear-gradient(135deg,${c1},${c2})"></i>${n}</button>`).join('');
  const st = ORB_STYLES.find((x) => x[0] === cur); if (st) { document.body.style.setProperty('--orb', st[2]); document.body.style.setProperty('--orb2', st[3]); }
}
document.addEventListener('click', (e) => { const b = e.target.closest('[data-orb]'); if (b) { S.set('orbStyle', b.dataset.orb); orbHolos.forEach((h) => h.setStyle && h.setStyle(b.dataset.orb)); renderOrbColors(); } });

// ---------- тест уровня ----------
const testState = { started: false, i: 0, answers: [] };
function startTest() { Object.assign(testState, { started: true, i: 0, answers: [] }); renderQ(); }
function renderQ() {
  const box = $('#testBox');
  if (testState.i >= QUESTIONS.length) return finishTest();
  const q = QUESTIONS[testState.i];
  $('#testCount').textContent = `${testState.i + 1} / ${QUESTIONS.length}`;
  $('#testBar').style.width = (testState.i / QUESTIONS.length * 100) + '%';
  box.innerHTML = `<div class="label">ВОПРОС · УРОВЕНЬ ${q.lvl}</div><div class="q-title">${q.q}</div>
    <div class="grid" style="grid-template-columns:repeat(auto-fit,minmax(220px,1fr)); gap:12px">${q.o.map((o, k) => `<button class="opt" data-k="${k}">${o}</button>`).join('')}</div>
    <div class="sub" id="qExplain" style="min-height:22px"></div>`;
  box.querySelectorAll('.opt').forEach((b) => b.onclick = () => {
    const k = +b.dataset.k, ok = k === q.a;
    box.querySelectorAll('.opt').forEach((x) => { x.disabled = true; if (+x.dataset.k === q.a) x.classList.add('ok'); });
    if (!ok) b.classList.add('bad');
    $('#qExplain').textContent = (ok ? '✓ Верно. ' : '✗ Не совсем. ') + q.e;
    testState.answers.push({ lvl: q.lvl, ok });
    if (testFace) testFace.react(ok ? 'correct' : 'wrong');
    setTimeout(() => { testState.i++; renderQ(); }, ok ? 900 : 2000);
  });
}
function finishTest() {
  const lvl = levelFromScore(testState.answers), ok = testState.answers.filter((x) => x.ok).length;
  S.set('level', lvl); S.award(ok * 10);
  $('#testBar').style.width = '100%';
  $('#testBox').innerHTML = `<div class="label">РЕЗУЛЬТАТ</div><div class="big">${lvl}</div>
    <div class="say">Правильно ${ok} из ${QUESTIONS.length}. +${ok * 10} XP<small>План обучения под этот уровень можно составить на главной странице.</small></div>
    <div class="row"><button class="btn btn-primary" id="again">Пройти ещё раз</button><button class="btn" data-go="home">На главную</button></div>`;
  $('#again').onclick = startTest;
  testState.started = false; refreshHome();
  if (testFace) { testFace.react('happy'); testFace.nod(); }
}

// ---------- главная ----------

// цель дня и слово дня (главная)
const dayXp = () => dayXpOf(S);
function renderHomeMini() {
  const { goal, got, shown, over, pct: pc } = dayXp();
  const gc = $('#goalCard'); if (gc) gc.innerHTML = `<div class="label">ЦЕЛЬ ДНЯ</div><div style="font-size:24px;font-weight:800">${shown} / ${goal} XP ${got >= goal ? '🎉' : '🎯'}</div><div class="lvl-bar" style="width:100%;height:10px"><i style="width:${pc}%"></i></div><div class="sub">${got >= goal ? 'Цель выполнена — отличная работа!' + (over ? ' Всего за сегодня: ' + got + ' XP.' : '') : 'Осталось ' + (goal - got) + ' XP. Цель меняется в настройках.'}</div>`;
  const lv = (S.get('level', 'A1') || 'A1').slice(0, 2), pool = COURSE.filter((u) => u.lvl === lv || u.lvl === 'A1').flatMap((u) => u.words).filter((x) => x.en && x.ru);
  const wc = $('#wodCard'); if (!wc || !pool.length) return;
  const day = Math.floor(Date.now() / 864e5), w = pool[(day * 7) % pool.length];
  wc.innerHTML = `<div class="label">СЛОВО ДНЯ</div><div style="display:flex;align-items:center;gap:12px"><span style="font-size:34px">${w.em || '📘'}</span><div style="flex:1"><div style="font-size:22px;font-weight:800">${esc(w.en)}</div><div class="sub">${esc(w.ru)}</div></div><button class="btn mini-btn" id="wodSay" aria-label="Озвучить">🔊</button></div>`;
  $('#wodSay').onclick = () => say(w.en, true);
}
function refreshHome() {
  renderHomeMini();
  const d = new Date();
  $('#today').textContent = d.toLocaleDateString('ru-RU', { weekday: 'long', day: 'numeric', month: 'long' });
  const h = d.getHours();
  $('#greet').textContent = greetingText(h, S.get('userName', ''));
  const streak = visibleStreak(S, d);
  $('#streakChip').textContent = `${streak} ${streak % 10 === 1 && streak % 100 !== 11 ? 'день' : (streak % 10 >= 2 && streak % 10 <= 4 && (streak % 100 < 10 || streak % 100 >= 20)) ? 'дня' : 'дней'} подряд`;
  const lvl = S.get('level', null);
  $('#xpChip').textContent = `${S.get('xp', 0)} XP · ${lvl ? 'уровень ' + lvl : 'пройдите тест уровня'}`;
  $('#lvlBig').textContent = lvl || '—';
  if (lvl) $('#lvlText').textContent = 'Ваш уровень определён. Можно пройти тест снова, чтобы отследить рост.';
}

// ---------- старт ----------
document.querySelectorAll('.home-symbol[data-ico]').forEach((el) => { if (I[el.dataset.ico]) el.innerHTML = svg(I[el.dataset.ico]); });
applyMotion(S.get('motion', null));
applyTheme(S.get('theme', 'studio'));
applyAnim(S.get('anim', 'anim-glow'));
renderTutors(); renderOrbColors(); refreshHome();
const orbColor = css('--orb');
mk(Avatar, $('#miniFace'), css('--ac'), { mini: true, variant: 'projection' }, faceHolos);
mk(Orb, $('#miniOrb'), orbColor, { mini: true, points: 1400, style: orbStyle() }, orbHolos);
let mainFace = null, testFace = null;
if (S.get('avatar', null) !== null && S.get('avatar', null) !== currentAvatar()) S.set('avatar', currentAvatar()); // миграция старых значений
// сохранённое значение (в т.ч. старые projection/mesh/symbiosis) -> актуальный id; crystal остаётся как есть
function currentAvatar() { return resolveAvatarLook(S.get('avatar', 'hope')); }
function buildMainFace() {
  // при пересборке переносим режим и параметры голоса, чтобы не терять состояние посреди ответа
  const prev = mainFace ? { mode: mainFace.mode, voiceLevel: mainFace.voiceLevel, voiceShape: mainFace.voiceShape } : null;
  if (mainFace) { mainFace.destroy(); [faceHolos, holos].forEach((l) => { const i = l.indexOf(mainFace); if (i >= 0) l.splice(i, 1); }); }
  mainFace = mk(Avatar, $('#faceStage'), css('--ac'), { variant: currentAvatar() }, faceHolos);
  if (mainFace && prev) { if (prev.mode) mainFace.setMode(prev.mode); mainFace.voiceLevel = prev.voiceLevel ?? null; mainFace.voiceShape = prev.voiceShape ?? null; }
}
buildMainFace();
testFace = mk(Avatar, $('#testFace'), css('--ac'), { mini: true, variant: 'projection' }, faceHolos);
// Все шесть абстрактных образов с названиями и описаниями из AVATAR_LOOKS (id сохраняются: human = FLOW, crystal = PRISM)
const AVATARS = Object.keys(AVATAR_LOOKS).map((k) => [k, AVATAR_LOOKS[k].title, AVATAR_LOOKS[k].description]);
// Реакции абстрактного образа: он отвечает вспышкой/импульсом света, а не мимикой (id прежние, совместимость с react/nod)
const EMOS = [['smile', 'Мягкий свет'], ['happy', 'Яркая вспышка'], ['surprise', 'Резкий импульс'], ['think', 'Размышление'], ['empathy', 'Тёплое свечение'], ['nod', 'Пульс «да»'], ['wrong', 'Сбой']];
function renderAvatarPick() {
  const cur = currentAvatar();
  const html = AVATARS.map(([k, n, d]) => `<button type="button" class="sw avatar-sw ${k === cur ? 'on' : ''}" data-avatar="${k}" aria-pressed="${k === cur}"><span>${n}</span><span class="sw-d">${d}</span></button>`).join('');
  $('#avatarPick').innerHTML = html; $('#avatarList').innerHTML = html;
  $('#emoPick').innerHTML = EMOS.map(([k, n]) => `<button class="sw" data-emo="${k}">${n}</button>`).join('');
}
renderAvatarPick();
document.addEventListener('click', (e) => {
  const a = e.target.closest('[data-avatar]');
  if (a) {
    // смена вида пересоздаёт 3D-сцену: во время живого диалога (или подключения) не даём, чтобы не оборвать голосовую анимацию
    if (live || livePending) { toast('Вид учителя можно сменить после окончания живого разговора'); return; }
    const id = AVATARS.some(([k]) => k === a.dataset.avatar) ? a.dataset.avatar : 'hope';
    if (id !== currentAvatar() || S.get('avatar', null) !== id) { S.set('avatar', id); renderAvatarPick(); buildMainFace(); const box = a.parentElement && a.parentElement.id; const nb = box && document.querySelector(`#${box} [data-avatar="${id}"]`); nb && nb.focus(); }
  }
  const m = e.target.closest('[data-emo]'); if (m && mainFace) mainFace.react(m.dataset.emo);
});
mk(Orb, $('#orbStage'), orbColor, { style: orbStyle() }, orbHolos);

GEM.key = S.get('gemini', '');
const tutorChat = makeChat(tutor, { targets: faceHolos, sel: '#faceStatus', btn: $('#faceMic'), logEl: $('#chatLog'), auto: true });
const novaChat = makeChat(NOVA, { targets: orbHolos, sel: '#orbStatus', btn: $('#orbMic'), auto: true, onReply: (r) => { $('#novaSub').innerHTML = r.student_lang === 'ru' && r.reply_ru ? `${esc(r.reply_ru)}<small>🇬🇧 ${esc(r.reply_en || '')}</small>` : `${esc(r.reply_en || '')}<small>${esc(r.reply_ru || '')}</small>`; if (r.correction && r.correction.right) toast('Лучше сказать: ' + r.correction.right); } });
function micFor(chat) { if (mic && mic.btn === chat.btn) { mic.on = false; if (mic.native) window.native.listenStop(); else mic.rec.stop(); return; } startListening(chat.targets, chat.btn, chat.sel, (inp) => chat.send(inp)); }
$('#faceMic').onclick = () => micFor(tutorChat);
$('#orbMic').onclick = () => micFor(novaChat);

// ---------- «Живой разговор» (Gemini Live): голос в обе стороны потоком ----------
let live = null, livePending = null; window.__stopLive = () => { livePending?.abort(); live?.h.stop(); };
function liveSystem(chat) {
  return buildSystemPrompt({ persona: chat.who.persona, topicText: TOPIC_EN[chat.topic] || TOPIC_EN.free, level: effectiveLevel(S), lang: S.get('lang', 'mix'), style: S.get('tutorStyle', 'balanced'), mode: 'live', focus: focusCats(), extra: teacherExtra(S) + scenarioExtra(chat.topic) });
}
function liveButtons() {
  const mk = (chat, after) => { const b = document.createElement('button'); b.className = 'btn live-btn'; b.textContent = '⚡ Живой разговор'; b.title = 'Мгновенные ответы голосом, можно перебивать'; b.onclick = () => toggleLive(chat, b); after.insertAdjacentElement('afterend', b); chat.liveBtn = b; };
  mk(tutorChat, $('#faceHello')); mk(novaChat, $('#orbHello'));
}
function renderLiveOptions() {
  $('#liveProvider').value=S.get('liveProvider','gemini'); $('#voicePreset').value=S.get('voicePreset','balanced');
  $('#gptVoice').value=S.get('gptVoice','marin');
  $('#gptVoiceRow').hidden=$('#liveProvider').value!=='openai';
  if(!$('#gptVoiceRow').hidden){const f=$('#liveParams');if(f)f.open=true;} // поле ключа и предупреждение об оплате не прячем в закрытом блоке
}
$('#liveProvider').onchange=e=>{window.__stopLive();S.set('liveProvider',e.target.value);renderLiveOptions();};
$('#voicePreset').onchange=e=>{window.__stopLive();S.set('voicePreset',e.target.value);};
$('#gptVoice').onchange=e=>{window.__stopLive();S.set('gptVoice',e.target.value);};
renderLiveOptions();
async function toggleLive(chat,btn){
  if(livePending){livePending.abort();return;}
  if(live){const was=live.chat;live.h.stop();if(was===chat)return;}
  if(chat.busy){toast('Дождитесь завершения ответа');return;}
  const provider=S.get('liveProvider','gemini'),gpt=provider==='openai';
  const openai=(S.get('altMore',{})||{}).openai||(S.get('altAI',{})?.prov==='openai'?S.get('altAI',{}):null);
  const key=gpt?($('#openaiLiveKey').value.trim()||openai?.key||''):S.get('gemini','');
  if(!key){toast(gpt?'Введите ключ OpenAI в настройках живого режима или подключите OpenAI в общих настройках':'Введите ключ Gemini в Настройках');if(!gpt)go('settings');return;}
  GEM.key=S.get('gemini','');cancelSpeech();stopMic();
  const controller=new AbortController();livePending=controller;btn.textContent='Отменить подключение';btn.classList.add('on');
  $('#liveLatency').textContent='—';$('#liveModel').textContent='Подключение…';
  let closed=false;
  const back=()=>{if(closed)return;closed=true;document.querySelectorAll('.live-btn').forEach(b=>{b.disabled=false;b.textContent='⚡ Живой разговор';b.classList.remove('on');});if(livePending===controller)livePending=null;if(live?.controller===controller)live=null;};
  try{
    const starter=gpt?startOpenAILive:startLive;
    const h=await starter({key,system:liveSystem(chat),voice:gpt?S.get('gptVoice','marin'):S.get('voice_'+chat.who.id,chat.who.gvoice),targets:chat.targets,preset:S.get('voicePreset','balanced'),signal:controller.signal,
      onStatus:t=>setStatus(chat.sel,t),onModel:m=>{$('#liveModel').textContent=m;},
      onLatency:(ms,info)=>{const el=$('#liveLatency');el.textContent=(ms/1000).toFixed(2)+' с';
        const gem=info?.kind==='frame_to_schedule',n=info?`; за сессию (${info.count}): p50 ${(info.p50/1000).toFixed(2)} с, p95 ${(info.p95/1000).toFixed(2)} с`:'';
        el.parentElement.title=(gem?'Локальная оценка: от последнего голосового кадра до планирования звука (включает паузу ожидания конца речи)':'Локальная оценка: от события конца речи до появления звука (пауза ожидания не входит)')+n+'. Значения Gemini и GPT напрямую не сопоставимы.';},
      onUser:t=>{if(!t?.trim())return;if(chat.logEl)chat.log(esc(t),'me');S.award(3);recordTutor(S,chat.topic,null);renderTutorSummary();refreshHome();chat.turns=(chat.turns||0)+1;document.dispatchEvent(new CustomEvent('ln:turn',{detail:{tutor:chat===tutorChat}}));if(chat.turns===5)rememberSession(S,5,chat.topic);if(chat.turns>=5)dayDone('talk');},
      onAI:t=>{if(chat.logEl)chat.log(esc(t),'ai');else $('#novaSub').innerHTML=esc(t);},
      onClose:err=>{back();setStatus(chat.sel,'Готов к разговору');if(err)toast('Живой разговор прерван: '+err.message);}
    });
    if(controller.signal.aborted||closed){h.stop();return;}
    livePending=null;live={h,chat,controller};btn.textContent='⏹ Закончить';btn.classList.add('on');
  }catch(e){back();setStatus(chat.sel,'Готов к разговору');if(!controller.signal.aborted){$('#liveModel').textContent='Не подключено';toast(e.message);}}
}
liveButtons();
// Переключатель языка распознавания (только телефон): RU+EN или только EN
setTimeout(async () => {
  if (!(await nativeSpeech())) return;
  const lab = () => (sttLang().startsWith('ru') ? '🎙 RU+EN' : '🎙 EN');
  ['#faceMic', '#orbMic'].forEach((id) => { const b = $(id); if (!b) return; b.insertAdjacentHTML('afterend', `<button class="chip stt-lang" title="Язык, на котором вы говорите">${lab()}</button>`); });
  document.addEventListener('click', (e) => { if (!e.target.closest('.stt-lang')) return; S.set('sttLang', sttLang().startsWith('ru') ? 'en-US' : 'ru-RU'); document.querySelectorAll('.stt-lang').forEach((x) => { x.textContent = lab(); }); toast(sttLang().startsWith('ru') ? 'Говорите по-русски или по-английски' : 'Только английский — точнее для практики произношения'); });
}, 1500);
$('#chatSend').onclick = () => { const v = $('#chatText').value.trim(); if (!v) return; $('#chatText').value = ''; stopMic(); tutorChat.send({ text: v }); };
$('#chatText').onkeydown = (e) => { if (e.key === 'Enter') $('#chatSend').onclick(); };
$('#faceHello').onclick = () => { stopMic(); tutorChat.who = tutor; tutorChat.send({ text: '(The student just opened the lesson. Greet him briefly and start the topic.)', systemStart: true }); };
$('#orbHello').onclick = () => { stopMic(); novaChat.send({ text: '(Start a new free conversation with an interesting question.)', systemStart: true }); };
const groupSelect = $('#topicGroup'), topicSearch = $('#topicSearch');
groupSelect.innerHTML = '<option value="all">Все категории</option>' + [...new Set(SCENARIOS.map(s=>s[2]))].map(g=>'<option>'+esc(g)+'</option>').join('');
function renderTopics(){
  const matches=searchScenarios(topicSearch.value,groupSelect.value);
  $('#topicPick').innerHTML=matches.map(([k,n])=>`<button class="sw ${k===tutorChat.topic?'on':''}" data-topic="${k}">${esc(n)}</button>`).join('') || '<div class="sub">Нет подходящих ситуаций</div>';
  $('#topicCount').textContent=matches.length+' из '+SCENARIOS.length;
  $('#topicCurrent').textContent=TOPICS.find(s=>s[0]===tutorChat.topic)?.[1]||'Свободная тема';
}
function renderTutorSummary(){
  const enabled=S.get('tutorMemory',false), stats=tutorFocus(S);
  $('#tutorMemory').checked=enabled; $('#tutorStyle').value=S.get('tutorStyle','balanced');
  const labels={articles:'артикли',tenses:'времена', 'verb-forms':'формы глагола',prepositions:'предлоги','word-order':'порядок слов',plural:'множественное число',pronouns:'местоимения',be:'to be',modals:'модальные глаголы',vocabulary:'словарь',spelling:'правописание',listening:'аудирование'};
  $('#tutorSummary').textContent=!enabled?'Память отключена.':stats.turns+' реплик · '+(stats.cats.length?'Повторяем: '+stats.cats.map(([k,v])=>labels[k]+' ('+v+')').join(', '):'Недостаточно данных об ошибках');
}
topicSearch.oninput=renderTopics;groupSelect.onchange=renderTopics;
$('#tutorMemory').onchange=e=>{S.set('tutorMemory',e.target.checked);renderTutorSummary();};
$('#tutorStyle').onchange=e=>{S.set('tutorStyle',e.target.value);renderTutorSummary();};
$('#tutorReset').onclick=()=>{if(confirm('Очистить только память учителя? Уроки и словарь сохранятся.')){S.set('tutorStats',{});clearMemory(S);renderTutorSummary();}};
renderTopics();renderTutorSummary();
document.addEventListener('click',(e)=>{
  const t=e.target.closest('[data-topic]'); if(!t)return;
  if(tutorChat.busy){toast('Подождите окончания текущего ответа');return;}
  selectScenario(t.dataset.topic); tutorChat.topic=t.dataset.topic; renderTopics();
});
// Начало темы: сброс диалога и первая реплика учителя (по кнопке сценария, не при выборе из каталога)
function beginTopic(id){
  window.__stopLive();tutorChat.topic=id;tutorChat.history=[];tutorChat.turns=0;tutorChat.paused=false;
  renderTopics();$('#chatLog').innerHTML='';stopMic();tutorChat.who=tutor;
  tutorChat.send({text:'(New topic chosen. Start the role-play / conversation now with a short first line.)',systemStart:true});
}
function pauseTutor(p,done){ tutorChat.paused=!!p&&!done; if(p){window.__stopLive();stopMic();cancelSpeech();} }
// Space — говорить (если не печатаете)
document.addEventListener('keydown', (e) => {
  if (e.code !== 'Space' || e.repeat || /INPUT|TEXTAREA/.test(document.activeElement.tagName)) return;
  const v = document.querySelector('.view.active')?.dataset.view;
  if (v === 'tutor') { e.preventDefault(); micFor(tutorChat); } else if (v === 'nova') { e.preventDefault(); micFor(novaChat); }
});

// ---------- настройки голоса и ИИ ----------
// Офлайн-нейроголоса Kokoro: лучшие по качеству — первыми
const KVOICES = [
  ['af_heart', '★ Heart — женский, США (лучший)'], ['af_bella', '★ Bella — женский, США'], ['bf_emma', 'Emma — женский, Британия'], ['af_nicole', 'Nicole — женский, мягкий, США'],
  ['af_sarah', 'Sarah — женский, США'], ['af_kore', 'Kore — женский, США'], ['af_aoede', 'Aoede — женский, США'], ['bf_isabella', 'Isabella — женский, Британия'],
  ['am_michael', '★ Michael — мужской, США'], ['am_fenrir', '★ Fenrir — мужской, США'], ['am_puck', 'Puck — мужской, бодрый, США'], ['bm_george', 'George — мужской, Британия'],
  ['bm_fable', 'Fable — мужской, Британия'], ['bm_lewis', 'Lewis — мужской, Британия'], ['am_onyx', 'Onyx — мужской, низкий, США'], ['am_santa', 'Santa — мужской, добродушный']
];
async function refreshOfflineState() {
  const el = $('#offlineState'); if (!el) return;
  if (!offlineReady()) { el.textContent = 'Офлайн-голоса работают в установленной программе (.exe).'; return; }
  const st = await window.native.ttsStatus();
  el.textContent = { idle: 'Офлайн-голоса: включатся при первом использовании', loading: 'Офлайн-голоса: загружаются…', ready: '✓ Офлайн-голоса готовы, работают без интернета', error: '✗ Офлайн-голоса: ' + st.error }[st.state] || '';
  if (st.state === 'loading') setTimeout(refreshOfflineState, 1500);
}
function renderVoiceSettings() {
  const vm = S.get('voiceMode', 'offline');
  $('#voiceMode').innerHTML = [['offline', 'Готовые голоса Kokoro (без интернета)'], ['windows', 'Голос Windows']].map(([k, n]) => `<button class="sw ${k === vm ? 'on' : ''}" data-vmode="${k}">${n}</button>`).join('');
  $('#voiceRows').innerHTML = [...TUTORS, NOVA].map((p) => `<div class="row"><span style="width:150px; font-weight:700">${p.name}</span><select class="field" style="width:260px" data-voice-of="${p.id}">${VOICES.map(([v, d]) => `<option value="${v}" ${v === S.get('voice_' + p.id, p.gvoice) ? 'selected' : ''}>${v} — ${d}</option>`).join('')}</select><select class="field" style="width:250px" data-kvoice-of="${p.id}" title="Офлайн-голос">${KVOICES.map(([v, d]) => `<option value="${v}" ${v === S.get('kvoice_' + p.id, p.kvoice) ? 'selected' : ''}>${d}</option>`).join('')}</select><button class="btn" data-listen="${p.id}">▶ Прослушать</button></div>`).join('');
  refreshOfflineState();
  $('#autoListen').checked = S.get('autoListen', true);
}
document.addEventListener('click', (e) => {
  const v = e.target.closest('[data-vmode]'); if (v) { S.set('voiceMode', v.dataset.vmode); renderVoiceSettings(); }
  const l = e.target.closest('[data-listen]'); if (l) { const p = [...TUTORS, NOVA].find((x) => x.id === l.dataset.listen); GEM.key = S.get('gemini', ''); speak(p.id === 'nova' ? "Hi! I'm Nova. Let's talk about anything you like." : `Hello! I'm ${p.en}. Let's practise English together.`, '', [], null, null, p); }
});
document.addEventListener('change', (e) => { const k = e.target.closest('[data-kvoice-of]'); if (k) S.set('kvoice_' + k.dataset.kvoiceOf, k.value); const s = e.target.closest('[data-voice-of]'); if (s) S.set('voice_' + s.dataset.voiceOf, s.value); if (e.target.id === 'autoListen') S.set('autoListen', e.target.checked); });
// ---------- другие нейросети ----------
function syncAlt() {
  const a = S.get('altAI', null), more = Object.values(S.get('altMore', {}) || {}).filter((x) => x && x.key);
  GEM.alt = a && a.key ? a : (more[0] ? { ...more[0], main: false } : null);
  GEM.altMore = more.filter((x) => !GEM.alt || x.prov !== GEM.alt.prov);
}
const altMoreSave = (f) => { const m = S.get('altMore', {}) || {}; m[f.prov] = { prov: f.prov, key: f.key, model: f.model, base: f.base }; S.set('altMore', m); };
syncAlt();
let altSel = '';
function renderAlt() {
  const cur = S.get('altAI', {}) || {}, prov = altSel || cur.prov || 'groq', P = PROVIDERS.find((p) => p[0] === prov) || PROVIDERS[0];
  const a = { ...(((S.get('altMore', {}) || {})[prov]) || (cur.prov === prov ? cur : {})), main: cur.main };
  $('#altProv').innerHTML = PROVIDERS.map(([id, n]) => `<option value="${id}" ${id === prov ? 'selected' : ''}>${esc(n)}</option>`).join('');
  $('#altKey').value = a.key || '';
  $('#altModel').value = a.model || P[3];
  $('#altModel').placeholder = P[3] || 'Название модели с сайта провайдера';
  $('#altBase').hidden = !['custom', 'cloudflare'].includes(prov); $('#altBase').value = a.base && ['custom', 'cloudflare'].includes(prov) ? a.base : (prov === 'cloudflare' ? 'https://api.cloudflare.com/client/v4/accounts/ВАШ_ACCOUNT_ID/ai/v1' : '');
  $('#altGet').hidden = !P[4]; if (P[4]) $('#altGet').href = P[4];
  const main = a.main ?? false;
  $('#altUse').innerHTML = [[false, 'Запасной (если Gemini не отвечает)'], [true, 'Основной ИИ']].map(([v, n]) => `<button class="sw ${v === main ? 'on' : ''}" data-altmain="${v}">${n}</button>`).join('');
  $('#altState').textContent = GEM.alt ? 'Подключено (по очереди): ' + [GEM.alt, ...GEM.altMore].map((x, i) => (PROVIDERS.find((p) => p[0] === x.prov) || [0, x.prov])[1].split(' ')[0] + (i === 0 ? (GEM.alt.main ? ' (основной)' : ' (главный запасной)') : '')).join(' → ') : 'Не подключено';
}
const altForm = () => { const prov = $('#altProv').value, P = PROVIDERS.find((p) => p[0] === prov); return { prov, key: $('#altKey').value.trim(), model: $('#altModel').value.trim() || P[3], base: ['custom', 'cloudflare'].includes(prov) ? $('#altBase').value.trim() : P[2], main: (S.get('altAI', {}) || {}).main ?? false }; };
$('#altProv').onchange = () => { altSel = $('#altProv').value; renderAlt(); };
$('#altSave').onclick = () => { const f = altForm(); if (!f.key) return toast('Вставьте ключ'); if (!f.model) return toast('Укажите модель'); if (!/^https:\/\//.test(f.base)) return toast('Адрес API должен начинаться с https://'); S.set('altAI', f); altMoreSave(f); syncAlt(); renderAlt(); toast('Сохранено — нейросеть подключена'); };
$('#altCheck').onclick = async () => { const f = altForm(); const prev = GEM.alt; GEM.alt = f; $('#altState').textContent = 'Проверяю…'; try { await checkAlt(); S.set('altAI', f); altMoreSave(f); syncAlt(); renderAlt(); $('#altState').textContent = '✅ Работает: ' + f.model; } catch (e) { GEM.alt = prev; $('#altState').textContent = '❌ ' + e.message; } };
$('#altOff').onclick = () => { const pr = $('#altProv').value, m = S.get('altMore', {}) || {}; delete m[pr]; S.set('altMore', m); if ((S.get('altAI', null) || {}).prov === pr) S.set('altAI', null); syncAlt(); renderAlt(); toast('Отключено'); };
document.addEventListener('click', (e) => { const b = e.target.closest('[data-altmain]'); if (!b) return; const a = S.get('altAI', null) || altForm(); a.main = b.dataset.altmain === 'true'; S.set('altAI', a); syncAlt(); renderAlt(); });
renderAlt();

$('#checkKey').onclick = async () => {
  S.set('gemini', $('#gemKey').value.trim()); GEM.key = S.get('gemini', '');
  $('#keyState').textContent = 'Проверяю…';
  try { await checkKey(); $('#keyState').textContent = '✓ Ключ работает, ИИ-учитель подключён'; }
  catch (e) { $('#keyState').textContent = '✗ Ошибка: ' + e.message; }
};
renderVoiceSettings();
if (offlineReady()) setTimeout(() => window.native.ttsWarm().then(refreshOfflineState), 4000);

// ---------- план обучения от ИИ ----------
function renderPlan() {
  const p = S.get('plan', null); if (!p || !p.weeks) return;
  $('#planBox').innerHTML = p.weeks.map((w, i) => `<div class="msg ai"><b>Неделя ${i + 1}: ${esc(w.title || '')}</b><small>${esc((w.goals || []).join(' · '))}</small></div>`).join('');
}
$('#makePlan').onclick = async () => {
  GEM.key = S.get('gemini', ''); if (!GEM.key) { toast('Вставьте ключ Gemini в Настройках'); go('settings'); return; }
  $('#planBox').innerHTML = '<div class="sub">ИИ составляет план…</div>';
  try {
    const p = await askJSONSure(`Create a 4-week English study plan for a Russian-speaking adult, level ${S.get('level', 'A1-A2')}, goals: travel and communication, speaking, listening, pronunciation, vocabulary; also interested in medical and psychology English. 45-90 minutes a day. Write titles and goals in Russian. JSON: {"weeks":[{"title":"...","goals":["...","...","..."]}]}`, ['weeks']);
    S.set('plan', p); renderPlan();
  } catch (e) { $('#planBox').innerHTML = '<div class="sub">Ошибка: ' + esc(e.message) + '</div>'; }
};
renderPlan();

// ---------- режимы: не могу говорить / печатать / слушать ----------
const MODES = [['noSpeak', '🤐', 'Не могу говорить', 'без микрофона'], ['noType', '👆', 'Не могу печатать', 'выбор вариантов'], ['noListen', '🔇', 'Не могу слушать', 'без звука, только текст']];
function modes() { return S.get('modes', {}); }
function applyModes() {
  const m = modes();
  MODES.forEach(([k]) => document.body.classList.toggle('mode-' + k, !!m[k]));
  const row = $('#modesRow'); if (!row) return;
  row.innerHTML = MODES.map(([k, em, n, d]) => `<button class="mode-btn ${m[k] ? 'on' : ''}" data-mode="${k}"><span>${em}</span><b>${n}</b><small>${m[k] ? 'включено · ' + d : d}</small></button>`).join('');
}
document.addEventListener('click', (e) => { const b = e.target.closest('[data-mode]'); if (!b) return; const m = { ...modes() }; m[b.dataset.mode] = !m[b.dataset.mode]; S.set('modes', m); applyModes(); toast(m[b.dataset.mode] ? 'Режим включён: ' + MODES.find((x) => x[0] === b.dataset.mode)[2] : 'Режим выключен'); });
setTimeout(applyModes, 0);

// ---------- уроки и словарь ----------
// Быстрая озвучка слов: офлайн-голос (если есть), иначе голос Windows
async function playClip(text, who, slow) {
  audioCtx = audioCtx || new AudioContext();
  const pb = await packBuffer(audioCtx, text, packVoice(S.get('kvoice_' + who.id, who.kvoice))).catch(() => null);   // готовая озвучка из приложения
  if (pb) { showSpeakCtl(true); try { await playBuf(pb, [], slow ? 0.7 : 1); } finally { playing = null; showSpeakCtl(false); } return true; }
  const c = await getClip(S.get('voice_' + who.id, who.gvoice), text); if (!c) return false;
  audioCtx = audioCtx || new AudioContext(); showSpeakCtl(true);
  try { await playBuf(await toBuffer(audioCtx, c), [], slow ? 0.7 : 1); } finally { playing = null; showSpeakCtl(false); } return true;
}
let sayTok = 0;
async function sayRu(text, tok) {
  if (tok !== sayTok || modes().noListen || !S.get('sayRuOn', false)) return;
  const ru = ruFor(text); if (!ru) return;                      // после английского — перевод по-русски
  audioCtx = audioCtx || new AudioContext();
  const parts = splitSentences(ru), bufs = await Promise.all(parts.map((p) => packBuffer(audioCtx, p, PACK_RU).catch(() => null)));
  if (tok !== sayTok) return;
  if (bufs.every(Boolean)) { try { for (const b of bufs) if (tok !== sayTok || !(await playBuf(b, [], 1))) break; playing = null; } catch (e) { console.warn(e); } return; }
  await new Promise((res) => { const u = new SpeechSynthesisUtterance(ru); u.lang = 'ru-RU'; const v = pickVoice('ru-RU', /./); if (v) u.voice = v; u.onend = u.onerror = res; speechSynthesis.speak(u); });
}
async function say(text, slow) {
  const tok = ++sayTok;
  await sayEn(text, slow);
  if (!slow) await sayRu(text, tok);
}
async function sayEn(text, slow) {
  stopSpeech();
  if (modes().noListen) return;
  const who = tutor;
  try { if (await playClip(text, who, slow)) return; } catch (e) { console.warn(e); }
  if (offlineReady()) {
    try { audioCtx = audioCtx || new AudioContext(); const r = await window.native.tts(text, S.get('kvoice_' + who.id, who.kvoice), slow ? 0.7 : 1); const b = audioCtx.createBuffer(1, r.audio.length, r.rate); b.copyToChannel(Float32Array.from(r.audio), 0); await playBuf(b, [], 1); playing = null; return; } catch (e) { console.warn(e); }
  }
  const u = new SpeechSynthesisUtterance(text); u.lang = 'en-US'; u.rate = slow ? 0.65 : 0.95; const v = pickVoice('en-US', who.voice); if (v) u.voice = v; speechSynthesis.speak(u);
}
// Одна запись с микрофона (до паузы) — для упражнения «Произнесите»
function recordOnce(lang) { return new Promise((res) => { const btn = document.createElement('button'); startListening([], btn, null, (a) => res(a), lang); const t = setInterval(() => { if (!mic) { clearInterval(t); setTimeout(() => res(null), 2500); } }, 300); }); }
let voiceStop = false, voiceBusy = false;
document.addEventListener('change', (e) => { if (e.target.id === 'sayRuChk') S.set('sayRuOn', e.target.checked); });
async function renderVoiceBox() { const ck = $('#sayRuChk'); if (ck) ck.checked = S.get('sayRuOn', false); const el = $('#voiceState'); if (el) el.textContent = '✓ Готовая озвучка встроена в приложение'; const cu = $('#contentUrl'); if (cu && !cu.value) cu.value = S.get('contentUrl', ''); }
yandexUI = initYandex({ $, toast });
syncRemote({ S, toast }).then(() => { try { refreshHome(); } catch {} });
document.addEventListener('click', (e) => { if (e.target.closest('#saveContentUrl')) { S.set('contentUrl', $('#contentUrl').value.trim()); toast('Адрес базы сохранён'); return; }
  if (e.target.closest('#syncLessons')) syncRemote({ S, toast, force: true }).then((r) => { $('#syncState').textContent = r ? `В базе уроков: ${r.total}` : 'Нет связи с базой'; try { refreshHome(); } catch {} }); });
initLearn({ modes, $, S, toast, esc, say, recordOnce, GEM, ask, askJSON, refreshHome: () => refreshHome(), go, extraUnits: () => deepUnits(), dayDone: (k) => dayDone(k), mkFace: (el) => mk(Avatar, el, css('--ac'), { mini: true, variant: 'projection' }, faceHolos) });
// Перевод из встроенного курса и словаря — мгновенно и без интернета
function lookup(word) {
  const w = word.toLowerCase(); const srs = S.get('srs', {});
  if (srs[w]) return { base: srs[w].en, ru: srs[w].ru };
  for (const u of COURSE) for (const x of u.words) if (x.en.toLowerCase() === w) return { base: x.en, ru: x.ru };
  return null;
}
initVideo({ $, S, toast, esc, say, GEM, askVideo, translateWord, addWords, lookup, refreshHome: () => refreshHome() });
initReading({ $, S, toast, esc, say, GEM, askJSON, refreshHome: () => refreshHome() });
initPrint({ $, S, toast, extraUnits: () => deepUnits() });
initGames({ modes, $, S, toast, esc, say, GEM, ask, askJSON, recordOnce, addWords, refreshHome: () => refreshHome(), speakAs: (t) => speak(t, '', faceHolos.slice(0, 0), null, null, tutor) });
// ---------- тематические курсы ----------
const TRACKS = [
  { t: 'Медицинский английский', e: '⚕️', d: 'Симптомы, тело, приём у врача, анамнез, лечение.', units: ['a2-doctor', 'b1-health', 'b2-medicine'], reads: ['r-b1-heart'], scene: 'doctor', ai: 'медицина' },
  { t: 'Психология на английском', e: '🧠', d: 'Эмоции, поведение, привычки, научный язык психологии.', units: ['a2-feelings-psy', 'b1-psy', 'c1-psy'], reads: ['r-b1-habits', 'r-c1-memory'], scene: null, ai: 'психология' },
  { t: 'Путешествия', e: '🧳', d: 'Аэропорт, отель, кафе, город, покупки.', units: ['a2-airport', 'a2-hotel', 'a2-cafe', 'a1-city', 'a2-shop', 'a2-plans'], reads: ['r-a2-trip', 'r-a2-cafe'], scene: 'airport', ai: 'путешествия' },
  { t: 'Общение', e: '💬', d: 'Знакомство, о себе, мнения, звонки и письма.', units: ['a1-hello', 'a1-me', 'b1-opinion', 'b1-phone'], reads: ['r-a1-friend'], scene: 'street', ai: 'общение' }
];
function renderCourses() {
  const p = S.get('prog', {});
  $('#deepTracks').innerHTML = renderDeepTracks(); bindDeepSearch($('#deepTracks'));
  $('#coursesBox').innerHTML = TRACKS.map((tr) => { const us = tr.units.map((id) => COURSE.find((u) => u.id === id)).filter(Boolean); const done = us.filter((u) => p[u.id]).length;
    return `<div class="g card track"><div class="row"><span style="font-size:40px">${tr.e}</span><div style="flex:1"><b style="font-size:20px">${tr.t}</b><div class="sub">${tr.d}</div></div><span class="pill">${done} / ${us.length}</span></div><div class="lbar"><i style="width:${us.length ? done / us.length * 100 : 0}%"></i></div>
    <div class="label">УРОКИ</div><div class="row" style="flex-wrap:wrap">${us.map((u) => `<button class="sw ${p[u.id] ? 'on' : ''}" data-unit="${u.id}">${u.e} ${esc(u.t)} · ${u.lvl}</button>`).join('')}</div>
    <div class="label">ЧТЕНИЕ</div><div class="row" style="flex-wrap:wrap">${tr.reads.map((id) => READING_LIB.find((r) => r.id === id)).filter(Boolean).map((r) => `<button class="sw" data-goread="${r.id}">${r.e} ${esc(r.t)} · ${r.lvl}</button>`).join('')}</div>
    <div class="row">${tr.scene ? `<button class="btn" data-goscene="${tr.scene}">🎭 Сценка</button>` : ''}<button class="btn" data-govideo="1">🎬 Видео по теме</button></div></div>`; }).join('');
}
document.addEventListener('click', (e) => {
  const nv = e.target.closest('[data-nav]'); if (nv) go(nv.dataset.nav);
  const r = e.target.closest('[data-goread]'); if (r) { go('reading'); setTimeout(() => document.querySelector(`[data-read="${r.dataset.goread}"]`)?.click(), 50); }
  const sc = e.target.closest('[data-goscene]'); if (sc) { go('games'); setTimeout(() => { document.querySelector('[data-game="scene"]')?.click(); setTimeout(() => document.querySelector(`[data-scene="${sc.dataset.goscene}"]`)?.click(), 30); }, 30); }
  const v = e.target.closest('[data-govideo]'); if (v) go('video');
});
initLibrary({ $, S, toast, esc, say, addWords, translateWord, translateWordRu: (q) => askJSON(`Translate the Russian word or phrase "${q}" into English (medical/psychological meaning if relevant). JSON: {"en":"english word","note_ru":"very short note in Russian or empty"}`), GEM, extraUnits: () => deepUnits() });
// ---------- офлайн-ИИ: настройки ----------
const AIMODES = [['auto', 'Авто: локальный учитель (запас — онлайн)'], ['offline', 'Только локальный учитель'], ['gemini', 'Только онлайн-нейросеть']];
let dlProg = null;
async function renderAI() {
  const box = $('#aiBox'); if (!box) return;
  const m = S.get('aiMode', 'auto');
  $('#aiMode').innerHTML = AIMODES.map(([k, n]) => `<button class="sw ${k === m ? 'on' : ''}" data-aimode="${k}">${n}</button>`).join('');
  if (!window.native?.llmStatus) { box.innerHTML = '<div class="sub">Офлайн-ИИ работает в установленной программе для Windows.</div>'; return; }
  await refreshOffline(); const st = OFF.status || {};
  const busy = st.state === 'downloading';
  box.innerHTML = (st.models || []).map((x) => { const inst = st.installed.includes(x.id), act = st.active === x.id;
    return `<div class="row ai-model ${act ? 'on' : ''}"><div style="flex:1"><b>${esc(x.name)}</b><div class="sub">${inst ? (act ? '✓ Используется' : 'Скачана') : 'Не скачана'}</div></div>${inst ? `${act ? '' : `<button class="btn" data-aiuse="${x.id}">Использовать</button>`}<button class="btn" data-aidel="${x.id}">Удалить</button>` : `<button class="btn btn-primary" data-aidl="${x.id}" ${busy ? 'disabled' : ''}>Скачать</button>`}</div>`; }).join('') +
    (busy ? `<div class="lbar"><i style="width:${Math.round((st.progress || 0) * 100)}%"></i></div><div class="sub">Скачиваю: ${Math.round((st.progress || 0) * 100)}% — можно пользоваться программой</div>` : '') +
    (st.state === 'error' ? `<div class="sub" style="color:#FF8A8A">Ошибка: ${esc(st.error)}</div>` : '') +
    (st.state === 'ready' ? `<div class="sub">✓ Модель загружена (${esc(String(st.gpu || 'cpu'))}) — отвечает без интернета</div>` : '');
  const s2 = await window.native.sttStatus();
  $('#sttState').textContent = { idle: 'Распознавание речи без интернета (Whisper): включится при первом использовании', loading: 'Распознавание речи: загружается…', ready: '✓ Распознавание речи без интернета готово', error: '✗ Распознавание речи: ' + s2.error }[s2.state] || '';
}
if (window.native?.onLlm) window.native.onLlm((type, s) => { if (type === 'progress') { clearTimeout(dlProg); dlProg = setTimeout(() => { if (document.querySelector('.view.active[data-view="settings"]')) renderAI(); }, 400); } });
document.addEventListener('click', async (e) => {
  const m = e.target.closest('[data-aimode]'); if (m) { S.set('aiMode', m.dataset.aimode); renderAI(); }
  const d = e.target.closest('[data-aidl]'); if (d) { window.native.llmDownload(d.dataset.aidl).then(() => { toast('Офлайн-ИИ скачан и готов'); renderAI(); window.native.llmWarm(); }, (er) => { toast('Ошибка скачивания: ' + er.message); renderAI(); }); setTimeout(renderAI, 300); }
  const u = e.target.closest('[data-aiuse]'); if (u) { await window.native.llmActive(u.dataset.aiuse); renderAI(); }
  const x = e.target.closest('[data-aidel]'); if (x) { await window.native.llmRemove(x.dataset.aidel); renderAI(); }
  const t = e.target.closest('#aiTest'); if (t) { $('#aiTestOut').textContent = 'Думаю…'; const t0 = performance.now(); try { const r = await ask({ system: systemFor(tutor, 'free'), history: [], text: 'Hello! How do I say «у меня болит голова» in English?' }); $('#aiTestOut').textContent = `${r.reply_en || ''} ${r.reply_ru ? '— ' + r.reply_ru : ''} (${GEM.lastRoute === 'offline' ? 'офлайн' : 'Gemini'}, ${((performance.now() - t0) / 1000).toFixed(1)} с)`; } catch (er) { $('#aiTestOut').textContent = 'Ошибка: ' + er.message; } }
});
refreshOffline().then(() => { if (OFF.installed) { window.native.llmWarm(); window.native.sttWarm(); } });
setTimeout(() => offerTeacherModel(S, toast).catch(() => {}), 6000);
// ---------- речевая лаборатория, план, карта ошибок, глубокие курсы ----------
function addXP(n) { if (S.award(n)) refreshHome(); }
function goSpeech(sub, snd, rhythm) { goSub = sub; if (snd) S.set('spSnd', snd); go('speech'); if (snd) setTimeout(() => document.querySelector(`[data-snd="${snd}"]`)?.click(), 30); }
// озвучить и дождаться конца (m — мужской голос учителя, f — женский)
async function sayWait(text, g = 'm') {
  const tok = ++sayTok; await sayWaitEn(text, g); await sayRu(text, tok);
}
async function sayWaitEn(text, g = 'm') {
  stopSpeech();
  const who = g === 'f' ? (tutor.group === 'f' ? tutor : TUTORS.find((t) => t.group === 'f')) : (tutor.group === 'm' ? tutor : TUTORS.find((t) => t.group === 'm'));
  try { if (await playClip(text, who)) return; } catch (e) { console.warn(e); }
  if (offlineReady()) { try { audioCtx = audioCtx || new AudioContext(); const r = await window.native.tts(text, S.get('kvoice_' + who.id, who.kvoice), 1); const b = audioCtx.createBuffer(1, r.audio.length, r.rate); b.copyToChannel(Float32Array.from(r.audio), 0); await playBuf(b, [], 1); playing = null; return; } catch (e) { console.warn(e); } }
  await new Promise((res) => { const u = new SpeechSynthesisUtterance(text); u.lang = 'en-US'; u.rate = 0.95; const v = pickVoice('en-US', who.voice); if (v) u.voice = v; u.onend = u.onerror = res; speechSynthesis.speak(u); });
}
const extraUnits = () => deepUnits();
const CTX2 = { openScenario: (id) => { selectScenario(id); tutorChat.topic = id; renderTopics(); go('tutor'); }, scenarios: () => SCENARIOS, aiOk: () => { GEM.key = S.get('gemini', ''); return GEM.ok(); }, beginTopic, pauseTutor, $, S, toast, esc, say, sayWait, GEM, ask, askJSON, addWords, addXP, dayDone: (k) => dayDone(k), go, goSpeech, tutor: () => tutor, extraUnits, startLesson, nextUnit, nextUnitInfo, learnStats, refreshHome: () => refreshHome(), openDeep, deepNext, openGrammar: (id) => { go('library'); setTimeout(() => { document.querySelector('[data-libtab="gram"]')?.click(); setTimeout(() => document.querySelector(`[data-gram="${id}"]`)?.click(), 30); }, 30); } };
initSpeech(CTX2); initPlan(CTX2); initStudioSettings(CTX2); initScenarioStudio(CTX2); initStudioProgress(CTX2); initStudioTools(Object.assign(CTX2, { lastReply: () => ({ en: tutorChat.lastReply || '', ru: tutorChat.lastRu || '' }), chatBusy: () => !!tutorChat.busy, offlineInstalled: () => OFF.installed, aiMode })); setMistakeHook((cat) => rememberWeak(S, cat)); initDeep(CTX2); setTimeout(renderDayPlan, 0);
function refreshDay() {
  const ni = nextUnitInfo(), u = ni.unit, st = learnStats(), x = dayXp(), lvl = effectiveLevel(S);
  $('#dayLesson').textContent = u ? `${u.e} ${u.t} · ${u.lvl}` : 'Уроки не найдены';
  $('#dayInfo').textContent = `Цель дня: ${x.shown} / ${x.goal} XP${x.over ? ' (всего сегодня ' + x.got + ')' : ''} · слов к повторению: ${st.due}`;
  $('#dayBar').style.width = x.pct + '%';
  $('#dayStart').onclick = () => { if (u) startLesson(u.id); };
  const note = $('#dayNote'), a1 = $('#dayA1'), a1u = a1Unit();
  if (note) { note.textContent = ni.fallback ? ni.note : `Ваш уровень: ${lvl}${u && u.lvl !== lvl ? '' : ' — урок подобран по маршруту'}. Прогресс сохраняется.`; }
  if (a1) { const show = !!a1u && lvl !== 'A1' && !(u && u.lvl === 'A1'); a1.hidden = !show; if (show) { a1.textContent = 'Начать с A1: ' + a1u.t; a1.onclick = () => startLesson(a1u.id); } }
  $('#dayReview').onclick = () => go('words');
}
refreshDay();
const _rh = refreshHome; refreshHome = () => { _rh(); refreshDay(); };
CTX2.refreshAll = () => { refreshHome(); renderDayPlan(); renderStudioProgress(); const v = document.querySelector('.view.active')?.dataset.view; if (v) onView(v); }; // после импорта/отмены: главная, план, прогресс, слова/уроки
initExtras({ S, $, toast });
go('home');
