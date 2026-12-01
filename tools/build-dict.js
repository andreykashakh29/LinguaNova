// Собирает data/dict.json.gz из словаря Мюллера (Mueller English-Russian, GPL)
// node tools/build-dict.js mueller-base
const fs = require('fs'), zlib = require('zlib');
const src = fs.readFileSync(process.argv[2], 'utf8').split(/^_____\s*$/m);
const MAP = { A: 'ʌ', 'Э': 'æ', 'З': 'ð', 'з': 'ʒ', 'Ф': 'θ', N: 'ŋ', I: 'ɪ', O: 'ɔ', 'э': 'ə', S: 'ʃ', E: 'ɛ', "'": 'ˈ', ',': 'ˌ' };
const ipa = (t) => [...t].map((c) => MAP[c] || c).join('');
const out = [];
for (const block of src) {
  const lines = block.replace(/\r/g, '').split('\n');
  while (lines.length && !lines[0].trim()) lines.shift();
  if (!lines.length) continue;
  const w = lines.shift().trim(); if (!w || w.length > 60) continue;
  let body = lines.join('\n').replace(/[ \t]+/g, ' ');
  let t = ''; body = body.replace(/\[([^\]]{1,60})\]/, (m, x) => { if (!t && /[a-zэЭзЗФ:']/.test(x)) { t = ipa(x); return ''; } return m; });
  body = body.replace(/_([а-яёa-z]+\.)/gi, '$1').replace(/\n\s*\n/g, '\n').replace(/\n /g, '\n').trim();
  // короткий перевод: первые русские значения
  const ru = [];
  const logical = [];
  for (const l of body.split('\n')) { if (!logical.length || /^(\d+[.)]|[а-я]\)|\*\)|I+V?\s*$|V\s*$)/.test(l.trim())) logical.push(l); else logical[logical.length - 1] += ' ' + l; }
  body = logical.join('\n');
  for (const l of logical) {
    if (/^\*\)/.test(l.trim())) continue;
    const m = l.split(';')[0].replace(/^\s*(\d+[.)]|[а-я]\)|\*\))\s*/, '').replace(/\([^)]*\)/g, '').replace(/^(\s*([a-z]+\.|разг\.|амер\.|уст\.|мед\.|сокр\.)\s*)+/i, '');
    const p = m.split(/;|,/).map((x) => x.trim()).filter((x) => /^[а-яё][а-яё\- ]*$/i.test(x) && x.length < 30);
    for (const x of p) if (!ru.includes(x)) ru.push(x);
    if (ru.length >= 4) break;
  }
  out.push([w, t, ru.slice(0, 4).join(', '), body.slice(0, 1500)]);
}
fs.mkdirSync('data', { recursive: true });
fs.writeFileSync('data/dict.json.gz', zlib.gzipSync(JSON.stringify(out), { level: 9 }));
console.log('entries', out.length, 'gz', fs.statSync('data/dict.json.gz').size);
for (const w of ['doctor', 'headache', 'run', 'anxiety', 'cat', 'thing']) console.log(JSON.stringify(out.find((x) => x[0] === w)).slice(0, 300));
