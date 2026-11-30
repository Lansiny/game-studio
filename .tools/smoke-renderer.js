// 冒烟测试：用 Electron 加载编译好的 dist/index.html，确认渲染进程能用 Node 能力、Vue 应用能挂载、没有运行时报错。
// 用法：npx electron .tools/smoke-renderer.js（需先 npx vue-cli-service build）
const path = require('path')
const { app, BrowserWindow } = require('electron')

require('@electron/remote/main').initialize()
app.disableHardwareAcceleration()

app.whenReady().then(async () => {
  const win = new BrowserWindow({
    show: false,
    webPreferences: { nodeIntegration: true, contextIsolation: false, webSecurity: false },
  })
  require('@electron/remote/main').enable(win.webContents)

  const errors = []
  win.webContents.on('console-message', (event, level, message) => {
    const text = message === undefined ? event && event.message : message
    errors.push(String(text))
  })
  win.webContents.on('render-process-gone', (event, details) => {
    errors.push('RENDER_GONE ' + JSON.stringify(details))
  })

  await win.loadFile(path.join(__dirname, '..', 'dist', 'index.html'))
  await new Promise(resolve => setTimeout(resolve, 2500))

  const mounted = await win.webContents.executeJavaScript('!!document.querySelector("#app").__vue_app__')
  const body = await win.webContents.executeJavaScript('document.body.innerText.replace(/\\s+/g, " ").slice(0, 80)')
  const nodeOk = await win.webContents.executeJavaScript('typeof require("fs").existsSync === "function"')

  console.log('RENDER_OK mounted=' + mounted + ' node=' + nodeOk + ' text=' + JSON.stringify(body))
  console.log('CONSOLE=' + JSON.stringify(errors.slice(0, 6)))
  win.destroy()
  app.quit()
})

setTimeout(() => {
  console.log('RENDER_TIMEOUT')
  app.exit(1)
}, 25000)
