// 0.50: реальные метрики на экране «Прогресс»: время, упражнения, повторения, попытки, серия, слабые места, 7/30 дней.
import { rangeStats, chartText, addTime, KINDS, KIND_OF, lsStore } from './insights.js';
import { visibleStreak } from './activity.js';
import { attempts, mistakes, CATS } from './mistakes.js';
let C, days = 7;
export function renderStudioProgress() {
  const box = C.$('#studioProgress'); if (!box) return;
  const st = rangeStats(C.S, days, new Date(), { srs: C.S.get('srs', {}), mistakeList: mistakes(), attempts: attempts() });
  const seg = [7, 30].map((n) => `<button type="button" class="chip ${days === n ? 'on' : ''}" data-pdays="${n}" aria-pressed="${days === n}">${n} дней</button>`).join('');
  if (!st.enough) { box.innerHTML = `<div class="ln-panel"><div class="ln-kicker">ЗА ${days} ДНЕЙ</div><div class="row">${seg}</div><p class="ln-empty">Пока недостаточно данных. Пройдите урок, повторите слова или поговорите с учителем — и здесь появятся время, упражнения и слабые места. Мы не показываем «беглость» или уровень без измерений.</p></div>`; bind(box); return; }
  const max = Math.max(1, ...st.rows.map((r) => r.secs)), bw = 100 / st.rows.length;
  const bars = st.rows.map((r, i) => `<rect x="${(i * bw + bw * 0.15).toFixed(2)}" y="${(60 - r.secs / max * 56).toFixed(1)}" width="${(bw * 0.7).toFixed(2)}" height="${Math.max(r.secs ? 2 : 0.5, r.secs / max * 56).toFixed(1)}" rx="1" fill="var(--ac)" opacity="${r.secs ? 1 : .25}"/>`).join('');
  const acc = st.attempts ? Math.round(st.correct / st.attempts * 100) + '%' : '—';
  const byKind = Object.fromEntries(KINDS.map(([k]) => [k, 0])); for (const [c, n] of st.weak) byKind[KIND_OF(c)] += n;
  const metric = (v, t) => `<div class="ln-panel"><div class="ln-metric">${v}</div><div class="ln-caption">${t}</div></div>`;
  box.innerHTML = `<div class="ln-panel"><div class="ln-kicker">ЗА ${days} ДНЕЙ · ДНЕЙ С АКТИВНОСТЬЮ: ${st.activeDays}</div><div class="row">${seg}</div></div>
    <div class="ln-grid">${metric(st.minutes + ' мин', 'активное время')}${metric(st.exercises, 'упражнений')}${metric(st.lessons, 'уроков завершено')}${metric(st.reviews, 'повторений слов')}${metric(st.attempts ? st.correct + ' из ' + st.attempts : '—', 'верных попыток · ' + acc)}${metric(visibleStreak(C.S), 'дней подряд')}${metric(st.learned + ' / ' + st.learning, 'освоено / учится')}${metric(st.due, 'слов к повторению')}</div>
    <div class="ln-panel"><div class="ln-kicker">АКТИВНОЕ ВРЕМЯ ПО ДНЯМ</div><svg viewBox="0 0 100 62" style="width:100%;height:96px;display:block" role="img" aria-label="${C.esc(chartText(st.rows, 'secs', 'Минуты по дням'))}" preserveAspectRatio="none">${bars}</svg><p class="ln-caption">${C.esc(chartText(st.rows, 'secs', 'Минуты по дням'))}</p></div>
    <div class="ln-panel"><div class="ln-kicker">СЛАБЫЕ МЕСТА ЗА ПЕРИОД</div>${st.weak.length ? `<ul class="ln-step-list">${st.weak.map(([c, n]) => `<li class="ln-step"><span>${C.esc((CATS[c] || [c])[0])}</span><span class="ln-pill">${n}</span></li>`).join('')}</ul><p class="ln-caption">${KINDS.filter(([k]) => byKind[k]).map(([k, t]) => t + ': ' + byKind[k]).join(' · ')}</p>` : '<p class="ln-empty">Ошибок за период не записано.</p>'}</div>`;
  bind(box);
}
function bind(box) { box.onclick = (e) => { const b = e.target.closest('[data-pdays]'); if (b) { days = +b.dataset.pdays; renderStudioProgress(); } }; }
/** Активное время: тик раз в 15 с, только если окно видимо и было взаимодействие за последнюю минуту. */
export function startTimeTracker() {
  let last = Date.now();
  for (const ev of ['pointerdown', 'keydown', 'touchstart', 'wheel']) addEventListener(ev, () => { last = Date.now(); }, { passive: true });
  setInterval(() => { if (document.visibilityState === 'visible' && Date.now() - last < 60000) addTime(lsStore, 15); }, 15000);
}
export function initStudioProgress(ctx) { C = ctx; startTimeTracker(); }
