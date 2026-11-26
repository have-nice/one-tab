const { app, BrowserWindow, ipcMain, screen } = require('electron')
const path = require('node:path')

const DEV_URL = process.env.VITE_DEV_SERVER_URL
const SMOKE = process.argv.includes('--smoke-test')

let mainWindow = null
let miniWindow = null
let latestMiniState = null
let smokeMainOk = false

function loadPage(win, page) {
  if (DEV_URL) {
    win.loadURL(`${DEV_URL}/${page}`)
  } else {
    win.loadFile(path.join(__dirname, '..', 'dist', page))
  }
}

function createMainWindow() {
  mainWindow = new BrowserWindow({
    width: 1180,
    height: 920,
    minWidth: 380,
    minHeight: 620,
    backgroundColor: '#111110',
    show: false,
    autoHideMenuBar: true,
    title: 'One Tab',
    icon: path.join(__dirname, '..', 'build', 'icon.png'),
    webPreferences: {
      preload: path.join(__dirname, 'preload.cjs'),
      contextIsolation: true,
      nodeIntegration: false,
    },
  })

  mainWindow.removeMenu()
  mainWindow.webContents.setWindowOpenHandler(() => ({ action: 'deny' }))
  mainWindow.webContents.on('did-fail-load', (_event, code, description) => {
    console.error(`One Tab failed to load (${code}): ${description}`)
  })
  mainWindow.once('ready-to-show', () => {
    if (!SMOKE) mainWindow.show()
  })
  mainWindow.on('closed', () => {
    mainWindow = null
    if (miniWindow && !miniWindow.isDestroyed()) miniWindow.close()
    app.quit()
  })

  if (SMOKE) {
    mainWindow.webContents.once('did-finish-load', async () => {
      await new Promise((resolve) => setTimeout(resolve, 900))
      smokeMainOk = await mainWindow.webContents
        .executeJavaScript(
          "Boolean(document.querySelector('#new-task')) && document.body.innerText.includes('Focus session')",
        )
        .catch(() => false)
      latestMiniState = {
        remaining: 1500,
        running: true,
        total: 1500,
        taskText: 'Smoke test',
        theme: 'dark',
      }
      openMiniWindow()
    })
  }

  loadPage(mainWindow, 'index.html')
}

function openMiniWindow() {
  if (miniWindow && !miniWindow.isDestroyed()) {
    miniWindow.show()
    return
  }

  const { workArea } = screen.getPrimaryDisplay()
  const width = 280
  const height = 150

  miniWindow = new BrowserWindow({
    width,
    height,
    x: workArea.x + workArea.width - width - 24,
    y: workArea.y + 24,
    frame: false,
    transparent: true,
    backgroundColor: '#00000000',
    resizable: false,
    maximizable: false,
    minimizable: false,
    fullscreenable: false,
    movable: true,
    skipTaskbar: true,
    alwaysOnTop: true,
    hasShadow: true,
    roundedCorners: true,
    show: false,
    title: 'One Tab Clock',
    webPreferences: {
      preload: path.join(__dirname, 'preload.cjs'),
      contextIsolation: true,
      nodeIntegration: false,
    },
  })

  miniWindow.setAlwaysOnTop(true, 'screen-saver')
  miniWindow.setVisibleOnAllWorkspaces(true, { visibleOnFullScreen: true })

  miniWindow.once('ready-to-show', () => {
    if (miniWindow && !miniWindow.isDestroyed() && !SMOKE) miniWindow.show()
  })

  miniWindow.webContents.on('did-finish-load', () => {
    if (miniWindow && !miniWindow.isDestroyed() && latestMiniState) {
      miniWindow.webContents.send('mini:timer', latestMiniState)
    }
    if (SMOKE) {
      setTimeout(async () => {
        const miniOk = miniWindow && !miniWindow.isDestroyed()
          ? await miniWindow.webContents
              .executeJavaScript("document.body.innerText.includes('25:00')")
              .catch(() => false)
          : false
        const ok = smokeMainOk && miniOk
        console.log(ok ? 'SMOKE_OK' : 'SMOKE_FAIL')
        app.exit(ok ? 0 : 1)
      }, 900)
    }
  })

  miniWindow.webContents.on('did-fail-load', (_event, code, description) => {
    console.error(`One Tab clock failed to load (${code}): ${description}`)
  })

  miniWindow.on('closed', () => {
    miniWindow = null
    if (mainWindow && !mainWindow.isDestroyed()) {
      mainWindow.webContents.send('mini:closed')
    }
  })

  loadPage(miniWindow, 'mini.html')
}

function registerIpc() {
  ipcMain.on('mini:open', (_event, state) => {
    latestMiniState = state
    openMiniWindow()
  })

  ipcMain.on('mini:sync', (_event, state) => {
    latestMiniState = state
    if (miniWindow && !miniWindow.isDestroyed()) {
      miniWindow.webContents.send('mini:timer', state)
    }
  })

  ipcMain.on('mini:close', () => {
    if (miniWindow && !miniWindow.isDestroyed()) miniWindow.close()
  })

  ipcMain.on('session:finished', () => {
    if (miniWindow && !miniWindow.isDestroyed()) miniWindow.close()
    if (mainWindow && !mainWindow.isDestroyed()) {
      if (mainWindow.isMinimized()) mainWindow.restore()
      mainWindow.show()
      mainWindow.focus()
      mainWindow.flashFrame(true)
    }
  })
}

const hasLock = app.requestSingleInstanceLock()

if (!hasLock) {
  app.quit()
} else {
  app.on('second-instance', () => {
    if (mainWindow && !mainWindow.isDestroyed()) {
      if (mainWindow.isMinimized()) mainWindow.restore()
      mainWindow.show()
      mainWindow.focus()
    }
  })

  app.whenReady().then(() => {
    registerIpc()
    createMainWindow()

    app.on('activate', () => {
      if (BrowserWindow.getAllWindows().length === 0) createMainWindow()
    })
  })

  app.on('window-all-closed', () => {
    if (process.platform !== 'darwin' || SMOKE) app.quit()
  })
}
