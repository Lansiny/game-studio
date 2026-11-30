// 最小冒烟测试：Electron 能启动、渲染进程保留 Node 能力、系统对话框走 IPC、@electron/remote 已移除。
// 用法：npx electron .tools/smoke-electron.js
const path = require('path')
const { app, BrowserWindow, ipcMain } = require('electron')

ipcMain.handle('dialog:open', () => [])

app.whenReady().then(async () => {
  const win = new BrowserWindow({
    show: false,
    webPreferences: { nodeIntegration: true, contextIsolation: false, webSecurity: false },
  })
  await win.loadURL('data:text/html,<h1>ok</h1>')
  const text = await win.webContents.executeJavaScript('document.querySelector("h1").textContent')
  const hasFs = await win.webContents.executeJavaScript(
    `typeof require === 'function' && require('fs').existsSync(${JSON.stringify(path.join(process.cwd(), 'package.json'))})`
  )
  const hasInvoke = await win.webContents.executeJavaScript(`typeof require('electron').ipcRenderer.invoke === 'function'`)
  const hasRemote = await win.webContents.executeJavaScript(
    `(() => { try { require('@electron/remote'); return true } catch (err) { return false } })()`
  )
  const dialogResult = await win.webContents.executeJavaScript(`require('electron').ipcRenderer.invoke('dialog:open', {})`)
  console.log(
    'SMOKE_OK electron=' + process.versions.electron + ' chrome=' + process.versions.chrome +
    ' text=' + text + ' rendererNode=' + hasFs + ' invoke=' + hasInvoke +
    ' remotePresent=' + hasRemote + ' dialog=' + JSON.stringify(dialogResult)
  )
  ipcMain.removeHandler('dialog:open')
  win.destroy()
  app.quit()
})

setTimeout(() => {
  console.log('SMOKE_TIMEOUT')
  app.exit(1)
}, 20000)
