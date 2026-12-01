// Запуск после `npx cap add android`: права, печать, стабильная подпись.
const fs = require('fs'), path = require('path');
const A = path.join(__dirname, 'android', 'app');
const man = path.join(A, 'src/main/AndroidManifest.xml');
let m = fs.readFileSync(man, 'utf8');
for (const p of ['INTERNET', 'RECORD_AUDIO', 'MODIFY_AUDIO_SETTINGS', 'CAMERA'])
  if (!m.includes(`android.permission.${p}"`)) m = m.replace('</manifest>', `    <uses-permission android:name="android.permission.${p}" />\n</manifest>`);
m = m.replace('<application', '<application android:largeHeap="true"');
fs.writeFileSync(man, m);
fs.copyFileSync(path.join(__dirname, 'android-extra/MainActivity.java'), path.join(A, 'src/main/java/com/linguanova/app/MainActivity.java'));
fs.copyFileSync(path.join(__dirname, 'android-extra/debug.keystore'), path.join(A, 'debug.keystore'));
const g = path.join(A, 'build.gradle');
let b = fs.readFileSync(g, 'utf8');
const ver = require('../package.json').version, code = ver.split('.').reduce((a, x) => a * 100 + +x, 0);
b = b.replace(/versionCode \d+/, `versionCode ${code}`).replace(/versionName "[^"]*"/, `versionName "${ver}"`);
if (!b.includes('signingConfigs')) b = b.replace(/android\s*\{/, `android {\n    signingConfigs { debug { storeFile file('debug.keystore'); storePassword 'android'; keyAlias 'androiddebugkey'; keyPassword 'android' } }`);
b = b.replace(/buildTypes\s*\{/, 'buildTypes {\n        debug { signingConfig signingConfigs.debug }');
fs.writeFileSync(g, b);
console.log('android patched', ver, code);
