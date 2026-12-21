// Centralized XP and local-calendar streak accounting.
function dayKey(date, delta = 0) { const d = new Date(date); d.setDate(d.getDate() + delta); return d.toDateString(); }
export function awardActivity(store, amount, date = new Date()) {
  if (!Number.isFinite(amount) || amount <= 0) return false;
  const today = dayKey(date), last = store.get('lastDay', null), daily = store.get('daily', {});
  daily[today] = (Number(daily[today]) || 0) + amount;
  store.set('daily', daily); store.set('xp', (Number(store.get('xp', 0)) || 0) + amount);
  if (last !== today) {
    const old = Number(store.get('streak', 0)) || 0;
    let freeze = Number(store.get('freeze', 0)) || 0, streak = 1;
    if (last === dayKey(date, -1)) { streak = old + 1; if (streak % 7 === 0) freeze = Math.min(2, freeze + 1); }
    else if (last === dayKey(date, -2) && freeze > 0 && old > 0) { freeze--; streak = old + 1; }
    store.set('freeze', freeze); store.set('streak', streak); store.set('lastDay', today);
  } else if (!store.get('streak', 0)) { store.set('streak', 1); }
  return true;
}
export function visibleStreak(store, date = new Date()) {
  const last = store.get('lastDay', null);
  const active = last === dayKey(date) || last === dayKey(date,-1) || (last === dayKey(date,-2) && store.get('freeze',0) > 0);
  return active ? Number(store.get('streak',0)) || 0 : 0;
}
