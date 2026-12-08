// PostToolUse: проверка синтаксиса .js после правки; для src/app.js — ещё и проверка патчей мобильной сборки.
const path = require('path');
const { spawnSync } = require('child_process');
let raw = '';
process.stdin.on('data', (c) => (raw += c));
process.stdin.on('end', () => {
  let input;
  try { input = JSON.parse(raw); } catch { process.exit(0); }
  const file = input?.tool_input?.file_path;
  if (!file || !/\.(c|m)?js$/i.test(file)) process.exit(0);
  const root = process.env.CLAUDE_PROJECT_DIR || input.cwd || process.cwd();
  const abs = path.resolve(root, file);
  const rel = path.relative(root, abs).split(path.sep).join('/');
  if (rel.startsWith('node_modules/') || rel.includes('/node_modules/')) process.exit(0);

  const problems = [];
  const chk = spawnSync(process.execPath, ['--check', abs], { encoding: 'utf8' });
  if (chk.status !== 0) problems.push(`Syntax error in ${rel}:\n${(chk.stderr || '').trim()}`);

  // mobile/build.js переписывает текст в app.js; если строки не нашлись — Android-версия тихо сломана.
  const mobile = path.join(root, 'mobile');
  if (chk.status === 0 && (rel === 'src/app.js' || rel === 'mobile/build.js')) {
    const b = spawnSync(process.execPath, ['build.js'], { cwd: mobile, encoding: 'utf8', timeout: 90000 });
    const out = `${b.stdout || ''}\n${b.stderr || ''}`;
    const missing = out.split('\n').filter((l) => l.includes('не найдено в'));
    if (missing.length) problems.push(`mobile/build.js could not apply these patches (text not found in src/app.js), so the Android build will differ:\n${missing.join('\n')}`);
    else if (b.status !== 0) problems.push(`mobile/build.js failed:\n${out.trim().slice(-1500)}`);
  }

  if (problems.length) {
    process.stderr.write(problems.join('\n\n'));
    process.exit(2);
  }
  process.exit(0);
});
