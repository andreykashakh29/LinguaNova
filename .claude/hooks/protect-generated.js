// PreToolUse: не даёт править сгенерированные папки — они перезаписываются при сборке.
const path = require('path');
let raw = '';
process.stdin.on('data', (c) => (raw += c));
process.stdin.on('end', () => {
  let input;
  try { input = JSON.parse(raw); } catch { process.exit(0); }
  const file = input?.tool_input?.file_path;
  if (!file) process.exit(0);
  const root = process.env.CLAUDE_PROJECT_DIR || input.cwd || process.cwd();
  const rel = path.relative(root, path.resolve(root, file)).split(path.sep).join('/');
  const blocked = [
    ['mobile/www/', 'mobile/www is generated from src/ by mobile/build.js — edit the file in src/ instead.'],
    ['mobile/android/', 'mobile/android is recreated by build-local.bat (cap add android) — change mobile/android-patch.js or mobile/android-extra/ instead.'],
    ['dist/', 'dist/ is electron-builder output — do not edit it.'],
  ];
  for (const [prefix, why] of blocked) {
    if (rel.startsWith(prefix)) {
      process.stderr.write(`Blocked edit to ${rel}: ${why}`);
      process.exit(2);
    }
  }
  process.exit(0);
});
