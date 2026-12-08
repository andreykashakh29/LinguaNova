// Собирает все английские слова/фразы/реплики приложения в texts.json для озвучки (Kokoro)
// node tools/voicepack-texts.mjs <папка контента с units.json и courses.json> <выход.json>
import fs from 'fs'; import path from 'path'; import { fileURLToPath } from 'url';
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
globalThis.localStorage = { getItem: () => null, setItem() {}, removeItem() {} }; globalThis.window = globalThis; globalThis.document = { querySelector: () => null, getElementById: () => null };
export const norm = (t) => String(t).replace(/\s+/g, ' ').trim().replace(/^["“”]+|["“”]+$/g, '');
const out = new Set(), outRu = new Set();
const add = (t) => { if (typeof t !== 'string') return; t = norm(t); if (t.length > 1 && t.length < 420 && /[A-Za-z]{2}|^[AaIi]$/.test(t)) out.add(t); };
const addRu = (t) => { if (typeof t !== 'string') return; t = norm(t); if (t.length > 1 && t.length < 420 && /[А-Яа-яЁё]{2}/.test(t)) outRu.add(t); };
const walk = (o, d = 0) => { if (!o || d > 6) return; if (Array.isArray(o)) { o.forEach((x) => walk(x, d + 1)); return; } if (typeof o === 'object') for (const [k, v] of Object.entries(o)) { if (k === 'en') add(v); else if (k === 'ru') addRu(v); else if (typeof v === 'object') walk(v, d + 1); } };
for (const m of ['course.js', 'deep.js', 'wordbank.js']) { const x = await import(path.join(root, 'src', m)); for (const v of Object.values(x)) if (v && typeof v === 'object') walk(v); }
const pairs = (s) => String(s || '').split(/;\s*/).forEach((p) => { const q = p.split('|'); add(q[0]); addRu(q[1]); });
const dir = process.argv[2] || '.';
try { for (const u of JSON.parse(fs.readFileSync(path.join(dir, 'units.json'), 'utf8'))) { pairs(u.w); pairs(u.p); } } catch (e) { console.warn('units.json:', e.message); }
try { for (const s of JSON.parse(fs.readFileSync(path.join(dir, 'courses.json'), 'utf8'))) for (const l of String(s.m).split('\n')) { const k = l[0], b = l.slice(2); if (k === 'W' || k === 'P') pairs(b); else if (k === 'Y') addRu(b); else if (k === 'D') { const q = b.replace(/^[A-Z]:\s*/, '').split(' | '); add(q[0]); addRu(q[1]); } else if (k === 'X') add(b); } } catch (e) { console.warn('courses.json:', e.message); }
const list = [...out].sort(); fs.writeFileSync(process.argv[3] || 'texts.json', JSON.stringify(list)); const ru = [...outRu].sort(); fs.writeFileSync(process.argv[4] || 'texts-ru.json', JSON.stringify(ru)); console.log('текстов:', list.length, 'русских:', ru.length);
