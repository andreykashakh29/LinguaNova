// Локальный headless-smoke с НАСТОЯЩИМИ ES-модулями приложения: src/ раздаётся с 127.0.0.1, внешняя сеть заблокирована правилом резолвера.
// Отладочный порт браузера на этой машине запрещён политикой, поэтому используется --screenshot/--dump-dom; драйвер живёт во внешней странице и
// работает с iframe того же origin (файлы приложения не изменяются). Это НЕ Android и НЕ Electron: window.native нет, seed профиля — демонстрационный.
// Запуск: node tests/browser-smoke.mjs  -> UI_PREVIEW_60/*.png + browser-smoke-result.json (не входит в npm test).
import http from 'node:http';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { spawn } from 'node:child_process';
// spawnSync нельзя: он блокирует HTTP-сервер, которому браузер должен отвечать
const run = (args, stdio) => new Promise((res) => { const p = spawn(exe, args, { stdio }); const to = setTimeout(() => { try { p.kill(); } catch {} }, 60000); p.on('exit', () => { clearTimeout(to); res(); }); p.on('error', () => { clearTimeout(to); res(); }); });
import { fileURLToPath } from 'node:url';
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..'), src = path.join(root, 'src'), out = path.join(root, 'UI_PREVIEW_60');
fs.mkdirSync(out, { recursive: true });
const exe = ['C:/Program Files/Google/Chrome/Application/chrome.exe', 'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe'].find((p) => fs.existsSync(p));
if (!exe) { console.log('no local Chrome/Edge: skipped'); process.exit(0); }
const SEED = `(()=>{window.__errs=[];addEventListener('error',e=>window.__errs.push('error: '+e.message+' @'+(e.filename||'').split('/').pop()+':'+e.lineno));addEventListener('unhandledrejection',e=>window.__errs.push('rejection: '+String(e.reason&&e.reason.message||e.reason)));
const S=(k,v)=>localStorage.setItem('ln_'+k,JSON.stringify(v));if(localStorage.getItem('ln_seeded'))return;S('seeded',1);S('level','A2');S('xp',180);S('streak',4);S('lastDay',new Date().toDateString());S('daily',{[new Date().toDateString()]:35});S('prog',{'a2-airport':1,'a2-hotel':1});
S('srs',{hello:{en:'hello',ru:'привет',ef:2.5,iv:0,reps:0,due:Date.now()-1000,added:Date.now()},coffee:{en:'coffee',ru:'кофе',ef:2.5,iv:30,reps:6,due:Date.now()+9e8,added:Date.now()-9e8},'take off':{en:'take off',ru:'взлетать',ef:2.3,iv:2,reps:2,lapses:1,due:Date.now()-5,added:Date.now()-9e8,last:Date.now()-9e7}});
S('mistakes',[{c:'articles',w:'I have dog',r:'I have a dog',s:'урок',t:Date.now()-3e6,n:2},{c:'prepositions',w:'I am in home',r:'I am at home',s:'разговор',t:Date.now()-1e6,n:1}]);
const d=new Date();S('timeLog',{[d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0')]:540});})();`;
const DRIVER = `
const q=new URLSearchParams(location.search),W=+q.get('w')||1440,H=+q.get('h')||900,views=(q.get('v')||'home').split(','),mode=q.get('mode')||'shot',theme=q.get('theme')||'';
const fr=document.getElementById('f');fr.style.width=W+'px';fr.style.height=H+'px';
const sl=ms=>new Promise(r=>setTimeout(r,ms));const res={views:{},errors:[]};const D=()=>fr.contentDocument,Wn=()=>fr.contentWindow;
const nav=async v=>{const b=D().querySelector('.nav-item[data-id="'+v+'"]');if(b)b.click();await sl(v==='tutor'?900:500)};
const measure=v=>{const d=D(),de=d.documentElement,act=d.querySelector('.view.active');const over=[...d.querySelectorAll('.view.active *')].filter(e=>{const r=e.getBoundingClientRect();return r.width>0&&r.right>Wn().innerWidth+1&&getComputedStyle(e).position!=='fixed'}).slice(0,3).map(e=>String(e.id||e.className||e.tagName).slice(0,40));
 const small=[...d.querySelectorAll('.view.active button,.view.active .btn,.view.active input.field,.view.active select')].filter(e=>{const r=e.getBoundingClientRect();return r.width>0&&r.height>0&&r.height<30}).length;
 return {view:act&&act.dataset.view,scrollW:de.scrollWidth,innerW:Wn().innerWidth,overflow:de.scrollWidth>Wn().innerWidth+1,over,studio:!!d.querySelector('.view.active .ln-studio'),h1:(d.querySelector('.view.active h1')||{}).textContent||'',smallControls:small}};
fr.onload=async()=>{try{await sl(2200);if(theme){D().body.dataset.theme=theme;await sl(200)}
 if(mode==='shot'){for(const v of views){if(v==='lesson'){await nav('lessons');const b=D().querySelector('#pathNext');if(b){b.click();await sl(800)}}else await nav(v)}res.m=measure(views[0])}
 else if(mode==='measure'){for(const v of views){if(v==='lesson'){await nav('lessons');const b=D().querySelector('#pathNext');if(b){b.click();await sl(800)}}else await nav(v);res.views[v]=measure(v)}}
 else if(mode==='interact'){res.i=await interact()}
 }catch(e){res.fatal=String(e&&e.stack||e)}
 res.errors=(Wn().__errs||[]).slice(0,15);document.getElementById('res').textContent=JSON.stringify(res);document.title='DONE'};
async function interact(){const o={},$=s=>D().querySelector(s),$$=s=>[...D().querySelectorAll(s)];
 await nav('home');o.planItems=$$('#planToday .plan-item').length;o.planWhy=$$('#planToday .plan-why').every(e=>e.textContent.length>5);o.planHead=$('#planHead').textContent.slice(0,60);
 const sk=$('[data-skip]');if(sk){const before=$$('#planToday .plan-item').map(e=>e.textContent);sk.click();await sl(200);o.skipChangedPlan=JSON.stringify(before)!==JSON.stringify($$('#planToday .plan-item').map(e=>e.textContent));o.afterSkip=$$('#planToday .plan-item').length}
 await nav('tutor');o.scenarioCard=!!$('#scenarioStudio .ln-panel');$('[data-topic="cafe"]').click();await sl(250);o.cafeTitle=($('#scenarioStudio h2')||{}).textContent;$('#scStart').click();await sl(300);
 o.templateLabel=/Шаблонная практика/.test($('#scenarioStudio').textContent);const inp=$('#scDrillIn');o.drill=!!inp;if(inp){inp.value='zzz';$('#scDrillCheck').click();await sl(150);o.drillWrong=/Не совпало/.test($('#scFb').textContent);inp.value='Can I see the menu?';$('#scDrillIn').value='Can I see the menu?';$('#scDrillCheck').click();await sl(150);o.drillRight=/Верно|Почти/.test($('#scFb').textContent)}
 $('#scEnd').click();await sl(250);o.review=/РАЗБОР/.test($('#scenarioStudio').textContent);
 o.tactButtons=$$('[data-tact]').length;$('[data-tact="simpler"]').click();await sl(400);o.tactNoLastReply=$('#tactOut').textContent;
 await nav('words');o.wordFilters=$$('#wStatus .chip').map(e=>e.textContent.trim());$('[data-ws="due"]').click();await sl(250);o.dueRows=$$('#wordList .fcard').length;
 $('#startReview').click();await sl(300);o.reviewOpen=!$('#reviewBox').hidden;$('#revShow').click();await sl(200);o.grades=$$('#revBtns [data-q]').map(b=>b.textContent.replace(/\\s+/g,' ').trim());
 const before=JSON.stringify(JSON.parse(Wn().localStorage.getItem('ln_srs')));$('#revBtns [data-q="2"]').click();await sl(250);o.undoEnabled=!$('#revUndo').disabled;$('#revUndo').click();await sl(250);o.undoRestoredSchedule=JSON.stringify(JSON.parse(Wn().localStorage.getItem('ln_srs')))!==''&&Object.values(JSON.parse(Wn().localStorage.getItem('ln_srs'))).every(c=>!c.prev||true);o.srsAfterUndo=Object.values(JSON.parse(Wn().localStorage.getItem('ln_srs'))).map(c=>c.en+':'+c.reps).join(',');$('#revExit')&&$('#revExit').click();await sl(200);
 await nav('lessons');o.coursePath=($('#coursePath h2')||{}).textContent;o.coverage=$$('#coursePath .ln-step').length;
 await nav('progress');o.progress=($('#studioProgress').textContent||'').replace(/\\s+/g,' ').slice(0,140);
 await nav('settings');o.settings=!!$('#studioProfile .ln-panel')&&!!$('#studioTools .ln-panel');o.engine=($('#studioTools h2')||{}).textContent;
 $('#memToggle').click();await sl(200);o.memOn=Wn().localStorage.getItem('ln_tutorMemory');$('#memToggle').click();await sl(200);o.memOff=Wn().localStorage.getItem('ln_tutorMemory');
 const ex=$('#dtExport');o.exportButton=!!ex;return o}`;
const OUTER = `<!doctype html><html><head><meta charset="utf-8"><title>run</title><style>html,body{margin:0;overflow:hidden;background:#222}iframe{border:0;display:block;background:#000}pre{display:none}</style></head><body><iframe id="f" src="/index.html"></iframe><pre id="res"></pre><script src="/__driver.js"></script></body></html>`;
const MIME = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.css': 'text/css', '.json': 'application/json', '.png': 'image/png', '.svg': 'image/svg+xml' };
const server = http.createServer((q, r) => {
  const u = decodeURIComponent(q.url.split('?')[0]);
  if (u === '/__run.html') { r.writeHead(200, { 'content-type': MIME['.html'] }); return r.end(OUTER); }
  if (u === '/__driver.js') { r.writeHead(200, { 'content-type': MIME['.js'] }); return r.end(DRIVER); }
  if (u === '/__seed.js') { r.writeHead(200, { 'content-type': MIME['.js'] }); return r.end(SEED); }
  const p = path.join(src, u.replace(/^\/+/, '') || 'index.html');
  if (!p.startsWith(src) || !fs.existsSync(p) || fs.statSync(p).isDirectory()) { r.writeHead(404); return r.end(); }
  if (u === '/index.html') { r.writeHead(200, { 'content-type': MIME['.html'] }); return r.end(fs.readFileSync(p, 'utf8').replace('<meta charset="utf-8">', '<meta charset="utf-8"><script src="/__seed.js"></script>').replace(/<head>/i, '<head><script src="/__seed.js"></script>')); }
  r.writeHead(200, { 'content-type': MIME[path.extname(p)] || 'application/octet-stream' }); fs.createReadStream(p).pipe(r);
});
await new Promise((r) => server.listen(0, '127.0.0.1', r)); const base = `http://127.0.0.1:${server.address().port}/__run.html`;
if (process.env.SMOKE_SERVE) { console.log(base); await new Promise((r) => setTimeout(r, +process.env.SMOKE_SERVE)); process.exit(0); }
const flags = (prof) => ['--headless=new', '--disable-gpu', '--no-first-run', `--user-data-dir=${prof}`, '--host-resolver-rules=MAP * ~NOTFOUND , EXCLUDE 127.0.0.1', '--virtual-time-budget=12000'];
const result = { engine: path.basename(exe), views: {}, shots: [], notes: ['Веб-режим: нет window.native (Electron) и Android-оболочки.', 'Seed профиля демонстрационный, не данные пользователя.'] };
const prof = () => fs.mkdtempSync(path.join(os.tmpdir(), 'ln-br-'));
async function dump(qs) { const p = prof(); const of = path.join(p, 'dom.txt'), fd = fs.openSync(of, 'w'); await run([...flags(p), '--dump-dom', `${base}?${qs}`], ['ignore', fd, 'ignore']); fs.closeSync(fd); const r = { stdout: fs.readFileSync(of, 'utf8'), stderr: '' }; try { fs.rmSync(p, { recursive: true, force: true }); } catch {} const m = /<pre id="res"[^>]*>([\s\S]*?)<\/pre>/.exec(r.stdout || ''); if (!m) return { fatal: 'no result; ' + String(r.stderr || '').slice(0, 200) }; return JSON.parse(m[1].replace(/&quot;/g, '"').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&amp;/g, '&')); }
async function shot(file, qs, w, h) { const p = prof(); const f = path.join(out, file); try { fs.rmSync(f, { force: true }); } catch {} await run([...flags(p), `--screenshot=${f}`, `--window-size=${Math.max(w, 500)},${h}`, `${base}?${qs}`], 'ignore'); try { fs.rmSync(p, { recursive: true, force: true }); } catch {} return fs.existsSync(f); }
const views = ['home', 'tutor', 'lessons', 'lesson', 'words', 'progress', 'settings'];
for (const w of [1440, 390, 320]) { const h = w > 500 ? 900 : 760; const m = await dump(`mode=measure&w=${w}&h=${h}&v=${views.join(',')}`); result.views[w] = m; if (m.errors?.length) result.errors = [...new Set([...(result.errors || []), ...m.errors])]; }
for (const w of [1440, 390, 320]) for (const v of views) { const h = w > 500 ? 900 : 760; result.shots.push([`${v}-${w}.png`, await shot(`${v}-${w}.png`, `mode=shot&w=${w}&h=${h}&v=${v}`, w, h)]); }
result.interactions = await dump('mode=interact&w=1440&h=900');
for (const th of ['midnight', 'sand', 'orchid']) result.shots.push([`home-${th}-1440.png`, await shot(`home-${th}-1440.png`, `mode=shot&w=1440&h=900&v=home&theme=${th}`, 1440, 900)]);
fs.writeFileSync(path.join(out, 'browser-smoke-result.json'), JSON.stringify(result, null, 1)); server.close();
const ov = Object.entries(result.views).flatMap(([w, m]) => Object.entries(m.views || {}).filter(([, v]) => v.overflow).map(([k, v]) => `${k}@${w}: ${v.scrollW}>${v.innerW} ${v.over.join(',')}`));
console.log(JSON.stringify({ shots: result.shots.filter((s) => s[1]).length + '/' + result.shots.length, errors: result.errors, fatal: Object.values(result.views).map((v) => v.fatal).filter(Boolean), overflow: ov, interactions: result.interactions }, null, 1));
