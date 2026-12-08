const { app, BrowserWindow, session, shell, ipcMain, dialog } = require('electron');
const path = require('path');
const offline = require('./offline-tts');
const yt = require('./youtube');
const kb = require('./kb');
const llm = require('./llm');
const stt = require('./stt');

// Офлайн-база английского
ipcMain.handle('kb:word', (e, w) => kb.word(app, w));
ipcMain.handle('kb:search', (e, q, n) => kb.search(app, q, n));
ipcMain.handle('kb:phrases', (e, q, n) => kb.findPhrases(app, q, n));
ipcMain.handle('kb:context', (e, t) => kb.context(app, t));
ipcMain.handle('kb:stats', () => kb.stats(app));
// Офлайн-ИИ (локальная модель)
ipcMain.handle('llm:status', () => llm.status(app));
ipcMain.handle('llm:download', (e, id) => llm.download(app, id, (s) => { try { e.sender.send('llm:progress', s); } catch {} }).then(() => true));
ipcMain.handle('llm:chat', (e, req, chunkId) => llm.chat(app, req, chunkId ? (t) => { try { e.sender.send('llm:chunk', chunkId, t); } catch {} } : undefined));
ipcMain.handle('llm:warm', () => llm.load(app).then(() => true, (err) => String(err.message)));
ipcMain.handle('llm:active', (e, id) => llm.setActive(app, id));
ipcMain.handle('llm:remove', (e, id) => llm.remove(app, id));
// Офлайн-распознавание речи
ipcMain.handle('stt:transcribe', (e, audio, lang) => stt.transcribe(app, offline.modelsDir(app), audio, lang));
ipcMain.handle('stt:status', () => stt.status());
ipcMain.handle('stt:warm', () => stt.load(app, offline.modelsDir(app)).then(() => true, (err) => String(err.message)));

// Офлайн-голоса: озвучка в главном процессе
ipcMain.handle('tts:speak', (e, text, voice, speed) => offline.speak(app, text, voice, speed));
ipcMain.handle('tts:status', () => offline.status());
// Печать: напрямую на принтер или в PDF (папка Документы/LinguaNova — можно открыть в PrintStudio)
async function printWin(html) {
  const w = new BrowserWindow({ show: false, webPreferences: { sandbox: true } });
  await w.loadURL('data:text/html;charset=utf-8,' + encodeURIComponent(html));
  return w;
}
// запросы к другим нейросетям (DeepSeek и т.п.) идут из основного процесса — без ограничений CORS
ipcMain.handle('http:post', async (e, url, headers, body) => {
  if (!/^https:\/\//.test(String(url))) throw new Error('Только https');
  const ac = new AbortController(), to = setTimeout(() => ac.abort(), 60000);
  try { const r = await fetch(url, { method: 'POST', headers, body, signal: ac.signal }); return { status: r.status, text: await r.text() }; }
  finally { clearTimeout(to); }
});
// Печать — в окне браузера по умолчанию (Яндекс.Браузер, Chrome…): страница открывается и сама вызывает печать
ipcMain.handle('print:direct', async (e, html) => {
  const bar = '<style>.ln-bar{position:fixed;top:0;left:0;right:0;z-index:99;background:#14352c;color:#fff;font:15px Segoe UI,sans-serif;padding:10px 16px;text-align:center}.ln-bar+*{margin-top:0}@media print{.ln-bar{display:none!important}}</style>'
    + '<div class="ln-bar">Для экономии бумаги в окне печати откройте «Ещё настройки» и включите «Печать на обеих сторонах». '
    + '<span id="lnFlip" style="display:none">Переплёт: <select id="lnSel" style="padding:3px 6px"><option value="long">по длинному краю</option><option value="short">по короткому краю</option></select> — в окне печати выберите ТАКОЙ ЖЕ. </span>'
    + '<button onclick="print()" style="margin-left:12px;padding:4px 12px">Печать</button></div>'
    + '<script>addEventListener("load",function(){var b=document.body,s=document.getElementById("lnSel");if(document.querySelector(".back-var")){document.getElementById("lnFlip").style.display="inline";s.value=b.dataset.flip||"long";s.onchange=function(){b.dataset.flip=s.value};}setTimeout(function(){print()},700)})</script>';
  const out = /<\/body>/i.test(html) ? html.replace(/<body([^>]*)>/i, (s) => s + bar) : bar + html;
  const fs = require('fs'), os = require('os');
  const file = path.join(os.tmpdir(), 'LinguaNova-print-' + Date.now() + '.html');
  fs.writeFileSync(file, out, 'utf8');
  const err = await shell.openPath(file);
  if (err) throw new Error(err);
  return true;
});
ipcMain.handle('print:pdf', async (e, html, name, open) => {
  const w = await printWin(html);
  const pdf = await w.webContents.printToPDF({ printBackground: true, pageSize: 'A4', margins: { marginType: 'none' } });
  w.close();
  const dir = path.join(app.getPath('documents'), 'LinguaNova');
  require('fs').mkdirSync(dir, { recursive: true });
  const file = path.join(dir, (name || 'LinguaNova') .replace(/[\\/:*?"<>|]/g, '_') + '.pdf');
  require('fs').writeFileSync(file, pdf);
  if (open === 'file') shell.openPath(file); else if (open === 'folder') shell.showItemInFolder(file);
  return file;
});
// Сканер: наблюдение за папкой со сканами — новый файл-картинка сразу уходит в приложение (проверка бланка)
let scanWatcher = null, scanDir = '';
const scanSeen = new Map();
ipcMain.handle('scan:pick', async () => {
  const r = await dialog.showOpenDialog({ properties: ['openDirectory'], title: 'Папка, куда сканер сохраняет сканы' });
  return r.canceled ? null : r.filePaths[0];
});
ipcMain.handle('scan:watch', async (e, dir) => {
  const fs = require('fs');
  if (scanWatcher) { try { scanWatcher.close(); } catch {} scanWatcher = null; }
  if (!dir || !fs.existsSync(dir)) return false;
  scanDir = dir;
  scanWatcher = fs.watch(dir, (ev, name) => {
    if (!name || !/\.(jpe?g|png|bmp|webp)$/i.test(name)) return;
    const f = path.join(dir, name), key = f;
    clearTimeout(scanSeen.get(key));
    // ждём, пока сканер допишет файл (размер перестанет меняться)
    let last = -1, n = 0;
    const tick = () => {
      let st; try { st = fs.statSync(f); } catch { return; }
      if (st.size > 0 && st.size === last) {
        const mime = /png$/i.test(name) ? 'image/png' : /bmp$/i.test(name) ? 'image/bmp' : /webp$/i.test(name) ? 'image/webp' : 'image/jpeg';
        try { mainWin?.webContents.send('scan:file', { name, mime, data: fs.readFileSync(f).toString('base64') }); } catch {}
        return;
      }
      last = st.size; if (++n < 20) scanSeen.set(key, setTimeout(tick, 700));
    };
    scanSeen.set(key, setTimeout(tick, 900));
  });
  return true;
});
ipcMain.handle('yt:resolve', (e, q) => yt.resolve(q));
ipcMain.handle('yt:feed', (e, id) => yt.feed(id));
ipcMain.handle('tts:warm', () => offline.load(app).then(() => true, () => false));

let mainWin = null;
function createWindow() {
  const win = mainWin = new BrowserWindow({
    width: 1440,
    height: 920,
    minWidth: 1100,
    minHeight: 720,
    backgroundColor: '#070B16',
    title: 'LinguaNova',
    autoHideMenuBar: true,
    show: false,
    webPreferences: { contextIsolation: true, sandbox: true, webviewTag: true, autoplayPolicy: 'no-user-gesture-required', preload: path.join(__dirname, 'preload.js') }
  });
  // открываемся на весь экран (развёрнуто); F11 — полноэкранный режим без рамки
  win.once('ready-to-show', () => { win.maximize(); win.show(); });
  win.webContents.on('before-input-event', (e, inp) => { if (inp.type === 'keyDown' && inp.key === 'F11') { win.setFullScreen(!win.isFullScreen()); e.preventDefault(); } });

  // Микрофон нужен для разговора с учителем
  session.defaultSession.setPermissionRequestHandler((wc, permission, cb) => {
    cb(['media', 'microphone', 'audioCapture'].includes(permission));
  });

  // Окно «Яндекс»: отдельное хранилище (вход сохраняется), микрофон для Алисы, звук для Музыки
  const ys = session.fromPartition('persist:yandex');
  ys.setPermissionRequestHandler((wc, permission, cb) => cb(['media', 'microphone', 'audioCapture', 'notifications', 'fullscreen', 'clipboard-sanitized-write'].includes(permission)));
  ys.on('will-download', (e, item) => { const p = path.join(app.getPath('downloads'), item.getFilename()); item.setSavePath(p); item.once('done', (ev, st) => { if (st === 'completed') shell.showItemInFolder(p); }); });
  ys.setUserAgent('Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/130.0.0.0 Safari/537.36');

  // YouTube-плееру внутри программы нужен адрес страницы (иначе ошибка 153 для file://)
  session.defaultSession.webRequest.onBeforeSendHeaders({ urls: ['https://www.youtube-nocookie.com/*', 'https://www.youtube.com/*', 'https://*.googlevideo.com/*'] }, (d, cb) => {
    d.requestHeaders['Referer'] = 'https://linguanova.app/'; cb({ requestHeaders: d.requestHeaders });
  });

  // Вставка веб-окон только для раздела «Яндекс»: без доступа к системе, с отдельным хранилищем
  win.webContents.on('will-attach-webview', (e, wp, params) => {
    delete wp.preload; wp.nodeIntegration = false; wp.contextIsolation = true; wp.sandbox = true; params.partition = 'persist:yandex';
    if (params.src && !/^https:\/\/([\w-]+\.)*(yandex\.(ru|com|net|kz|by|uz)|ya\.ru)\//.test(params.src)) e.preventDefault();
  });
  // Внешние ссылки открываем в браузере
  win.webContents.setWindowOpenHandler(({ url }) => { shell.openExternal(url); return { action: 'deny' }; });

  win.loadFile(path.join(__dirname, 'src', 'index.html'));
}

app.whenReady().then(createWindow);
app.on('window-all-closed', () => app.quit());
