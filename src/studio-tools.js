// 0.52: контекстные действия учителя, сводка движка/приватности, экспорт и импорт учебных данных.
import { createTutorActions, ACTIONS } from './tutor-actions.js';
import { engineSummary } from './engine-summary.js';
import * as DT from './data-transfer.js';
import { effectiveLevel } from './profile.js';
let C, actions, pending = null, lastOut = '', seq = 0, TS = null;
// Для переноса данных — строгий адаптер (исключения записи не глотаются, запись проверяется чтением). Глобальный S не меняется.
const ts = () => TS || (TS = DT.strictStore());
const refreshAll = () => { try { C.refreshAll ? C.refreshAll() : C.refreshHome && C.refreshHome(); } catch {} };
function summaryInput() {
  const alt = C.S.get('altAI', null) || {}, more = C.S.get('altMore', {}) || {};
  return { gemini: !!C.S.get('gemini', ''), altKey: !!alt.key || Object.values(more).some((x) => x && x.key), openaiKey: !!(more.openai && more.openai.key), offlineInstalled: !!C.offlineInstalled(), aiMode: C.aiMode(), memory: C.S.get('tutorMemory', false) === true, online: navigator.onLine };
}
export function renderTutorActions() {
  const box = C.$('#tutorActions'); if (!box) return;
  box.innerHTML = `<div class="ln-kicker">ДЕЙСТВИЯ С ПОСЛЕДНИМ ОТВЕТОМ</div><div class="row">${ACTIONS.map((a) => `<button type="button" class="chip" data-tact="${a.id}">${C.esc(a.label)}</button>`).join('')}<button type="button" class="chip" id="tactCancel" hidden>Отмена</button></div><div class="ln-feedback" id="tactOut" aria-live="polite">${C.esc(lastOut)}</div>`;
}
function setBusy(b) { const c = C.$('#tactCancel'); if (c) c.hidden = !b; document.querySelectorAll('[data-tact]').forEach((x) => { x.disabled = b; }); }
export function renderTools() {
  const box = C.$('#studioTools'); if (!box) return;
  const e = engineSummary(summaryInput());
  box.innerHTML = `<div class="ln-panel"><div class="ln-kicker">ДВИЖОК И ПРИВАТНОСТЬ</div><h2 class="ln-title">${C.esc(e.label)}</h2>
    <ul class="ln-step-list">${e.caps.map((c) => `<li class="ln-step"><span>${C.esc(c.name)}${c.note ? ` <span class="ln-caption">· ${C.esc(c.note)}</span>` : ''}</span><span class="ln-pill">${c.ok ? 'доступно' : 'недоступно'}</span></li>`).join('')}</ul>
    <ul class="ln-caption">${e.privacy.map((p) => `<li>${C.esc(p)}</li>`).join('')}</ul></div>
  <div class="ln-panel"><div class="ln-kicker">ПЕРЕНОС УЧЕБНЫХ ДАННЫХ</div><h2 class="ln-title">Экспорт и импорт</h2>
    <p class="ln-caption">В файл попадают только прогресс, словарь, ошибки и настройки обучения. Ключи, имя, память учителя и чаты не экспортируются. Перед импортом вы увидите предпросмотр; данные объединяются, а прежние сохраняются в резервной копии. Скачивание файла браузером/Windows работает; на Android сохранение файла не проверялось.</p>
    <div class="row"><button type="button" class="btn" id="dtExport">Скачать файл</button><label class="btn" for="dtFile">Выбрать файл для импорта</label><input type="file" id="dtFile" accept="application/json,.json" hidden></div>
    <div id="dtPreview" aria-live="polite"></div>
    ${DT.hasBackup(ts()) ? '<div class="row"><button type="button" class="btn" id="dtUndo">Отменить последний импорт</button></div>' : ''}</div>`;
}
function showPreview(pv, name) {
  const p = C.$('#dtPreview'); if (!p) return; pending = pv.ok ? pv : null;
  if (!pv.ok) { p.innerHTML = `<div class="ln-feedback"><b>Импорт невозможен:</b><ul>${pv.errors.map((x) => `<li>${C.esc(x)}</li>`).join('')}</ul>Ваши данные не изменены.</div>`; return; }
  const rej = (pv.rejected || []).map((x) => `<li>${C.esc(x.key)} — ${C.esc(x.reason)}</li>`).join(''), warn = (pv.warnings || []).map((x) => `<li>${C.esc(x)}</li>`).join('');
  const L = { new: 'новое', merge: 'объединить', same: 'без изменений' };
  p.innerHTML = `<div class="ln-panel"><div class="ln-kicker">ПРЕДПРОСМОТР · ${C.esc(name || '')}</div><ul class="ln-step-list">${pv.summary.map((s) => `<li class="ln-step"><span>${C.esc(s.key)} <span class="ln-caption">· записей: ${s.size}</span></span><span class="ln-pill">${L[s.state]}</span></li>`).join('')}</ul>${pv.ignored.length ? `<p class="ln-caption">Пропущено (не учебные данные): ${pv.ignored.map(C.esc).join(', ')}</p>` : ''}${rej ? `<div class="ln-feedback"><b>Отклонены повреждённые разделы (они не будут импортированы):</b><ul>${rej}</ul></div>` : ''}${warn ? `<div class="ln-feedback"><b>Предупреждения:</b><ul>${warn}</ul></div>` : ''}<div class="row"><button type="button" class="btn btn-primary" id="dtApply">Импортировать</button><button type="button" class="btn" id="dtCancel">Отмена</button></div></div>`;
}
function doExport() {
  const pv = C.$('#dtPreview'), say = (m) => { if (pv) pv.innerHTML = `<div class="ln-feedback" role="status">${C.esc(m)}</div>`; C.toast(m.split('.')[0]); };
  try {
    const ex = DT.buildExport(ts()), json = JSON.stringify(ex, null, 1);
    if (json.length > DT.MAX_BYTES) return say('Файл получился больше 5 МБ — его нельзя будет импортировать обратно, поэтому он не создан.');
    const name = 'linguanova-progress-' + new Date().toISOString().slice(0, 10) + '.json', blob = new Blob([json], { type: 'application/json' }), a = document.createElement('a');
    a.href = URL.createObjectURL(blob); a.download = name; document.body.appendChild(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 2000);
    // Приложение не может узнать, что файл реально записан на диск: сообщаем только о запросе скачивания.
    say(`Запрошено скачивание файла «${name}» (без ключей и чатов). Проверьте папку «Загрузки». Подтвердить сохранение приложение не может; на Android скачивание не проверялось.${ex.omitted ? ' Не включены повреждённые разделы: ' + ex.omitted.join(', ') + '.' : ''}`);
  } catch (e) { say('Не удалось подготовить файл: ' + (e && e.message || 'ошибка')); }
}
export function initStudioTools(ctx) {
  C = ctx; renderTutorActions(); renderTools();
  actions = createTutorActions({ last: () => ({ en: C.lastReply().en, ru: C.lastReply().ru }), aiOk: () => C.aiOk(), ask: async (prompt) => { const r = await C.askJSON(prompt + '\nReturn ONLY JSON: {"result":"<your answer, plain text, short>"}'); return r && r.result; }, say: (t, slow) => C.say(t, slow), addWords: (l) => C.addWords(l), chatBusy: () => C.chatBusy(), level: () => effectiveLevel(C.S) });
  document.addEventListener('click', async (e) => {
    const t = e.target.closest && e.target.closest('[data-tact]');
    if (t) { if (actions.busy()) return; const my = ++seq, out = C.$('#tactOut'); setBusy(true); if (out) out.textContent = 'Выполняю…'; const r = await actions.run(t.dataset.tact);
      if (my !== seq) return; // отменён или вытеснен новым запросом: поздний результат интерфейс не трогает
      setBusy(false); lastOut = r.status === 'cancelled' ? 'Запрос отменён.' : r.text; const o2 = C.$('#tactOut'); if (o2) o2.textContent = lastOut; return; }
    if (e.target.closest('#tactCancel')) { if (actions.cancel()) { seq++; lastOut = 'Запрос отменён.'; const o = C.$('#tactOut'); if (o) o.textContent = lastOut; } setBusy(false); return; }
    if (e.target.closest('#dtExport')) { doExport(); return; }
    if (e.target.closest('#dtApply') && pending) { let r; try { r = DT.applyImport(ts(), pending); } catch (err) { r = { ok: false, error: 'Ошибка импорта: ' + (err && err.message || err) }; } pending = null;
      renderTools(); const pv = C.$('#dtPreview'); if (pv) pv.innerHTML = `<div class="ln-feedback" role="status"><b>${r.ok ? 'Импорт выполнен' : 'Импорт не выполнен'}</b><br>${C.esc(r.ok ? `Записаны разделы: ${r.keys.join(', ')}. Прежние данные сохранены в резервной копии — её можно вернуть кнопкой «Отменить последний импорт».` : r.error)}</div>`;
      C.toast(r.ok ? 'Импорт выполнен' : 'Импорт не выполнен'); refreshAll(); return; }
    if (e.target.closest('#dtCancel')) { pending = null; const p = C.$('#dtPreview'); if (p) p.innerHTML = ''; return; }
    if (e.target.closest('#dtUndo')) { if (confirm('Вернуть данные, как они были до последнего импорта?')) { const r = DT.undoImportDetailed(ts()); renderTools(); const pv = C.$('#dtPreview'); if (pv) pv.innerHTML = `<div class="ln-feedback" role="status">${C.esc(r.ok ? 'Импорт отменён: данные возвращены.' + (r.note ? ' ' + r.note : '') : r.error)}</div>`; C.toast(r.ok ? 'Импорт отменён' : 'Не удалось отменить импорт'); refreshAll(); } }
  });
  document.addEventListener('change', async (e) => {
    if (e.target.id !== 'dtFile') return; const f = e.target.files && e.target.files[0]; e.target.value = ''; if (!f) return;
    if (f.size > DT.MAX_BYTES) return showPreview({ ok: false, errors: ['Файл слишком большой (максимум 5 МБ).'] });
    let text = ''; try { text = await f.text(); } catch { return showPreview({ ok: false, errors: ['Не удалось прочитать файл.'] }); }
    showPreview(DT.previewImport(text, ts()), f.name);
  });
  document.addEventListener('change', (e) => { if (e.target.id === 'gemKey' || e.target.id === 'tutorMemory') renderTools(); });
  document.addEventListener('click', (e) => { if (e.target.closest('#saveKey, #altSave, #altOff, #memToggle')) setTimeout(renderTools, 100); });
}
