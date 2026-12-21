// UI 0.46: темы, интенсивность анимации, имя, разметка (статические проверки index.html / app.js / revolution.css; браузера нет).
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { THEMES, THEME_IDS, MOTIONS, resolveTheme, resolveMotion, cleanName, greetingText, NAME_MAX } from '../src/ui-settings.js';

const read = (f) => fs.readFileSync(new URL('../src/' + f, import.meta.url), 'utf8');
const html = read('index.html'), app = read('app.js'), rev = read('revolution.css');

// ---- темы: 12 шт., русские подписи, fallback и миграция ----
assert.equal(THEMES.length, 12);
assert.deepEqual(THEME_IDS.slice(0, 8), ['studio', 'amoled', 'neon', 'light', 'pastel', 'calm', 'cosmos', 'gold'], 'старые id и порядок сохранены');
assert.deepEqual(THEME_IDS.slice(8), ['midnight', 'ocean', 'orchid', 'sand']);
const label = Object.fromEntries(THEMES);
assert.deepEqual([label.studio, label.midnight, label.ocean, label.orchid, label.sand], ['Studio', 'Полночь', 'Океан', 'Орхидея', 'Песок']);
assert.equal(new Set(THEME_IDS).size, 12);
for (const old of ['studio', 'amoled', 'neon', 'light', 'pastel', 'calm', 'cosmos', 'gold']) assert.equal(resolveTheme(old), old, 'старая настройка сохраняется: ' + old);
for (const bad of [undefined, null, '', 'nope', 'SAND', 42, {}, [], '__proto__', 'constructor']) assert.equal(resolveTheme(bad), 'studio', 'fallback: ' + String(bad));
assert.match(app, /resolveTheme\(t\)/, 'applyTheme проверяет id');
for (const id of THEME_IDS) {
  assert.ok(rev.includes(`[data-theme-pick="${id}"]{--sample-a`), 'образец цвета в CSS: ' + id);
  if (['studio', 'midnight', 'ocean', 'orchid', 'sand'].includes(id)) assert.ok(rev.includes(`[data-theme="${id}"]{`), 'палитра: ' + id);
}
// кнопки схем: type=button, aria-pressed
assert.match(app, /const pr = \(on\) => `type="button" aria-pressed=/);
assert.match(app, /\$\('#themeList'\)\.innerHTML = THEMES\.map\(\(\[k, n\]\) => `<button \$\{pr\(k === th\)\}/);
assert.match(app, /\$\('#motionList'\)\.innerHTML = MOTIONS\.map/);

// ---- интенсивность анимации ----
assert.deepEqual(MOTIONS.map((m) => m[0]), ['full', 'low', 'off']);
assert.deepEqual(MOTIONS.map((m) => m[1]), ['Полная', 'Спокойная', 'Минимальная']);
for (const m of ['full', 'low', 'off']) { assert.equal(resolveMotion(m, false), m); assert.equal(resolveMotion(m, true), m, 'явный выбор уважается'); }
assert.equal(resolveMotion(undefined, false), 'full'); assert.equal(resolveMotion(undefined, true), 'low', 'prefers-reduced-motion без сохранённого выбора');
for (const bad of [null, '', 'max', 3, {}, 'toString']) assert.equal(resolveMotion(bad, false), 'full');
assert.match(html, /id="motionList"/);
assert.match(app, /document\.body\.dataset\.motion = m; S\.set\('motion', m\)/, 'хранится локально и в body.dataset.motion');
assert.match(app, /matchMedia\('\(prefers-reduced-motion: reduce\)'\)/);
assert.match(app, /applyMotion\(S\.get\('motion', null\)\)/);
// CSS: «off» не глушит всё подряд; функциональные индикаторы не в списках
assert.doesNotMatch(rev, /data-motion="off"\]\s*\*/, 'нет глобального * для off');
for (const line of rev.split('\n').filter((l) => /^body\[data-motion="(low|off)"\]/.test(l))) {
  assert.doesNotMatch(line, /\.mic|\.live-btn\.on|#toast|\.bar|canvas|holo|\.lvl-bar/, 'функциональное не отключается: ' + line.slice(0, 60));
}
assert.match(rev, /data-motion="off"\][^{]*\.btn:not\(\.live-btn\)/, 'индикатор живого режима исключён');
assert.match(rev, /prefers-reduced-motion:reduce/);
assert.match(rev, /data-motion="low"/);

// ---- имя ----
assert.equal(cleanName('  Анна  '), 'Анна'); assert.equal(cleanName('Анна-Мария   Иванова'), 'Анна-Мария Иванова');
assert.equal(cleanName('<img src=x onerror=alert(1)>'), 'img srcx onerroralert1'); assert.doesNotMatch(cleanName('<b>&"x"</b>'), /[<>&"]/);
assert.equal(cleanName("O'Neil"), "O'Neil"); assert.equal(cleanName(null), ''); assert.equal(cleanName({}), ''); assert.equal(cleanName('\u0000\u0007x\n'), 'x');
assert.equal(Array.from(cleanName('я'.repeat(100))).length, NAME_MAX); assert.ok(Array.from(cleanName('😀'.repeat(50) + 'a')).length <= NAME_MAX);
assert.equal(greetingText(9, ''), 'Доброе утро! Готов к практике?'); assert.equal(greetingText(14, undefined), 'Добрый день! Готов к практике?');
assert.equal(greetingText(20, null), 'Добрый вечер! Готов к практике?');
assert.equal(greetingText(14, 'Анна'), 'Добрый день, Анна! Готов к практике?');
assert.equal(greetingText(14, '<script>'), 'Добрый день, script! Готов к практике?');
assert.match(html, /id="userName"[^>]*maxlength="24"/);
assert.match(app, /\$\('#greet'\)\.textContent = greetingText\(/, 'textContent, не innerHTML');
assert.doesNotMatch(app, /userName[^;\n]*(ask\(|askJSON|buildSystemPrompt|liveSystem)/, 'имя не уходит в ИИ');
const aiFiles = ['tutor-memory.js', 'live.js', 'openai-live.js'].map(read).join('\n'); assert.doesNotMatch(aiFiles, /userName/);

// ---- разметка: дубли id, важные id, порядок CSS, сеть ----
const ids = [...html.matchAll(/\sid="([^"]+)"/g)].map((m) => m[1]);
const dup = ids.filter((x, i) => ids.indexOf(x) !== i); assert.deepEqual(dup, [], 'дубли id: ' + dup);
for (const id of ['nav', 'navSearch', 'navEmpty', 'navToggle', 'greet', 'today', 'streakChip', 'xpChip', 'dayLesson', 'dayInfo', 'dayBar', 'dayStart', 'dayReview', 'goalCard', 'wodCard', 'planHead', 'planToday', 'miniFace', 'miniOrb', 'modesRow', 'lvlBig', 'lvlText', 'planBox', 'makePlan',
  'faceStage', 'faceStatus', 'faceMic', 'faceHello', 'chatLog', 'chatText', 'chatSend', 'topicSearch', 'topicGroup', 'topicCurrent', 'topicCount', 'topicPick', 'tutorPick', 'tutorMemory', 'tutorStyle', 'tutorSummary', 'tutorReset',
  'liveProvider', 'voicePreset', 'gptVoiceRow', 'openaiLiveKey', 'gptVoice', 'liveModel', 'liveLatency', 'avatarPick', 'emoPick', 'orbStage', 'orbMic', 'orbHello',
  'themeList', 'avatarList', 'animList', 'motionList', 'goalList', 'langList', 'userName', 'gemKey', 'saveKey', 'altKey', 'voiceRows', 'autoListen']) assert.ok(ids.includes(id), 'нет id ' + id);
for (const v of ['home', 'tutor', 'nova', 'test', 'lessons', 'lesson', 'words', 'video', 'reading', 'print', 'speech', 'weak', 'deep', 'library', 'games', 'courses', 'progress', 'settings']) assert.ok(html.includes(`data-view="${v}"`), 'нет раздела ' + v);
for (const g of ['tutor', 'speech', 'words', 'weak']) assert.match(html, new RegExp(`<button type="button" class="g home-shortcut" data-go="${g}">`));
assert.ok(html.indexOf('href="styles.css"') > 0 && html.indexOf('href="styles.css"') < html.indexOf('href="revolution.css"'), 'revolution.css после styles.css');
assert.match(app, /document\.querySelectorAll\('\.home-symbol\[data-ico\]'\)[^\n]*svg\(I\[/, 'иконки через существующий svg(I[...])');
assert.doesNotMatch(rev, /@import|@font-face|url\(\s*['"]?https?:|\/\/[a-z0-9.-]+\.[a-z]{2,}\//i, 'revolution.css без сети/шрифтов/ассетов');
assert.doesNotMatch(html, /<link[^>]+href="https?:/); 

// ---- учитель: порядок и сохранность элементов ----
const at = (s) => html.indexOf(s);
assert.ok(at('id="faceMic"') < at('id="chatLog"') && at('id="chatLog"') < at('id="chatText"') && at('id="chatText"') < at('id="chatSend"'), 'голос и чат первыми');
assert.ok(at('id="chatSend"') < at('id="topicPick"') && at('id="topicPick"') < at('id="liveParams"'), 'тема видима, параметры ниже');
assert.ok(at('id="faceMic"') < at('id="faceHello"') && at('id="liveModel"') < at('id="chatLog"'), 'метрики рядом с активным разговором');
const fold = (id) => { const i = at(`id="${id}"`), j = html.indexOf('</details>', i); return html.slice(i, j); };
for (const id of ['liveProvider', 'voicePreset', 'gptVoiceRow', 'openaiLiveKey', 'gptVoice']) assert.ok(fold('liveParams').includes(`id="${id}"`), id + ' в «Параметрах разговора» (остаётся в DOM)');
for (const id of ['tutorMemory', 'tutorStyle', 'tutorSummary', 'tutorReset']) assert.ok(fold('tutorProfileFold').includes(`id="${id}"`));
for (const id of ['avatarPick', 'emoPick']) assert.ok(fold('avatarFold').includes(`id="${id}"`));
assert.ok(!fold('liveParams').includes('id="liveModel"') && !fold('liveParams').includes('id="liveLatency"'), 'метрики вне свёрнутого блока');
assert.match(app, /liveBtn|insertAdjacentElement\('afterend', b\)/); assert.match(app, /mk\(tutorChat, \$\('#faceHello'\)\)/, 'liveButtons вставляет после faceHello');
assert.match(app, /if\(!\$\('#gptVoiceRow'\)\.hidden\)\{const f=\$\('#liveParams'\);if\(f\)f\.open=true;\}/, 'ключ OpenAI раскрывает блок');
assert.doesNotMatch(html, /id="faceStage"[^>]*style=/, 'размер сцены в CSS, не inline');
// учитель: мобильная плавающая фигура не затронута
assert.doesNotMatch(rev.replace(/\.view\[data-view="tutor"\][^}]*}/g, ''), /\.m-float\s*{/);
// навигация
assert.match(app, /aria-current/); assert.match(app, /e\.key\.toLowerCase\(\) === 'k'/); assert.match(app, /setNavCompact\(false\)/);
assert.match(html, /<button type="button" class="btn nav-toggle" id="navToggle" aria-expanded="false" aria-controls="nav">Разделы<\/button>/);
for (const sel of ['.m-top', '.m-scrim', '.nav-open']) assert.ok(!rev.includes(sel + '{'), 'CSS не переопределяет ' + sel);
console.log('UI settings tests passed');
