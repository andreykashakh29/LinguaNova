const { contextBridge, ipcRenderer } = require('electron');
contextBridge.exposeInMainWorld('native', {
  tts: (text, voice, speed) => ipcRenderer.invoke('tts:speak', text, voice, speed),
  ttsStatus: () => ipcRenderer.invoke('tts:status'),
  ttsWarm: () => ipcRenderer.invoke('tts:warm'),
  ytResolve: (q) => ipcRenderer.invoke('yt:resolve', q),
  ytFeed: (id) => ipcRenderer.invoke('yt:feed', id),
  printDirect: (html) => ipcRenderer.invoke('print:direct', html),
  printPdf: (html, name, open) => ipcRenderer.invoke('print:pdf', html, name, open)
});
