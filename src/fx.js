// LinguaNova — визуальные эффекты (v0.40): индикатор меню, свет под курсором,
// волна от касания, смена темы «кругом». Работает поверх app.js, ничего в нём не меняя.
// Уважает системную настройку «уменьшить движение».
(() => {
  'use strict';
  const reduce = matchMedia('(prefers-reduced-motion: reduce)');
  const mouse = matchMedia('(hover: hover) and (pointer: fine)');
  const calm = () => reduce.matches;

  // 1. Подсветка активного пункта меню плавно переезжает к новому пункту
  function navIndicator() {
    const nav = document.getElementById('nav');
    if (!nav) return;
    const ind = document.createElement('div');
    ind.className = 'nav-ind';
    nav.prepend(ind);
    document.body.classList.add('fx-nav');
    let first = true, raf = 0;
    const place = () => {
      raf = 0;
      const a = nav.querySelector('.nav-item.active');
      if (!a) { ind.style.opacity = '0'; return; }
      if (first) ind.style.transition = 'none';
      ind.style.transform = `translateY(${a.offsetTop}px)`;
      ind.style.height = a.offsetHeight + 'px';
      ind.style.opacity = '1';
      if (first) { void ind.offsetHeight; ind.style.transition = ''; first = false; }
    };
    const later = () => { if (!raf) raf = requestAnimationFrame(place); };
    new MutationObserver(later).observe(nav, { subtree: true, childList: true, attributes: true, attributeFilter: ['class'] });
    if (window.ResizeObserver) new ResizeObserver(later).observe(nav);
    later();
  }

  // 2. Свет под курсором на карточках + мягкое пятно, которое тянется за мышью
  const LIT = '.g.card, .gcard, .plan-item, .deep-mod, .rcard, .vcard';
  function pointerLight() {
    const glow = document.createElement('div');
    glow.className = 'fx-glow';
    document.body.appendChild(glow);
    let tx = innerWidth / 2, ty = innerHeight / 3, x = tx, y = ty, loop = 0, ev = null, pend = 0;
    const step = () => {
      x += (tx - x) * 0.12; y += (ty - y) * 0.12;
      glow.style.transform = `translate3d(${x}px, ${y}px, 0)`;
      loop = (Math.abs(tx - x) + Math.abs(ty - y) > 0.5) ? requestAnimationFrame(step) : 0;
    };
    const card = () => {
      pend = 0;
      const el = ev && ev.target.closest && ev.target.closest(LIT);
      if (!el) return;
      const r = el.getBoundingClientRect();
      el.style.setProperty('--mx', (ev.clientX - r.left) + 'px');
      el.style.setProperty('--my', (ev.clientY - r.top) + 'px');
    };
    document.addEventListener('pointermove', (e) => {
      if (!mouse.matches || e.pointerType !== 'mouse') return;
      ev = e;
      if (!pend) pend = requestAnimationFrame(card);
      if (calm()) { glow.classList.remove('on'); return; }
      tx = e.clientX; ty = e.clientY;
      glow.classList.add('on');
      if (!loop) loop = requestAnimationFrame(step);
    }, { passive: true });
    document.addEventListener('pointerleave', () => glow.classList.remove('on'));
    document.addEventListener('visibilitychange', () => { if (document.hidden) glow.classList.remove('on'); });
  }

  // 3. Волна от нажатия на кнопках и карточках (поверх элемента, его вёрстку не трогаем)
  const TAP = '.btn, .opt, .nav-item, .gcard, .plan-item, .tile, .sw, .mode-btn, .deep-mod, .rcard, .wcard, .mt, .seg button, .dstep, .mic, .spk';
  function ripple() {
    document.addEventListener('pointerdown', (e) => {
      if (calm() || e.button > 0) return;
      const el = e.target.closest && e.target.closest(TAP);
      if (!el || el.disabled || el.classList.contains('locked')) return;
      const r = el.getBoundingClientRect();
      if (!r.width || !r.height) return;
      const cs = getComputedStyle(el);
      const host = document.createElement('div');
      host.className = 'fx-rip-host';
      Object.assign(host.style, { left: r.left + 'px', top: r.top + 'px', width: r.width + 'px', height: r.height + 'px', borderRadius: cs.borderRadius, color: cs.color });
      const px = e.clientX - r.left, py = e.clientY - r.top;
      const d = 2 * Math.hypot(Math.max(px, r.width - px), Math.max(py, r.height - py));
      const dot = document.createElement('span');
      dot.className = 'fx-rip';
      Object.assign(dot.style, { width: d + 'px', height: d + 'px', left: (px - d / 2) + 'px', top: (py - d / 2) + 'px' });
      host.appendChild(dot);
      document.body.appendChild(host);
      setTimeout(() => host.remove(), 650);
    }, { passive: true, capture: true });
  }

  // 4. Смена темы: новая тема расходится кругом от нажатой кнопки
  function themeReveal() {
    let bypass = false;
    document.addEventListener('click', (e) => {
      const b = e.target.closest && e.target.closest('[data-theme-pick]');
      if (!b || bypass || !document.startViewTransition || calm()) return;
      if (document.body.dataset.theme === b.dataset.themePick) return;
      e.stopImmediatePropagation(); e.preventDefault();
      let x = e.clientX, y = e.clientY;
      if (!e.detail) { const r = b.getBoundingClientRect(); x = r.left + r.width / 2; y = r.top + r.height / 2; }
      const rad = Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y));
      document.body.style.transition = 'none';
      const t = document.startViewTransition(() => { bypass = true; try { b.click(); } finally { bypass = false; } });
      t.ready.then(() => document.documentElement.animate(
        { clipPath: [`circle(0px at ${x}px ${y}px)`, `circle(${rad}px at ${x}px ${y}px)`] },
        { duration: 750, easing: 'cubic-bezier(.2,.8,.2,1)', pseudoElement: '::view-transition-new(root)' }
      )).catch(() => {});
      t.finished.catch(() => {}).finally(() => { document.body.style.transition = ''; });
    }, true);
  }

  const start = () => {
    for (const f of [navIndicator, pointerLight, ripple, themeReveal]) {
      try { f(); } catch (err) { console.warn('fx:', err); }
    }
  };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start);
  else start();
})();
