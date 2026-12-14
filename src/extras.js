// Дополнения v0.34: размер шрифта, резервная копия, вибро-отклик, горячие клавиши, конфетти цели дня,
// таймер занятий, кнопка «наверх», индикатор сети, приветствие дня.
import { initSync } from './p2p.js';
export function initExtras({ S, $, toast }) {
  const SECRET = /key|token|gemini|groq|yandex|secret|pass/i;

  // 1. размер шрифта
  const SIZES = [['Мелкий', 0.9], ['Обычный', 1], ['Крупный', 1.12], ['Очень крупный', 1.25]];
  const applySize = (i) => { document.documentElement.style.fontSize = (16 * SIZES[i][1]) + 'px'; S.set('fontSize', i); };
  applySize(S.get('fontSize', 1));

  // карточки в настройках
  const host = $('#goalList')?.closest('.card');
  const mk = (html) => { const d = document.createElement('div'); d.className = 'g card'; d.innerHTML = html; return d; };
  if (host) {
    const sizeCard = mk(`<div class="label">РАЗМЕР ТЕКСТА</div><div class="swatches" id="sizeList"></div>`);
    const hapCard = mk(`<div class="label">ОТКЛИК И ПОМОЩНИКИ</div>
      <label class="chk"><input type="checkbox" id="hapOn"> Вибрация при верном/неверном ответе</label>
      <label class="chk"><input type="checkbox" id="confOn"> Конфетти при выполнении цели дня</label>
      <div class="sub">Горячие клавиши на ПК: 1–9 — выбрать ответ, Enter — проверить/далее, Esc — остановить озвучку, ? — подсказка.</div>`);
    const bkCard = mk(`<div class="label">РЕЗЕРВНАЯ КОПИЯ ПРОГРЕССА</div>
      <div class="sub">Сохраняет XP, серию, слова и настройки в файл (ключи сервисов в копию не попадают).</div>
      <div class="row" style="flex-wrap:wrap;gap:8px"><button class="btn" id="bkExport">⬇️ Сохранить копию</button><button class="btn" id="bkImport">⬆️ Загрузить копию</button><input type="file" id="bkFile" accept="application/json,.json" hidden></div>`);
    host.after(sizeCard, hapCard, bkCard);
    initSync({ $, toast, after: bkCard });
    const drawSizes = () => { $('#sizeList').innerHTML = SIZES.map(([n], i) => `<button class="sw ${i === S.get('fontSize', 1) ? 'on' : ''}" data-size="${i}">${n}</button>`).join(''); };
    drawSizes();
    sizeCard.addEventListener('click', (e) => { const b = e.target.closest('[data-size]'); if (b) { applySize(+b.dataset.size); drawSizes(); } });
    $('#hapOn').checked = S.get('haptic', true); $('#hapOn').onchange = (e) => S.set('haptic', e.target.checked);
    $('#confOn').checked = S.get('confetti', true); $('#confOn').onchange = (e) => S.set('confetti', e.target.checked);

    $('#bkExport').onclick = async () => {
      const data = {};
      for (let i = 0; i < localStorage.length; i++) { const k = localStorage.key(i); if (k.startsWith('ln_') && !SECRET.test(k)) data[k] = localStorage.getItem(k); }
      const json = JSON.stringify({ app: 'LinguaNova', v: 1, date: new Date().toISOString(), data });
      const name = `LinguaNova-backup-${new Date().toISOString().slice(0, 10)}.json`;
      try {
        const file = new File([json], name, { type: 'application/json' });
        if (navigator.canShare && navigator.canShare({ files: [file] })) { await navigator.share({ files: [file], title: name }); toast('Копия готова'); return; }
      } catch (e) { if (e && e.name === 'AbortError') return; }
      try {
        const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([json], { type: 'application/json' })); a.download = name;
        document.body.appendChild(a); a.click(); a.remove(); toast('Копия сохранена: ' + name);
      } catch { try { await navigator.clipboard.writeText(json); toast('Копия скопирована в буфер обмена'); } catch { toast('Не удалось сохранить копию'); } }
    };
    $('#bkImport').onclick = () => $('#bkFile').click();
    $('#bkFile').onchange = async (e) => {
      const f = e.target.files[0]; if (!f) return;
      try {
        const o = JSON.parse(await f.text());
        if (o.app !== 'LinguaNova' || !o.data) throw 0;
        let n = 0; for (const [k, v] of Object.entries(o.data)) if (k.startsWith('ln_') && !SECRET.test(k)) { localStorage.setItem(k, v); n++; }
        toast(`Загружено записей: ${n}. Перезапуск…`); setTimeout(() => location.reload(), 900);
      } catch { toast('Это не файл копии LinguaNova'); }
      e.target.value = '';
    };
  }

  // 2. вибро-отклик на верный/неверный ответ
  const vib = (p) => { try { if (S.get('haptic', true) && navigator.vibrate) navigator.vibrate(p); } catch {} };
  new MutationObserver((ms) => {
    for (const m of ms) { const el = m.target; if (m.attributeName !== 'class' || !el.classList) continue;
      if (el.classList.contains('ex-foot')) { if (el.classList.contains('ok')) vib(25); else if (el.classList.contains('bad')) vib([40, 60, 40]); } }
  }).observe(document.body, { subtree: true, attributes: true, attributeFilter: ['class'] });

  // 3. горячие клавиши
  const visible = (el) => el && !el.disabled && el.offsetParent !== null;
  document.addEventListener('keydown', (e) => {
    if (e.ctrlKey || e.metaKey || e.altKey) return;
    const tag = (e.target.tagName || '').toLowerCase();
    if (tag === 'input' || tag === 'textarea' || e.target.isContentEditable) return;
    if (/^[1-9]$/.test(e.key)) {
      const opts = [...document.querySelectorAll('.view.active .opts button, .view.active .wcard, .view.active button.opt')].filter(visible);
      const o = opts[+e.key - 1]; if (o) { o.click(); e.preventDefault(); }
    } else if (e.key === 'Enter') {
      const b = ['#exNext', '#exCheck', '#exDone'].map((s) => document.querySelector(s)).find(visible); if (b) { b.click(); e.preventDefault(); }
    } else if (e.key === 'Escape') {
      try { speechSynthesis.cancel(); } catch {} document.querySelector('#speakStop')?.click();
    } else if (e.key === '?') toast('1–9 ответ · Enter далее · Esc стоп озвучки');
  });

  // 4. конфетти и поздравление за цель дня
  const confetti = () => {
    if (!S.get('confetti', true) || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const c = document.createElement('canvas'); c.style.cssText = 'position:fixed;inset:0;width:100%;height:100%;pointer-events:none;z-index:9999';
    c.width = innerWidth; c.height = innerHeight; document.body.appendChild(c); const x = c.getContext('2d');
    const cols = ['#ffd166', '#06d6a0', '#4cc9f0', '#f72585', '#b5179e', '#fff'];
    const ps = Array.from({ length: 110 }, () => ({ x: Math.random() * c.width, y: -20 - Math.random() * c.height * 0.4, vx: (Math.random() - 0.5) * 4, vy: 2 + Math.random() * 4, s: 5 + Math.random() * 6, r: Math.random() * 6, vr: (Math.random() - 0.5) * 0.3, c: cols[(Math.random() * cols.length) | 0] }));
    let t = 0; (function f() { x.clearRect(0, 0, c.width, c.height); ps.forEach((p) => { p.x += p.vx; p.y += p.vy; p.r += p.vr; x.save(); x.translate(p.x, p.y); x.rotate(p.r); x.fillStyle = p.c; x.fillRect(-p.s / 2, -p.s / 3, p.s, p.s / 1.6); x.restore(); });
      if (++t < 170) requestAnimationFrame(f); else c.remove(); })();
  };
  setInterval(() => {
    const k = new Date().toDateString(), got = (S.get('daily', {})[k] || 0);
    if (got >= S.get('goalXp', 30) && S.get('goalDone', '') !== k) { S.set('goalDone', k); confetti(); vib([30, 40, 30, 40, 80]); toast('🎉 Цель дня выполнена!'); }
  }, 2500);

  // 5. таймер занятий (минуты за сегодня) + чип на главной
  let lastAct = Date.now(); ['pointerdown', 'keydown', 'scroll'].forEach((ev) => addEventListener(ev, () => { lastAct = Date.now(); }, { passive: true, capture: true }));
  setInterval(() => {
    if (document.hidden || Date.now() - lastAct > 60000) return;
    const k = new Date().toDateString(), m = S.get('minutes', {}); m[k] = (m[k] || 0) + 5 / 60; S.set('minutes', m); drawMin();
  }, 5000);
  const chipHost = $('#streakChip')?.parentElement; let minChip;
  if (chipHost) { minChip = document.createElement('div'); minChip.className = 'chip g'; minChip.id = 'minChip'; chipHost.appendChild(minChip); }
  function drawMin() { if (minChip) minChip.textContent = `⏱ ${Math.floor((S.get('minutes', {})[new Date().toDateString()] || 0))} мин сегодня`; }
  drawMin();

  // 6. кнопка «наверх»
  const up = document.createElement('button'); up.id = 'toTop'; up.setAttribute('aria-label', 'Наверх'); up.textContent = '↑'; document.body.appendChild(up);
  let scroller = null;
  document.addEventListener('scroll', (e) => { const t = e.target === document ? document.scrollingElement : e.target; if (!t || t.scrollTop === undefined) return; scroller = t; up.classList.toggle('show', t.scrollTop > 500); }, true);
  up.onclick = () => scroller && scroller.scrollTo({ top: 0, behavior: 'smooth' });

  // 7. индикатор сети
  addEventListener('offline', () => toast('📴 Нет сети — работают офлайн-уроки и офлайн-голос'));
  addEventListener('online', () => toast('✅ Сеть появилась'));

  // 8. приветствие раз в день
  const today = new Date().toDateString();
  if (S.get('lastGreet', '') !== today) { S.set('lastGreet', today); setTimeout(() => toast(`С возвращением! Серия: ${$('#streakChip')?.textContent || ''}`), 1800); }

  // 9. достижения и итоги недели (вкладка «Прогресс»)
  const BADGES = [
    ['🥉', 'Первый шаг', 'Пройден первый урок', () => Object.keys(S.get('prog', {})).length >= 1],
    ['🎓', 'Ученик', '10 пройденных уроков', () => Object.keys(S.get('prog', {})).length >= 10],
    ['⚡', 'Разгон', '100 XP', () => S.get('xp', 0) >= 100],
    ['🚀', 'Ракета', '500 XP', () => S.get('xp', 0) >= 500],
    ['🏆', 'Чемпион', '2000 XP', () => S.get('xp', 0) >= 2000],
    ['🔥', 'Три дня подряд', 'Серия 3 дня', () => S.get('streak', 0) >= 3],
    ['🔥', 'Неделя огня', 'Серия 7 дней', () => S.get('streak', 0) >= 7],
    ['🌋', 'Месяц силы', 'Серия 30 дней', () => S.get('streak', 0) >= 30],
    ['📚', 'Коллекционер', '25 слов в словаре', () => Object.keys(S.get('srs', {})).length >= 25],
    ['🧠', 'Эрудит', '100 слов в словаре', () => Object.keys(S.get('srs', {})).length >= 100],
    ['🎯', 'В цель', 'Цель дня выполнена 5 раз', () => (S.get('goalDays', []).length) >= 5],
    ['⏱', 'Час практики', '60 минут занятий', () => Object.values(S.get('minutes', {})).reduce((a, b) => a + b, 0) >= 60],
  ];
  const checkBadges = (silent) => {
    const have = S.get('badges', []); let changed = false;
    BADGES.forEach(([ic, name, , ok], i) => { if (!have.includes(i) && ok()) { have.push(i); changed = true; if (!silent) { toast(`${ic} Достижение: ${name}!`); vib([30, 40, 60]); } } });
    if (changed) S.set('badges', have);
  };
  checkBadges(true); setInterval(() => checkBadges(false), 6000);
  const weekAgg = () => {
    const d = S.get('daily', {}), m = S.get('minutes', {}); let xp = 0, min = 0, days = 0;
    for (let i = 0; i < 7; i++) { const k = new Date(Date.now() - i * 864e5).toDateString(); xp += d[k] || 0; min += m[k] || 0; if ((d[k] || 0) > 0) days++; }
    return { xp, min: Math.floor(min), days };
  };
  const drawExtraProgress = () => {
    const box = $('#progBox'); if (!box || box.querySelector('#achCard')) return;
    const w = weekAgg(), have = S.get('badges', []);
    const card = document.createElement('div'); card.id = 'achCard'; card.className = 'g card';
    card.innerHTML = `<div class="label">ИТОГИ НЕДЕЛИ</div><div class="week-row"><div><b>${w.xp}</b><small>XP</small></div><div><b>${w.min}</b><small>минут</small></div><div><b>${w.days}/7</b><small>дней с занятиями</small></div><div><b>${S.get('freeze', 0)}</b><small>🧊 заморозок серии</small></div></div>
      <div class="label" style="margin-top:14px">ДОСТИЖЕНИЯ · ${have.length}/${BADGES.length}</div>
      <div class="badges">${BADGES.map(([ic, n, d], i) => `<div class="badge ${have.includes(i) ? 'on' : ''}" title="${d}"><span>${have.includes(i) ? ic : '🔒'}</span><b>${n}</b><small>${d}</small></div>`).join('')}</div>`;
    box.prepend(card);
  };
  const pb = $('#progBox'); if (pb) new MutationObserver(drawExtraProgress).observe(pb, { childList: true });
  // учёт дней с выполненной целью
  setInterval(() => { const k = new Date().toDateString(); if (S.get('goalDone', '') === k) { const g = S.get('goalDays', []); if (!g.includes(k)) { g.push(k); S.set('goalDays', g.slice(-400)); } } }, 3000);

  // 10. избранные слова (⭐ на карточках «Моих слов» + фильтр)
  const favs = () => new Set(S.get('favWords', []));
  const wl = $('#wordList'); let favOnly = false;
  const tools = $('#wordSearch')?.parentElement;
  let favBtn; if (tools) { favBtn = document.createElement('button'); favBtn.className = 'btn'; favBtn.id = 'favOnly'; favBtn.textContent = '⭐ Избранное'; favBtn.style.marginLeft = '8px'; tools.appendChild(favBtn); }
  const decorate = () => {
    if (!wl) return; const f = favs(); let any = false;
    wl.querySelectorAll('.fcard').forEach((c) => {
      const key = c.querySelector('[data-delword]')?.dataset.delword; if (!key) return;
      let b = c.querySelector('.fav-btn');
      if (!b) { b = document.createElement('button'); b.className = 'fav-btn'; b.dataset.fav = key; b.setAttribute('aria-label', 'В избранное'); (c.querySelector('.wc-front') || c).appendChild(b); }
      b.textContent = f.has(key) ? '⭐' : '☆'; b.classList.toggle('on', f.has(key));
      c.dataset.fav = f.has(key) ? '1' : '0'; c.hidden = favOnly && !f.has(key); if (f.has(key)) any = true;
    });
    if (favBtn) favBtn.classList.toggle('btn-primary', favOnly);
  };
  if (wl) { let busy = false; new MutationObserver(() => { if (busy) return; busy = true; decorate(); busy = false; }).observe(wl, { childList: true }); }
  document.addEventListener('click', (e) => {
    const b = e.target.closest('.fav-btn'); if (b) { e.stopPropagation(); const f = favs(), k = b.dataset.fav; f.has(k) ? f.delete(k) : f.add(k); S.set('favWords', [...f]); decorate(); toast(f.has(k) ? '⭐ Добавлено в избранное' : 'Убрано из избранного'); return; }
    if (e.target.closest('#favOnly')) { favOnly = !favOnly; decorate(); }
  }, true);

  // 11. режим печати на Android: PDF → Canon PRINT / системная печать
  if (window.AndroidPrint && host) {
    const pc = mk(`<div class="label">ПЕЧАТЬ НА ТЕЛЕФОНЕ</div><div class="swatches" id="printModes"></div><div class="sub">PDF — приложение делает файл и открывает меню «Поделиться»: выберите Canon PRINT или PrintStudio. Если системная печать зависает на «Ожидание отправки», используйте PDF.</div>`);
    host.after(pc);
    const draw = () => { const m = localStorage.getItem('ln_printMode') === 'system' ? 'system' : 'pdf'; $('#printModes').innerHTML = `<button class="sw ${m === 'pdf' ? 'on' : ''}" data-pm="pdf">📄 PDF → Canon PRINT</button><button class="sw ${m === 'system' ? 'on' : ''}" data-pm="system">🖨 Системная печать</button>`; };
    draw(); pc.addEventListener('click', (e) => { const b = e.target.closest('[data-pm]'); if (b) { localStorage.setItem('ln_printMode', b.dataset.pm); draw(); } });
  }
}
