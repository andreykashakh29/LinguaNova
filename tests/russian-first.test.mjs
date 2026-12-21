// Russian-first ("mix") vs English-only vs Russian: prompts, live prompt and the spoken order must agree.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { buildSystemPrompt, buildTutorInstruction, replyPlan, tutorInstruction } from '../src/tutor-memory.js';

const P = (o) => buildSystemPrompt({ persona: 'You are Alex.', topicText: 'airport check-in', level: 'A2', ...o });

// ---- text prompt ----
const mixT = P({ lang: 'mix', mode: 'text' });
assert.match(mixT, /RUSSIAN FIRST/);
assert.match(mixT, /Whether the student spoke Russian or English/, 'Russian first regardless of the input language');
assert.match(mixT, /one short correction or grammar rule in Russian/);
assert.match(mixT, /exactly one short English practice question/);
assert.match(mixT, /never transliteration/i);
assert.match(mixT, /Never start in English/);
assert.ok(mixT.indexOf('"reply_ru"') < mixT.indexOf('"reply_en"'), 'JSON key order: Russian field comes first, so it can be voiced first');
assert.doesNotMatch(mixT, /Speak English, but give the Russian translation/, 'old English-first rule removed');
assert.doesNotMatch(mixT, /reply_en = that English phrase/, 'legacy "student spoke Russian" branch removed from mix');
assert.doesNotMatch(mixT, /Russian translation of reply_en/, 'reply_ru is the Russian answer, not a translation');
// ---- live prompt (same order, no JSON) ----
const mixL = P({ lang: 'mix', mode: 'live' });
assert.match(mixL, /RUSSIAN FIRST/); assert.match(mixL, /Russian first, then the English phrase/);
assert.doesNotMatch(mixL, /Return ONLY this JSON/); assert.doesNotMatch(mixL, /reply_ru/);
assert.match(mixL, /1-2 short sentences of Russian/); assert.match(mixL, /one short question at a time/);
for (const t of [mixT, mixL]) { assert.doesNotMatch(t, /default.*speak English/i); assert.match(t, /Level A2/); assert.match(t, /Never claim an exact pronunciation score/); assert.match(t, /never from the transcript alone/); }
// the instruction builder agrees with both prompts
assert.ok(mixT.includes(buildTutorInstruction({ level: 'A2', lang: 'mix', style: 'balanced', mode: 'text' })));
assert.ok(mixL.includes(buildTutorInstruction({ level: 'A2', lang: 'mix', style: 'balanced', mode: 'live' })));
// existing profile without any "lang" value behaves as mix (default), no reset needed
assert.equal(P({ mode: 'text' }), mixT); assert.equal(P({ lang: 'weird', mode: 'text' }), mixT);
{ const st = { get: (k, v) => ({ level: 'A1-A2' })[k] ?? v }; assert.match(tutorInstruction(st), /RUSSIAN FIRST/); }

// ---- English only: no Russian anywhere in the speaking rules ----
const enT = P({ lang: 'en', mode: 'text' }), enL = P({ lang: 'en', mode: 'live' });
for (const t of [enT, enL]) { assert.doesNotMatch(t, /RUSSIAN FIRST/); assert.match(t, /English only/); assert.doesNotMatch(t, /natural Russian in reply_ru/); assert.doesNotMatch(t, /«По-английски/); }
assert.match(enT, /Never use Russian words/); assert.match(enT, /"reply_ru":""/); assert.match(enL, /Speak only English/);
assert.doesNotMatch(enT, /Explain the reason briefly in Russian/);
assert.match(P({ lang: 'en', mode: 'text', style: 'strict' }), /do not use Russian/);
// ---- Russian-only keeps the old behaviour ----
const ruT = P({ lang: 'ru', mode: 'text' });
assert.match(ruT, /Language setting allows Russian: explain in Russian/); assert.match(ruT, /«По-английски: …»/); assert.doesNotMatch(ruT, /RUSSIAN FIRST/);
assert.ok(ruT.indexOf('"reply_en"') < ruT.indexOf('"reply_ru"'));
// ---- persona / level / style / memory preserved ----
assert.ok(P({ lang: 'mix' }).startsWith('You are Alex.'));
assert.match(P({ lang: 'mix', level: 'B2' }), /Level B2/);
assert.match(P({ lang: 'mix', style: 'strict' }), /Style: strict[\s\S]*Explain the reason briefly in Russian/);
assert.match(P({ lang: 'mix', style: 'gentle' }), /Style: gentle/);
assert.doesNotMatch(P({ lang: 'mix', focus: [] }), /recurring/); assert.match(P({ lang: 'mix', focus: ['articles'] }), /recurring error categories[^.]*articles/);
assert.doesNotMatch(P({ lang: 'mix', focus: ['hack'] }), /hack/);

// ---- spoken order (replyPlan) ----
const RU = 'Хорошо! Скажи так: «I would like a ticket». Вместо «I want» лучше «I would like».', EN = 'I would like a ticket, please. What ticket do you need?';
let plan = replyPlan({ lang: 'mix', r: { student_lang: 'en', reply_ru: RU, reply_en: EN }, heard: 'I want ticket' });
assert.deepEqual(plan.steps.map((s) => s.lang), ['ru', 'en'], 'mix: Russian voice first, English second, whatever the student spoke');
assert.equal(plan.ruFirst, true);
plan = replyPlan({ lang: 'mix', r: { student_lang: 'ru', reply_ru: RU, reply_en: EN }, heard: 'Хочу билет' });
assert.deepEqual(plan.steps.map((s) => s.lang), ['ru', 'en']);
plan = replyPlan({ lang: 'mix', r: { reply_ru: RU + ' По-английски: I want a ticket.', reply_en: EN } });
assert.equal(plan.steps[0].text, RU, 'legacy "По-английски" tail is not read in Russian');
assert.deepEqual(replyPlan({ lang: 'mix', r: { reply_ru: '', reply_en: EN } }).steps, [{ lang: 'en', text: EN }], 'no Russian content: just English');
assert.deepEqual(replyPlan({ lang: 'mix', r: { reply_ru: 'Повторите, пожалуйста.' } }).steps, [{ lang: 'ru', text: 'Повторите, пожалуйста.' }], 'fallback message is spoken');
assert.deepEqual(replyPlan({ lang: 'mix', r: { reply_ru: 'Where is the airport?', reply_en: EN } }).steps.map((s) => s.lang), ['en'], 'English text in the Russian field is never voiced by a Russian voice');
assert.deepEqual(replyPlan({ lang: 'mix', r: { reply_ru: EN, reply_en: EN.toUpperCase() } }).steps.length, 1, 'no duplicates');
assert.deepEqual(replyPlan({ lang: 'mix', r: { reply_ru: RU, reply_en: EN }, noListen: true }).steps, [], 'noListen: nothing is spoken');
assert.deepEqual(replyPlan({ lang: 'mix', r: {} }).steps, []);
// English only: never a Russian step, even if the model returned Russian text
plan = replyPlan({ lang: 'en', r: { student_lang: 'ru', reply_ru: RU, reply_en: EN }, heard: 'Хочу билет' });
assert.deepEqual(plan.steps, [{ lang: 'en', text: EN }]); assert.equal(plan.ruFirst, false);
assert.deepEqual(replyPlan({ lang: 'en', r: { reply_ru: RU } }).steps, [], 'English-only with only a Russian reply stays silent');
assert.deepEqual(replyPlan({ lang: 'en', r: { reply_en: EN }, noListen: true }).steps, []);
// Russian-only keeps the legacy order
assert.deepEqual(replyPlan({ lang: 'ru', r: { student_lang: 'ru', reply_ru: RU, reply_en: EN } }).steps.map((s) => s.lang), ['ru', 'en']);
assert.deepEqual(replyPlan({ lang: 'ru', r: { student_lang: 'en', reply_ru: RU, reply_en: EN }, heard: 'hello there' }).steps.map((s) => s.lang), ['en']);
assert.deepEqual(replyPlan({ lang: 'ru', r: { reply_ru: RU, reply_en: EN }, heard: 'Хочу билет' }).steps.map((s) => s.lang), ['ru', 'en']);
// unknown language value behaves as mix (default profile)
assert.deepEqual(replyPlan({ lang: undefined, r: { reply_ru: RU, reply_en: EN } }).steps.map((s) => s.lang), ['ru', 'en']);

// ---- app.js wiring (static: app.js needs a browser) ----
const app = fs.readFileSync(new URL('../src/app.js', import.meta.url), 'utf8');
assert.doesNotMatch(app, /LANG_RULE/, 'old conflicting language rules removed');
assert.doesNotMatch(app, /Speak English, but give the Russian/);
assert.match(app, /buildSystemPrompt\(\{[^}]*mode: 'text'/); assert.match(app, /buildSystemPrompt\(\{[^}]*mode: 'live'/);
assert.match(app, /replyPlan\(\{ lang, r, heard, noListen: modes\(\)\.noListen \}\)/);
assert.match(app, /for \(; i < plan\.steps\.length && my === cancelSeq; i\+\+\)/, 'ordered steps stop on cancel');
assert.match(app, /st\.lang === 'ru'\) await speakRu\(/);
assert.match(app, /async function speakRu\(ru, targets, sel, who\) \{\s*if \(modes\(\)\.noListen\) return;/);
assert.match(app, /earlyStep\(f, \{ lang, audio: !!input\.audio, lastSpoken: chat\.lastSpoken, noListen: modes\(\)\.noListen \}\)/);
assert.doesNotMatch(app, /h\.react \? h\.setEmotion\('neutral'\) : h\.setMode\('idle'\)/);
assert.match(app, /chat\.history\.length > 20/, 'history bounded');
assert.match(app, /my === cancelSeq && chat\.auto && S\.get\('autoListen'/, 'cancel suppresses auto-listen');
// early voice never starts before Russian in mix: the only early English path is earlyStep (tested) and the old reply_en early-speak is gone
assert.doesNotMatch(app, /chat\.earlyText/);
// no paid background prewarm: Gemini cachedTts is not called from the streaming handler
const partial = app.slice(app.indexOf('const onPartial'), app.indexOf('const r = await ask('));
assert.doesNotMatch(partial, /cachedTts/);
console.log('Russian-first tests passed');
