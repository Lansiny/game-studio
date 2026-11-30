'use strict'

const { app, protocol, BrowserWindow, Menu, ipcMain, dialog } = require('electron')
const { createProtocol } = require('vue-cli-plugin-electron-builder/lib')
const { buildMenuTemplate } = require('./menu')
const path = require('path')
const isDevelopment = process.env.NODE_ENV !== 'production'

// Scheme must be registered before the app is ready
protocol.registerSchemesAsPrivileged([{ scheme: 'app', privileges: { secure: true, standard: true } }])

let mainWindow = null

const sendAction = handle => {
  if (mainWindow && !mainWindow.isDestroyed()) {
    mainWindow.webContents.send('menu-action', handle)
  }
}

const toggleDevTools = () => {
  if (mainWindow && !mainWindow.isDestroyed()) {
    mainWindow.webContents.toggleDevTools()
  }
}

const reloadWindow = () => {
  if (mainWindow && !mainWindow.isDestroyed()) {
    mainWindow.reload()
  }
}

// 项目打开 / 关闭后重建菜单，切换各菜单项的可用状态
const applyMenu = isOpened => {
  const template = buildMenuTemplate({
    isOpened,
    sendAction,
    toggleDevTools,
    reload: reloadWindow,
    quit: () => app.quit(),
  })
  Menu.setApplicationMenu(Menu.buildFromTemplate(template))
}

// 渲染进程需要系统文件对话框；其余文件读写仍由渲染进程直接调 fs
ipcMain.handle('dialog:open', (event, options = {}) => {
  const win = BrowserWindow.getFocusedWindow()
  const result = win ? dialog.showOpenDialogSync(win, options) : dialog.showOpenDialogSync(options)
  return result || []
})

ipcMain.on('menu-state', (event, isOpened) => {
  applyMenu(Boolean(isOpened))
})

async function createWindow() {
  mainWindow = new BrowserWindow({
    icon: path.join(__dirname, '../icon.ico'),
    resizable: true,
    center: true,
    width: 1280 + 16,
    height: 720 + 39,
    minWidth: 1280 + 16,
    minHeight: 720 + 59,
    webPreferences: {
      webSecurity: false,
      nodeIntegration: true,
      contextIsolation: false,
    },
  })

  applyMenu(false)

  // 加载网页，如果是开发模式则加载服务器的url
  if (process.env.WEBPACK_DEV_SERVER_URL) {
    await mainWindow.loadURL(process.env.WEBPACK_DEV_SERVER_URL)
    // await win.loadURL('https://webglreport.com/?v=1')
    mainWindow.webContents.openDevTools({ mode: 'detach' })
  } else {
    createProtocol('app')
    mainWindow.loadURL('app://./index.html')
  }

  mainWindow.once('ready-to-show', () => {
    mainWindow.show()
  })

  mainWindow.on('closed', () => {
    mainWindow = null
  })
}

// 关闭所有窗口后退出。
app.on('window-all-closed', () => {
  // 在macOS上，应用程序及其菜单栏通常保持活动状态，直到用户使用Cmd+Q明确退出
  if (process.platform !== 'darwin') {
    app.quit()
  }
})

app.on('activate', () => {
  // 在macOS上，当单击dock图标并且没有其他窗口打开时，通常会在应用程序中重新创建一个窗口。
  if (BrowserWindow.getAllWindows().length === 0) createWindow()
})

//初始化并准备好创建浏览器窗口，某些API只能在此事件发生后使用。
app.whenReady().then(createWindow)

// 在开发模式下，根据请求从主进程干净地退出。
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
