// Онлайн-база уроков: новые уроки и слова подтягиваются из интернета без обновления приложения.
// Формат units.json: [{ "id":"x-1", "lvl":"A2", "t":"Название", "e":"🍎", "w":"apple|яблоко|🍎; ...", "p":"I like apples.|Я люблю яблоки.; ..." }]
import { COURSE } from './course.js';
import { mergeDeepSections } from './deep.js';
export const DEFAULT_URL = 'https://raw.githubusercontent.com/andreykashakh29/LinguaNova-content/main/units.json';
const parseList = (str, n) => String(str || '').split(';').map((s) => s.trim()).filter(Boolean).map((s) => s.split('|').map((x) => x.trim()));
const toUnit = (u) => ({ id: u.id, lvl: u.lvl, t: u.t, e: u.e || '📘', remote: true,
  words: parseList(u.w).map(([en, ru, em]) => ({ en, ru, em: em || '' })).filter((x) => x.en && x.ru),
  phrases: parseList(u.p).map(([en, ru]) => ({ en, ru })).filter((x) => x.en && x.ru) });
export function mergeUnits(list) {
  let added = 0;
  for (const raw of Array.isArray(list) ? list : []) {
    if (!raw || !raw.id || !raw.lvl || !raw.t) continue;
    const u = toUnit(raw); if (!u.words.length) continue;
    const i = COURSE.findIndex((x) => x.id === u.id);
    if (i >= 0) { if (COURSE[i].remote) { COURSE[i] = u; } continue; } // встроенные уроки не перезаписываем
    let at = COURSE.length; for (let k = COURSE.length - 1; k >= 0; k--) if (COURSE[k].lvl === u.lvl) { at = k + 1; break; }
    COURSE.splice(at, 0, u); added++;
  }
  return added;
}
export async function syncRemote({ S, toast, force }) {
  mergeUnits(S.get('remoteUnits', [])); try { mergeDeepSections(S.get('remoteCourses', [])); } catch (e) { console.warn('courses', e); }
  const url = S.get('contentUrl', '') || DEFAULT_URL;
  try {
    const ctl = new AbortController(), t = setTimeout(() => ctl.abort(), 10000);
    const r = await fetch(url + (url.includes('?') ? '&' : '?') + 't=' + Date.now(), { signal: ctl.signal, cache: 'no-store' }); clearTimeout(t);
    if (!r.ok) throw new Error('HTTP ' + r.status);
    const list = await r.json();
    const before = S.get('remoteUnits', []).length;
    const added = mergeUnits(list);
    S.set('remoteUnits', list);
    // курсы (медицина и психология): courses.json рядом с units.json
    let addedC = 0;
    try {
      const cu = url.replace(/units\.json(\?.*)?$/, 'courses.json'), rc = await fetch(cu + (cu.includes('?') ? '&' : '?') + 't=' + Date.now(), { cache: 'no-store' });
      if (rc.ok) { const cl = await rc.json(); addedC = mergeDeepSections(cl); S.set('remoteCourses', cl); }
    } catch (e) { console.warn('courses sync', e); }
    if (force || added || addedC) toast(added || addedC ? `Новое: уроков ${added}, модулей курсов ${addedC}` : 'Новых уроков пока нет');
    return { total: Array.isArray(list) ? list.length : 0, added, before };
  } catch (e) { if (force) toast('Не удалось загрузить: ' + e.message); return null; }
}
