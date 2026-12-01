// Сборка веб-части для Android: копирует ../src в www, подключает мост (shim) и мобильные стили.
const fs = require('fs'), path = require('path'), esbuild = require('esbuild');
const R = (...p) => path.join(__dirname, ...p), www = R('www');
fs.rmSync(www, { recursive: true, force: true });
fs.cpSync(R('..', 'src'), www, { recursive: true });

// данные офлайн-словаря (.gz → .bin, чтобы WebView не распаковывал их сам)
fs.mkdirSync(path.join(www, 'data'), { recursive: true });
for (const [a, b] of [['dict.json.gz', 'dict.bin'], ['phrases.tsv.gz', 'phrases.bin']]) {
  const f = R('..', 'data', a); if (fs.existsSync(f)) fs.copyFileSync(f, path.join(www, 'data', b)); else console.warn('нет', a);
}

// wasm для офлайн-ИИ и распознавания речи
const nm = R('node_modules');
fs.mkdirSync(path.join(www, 'vendor', 'wllama'), { recursive: true });
fs.copyFileSync(path.join(nm, '@wllama/wllama/esm/wasm/wllama.wasm'), path.join(www, 'vendor/wllama/wllama.wasm'));
fs.mkdirSync(path.join(www, 'vendor', 'ort'), { recursive: true });
const ortDir = fs.existsSync(path.join(nm, 'onnxruntime-web/dist')) ? path.join(nm, 'onnxruntime-web/dist') : path.join(nm, '@huggingface/transformers/node_modules/onnxruntime-web/dist');
for (const f of fs.readdirSync(ortDir)) if (/^ort-wasm-simd-threaded(\.jsep)?\.(mjs|wasm)$/.test(f)) fs.copyFileSync(path.join(ortDir, f), path.join(www, 'vendor/ort', f));

esbuild.buildSync({
  entryPoints: [R('shim.js')], bundle: true, format: 'iife', target: 'chrome100', minify: true,
  outfile: path.join(www, 'mobile.js'), external: ['fs', 'path', 'zlib', 'onnxruntime-node', 'sharp'],
  define: { 'process.env.NODE_ENV': '"production"' }, logLevel: 'warning', loader: { '.wasm': 'file' }
});
fs.copyFileSync(R('mobile.css'), path.join(www, 'mobile.css'));

// тексты, специфичные для Windows → для телефона
const patch = (file, pairs) => { const f = path.join(www, file); let t = fs.readFileSync(f, 'utf8'); for (const [a, b] of pairs) { if (!t.includes(a)) console.warn('не найдено в', file, ':', a.slice(0, 50)); t = t.split(a).join(b); } fs.writeFileSync(f, t); };
patch('app.js', [
  ["['offline', 'Только офлайн-нейроголоса'], ", ''],
  ['Голос Windows', 'Голос телефона'], ['голос Windows', 'голос телефона'],
  ["'Офлайн-голоса работают в установленной программе (.exe).'", "'Без интернета говорит системный голос Android. Лучший голос: Настройки телефона → Синтез речи → Google, английский (США), скачать голосовые данные.'"]
]);

// index.html: viewport, CSP для wasm/воркеров/загрузки моделей, мост до app.js
const ix = path.join(www, 'index.html');
let h = fs.readFileSync(ix, 'utf8');
h = h.replace(/<meta http-equiv="Content-Security-Policy"[^>]*>/, `<meta http-equiv="Content-Security-Policy" content="default-src 'self'; script-src 'self' 'wasm-unsafe-eval' blob:; worker-src 'self' blob:; style-src 'self' 'unsafe-inline'; img-src 'self' data: blob: https:; connect-src 'self' https: data: blob:; media-src 'self' blob: mediastream: data:; frame-src https://www.youtube-nocookie.com https://www.youtube.com">`);
h = h.replace('<meta charset="utf-8">', '<meta charset="utf-8">\n<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">\n<meta name="theme-color" content="#0b1020">');
h = h.replace('<link rel="stylesheet" href="styles.css">', '<link rel="stylesheet" href="styles.css">\n<link rel="stylesheet" href="mobile.css">\n<script src="mobile.js"></script>');
fs.writeFileSync(ix, h);
const size = (d) => fs.readdirSync(d, { withFileTypes: true }).reduce((s, e) => s + (e.isDirectory() ? size(path.join(d, e.name)) : fs.statSync(path.join(d, e.name)).size), 0);
console.log('www готов:', (size(www) / 1e6).toFixed(1), 'МБ');
