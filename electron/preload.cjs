const { contextBridge, ipcRenderer } = require('electron')

function subscribe(channel, callback) {
  const listener = (_event, payload) => callback(payload)
  ipcRenderer.on(channel, listener)
  return () => ipcRenderer.removeListener(channel, listener)
}

contextBridge.exposeInMainWorld('oneTab', {
  isDesktop: true,
  openMini: (state) => ipcRenderer.send('mini:open', state),
  syncMini: (state) => ipcRenderer.send('mini:sync', state),
  closeMini: () => ipcRenderer.send('mini:close'),
  sessionFinished: () => ipcRenderer.send('session:finished'),
  onMiniTimer: (callback) => subscribe('mini:timer', callback),
  onMiniClosed: (callback) => subscribe('mini:closed', callback),
})
