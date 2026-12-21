// Статичный визуальный smoke (НЕ запуск приложения): fixture из реального src/index.html + styles.css + revolution.css.
// В preview нет holo.js/learn.js/... — app.js не исполняется. Данные (имя, XP, чат, темы) — демонстрационные и живут только в fixture.
// Сцены учителя пусты (canvas-образ не запускается). Нужен локальный Edge/Chrome; сеть не используется.
// Запуск: node tests/ui-visual-smoke.mjs [--all]   -> UI_PREVIEW_06/*.png
import fs from 'node:fs';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { THEMES, MOTIONS } from '../src/ui-settings.js';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const out = path.join(root, 'UI_PREVIEW_06');
fs.mkdirSync(out, { recursive: true });
const read = (f) => fs.readFileSync(path.join(root, 'src', f), 'utf8');
const app = read('app.js');
const grab = (re) => { const m = app.match(re); if (!m) throw new Error('не найдено в app.js: ' + re); return m[0]; };
const icons = grab(/const I = \{[\s\S]*?\n\};/), svgFn = grab(/const svg = [^\n]+/), nav = grab(/const NAV = \[[\s\S]*?\n\];/);

const demo = `
${icons}
${svgFn}
${nav}
const THEMES=${JSON.stringify(THEMES)}, MOTIONS=${JSON.stringify(MOTIONS)};
const q=new URLSearchParams(location.search), theme=q.get('theme')||'studio', view=q.get('view')||'home', motion=q.get('motion')||'full';
const $=s=>document.querySelector(s);
document.body.dataset.theme=theme; document.body.dataset.motion=motion;
const nv=$('#nav'); NAV.forEach(n=>{ if(n.sep){nv.insertAdjacentHTML('beforeend','<div class="nav-sep">'+n.sep+'</div>');return;} const b=document.createElement('button'); b.className='nav-item'+(n.id===view?' active':''); b.dataset.id=n.id; if(n.id===view) b.setAttribute('aria-current','page'); b.innerHTML='<span class="nav-ico">'+svg(I[n.ic])+'</span><span>'+n.name+'</span>'; nv.appendChild(b); });
$('#navToggle').addEventListener('click',()=>{document.body.classList.toggle('nav-compact-open'); $('#navToggle').setAttribute('aria-expanded',document.body.classList.contains('nav-compact-open'));});
if(q.get('menu')) {document.body.classList.add('nav-compact-open'); $('#navToggle').setAttribute('aria-expanded','true');}
document.querySelectorAll('.view').forEach(v=>v.classList.toggle('active',v.dataset.view===view));
document.querySelectorAll('.home-symbol[data-ico]').forEach(el=>{el.innerHTML=svg(I[el.dataset.ico]);});
$('#today').textContent='понедельник, 21 декабря'; $('#greet').textContent='Добрый день, Анна! Готов к практике?';
$('#streakChip').textContent='5 дней подряд'; $('#xpChip').textContent='340 XP · уровень A2';
$('#dayLesson').textContent='🛫 В аэропорту · A2'; $('#dayInfo').textContent='Цель дня: 18 / 30 XP · слов к повторению: 12'; $('#dayBar').style.width='60%';
$('#goalCard').innerHTML='<div class="label">ЦЕЛЬ ДНЯ</div><div style="font-size:24px;font-weight:800">18 / 30 XP 🎯</div><div class="lvl-bar" style="width:100%;height:10px"><i style="width:60%"></i></div><div class="sub">Осталось 12 XP. Цель меняется в настройках.</div>';
$('#wodCard').innerHTML='<div class="label">СЛОВО ДНЯ</div><div style="display:flex;align-items:center;gap:12px"><span style="font-size:34px">📘</span><div style="flex:1"><div style="font-size:22px;font-weight:800">luggage</div><div class="sub">багаж</div></div></div>';
$('#planHead').innerHTML='<div class="label">ПЛАН НА СЕГОДНЯ</div>';
$('#planToday').innerHTML=['Урок: В аэропорту','Повторить 12 слов','Поговорить с учителем'].map((t,i)=>'<div class="plan-item"><span>'+(i+1)+'</span><div><b>'+t+'</b><br><small>~'+(5+i*3)+' мин</small></div><span class="sub">'+(i?'':'✓')+'</span></div>').join('');
document.querySelectorAll('.tName').forEach(e=>e.textContent=e.closest('h1')?'Алекс':'АЛЕКС');
$('#chatLog').insertAdjacentHTML('beforeend','<div class="msg me">Hello! I want to practise.</div><div class="msg ai">Привет! Давайте начнём. Where are you flying today?</div>');
$('#topicCurrent').textContent='Свободный разговор'; $('#topicCount').textContent='40 ситуаций';
$('#topicPick').innerHTML=['Аэропорт','Кафе','Отель','Врач','Работа','Знакомство','Покупки','Путешествие'].map((t,i)=>'<button type="button" class="sw'+(i?'':' on')+'">'+t+'</button>').join('');
$('#tutorPick').innerHTML=['Алекс','Эмма','Нова'].map((t,i)=>'<button type="button" class="sw'+(i?'':' on')+'">'+t+'</button>').join('');
const pr=on=>'type="button" aria-pressed="'+(on?'true':'false')+'"';
$('#themeList').innerHTML=THEMES.map(([k,n])=>'<button '+pr(k===theme)+' class="sw '+(k===theme?'on':'')+'" data-theme-pick="'+k+'">'+n+'</button>').join('');
$('#motionList').innerHTML=MOTIONS.map(([k,n])=>'<button '+pr(k===motion)+' class="sw '+(k===motion?'on':'')+'" data-motion-pick="'+k+'">'+n+'</button>').join('');
$('#goalList').innerHTML=[15,30,50,100].map(g=>'<button '+pr(g===30)+' class="sw '+(g===30?'on':'')+'">'+g+' XP</button>').join('');
if(q.get('open')) document.querySelectorAll('details').forEach(d=>d.open=true);
`;
let html = read('index.html');
html = html.replace(/<meta http-equiv="Content-Security-Policy"[^>]*>\n?/, '')
  .replace('href="styles.css"', 'href="../src/styles.css"').replace('href="revolution.css"', 'href="../src/revolution.css"')
  .replace(/<script[^>]*src="[^"]*"[^>]*><\/script>\n?/g, '')
  .replace('</head>', '<style>/* только fixture: снимок без промежуточных кадров transition */*,*::before,*::after{transition:none!important}</style></head>')
  .replace('</body>', `<script>${demo}</script>\n</body>`);
if (/<script[^>]*src=/.test(html)) throw new Error('в fixture остались внешние скрипты');
fs.writeFileSync(path.join(out, 'fixture.html'), html);

const browsers = ['C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe', 'C:/Program Files/Microsoft/Edge/Application/msedge.exe', 'C:/Program Files/Google/Chrome/Application/chrome.exe'];
const exe = browsers.find((b) => fs.existsSync(b));
if (!exe) { console.log('Edge/Chrome не найден — визуальный smoke НЕ выполнен'); process.exit(2); }
// headless-окно Edge не уже ~500px, поэтому узкие ширины снимаются через iframe точной ширины (настоящий viewport страницы = w)
const shot = (name, w, h, params) => {
  let url = 'file:///' + path.join(out, 'fixture.html').replace(/\\/g, '/') + '?' + new URLSearchParams(params);
  let winW = w;
  if (w < 600) {
    winW = 600;
    fs.writeFileSync(path.join(out, 'frame.html'), `<!doctype html><body style="margin:0;background:#555"><iframe src="fixture.html?${new URLSearchParams(params)}" style="width:${w}px;height:${h}px;border:0;display:block"></iframe>`);
    url = 'file:///' + path.join(out, 'frame.html').replace(/\\/g, '/');
  }
  const file = path.join(out, name + '.png'); fs.rmSync(file, { force: true });
  const r = spawnSync(exe, ['--headless=new', '--disable-gpu', '--hide-scrollbars', '--no-first-run', '--user-data-dir=' + path.join(process.env.TEMP || out, 'ln06-edge'), `--window-size=${winW},${h}`, '--virtual-time-budget=1500', '--screenshot=' + file, url], { stdio: 'ignore', timeout: 60000 });
  const ok = fs.existsSync(file); console.log((ok ? 'OK   ' : 'FAIL ') + name); return ok;
};
const all = process.argv.includes('--all');
const jobs = [['home-studio-1440', 1440, 900, { theme: 'studio', view: 'home' }], ['tutor-sand-1440', 1440, 900, { theme: 'sand', view: 'tutor' }], ['settings-orchid-1440', 1440, 1500, { theme: 'orchid', view: 'settings' }], ['home-studio-390', 390, 844, { theme: 'studio', view: 'home' }]];
if (all) jobs.push(['tutor-studio-390', 390, 844, { theme: 'studio', view: 'tutor' }], ['tutor-studio-390-open', 390, 1500, { theme: 'studio', view: 'tutor', open: 1 }], ['tutor-sand-1440-open', 1440, 900, { theme: 'sand', view: 'tutor', open: 1 }], ['home-sand-1440', 1440, 900, { theme: 'sand', view: 'home' }], ['home-orchid-390', 390, 844, { theme: 'orchid', view: 'home' }], ['settings-sand-390', 390, 1700, { theme: 'sand', view: 'settings' }], ['home-studio-1024', 1024, 800, { theme: 'studio', view: 'home' }], ['tutor-studio-768', 768, 1000, { theme: 'studio', view: 'tutor' }], ['menu-studio-360', 360, 700, { theme: 'studio', view: 'home', menu: 1 }], ['home-studio-320', 320, 700, { theme: 'studio', view: 'home' }], ['settings-midnight-1440', 1440, 1500, { theme: 'midnight', view: 'settings', motion: 'low' }], ['settings-ocean-1440', 1440, 1500, { theme: 'ocean', view: 'settings', motion: 'off' }]);
let fail = 0; for (const j of jobs) if (!shot(...j)) fail++;
process.exit(fail ? 1 : 0);
