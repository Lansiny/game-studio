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
    center: true,
    width: 1280,
    height: 720,
    minWidth: 1280,
    minHeight: 720,
    webPreferences: {
      webSecurity: false,
      nodeIntegration: true,
      contextIsolation: false,
    },
  })

  require('@electron/remote/main').initialize()
  require('@electron/remote/main').enable(win.webContents)
  const menuTemp = [
    {
      label: '项目(F)',
      submenu: [
        {
          label: '新建项目',
          accelerator: 'ctrl+n',
          click() {
            win.webContents.send('project-ctl', 'new')
          },
        },
        {
          label: '打开项目',
          accelerator: 'ctrl+o',
          click() {
            win.webContents.send('project-ctl', 'open')
          },
        },
        {
          label: '保存项目',
          accelerator: 'ctrl+s',
          enabled: false,
          click() {
            win.webContents.send('project-ctl', 'save')
          },
        },
        {
          type: 'separator',
        },
        {
          label: '退出',
          role: 'quit',
        },
      ],
    },
    {
      label: '帮助(H)',
      submenu: [
        {
          label: '手册',
        },
        {
          label: '关于',
        },
        {
          type: 'separator',
        },
        {
          label: '开发者工具',
          accelerator: 'f12',
          role: 'toggleDevTools',
        },
        {
          label: '重载页面',
          accelerator: 'f5',
          role: 'reload',
        },
      ],
    },
  ]
  const menu = Menu.buildFromTemplate(menuTemp)
  Menu.setApplicationMenu(menu)

  // 加载网页，如果是开发模式则加载服务器的url
  if (process.env.WEBPACK_DEV_SERVER_URL) {
    await win.loadURL(process.env.WEBPACK_DEV_SERVER_URL)
  } else {
    createProtocol('app')
    win.loadURL('app://./index.html')
  }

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

ipcMain.on('project-ctl-result', (event, arg) => {
  if (arg === 'open') {
    const menu = Menu.getApplicationMenu()
    // 保存项目
    menu.items[0].submenu.items[2].enabled = true
    // 关闭项目
    menu.items[0].submenu.items[3].enabled = true
    // 部署
    menu.items[0].submenu.items[6].enabled = true
    Menu.setApplicationMenu(menu)
  } else if (arg === 'close') {
    const menu = Menu.getApplicationMenu()
    menu.items[0].submenu.items[2].enabled = false
    menu.items[0].submenu.items[3].enabled = false
    menu.items[0].submenu.items[6].enabled = false
    Menu.setApplicationMenu(menu)
  }
  event.returnValue = true
})

ipcMain.on('window-close', (event, arg) => {
  event.returnValue = true
})

// function setMenuItemEnabled(menu, label, bool) {

//   return menu
// }
