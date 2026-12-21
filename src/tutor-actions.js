// 0.52: контекстные действия над последним ответом учителя. Локальные — сразу; остальные требуют настроенного ИИ.
// Ничего не выдумывается: нет ИИ/ответа -> понятное сообщение. Один дорогой запрос одновременно; отмена игнорирует поздний результат.
export const ACTIONS = [
  { id: 'simpler', label: 'Объясни проще', ai: true },
  { id: 'example', label: 'Другой пример', ai: true },
  { id: 'translate', label: 'Переведи', ai: false },
  { id: 'tasks', label: 'Дай 3 задания', ai: true },
  { id: 'save', label: 'Добавить фразу в словарь', ai: false },
  { id: 'slow', label: 'Повтори медленнее', ai: false }
];
const PROMPTS = {
  simpler: (en, ru, lvl) => `Explain this in simpler words for a Russian-speaking learner at level ${lvl}. Reply in Russian first, then one very simple English sentence. Text: "${en}"`,
  example: (en, ru, lvl) => `Give ONE different short English example sentence (level ${lvl}) that uses the same idea as: "${en}". Add its Russian translation.`,
  translate: (en) => `Translate into natural Russian: "${en}"`,
  tasks: (en, ru, lvl) => `Create exactly 3 short practice tasks for a Russian-speaking learner (level ${lvl}) based on: "${en}". Tasks in Russian, expected answers in English.`
};
export const clean = (s) => String(s == null ? '' : s).replace(/\s+/g, ' ').trim().slice(0, 400);
/**
 * deps: { last():{en,ru}, aiOk():bool, ask(prompt):Promise<string>, say(text,slow), addWords(list):number, chatBusy():bool, level():string }
 * Возвращает { run(id), cancel(), busy() }. run -> {status:'done'|'error'|'blocked'|'cancelled', text, local}
 */
export function createTutorActions(deps) {
  let token = 0, running = null;
  const blocked = (text) => ({ status: 'blocked', text });
  return {
    busy: () => !!running,
    cancel() { if (!running) return false; token++; running = null; return true; },
    async run(id) {
      const a = ACTIONS.find((x) => x.id === id); if (!a) return blocked('Неизвестное действие.');
      if (running) return blocked('Подождите: предыдущий запрос ещё выполняется (или отмените его).');
      const last = deps.last() || {}, en = clean(last.en), ru = clean(last.ru);
      if (!en && !ru) return blocked('Сначала получите ответ учителя — действия работают с последним ответом.');
      if (a.id === 'slow') { if (!en) return blocked('Нет английской фразы для озвучки.'); deps.say(en, true); return { status: 'done', local: true, text: 'Повторяю медленнее.' }; }
      if (a.id === 'save') {
        if (!en) return blocked('Нет английской фразы для сохранения.');
        if (!ru) return blocked('У последнего ответа нет перевода — переведите его и добавьте снова.');
        const n = deps.addWords([{ en, ru, lvl: 'Из разговора' }]); return { status: 'done', local: true, text: n ? 'Фраза добавлена в словарь.' : 'Эта фраза уже есть в словаре.' };
      }
      if (a.id === 'translate' && ru) return { status: 'done', local: true, text: ru };
      if (deps.chatBusy && deps.chatBusy()) return blocked('Учитель сейчас отвечает — дождитесь окончания.');
      if (!deps.aiOk()) return blocked('Для этого действия нужен ИИ (ключ в Настройках или офлайн-модель). Без ИИ доступны: перевод готового ответа, «Добавить фразу», «Повтори медленнее».');
      const my = ++token; running = my;
      try {
        const out = clean(await deps.ask(PROMPTS[a.id](en || ru, ru, deps.level())));
        if (my !== token) return { status: 'cancelled', text: 'Запрос отменён.' };
        if (!out) return { status: 'error', text: 'ИИ вернул пустой ответ — попробуйте ещё раз.' };
        return { status: 'done', text: out };
      } catch (e) {
        if (my !== token) return { status: 'cancelled', text: 'Запрос отменён.' };
        return { status: 'error', text: 'Не получилось: ' + clean(e && e.message || 'ошибка связи') };
      } finally { if (running === my) running = null; }
    }
  };
}
