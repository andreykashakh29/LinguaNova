// Перевод английских фраз приложения на русский (для озвучки «английский + перевод»): берётся из встроенных данных уроков
import * as COURSE from './course.js'; import * as DEEP from './deep.js'; import * as WB from './wordbank.js';
const norm = (t) => String(t).replace(/\s+/g, ' ').trim().replace(/^["“”]+|["“”]+$/g, '');
let M = null, stamp = 0;
function build() {
  M = new Map();
  const put = (en, ru) => { if (typeof en === 'string' && typeof ru === 'string' && /[А-Яа-яЁё]/.test(ru) && /[A-Za-z]/.test(en)) { const k = norm(en).toLowerCase(); if (!M.has(k)) M.set(k, ru); } };
  const walk = (o, d = 0) => {
    if (!o || d > 8) return;
    if (Array.isArray(o)) {
      if (o.length >= 2 && typeof o[0] === 'string' && typeof o[1] === 'string') put(o[0], o[1]);
      o.forEach((x) => walk(x, d + 1)); return;
    }
    if (typeof o === 'object') { put(o.en, o.ru); for (const v of Object.values(o)) walk(v, d + 1); }
  };
  for (const m of [COURSE, DEEP, WB]) for (const v of Object.values(m)) if (v && typeof v === 'object') walk(v);
}
export function ruFor(en) {
  if (!M || Date.now() - stamp > 60000) { build(); stamp = Date.now(); }
  const k = norm(en).toLowerCase();
  return M.get(k) || M.get(k.replace(/[.!?]+$/, '')) || null;
}
