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
fs.mkdirSync(path.join(A, 'src/main/java/android/print'), { recursive: true });
fs.copyFileSync(path.join(__dirname, 'android-extra/PdfExporter.java'), path.join(A, 'src/main/java/android/print/PdfExporter.java'));
fs.copyFileSync(path.join(__dirname, 'android-extra/debug.keystore'), path.join(A, 'debug.keystore'));
const g = path.join(A, 'build.gradle');
let b = fs.readFileSync(g, 'utf8');
const ver = require('../package.json').version, code = ver.split('.').reduce((a, x) => a * 100 + +x, 0);
b = b.replace(/versionCode \d+/, `versionCode ${code}`).replace(/versionName "[^"]*"/, `versionName "${ver}"`);
if (!b.includes('signingConfigs')) b = b.replace(/android\s*\{/, `android {\n    signingConfigs { debug { storeFile file('debug.keystore'); storePassword 'android'; keyAlias 'androiddebugkey'; keyPassword 'android' } }`);
b = b.replace(/buildTypes\s*\{/, 'buildTypes {\n        debug { signingConfig signingConfigs.debug }');
fs.writeFileSync(g, b);
console.log('android patched', ver, code);

// Распознавание речи: русский + английский в одной фразе, паузы подлиннее, сообщение об ошибке в JS
const sr = path.join(__dirname, 'node_modules/@capacitor-community/speech-recognition/android/src/main/java/com/getcapacitor/community/speechrecognition/SpeechRecognition.java');
let j = fs.readFileSync(sr, 'utf8');
if (!j.includes('EXTRA_ADDITIONAL_LANGUAGES')) {
  j = j.replace('intent.putExtra(RecognizerIntent.EXTRA_LANGUAGE, language);', `intent.putExtra(RecognizerIntent.EXTRA_LANGUAGE, language);
        intent.putExtra(RecognizerIntent.EXTRA_LANGUAGE_PREFERENCE, language);
        intent.putExtra("android.speech.extra.EXTRA_ADDITIONAL_LANGUAGES", language.startsWith("ru") ? new String[] { "en-US" } : new String[] { "ru-RU" });
        intent.putExtra(RecognizerIntent.EXTRA_SPEECH_INPUT_COMPLETE_SILENCE_LENGTH_MILLIS, 1800L);
        intent.putExtra(RecognizerIntent.EXTRA_SPEECH_INPUT_POSSIBLY_COMPLETE_SILENCE_LENGTH_MILLIS, 1500L);
        intent.putExtra(RecognizerIntent.EXTRA_SPEECH_INPUT_MINIMUM_LENGTH_MILLIS, 1500L);`);
  j = j.replace(/public void onError\(int error\) \{\s*SpeechRecognition\.this\.stopListening\(\);\s*String errorMssg = getErrorText\(error\);/, (x) => x + `
            JSObject er = new JSObject(); er.put("error", errorMssg); er.put("code", error);
            notifyListeners("recognitionError", er);`);
  j = j.replace('public void onRmsChanged(float rmsdB) {}', 'public void onRmsChanged(float rmsdB) { JSObject lv = new JSObject(); lv.put("rms", rmsdB); notifyListeners("rms", lv); }');
  fs.writeFileSync(sr, j);
  console.log('speech plugin patched', (j.match(/EXTRA_ADDITIONAL_LANGUAGES|recognitionError|"rms"/g) || []).length);
}
