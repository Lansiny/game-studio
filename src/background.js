'use strict'

const { app, protocol, BrowserWindow, Menu, globalShortcut, ipcMain } = require('electron')
const { createProtocol } = require('vue-cli-plugin-electron-builder/lib')

const WindowsConfig = require('./main/WindowsConfig')
const isDevelopment = process.env.NODE_ENV !== 'production'

// Scheme must be registered before the app is ready
protocol.registerSchemesAsPrivileged([{ scheme: 'app', privileges: { secure: true, standard: true } }])

async function createWindow() {
  const win = new BrowserWindow(WindowsConfig.main)

  win.webContents.setWindowOpenHandler(({ url }) => {
    return {
      action: 'allow',
      overrideBrowserWindowOptions: {
        resizable: false,
        backgroundColor: '#eaedf1',
        center: true,
        fullscreenable: false,
        autoHideMenuBar: true,
        webPreferences: {
          webSecurity: false,
          nodeIntegration: true,
          contextIsolation: false,
        },
      },
    }
  })

  require('@electron/remote/main').initialize()
  require('@electron/remote/main').enable(win.webContents)
  const menuTemp = [
    {
      label: '项目(F)',
      submenu: [
        {
          label: '新建',
        },
        {
          label: '打开',
        },
        {
          label: '保存',
          accelerator: 'ctrl + s',
        },
        {
          label: '关闭',
        },
        {
          label: '重载',
        },
        {
          type: 'separator',
        },
        {
          label: '部署',
        },
        {
          label: '设置',
        },
        {
          type: 'separator',
        },
        {
          label: '退出',
        },
      ],
    },
    {
      label: '编辑(E)',
      submenu: [
        {
          label: '剪切',
          accelerator: 'ctrl + x',
        },
        {
          label: '复制',
          accelerator: 'ctrl + c',
        },
        {
          label: '粘贴',
          accelerator: 'ctrl + v',
        },
        {
          label: '删除',
          accelerator: 'delete',
        },
      ],
    },
    {
      label: '视图(V)',
      submenu: [
        {
          label: '图层 1',
          type: 'radio',
          accelerator: '1',
        },
        {
          label: '图层 2',
          type: 'radio',
          accelerator: '2',
        },
        {
          label: '图层 3',
          type: 'radio',
          accelerator: '3',
        },
        {
          label: '图层 4',
          type: 'radio',
          accelerator: '4',
        },
        {
          label: '图层 5',
          type: 'radio',
          accelerator: '5',
        },
        {
          label: '地图事件',
          type: 'radio',
          accelerator: '`',
        },
        {
          type: 'separator',
        },
        {
          label: '地图基本设置',
        },
      ],
    },
    {
      label: '窗口(W)',
      submenu: [
        {
          label: '游戏数据库',
          click() {
            win.webContents.send('open-window-database', 'GameDB')
          },
        },
        {
          label: '动态数据库',
        },
        {
          label: '系统数据库',
        },
        {
          label: '公共事件库',
        },
        {
          label: '地图元件库',
        },
      ],
    },
    {
      label: '系统(S)',
      submenu: [
        {
          label: '游戏系统设置',
        },
        {
          label: '游戏显示设置',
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
