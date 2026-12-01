// Собирает src/deep/index.js из всех файлов разделов src/deep/med*.js, psy*.js
const fs = require('fs'), path = require('path');
const dir = path.join(__dirname, '..', 'src', 'deep');
const files = fs.readdirSync(dir).filter((f) => /^(med|psy)\d+\.js$/.test(f)).sort();
const out = files.map((f, i) => `import s${i} from './${f}';`).join('\n') + `\nexport const SECTIONS = [${files.map((_, i) => 's' + i).join(', ')}];\n`;
fs.writeFileSync(path.join(dir, 'index.js'), '// автосборка: node tools/build-deep-index.js\n' + out);
console.log(files.length, 'sections');
