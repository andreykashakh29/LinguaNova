// Офлайн-база английского: словарь Мюллера (~50 тыс. статей) и фразы с переводом (Tatoeba)
let fs, path, zlib; const req = () => { fs = fs || require('fs'); path = path || require('path'); zlib = zlib || require('zlib'); };
let dict = null, index = null, phrases = null; const freq = new Map();
// частотность для сортировки: самые употребительные слова английского (если нет базы фраз)
const COMMON = 'the be to of and a in that have i it for not on with he as you do at this but his by from they we say her she or an will my one all would there their what so up out if about who get which go me when make can like time no just him know take people into year your good some could them see other than then now look only come its over think also back after use two how our work first well way even new want because any these give day most us head pain doctor ache hurt help need eat drink sleep house city money friend family child mother father love life world hand eye water food car street hotel airport ticket room price bill shop'.split(' ');
COMMON.forEach((w) => freq.set(w, 300));
function dataDir(app) { req(); return app && app.isPackaged ? path.join(process.resourcesPath, 'data') : path.join(__dirname, 'data'); }
function load(app) {
  if (dict) return;
  req();
  dict = []; index = new Map(); phrases = [];
  try { dict = JSON.parse(zlib.gunzipSync(fs.readFileSync(path.join(dataDir(app), 'dict.json.gz'))).toString('utf8')); } catch (e) { console.warn('dict', e.message); }
  dict.forEach((d, i) => { const k = d[0].toLowerCase(); if (!index.has(k)) index.set(k, i); });
  try {
    const t = zlib.gunzipSync(fs.readFileSync(path.join(dataDir(app), 'phrases.tsv.gz'))).toString('utf8');
    for (const l of t.split('\n')) { const [en, ru] = l.split('\t'); if (en && ru) phrases.push([en, ru, en.toLowerCase(), ru.toLowerCase()]); }
    for (const p of phrases) for (const w of p[2].match(/[a-z']+/g) || []) freq.set(w, (freq.get(w) || 0) + 1);
  } catch (e) { console.warn('phrases', e.message); }
}
const IRR = { went: 'go', gone: 'go', was: 'be', were: 'be', been: 'be', is: 'be', am: 'be', are: 'be', had: 'have', has: 'have', did: 'do', does: 'do', done: 'do', made: 'make', said: 'say', took: 'take', taken: 'take', saw: 'see', seen: 'see', came: 'come', got: 'get', gave: 'give', given: 'give', knew: 'know', known: 'know', thought: 'think', told: 'tell', felt: 'feel', left: 'leave', bought: 'buy', brought: 'bring', ate: 'eat', eaten: 'eat', drank: 'drink', wrote: 'write', written: 'write', spoke: 'speak', spoken: 'speak', children: 'child', men: 'man', women: 'woman', feet: 'foot', teeth: 'tooth', mice: 'mouse', people: 'person', better: 'good', best: 'good', worse: 'bad', worst: 'bad', slept: 'sleep', met: 'meet', found: 'find', ran: 'run', began: 'begin', began_: 'begin', sat: 'sit', stood: 'stand', heard: 'hear', paid: 'pay', sent: 'send', spent: 'spend', lost: 'lose', kept: 'keep', meant: 'mean', taught: 'teach', caught: 'catch', fell: 'fall', fallen: 'fall', broke: 'break', broken: 'break', chose: 'choose', drove: 'drive', flew: 'fly', forgot: 'forget', hurt: 'hurt' };
function lemma(w) {
  w = w.toLowerCase().replace(/[^a-z'\- ]/g, '').trim(); if (!w) return [];
  const c = [w]; if (IRR[w]) c.push(IRR[w]);
  if (w.endsWith('ies')) c.push(w.slice(0, -3) + 'y');
  if (w.endsWith('es')) c.push(w.slice(0, -2));
  if (w.endsWith('s')) c.push(w.slice(0, -1));
  if (w.endsWith('ied')) c.push(w.slice(0, -3) + 'y');
  if (w.endsWith('ed')) { c.push(w.slice(0, -2), w.slice(0, -1)); if (/(.)\1ed$/.test(w)) c.push(w.slice(0, -3)); }
  if (w.endsWith('ing')) { c.push(w.slice(0, -3), w.slice(0, -3) + 'e'); if (/(.)\1ing$/.test(w)) c.push(w.slice(0, -4)); }
  if (w.endsWith('er')) c.push(w.slice(0, -2), w.slice(0, -1)); if (w.endsWith('est')) c.push(w.slice(0, -3));
  if (w.endsWith('ly')) c.push(w.slice(0, -2));
  return c;
}
const entry = (i, full) => { const d = dict[i]; return full ? { en: d[0], ipa: d[1], ru: d[2], full: d[3] } : { en: d[0], ipa: d[1], ru: d[2] }; };
function word(app, w, full = true) {
  load(app);
  let first = null;
  for (const k of lemma(w)) if (index.has(k)) { const e = { ...entry(index.get(k), full), base: k }; if (e.ru) return first ? { ...e, form: first.en, formNote: first.full } : e; first = first || e; }
  return first;
}
function search(app, q, limit = 30) {
  load(app); q = String(q || '').trim().toLowerCase(); if (!q) return [];
  const res = [];
  if (/[а-яё]/.test(q)) { // русский → английский
    const re = new RegExp('(^|[ ,])' + q.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'));
    for (let i = 0; i < dict.length && i < dict.length; i++) if (re.test(dict[i][2])) res.push(i);
    const sc = (i) => { const g = dict[i][2].split(', '); let pos = g.findIndex((x) => x === q || x.startsWith(q + ' ') || x.endsWith(' ' + q)); const exact = pos >= 0; if (!exact) pos = g.findIndex((x) => x.startsWith(q)); return (pos < 0 ? 5 : pos) * 1.5 + (exact ? 0 : 6) + (g[pos] === q ? -2 : 0) - Math.log10((freq.get(dict[i][0].toLowerCase()) || 0) + 1) * 2 + (/[ \-]/.test(dict[i][0]) ? 2 : 0); };
    res.sort((a, b) => sc(a) - sc(b));
    return res.slice(0, limit).map((i) => entry(i));
  }
  const ex = word(app, q, false); if (ex) res.push(index.get(ex.base));
  for (let i = 0; i < dict.length && res.length < limit; i++) if (dict[i][0].toLowerCase().startsWith(q) && !res.includes(i)) res.push(i);
  return res.slice(0, limit).map((i) => entry(i));
}
function findPhrases(app, q, limit = 20) {
  load(app); q = String(q || '').toLowerCase().trim(); if (!q || !phrases.length) return [];
  const ru = /[а-яё]/.test(q), words = q.split(/\s+/).filter(Boolean), out = [];
  for (const p of phrases) { const h = ru ? p[3] : p[2]; if (words.every((w) => h.includes(w))) { out.push([p[0], p[1]]); if (out.length >= limit * 4) break; } }
  return out.sort((a, b) => a[0].length - b[0].length).slice(0, limit);
}
// Контекст для офлайн-ИИ: статьи из словаря на слова вопроса + примеры фраз
function context(app, text) {
  load(app);
  const words = [...new Set(String(text || '').toLowerCase().match(/[a-z']{3,}|[а-яё]{4,}/g) || [])].slice(0, 12);
  const STOP = new Set(['the', 'and', 'you', 'your', 'are', 'what', 'how', 'this', 'that', 'with', 'have', 'for', 'can', 'not', 'but', 'was', 'its', "it's", "i'm", 'about', 'from', 'they', 'there', 'would', 'could', 'like', 'just', 'что', 'как', 'это', 'меня', 'тебя', 'когда', 'чтобы', 'english', 'английски', 'английском', 'слово', 'скажи', 'сказать', 'переводится', 'перевод']);
  const lines = [];
  for (const w of words) {
    if (STOP.has(w)) continue;
    if (/[а-яё]/.test(w)) { const r = search(app, w.length > 5 ? w.slice(0, -1) : w, 3); if (r.length) lines.push(`${w} → ${r.map((x) => x.en).join(', ')}`); }
    else { const e = word(app, w, false); if (e && e.ru) lines.push(`${e.en} [${e.ipa}] — ${e.ru}`); }
    if (lines.length >= 8) break;
  }
  const ph = words.length ? findPhrases(app, words.filter((w) => !STOP.has(w)).slice(0, 2).join(' '), 3) : [];
  return { words: lines, phrases: ph };
}
function stats(app) { load(app); return { words: dict.length, phrases: phrases.length }; }
// для мобильной версии: данные загружаются заранее (fetch + распаковка), без fs
function setData(d, phrasesTsv) {
  dict = d || []; index = new Map(); phrases = [];
  dict.forEach((x, i) => { const k = x[0].toLowerCase(); if (!index.has(k)) index.set(k, i); });
  for (const l of String(phrasesTsv || '').split('\n')) { const [en, ru] = l.split('\t'); if (en && ru) phrases.push([en, ru, en.toLowerCase(), ru.toLowerCase()]); }
  for (const p of phrases) for (const w of p[2].match(/[a-z']+/g) || []) freq.set(w, (freq.get(w) || 0) + 1);
}
module.exports = { word, search, findPhrases, context, stats, setData };
