const { app, BrowserWindow, session, shell, ipcMain } = require('electron');
const path = require('path');
const offline = require('./offline-tts');
const yt = require('./youtube');

// Офлайн-голоса: озвучка в главном процессе
ipcMain.handle('tts:speak', (e, text, voice, speed) => offline.speak(app, text, voice, speed));
ipcMain.handle('tts:status', () => offline.status());
ipcMain.handle('yt:resolve', (e, q) => yt.resolve(q));
ipcMain.handle('yt:feed', (e, id) => yt.feed(id));
ipcMain.handle('tts:warm', () => offline.load(app).then(() => true, () => false));

function createWindow() {
  const win = new BrowserWindow({
    width: 1440,
    height: 920,
    minWidth: 1100,
    minHeight: 720,
    backgroundColor: '#070B16',
    title: 'LinguaNova',
    autoHideMenuBar: true,
    webPreferences: { contextIsolation: true, sandbox: true, preload: path.join(__dirname, 'preload.js') }
  });

  // Микрофон нужен для разговора с учителем
  session.defaultSession.setPermissionRequestHandler((wc, permission, cb) => {
    cb(['media', 'microphone', 'audioCapture'].includes(permission));
  });

  // YouTube-плееру внутри программы нужен адрес страницы (иначе ошибка 153 для file://)
  session.defaultSession.webRequest.onBeforeSendHeaders({ urls: ['https://www.youtube-nocookie.com/*', 'https://www.youtube.com/*', 'https://*.googlevideo.com/*'] }, (d, cb) => {
    d.requestHeaders['Referer'] = 'https://linguanova.app/'; cb({ requestHeaders: d.requestHeaders });
  });

  // Внешние ссылки открываем в браузере
  win.webContents.setWindowOpenHandler(({ url }) => { shell.openExternal(url); return { action: 'deny' }; });

  win.loadFile(path.join(__dirname, 'src', 'index.html'));
}

app.whenReady().then(createWindow);
app.on('window-all-closed', () => app.quit());
