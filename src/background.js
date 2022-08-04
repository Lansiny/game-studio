'use strict'

const { app, protocol, BrowserWindow, Menu, globalShortcut, ipcMain } = require('electron')
const { createProtocol } = require('vue-cli-plugin-electron-builder/lib')

const isDevelopment = process.env.NODE_ENV !== 'production'

// Scheme must be registered before the app is ready
protocol.registerSchemesAsPrivileged([{ scheme: 'app', privileges: { secure: true, standard: true } }])

async function createWindow() {
  const win = new BrowserWindow({
    // icon: './assets/logo.png',
    resizable: true,
    backgroundColor: '#eaedf1',
    center: true,
    width: 1280,
    height: 720,
    minWidth: 1280,
    minHeight: 720,
    // autoHideMenuBar: true,
    webPreferences: {
      webSecurity: false,
      nodeIntegration: true,
      contextIsolation: false,
    },
  })

  require('@electron/remote/main').initialize()
  require('@electron/remote/main').enable(win.webContents)

  Menu.setApplicationMenu(null)

  // 加载网页，如果是开发模式则加载服务器的url
  if (process.env.WEBPACK_DEV_SERVER_URL) {
    await win.loadURL(process.env.WEBPACK_DEV_SERVER_URL)
  } else {
    createProtocol('app')
    win.loadURL('app://./index.html')
  }

  if (isDevelopment && !process.env.IS_TEST) {
    win.webContents.openDevTools({ mode: 'detach' })
  }

  // 注册全局按键监听事件
  globalShortcut.register('CommandOrControl+Shift+I', function () {
    if (win.webContents.isDevToolsOpened() && !process.env.IS_TEST) {
      win.webContents.closeDevTools()
    } else {
      win.webContents.openDevTools({ mode: 'detach' })
    }
  })

  win.once('ready-to-show', () => {
    win.show()
  })
}

// 关闭硬件加速
app.disableHardwareAcceleration()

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

//此方法将在Electron完成后调用，初始化并准备好创建浏览器窗口，某些API只能在此事件发生后使用。
app.on('ready', async () => {
  createWindow()
})

app.on('will-quit', () => {
  globalShortcut.unregisterAll()
})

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

// ipcMain.on('TEST', (event, message) => {
//   console.log(message)
//   event.returnValue = '主进程回复的消息'
// })
