'use strict'

const { session, app, protocol, BrowserWindow, Menu, globalShortcut } = require('electron')
const { createProtocol } = require('vue-cli-plugin-electron-builder/lib')
const path = require('path')
const windowConfig = require('./window_config')
const isDevelopment = process.env.NODE_ENV !== 'production'

// Scheme must be registered before the app is ready
protocol.registerSchemesAsPrivileged([{ scheme: 'app', privileges: { secure: true, standard: true } }])

async function createWindow() {
  const win = new BrowserWindow(windowConfig.main)

  require('@electron/remote/main').initialize()
  require('@electron/remote/main').enable(win.webContents)

  Menu.setApplicationMenu(null)

  if (process.env.WEBPACK_DEV_SERVER_URL) {
    // Load the url of the dev server if in development mode
    await win.loadURL(process.env.WEBPACK_DEV_SERVER_URL)
  } else {
    createProtocol('app')
    win.loadURL('app://./index.html')
  }

  // 开发模式按快捷键打开调试工具
  if (isDevelopment && !process.env.IS_TEST) {
    win.webContents.openDevTools({ mode: 'detach' })
  }

  win.once('ready-to-show', () => {
    win.show()
  })
}

// Quit when all windows are closed.
app.on('window-all-closed', () => {
  // On macOS it is common for applications and their menu bar
  // to stay active until the user quits explicitly with Cmd + Q
  if (process.platform !== 'darwin') {
    app.quit()
  }
})

app.on('activate', () => {
  // On macOS it's common to re-create a window in the app when the
  // dock icon is clicked and there are no other windows open.
  if (BrowserWindow.getAllWindows().length === 0) createWindow()
})

app.on('ready', async () => {
  // TIPS: 运行electron:serve时会报警告
  // 按提示删除manifest.json下的两个字段即可，其实不改也没影响。
  if (isDevelopment && !process.env.IS_TEST) {
    session.defaultSession
      .loadExtension(path.join(process.cwd(), '/extraResources/devTools'))
      .catch(e => {
        console.error('Vue Devtools 安装失败:', e.toString())
      })
      .then(e => {})
  }

  createWindow()
})

app.on('will-quit', () => {
  globalShortcut.unregisterAll()
})

// Exit cleanly on request from parent process in development mode.
if (isDevelopment) {
  if (process.platform === 'win32') {
    process.on('message', data => {
      if (data === 'graceful-exit') {
        app.quit()
      }
    })
  } else {
    process.on('SIGTERM', () => {
      app.quit()
    })
  }
}
