// 依赖升级后的最小冒烟测试：Electron 主进程能否起来、@electron/remote 与渲染进程的 Node 能力是否还在。
// 用法：npx electron .tools/smoke-electron.js
const path = require('path')
const { app, BrowserWindow, ipcMain } = require('electron')

require('@electron/remote/main').initialize()
app.disableHardwareAcceleration()

app.whenReady().then(async () => {
  const win = new BrowserWindow({
    show: false,
    webPreferences: { nodeIntegration: true, contextIsolation: false, webSecurity: false },
  })
  require('@electron/remote/main').enable(win.webContents)
  await win.loadURL('data:text/html,<h1>ok</h1>')
  const text = await win.webContents.executeJavaScript('document.querySelector("h1").textContent')
  const hasFs = await win.webContents.executeJavaScript(
    `typeof require === 'function' && require('fs').existsSync(${JSON.stringify(path.join(process.cwd(), 'package.json'))})`
  )
  const hasRemote = await win.webContents.executeJavaScript(
    `typeof require('@electron/remote').dialog.showOpenDialogSync === 'function'`
  )
  console.log(
    'SMOKE_OK electron=' + process.versions.electron + ' chrome=' + process.versions.chrome +
    ' text=' + text + ' rendererNode=' + hasFs + ' rendererRemote=' + hasRemote
  )
  ipcMain.removeAllListeners('open-devtools')
  win.destroy()
  app.quit()
})

setTimeout(() => {
  console.log('SMOKE_TIMEOUT')
  app.exit(1)
}, 20000)
