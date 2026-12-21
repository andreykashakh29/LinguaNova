// 0.52: сводка текущего ИИ-движка, возможностей и приватности по реальным настройкам. Чистая функция.
export function engineSummary(s = {}) {
  const cloudKey = !!(s.gemini || s.altKey || s.openaiKey), local = !!s.offlineInstalled, mode = ['auto', 'cloud', 'offline'].includes(s.aiMode) ? s.aiMode : 'auto';
  const cloud = cloudKey && mode !== 'offline', loc = local && (mode !== 'cloud' || !cloudKey);
  const engine = cloud && loc ? 'both' : cloud ? 'cloud' : loc ? 'local' : 'none';
  const label = { both: 'Облако + локальная модель', cloud: 'Облачный ИИ', local: 'Локальная модель (без отправки в облако)', none: 'ИИ не подключён' }[engine];
  const online = s.online !== false;
  const caps = [
    ['Разговор с учителем', engine !== 'none' && (engine !== 'cloud' || online), engine === 'none' ? 'нужен ключ или локальная модель' : engine === 'cloud' && !online ? 'нет сети' : ''],
    ['Живой голосовой разговор', cloud && online && !!(s.gemini || s.openaiKey), cloud ? (online ? '' : 'нет сети') : 'нужен ключ Gemini или OpenAI'],
    ['Уроки, курс, словарь, повторение', true, 'работают без ИИ'],
    ['Шаблонная практика сценариев', true, 'заготовленные фразы, не ИИ'],
    ['Контекстные действия учителя (объяснить, пример, 3 задания)', engine !== 'none', engine === 'none' ? 'нужен ИИ' : '']
  ].map(([name, ok, note]) => ({ name, ok: !!ok, note }));
  const privacy = [
    s.gemini || s.altKey || s.openaiKey ? 'Ключи хранятся только на этом устройстве и не входят в экспорт.' : 'Ключей нет.',
    cloud ? 'В облако уходят ваши реплики учителю (текст и, при голосовом режиме, аудио реплики).' : 'Разговор не отправляется в облако.',
    s.memory ? 'Память учителя включена: в облако добавляется короткая сводка слабых тем, без имени.' : 'Память учителя выключена: облако не получает сводку.',
    'Словарь и прогресс в облако автоматически не отправляются.'
  ];
  return { engine, label, caps, privacy, online };
}
