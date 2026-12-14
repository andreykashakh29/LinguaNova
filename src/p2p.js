// P2P-связь между двумя устройствами (WebRTC через PeerJS): комната по коду и синхронизация прогресса.
// Ни аккаунтов, ни ключей: сервер PeerJS только помогает устройствам найти друг друга, данные идут напрямую.
const PREFIX = 'lnova-';
const ABC = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
export const p2pAvailable = () => typeof window !== 'undefined' && typeof window.Peer === 'function';
const newCode = () => Array.from({ length: 6 }, () => ABC[Math.floor(Math.random() * ABC.length)]).join('');
export const cleanCode = (s) => String(s || '').toUpperCase().replace(/[^A-Z0-9]/g, '').replace(/[01OI]/g, '').slice(0, 6);

function mkLink(peer, code) {
  const hs = { open: [], data: [], close: [] };
  const emit = (t, v) => hs[t].forEach((f) => { try { f(v); } catch (e) { console.warn(e); } });
  let conn = null, closed = false;
  const link = {
    code, isOpen: false,
    on(t, f) { hs[t].push(f); return link; },
    send(o) { if (conn && conn.open) conn.send(JSON.stringify(o)); },
    close() { closed = true; try { peer.destroy(); } catch {} },
    _attach(c) {
      if (conn && conn.open) { try { c.close(); } catch {} return; } // только один собеседник
      conn = c;
      const opened = () => { link.isOpen = true; emit('open'); };
      if (c.open) opened(); else c.on('open', opened);
      c.on('data', (d) => { try { emit('data', typeof d === 'string' ? JSON.parse(d) : d); } catch {} });
      c.on('close', () => { link.isOpen = false; if (!closed) emit('close'); });
      c.on('error', () => { link.isOpen = false; if (!closed) emit('close'); });
    }
  };
  peer.on('disconnected', () => { try { if (!closed) peer.reconnect(); } catch {} });
  return link;
}

// Создать комнату: ждёт, пока друг введёт код
export function createRoom(tries = 0) {
  return new Promise((res, rej) => {
    if (!p2pAvailable()) return rej(new Error('Модуль связи не загружен'));
    const code = newCode(); let peer;
    try { peer = new window.Peer(PREFIX + code, { debug: 0 }); } catch (e) { return rej(e); }
    const link = mkLink(peer, code);
    peer.on('open', () => res(link));
    peer.on('connection', (c) => link._attach(c));
    peer.on('error', (e) => {
      if (e.type === 'unavailable-id' && tries < 4) { try { peer.destroy(); } catch {} createRoom(tries + 1).then(res, rej); } else rej(new Error(e.type === 'network' || e.type === 'server-error' || e.type === 'socket-error' ? 'Нет связи с сервером. Проверьте интернет.' : (e.message || e.type)));
    });
    setTimeout(() => rej(new Error('Нет связи с сервером. Проверьте интернет.')), 15000);
  });
}

// Войти в комнату по коду
export function joinRoom(codeRaw) {
  return new Promise((res, rej) => {
    const code = cleanCode(codeRaw);
    if (!p2pAvailable()) return rej(new Error('Модуль связи не загружен'));
    if (code.length !== 6) return rej(new Error('Код — 6 символов'));
    let peer, done = false;
    try { peer = new window.Peer({ debug: 0 }); } catch (e) { return rej(e); }
    const link = mkLink(peer, code);
    const fail = (m) => { if (done) return; done = true; try { peer.destroy(); } catch {} rej(new Error(m)); };
    peer.on('open', () => { const c = peer.connect(PREFIX + code, { reliable: true }); link._attach(c); });
    link.on('open', () => { if (!done) { done = true; res(link); } });
    peer.on('error', (e) => fail(e.type === 'peer-unavailable' ? 'Комната с таким кодом не найдена. Проверьте код и что друг его показывает.' : e.type === 'network' || e.type === 'server-error' || e.type === 'socket-error' ? 'Нет связи с сервером. Проверьте интернет.' : (e.message || e.type)));
    setTimeout(() => fail('Не удалось соединиться. Попробуйте ещё раз.'), 20000);
  });
}

// ---------- Синхронизация прогресса ----------
const SYNC_KEYS = ['xp', 'streak', 'lastDay', 'daily', 'srs', 'prog', 'badges', 'goalDays', 'goalDone', 'favWords', 'minutes', 'level', 'best', 'readDone', 'duels', 'freeze', 'videoAI', 'myTexts'];
const key = (k) => 'ln_' + k;
const rd = (k) => { try { const v = localStorage.getItem(key(k)); return v == null ? undefined : JSON.parse(v); } catch { return undefined; } };
export const snapshot = () => { const o = {}; for (const k of SYNC_KEYS) { const v = rd(k); if (v !== undefined) o[k] = v; } return o; };
const isObj = (x) => x && typeof x === 'object' && !Array.isArray(x);
const dateNum = (s) => { const t = Date.parse(s); return isNaN(t) ? 0 : t; };
function merge(k, a, b) {
  if (a === undefined) return b; if (b === undefined) return a;
  if (k === 'lastDay') return dateNum(a) >= dateNum(b) ? a : b;
  if (typeof a === 'number' && typeof b === 'number') return Math.max(a, b);
  if (Array.isArray(a) && Array.isArray(b)) {
    const seen = new Set(), out = [];
    for (const x of [...a, ...b]) { const s = JSON.stringify(x); if (!seen.has(s)) { seen.add(s); out.push(x); } }
    return k === 'duels' ? out.sort((p, q) => (q.at || 0) - (p.at || 0)).slice(0, 20) : out;
  }
  if (isObj(a) && isObj(b)) {
    const out = { ...a };
    for (const kk of Object.keys(b)) {
      if (!(kk in a)) { out[kk] = b[kk]; continue; }
      const x = a[kk], y = b[kk];
      if (k === 'srs' && isObj(x) && isObj(y)) out[kk] = ((y.reps || 0) + (y.lapses || 0) > (x.reps || 0) + (x.lapses || 0)) ? y : x; // у кого больше повторений
      else out[kk] = merge(kk, x, y);
    }
    return out;
  }
  return a; // строки и прочее: оставляем своё
}
export function applySnapshot(remote) {
  let n = 0;
  for (const k of SYNC_KEYS) {
    if (!(k in remote)) continue;
    const m = merge(k, rd(k), remote[k]);
    if (JSON.stringify(m) !== JSON.stringify(rd(k))) { localStorage.setItem(key(k), JSON.stringify(m)); n++; }
  }
  return n;
}

export function initSync({ $, toast, after }) {
  if (!after) return;
  const card = document.createElement('div'); card.className = 'g card';
  card.innerHTML = `<div class="label">СИНХРОНИЗАЦИЯ ТЕЛЕФОН ↔ ПК</div>
    <div class="sub">Откройте программу на обоих устройствах. На одном нажмите «Показать код», на другом введите его. Прогресс объединится: XP, серия, слова, достижения (берётся лучшее с каждого устройства). Ключи сервисов не передаются.</div>
    <div class="row" style="flex-wrap:wrap;gap:8px"><button class="btn" id="syShow">📤 Показать код</button><input class="field" id="syCode" placeholder="Код" maxlength="6" autocomplete="off" autocapitalize="characters" style="width:110px;text-transform:uppercase"><button class="btn" id="syJoin">📥 Ввести код</button></div>
    <div class="sub" id="syState"></div>`;
  after.after(card);
  const st = (t) => { $('#syState').innerHTML = t; };
  let cur = null;
  const stop = () => { if (cur) { cur.close(); cur = null; } };
  const wire = (link) => {
    cur = link; let got = false, sent = false;
    const send = () => { if (!sent) { sent = true; link.send({ t: 'snap', d: snapshot() }); } };
    link.on('open', () => { st('🔗 Соединено, обмениваю прогресс…'); send(); });
    link.on('data', (m) => {
      if (m.t !== 'snap' || got) return; got = true; send();
      const n = applySnapshot(m.d || {});
      st(n ? `✅ Готово: обновлено пунктов — ${n}. Перезапускаю экран…` : '✅ Всё уже совпадает.');
      toast(n ? 'Прогресс объединён' : 'Данные уже одинаковые');
      setTimeout(() => { stop(); if (n) location.reload(); }, 1500);
    });
    link.on('close', () => { if (!got) st('⚠️ Связь прервалась до обмена. Попробуйте ещё раз.'); });
    if (link.isOpen) { st('🔗 Соединено, обмениваю прогресс…'); send(); }
  };
  $('#syShow').onclick = async () => {
    stop(); st('Создаю код…');
    try { const l = await createRoom(); st(`Код: <b style="font-size:26px;letter-spacing:4px">${l.code}</b><br>Введите его на другом устройстве (держите это окно открытым).`); wire(l); } catch (e) { st('⚠️ ' + e.message); }
  };
  $('#syJoin').onclick = async () => {
    stop(); st('Подключаюсь…');
    try { const l = await joinRoom($('#syCode').value); wire(l); } catch (e) { st('⚠️ ' + e.message); }
  };
}
