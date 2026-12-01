'use strict'

import type {
  BrowserWindow,
  IpcMainEvent,
  IpcMainInvokeEvent,
  MessageBoxOptions,
  OpenDialogOptions,
} from 'electron'

const { app, protocol, BrowserWindow: BrowserWindowClass, Menu, ipcMain, dialog, nativeTheme } = require('electron')
const { createProtocol } = require('vue-cli-plugin-electron-builder/lib')
const path = require('path')
import { buildMenuTemplate } from './menu'

const isDevelopment = process.env.NODE_ENV !== 'production'

// 原生菜单、系统对话框、滚动条跟随深色主题
nativeTheme.themeSource = 'dark'

// Scheme must be registered before the app is ready
protocol.registerSchemesAsPrivileged([{ scheme: 'app', privileges: { secure: true, standard: true } }])

let mainWindow: BrowserWindow | null = null
let runtimeWindow: BrowserWindow | null = null
let runtimeInfo: { prefixPath: string } | null = null

const sendAction = (handle: string) => {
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
const applyMenu = (isOpened: boolean) => {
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
ipcMain.handle('dialog:open', (event: IpcMainInvokeEvent, options: OpenDialogOptions = {}) => {
  const win = BrowserWindowClass.getFocusedWindow()
  const result = win ? dialog.showOpenDialogSync(win, options) : dialog.showOpenDialogSync(options)
  return result || []
})

ipcMain.handle('dialog:message', (event: IpcMainInvokeEvent, options: MessageBoxOptions) => {
  const win = BrowserWindowClass.getFocusedWindow()
  return win ? dialog.showMessageBoxSync(win, options) : dialog.showMessageBoxSync(options)
})

// 游戏运行时：独立窗口、独立尺寸，只读项目；数据由运行时自己按路径读盘
ipcMain.handle(
  'runtime:open',
  async (event: IpcMainInvokeEvent, options: { prefixPath?: string; width?: number; height?: number; title?: string } = {}) => {
    if (!options || !options.prefixPath) {
      return { ok: false, message: '缺少项目路径' }
    }
    if (runtimeWindow && !runtimeWindow.isDestroyed()) {
      runtimeWindow.focus()
      return { ok: true }
    }
    const width = Math.min(3840, Math.max(320, Math.round(Number(options.width) || 768)))
    const height = Math.min(2160, Math.max(240, Math.round(Number(options.height) || 576)))
    runtimeInfo = { prefixPath: options.prefixPath }
    const win = new BrowserWindowClass({
      width,
      height,
      useContentSize: true,
      resizable: false,
      center: true,
      title: options.title || '游戏测试',
      backgroundColor: '#000000',
      webPreferences: {
        webSecurity: false,
        nodeIntegration: true,
        contextIsolation: false,
        backgroundThrottling: false,
      },
    })
    runtimeWindow = win
    win.setMenu(null)
    const url = process.env.WEBPACK_DEV_SERVER_URL
      ? `${process.env.WEBPACK_DEV_SERVER_URL}?mode=game`
      : 'app://./index.html?mode=game'
    await win.loadURL(url)
    win.once('ready-to-show', () => win.show())
    win.on('closed', () => {
      runtimeWindow = null
      runtimeInfo = null
      if (mainWindow && !mainWindow.isDestroyed()) mainWindow.focus()
    })
    return { ok: true }
  }
)

ipcMain.handle('runtime:bootstrap', () => runtimeInfo)

ipcMain.on('runtime:close', () => {
  if (runtimeWindow && !runtimeWindow.isDestroyed()) runtimeWindow.close()
})

ipcMain.on('menu-state', (event: IpcMainEvent, isOpened: boolean) => {
  applyMenu(Boolean(isOpened))
})

async function createWindow() {
  const win = new BrowserWindowClass({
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

  mainWindow = win

  applyMenu(false)

  // 加载网页，如果是开发模式则加载服务器的url
  if (process.env.WEBPACK_DEV_SERVER_URL) {
    await win.loadURL(process.env.WEBPACK_DEV_SERVER_URL)
    // await win.loadURL('https://webglreport.com/?v=1')
    win.webContents.openDevTools({ mode: 'detach' })
  } else {
    createProtocol('app')
    win.loadURL('app://./index.html')
  }

  win.once('ready-to-show', () => {
    win.show()
  })

  win.on('closed', () => {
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
  if (BrowserWindowClass.getAllWindows().length === 0) createWindow()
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
