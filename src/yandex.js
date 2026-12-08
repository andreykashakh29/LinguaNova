// Окно «Яндекс»: поиск, Алиса, Нейро, Картинки, Видео, Музыка, Фото на Диске — настоящие сайты Яндекса внутри программы.
// Вход в аккаунт сохраняется (отдельное хранилище), капчу и вход вы проходите сами. Звук идёт через программу.
const TABS = [
  ['search', '🔎 Поиск', 'https://ya.ru/'],
  ['alice', '🟣 Алиса', 'https://alice.yandex.ru/'],
  ['neuro', '🧠 Нейро (в поиске)', 'https://ya.ru/'],
  ['retell', '📝 Пересказ видео', 'https://300.ya.ru/'],
  ['images', '🖼 Картинки', 'https://yandex.ru/images/'],
  ['video', '🎬 Видео', 'https://yandex.ru/video/'],
  ['music', '🎵 Музыка', 'https://music.yandex.ru/'],
  ['photo', '📷 Яндекс Диск (фото)', 'https://disk.yandex.ru/client/photo'],
  ['gphotos', '🖼 Google Фото', 'https://photos.google.com/'],
  ['gdrive', '☁ Google Диск', 'https://drive.google.com/']
];
const UA = 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/130.0.0.0 Safari/537.36';
export function initYandex({ $, toast }) {
  const box = $('#yxBox'); if (!box) return;
  const desktop = !window.Capacitor && !!window.native;
  let cur = null, wv = null;
  $('#yxTabs').innerHTML = TABS.map(([id, n]) => `<button class="sw" data-yx="${id}">${n}</button>`).join('');
  function open(id) {
    const t = TABS.find((x) => x[0] === id) || TABS[0]; cur = t[0];
    document.querySelectorAll('[data-yx]').forEach((b) => { const on = b.dataset.yx === cur; b.classList.toggle('on', on); b.classList.toggle('btn-primary', on); });
    if (!desktop) { window.open(t[2], '_blank'); toast('Открываю Яндекс в браузере телефона'); return; }
    if (!wv) {
      wv = document.createElement('webview'); wv.setAttribute('partition', 'persist:yandex'); wv.setAttribute('useragent', UA);
      wv.style.cssText = 'width:100%;height:calc(100vh - 200px);min-height:420px;border-radius:14px;background:#fff;border:1px solid var(--line)';
      box.appendChild(wv);
      wv.addEventListener('did-navigate', () => { try { $('#yxUrl').value = wv.getURL(); } catch {} });
      wv.addEventListener('did-navigate-in-page', () => { try { $('#yxUrl').value = wv.getURL(); } catch {} });
    }
    wv.src = t[2];
  }
  document.addEventListener('click', (e) => {
    const b = e.target.closest('[data-yx]'); if (b) return open(b.dataset.yx);
    const a = e.target.closest('[data-yxa]'); if (!a || !wv) return;
    const k = a.dataset.yxa; if (k === 'back' && wv.canGoBack()) wv.goBack(); else if (k === 'fwd' && wv.canGoForward()) wv.goForward(); else if (k === 'reload') wv.reload();
    else if (k === 'ext') window.open(wv.getURL(), '_blank');
  });
  $('#yxUrl').onkeydown = (e) => { if (e.key !== 'Enter' || !wv) return; let v = e.target.value.trim(); if (!v) return; if (!/^https?:\/\//.test(v)) v = /^[\w-]+(\.[\w-]+)+(\/|$)/.test(v) && !/\s/.test(v) ? 'https://' + v : 'https://yandex.ru/search/?text=' + encodeURIComponent(v); wv.src = v; };
  return { onView: () => { if (!cur) open('search'); } };
}
