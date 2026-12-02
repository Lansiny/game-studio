// 冒烟：公共事件参数、局部变量、返回值与递归上限。
const fs = require('fs')
const path = require('path')
const http = require('http')
const { app, BrowserWindow, ipcMain } = require('electron')

const root = process.cwd()
const dist = path.join(root, 'dist')
const tmp = path.join(root, '.tools', 'tmp-signature')
const logFile = path.join(root, '.tools', 'smoke-signature.log')
const results = []

function log(...args) {
  fs.appendFileSync(logFile, args.map((item) => (typeof item === 'string' ? item : JSON.stringify(item))).join(' ') + '\n')
}
function check(name, ok, detail) {
  results.push({ name, ok: Boolean(ok) })
  log(ok ? 'PASS' : 'FAIL', name, detail === undefined ? '' : JSON.stringify(detail))
}
const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms))

function startServer() {
  const types = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.png': 'image/png', '.jpg': 'image/jpeg', '.svg': 'image/svg+xml', '.otf': 'font/otf', '.ttf': 'font/ttf', '.ico': 'image/x-icon' }
  const server = http.createServer((request, response) => {
    const urlPath = decodeURIComponent((request.url || '/').split('?')[0])
    const file = path.join(dist, urlPath === '/' ? 'index.html' : urlPath)
    fs.readFile(file, (err, data) => {
      if (err) {
        response.writeHead(404)
        response.end('not found')
        return
      }
      response.writeHead(200, { 'Content-Type': types[path.extname(file).toLowerCase()] || 'application/octet-stream' })
      response.end(data)
    })
  })
  return new Promise((resolve) => server.listen(0, '127.0.0.1', () => resolve(server)))
}

function prepareProject() {
  fs.rmSync(tmp, { recursive: true, force: true })
  fs.cpSync(path.join(root, 'template'), tmp, { recursive: true })
  const events = JSON.parse(fs.readFileSync(path.join(tmp, 'Data', 'CommonEvent.json'), 'utf-8'))
  const event4 = events.find((item) => item.id === 4)
  if (!event4) throw new Error('模板缺少 #4 加法')
  if (!events.some((item) => item.id === 5)) {
    events.push({
      id: 5,
      name: '调用加法',
      kind: 0,
      trigger: 0,
      switchId: 0,
      params: [],
      locals: [],
      returns: [],
      commands: [
        {
          key: 'callCommonEvent',
          indent: 0,
          value: { 1: 4 },
          extra: {
            args: [
              { kind: 0, value: 3 },
              { kind: 0, value: 4 },
            ],
            store: { kind: 0, index: 0 },
            storeVariableId: 0,
          },
        },
        { key: 'text', indent: 0, value: { 1: '', 2: '调用完成', 3: 0, 4: 0, 5: 1 }, extra: {} },
      ],
      script: { body: '' },
    })
  }
  if (!events.some((item) => item.id === 6)) {
    events.push({
      id: 6,
      name: '递归',
      kind: 0,
      trigger: 0,
      switchId: 0,
      params: [],
      locals: [],
      returns: [],
      commands: [{ key: 'callCommonEvent', indent: 0, value: { 1: 6 }, extra: { args: [], store: { kind: 0, index: 1 } } }],
      script: { body: '' },
    })
  }
  fs.writeFileSync(path.join(tmp, 'Data', 'CommonEvent.json'), JSON.stringify(events))
  return tmp + path.sep
}

async function run() {
  fs.writeFileSync(logFile, '')
  const prefixPath = prepareProject()
  ipcMain.handle('runtime:bootstrap', () => ({ prefixPath }))
  ipcMain.handle('dialog:open', () => [])
  ipcMain.handle('dialog:message', () => 0)

  const win = new BrowserWindow({
    show: true,
    width: 768,
    height: 576,
    useContentSize: true,
    webPreferences: { webSecurity: false, nodeIntegration: true, contextIsolation: false, backgroundThrottling: false },
  })
  win.webContents.on('console-message', (event, level, message) => {
    if (!String(message).includes('Electron Security Warning')) log('renderer:', message)
  })
  const server = await startServer()
  await win.loadURL(`http://127.0.0.1:${server.address().port}/?mode=game`)
  for (let i = 0; i < 100; i++) {
    if (await win.webContents.executeJavaScript('!!window.__runtimeReady')) break
    await sleep(100)
  }
  const read = async (expr) => JSON.parse(await win.webContents.executeJavaScript(`JSON.stringify(${expr})`))

  const info = await read(
    '(() => { const g = window.__runtime.game; const e4 = g.commonEvent(4); return { params: e4.params.length, locals: e4.locals.length, returns: e4.returns.length, source: e4.returnSource && e4.returnSource.scope } })()'
  )
  check('signature loaded', info.params === 2 && info.locals === 1 && info.returns === 1, info)

  // 问候：参数默认值显示
  await win.webContents.executeJavaScript('window.__runtime.game.startCommonEvent(3)')
  await sleep(400)
  const greet = await read(
    '(() => { const g = window.__runtime.game; return { message: g.message ? g.message.lines.join("|") : "", running: !!g.interpreter } })()'
  )
  check('param default in text', greet.message === '旅行者', greet)
  await win.webContents.executeJavaScript('window.__runtime.game.confirmMessage()')
  await sleep(300)

  // 调用加法：返回值写入变量 0
  await win.webContents.executeJavaScript('window.__runtime.game.startCommonEvent(5)')
  await sleep(600)
  const call = await read(
    '(() => { const g = window.__runtime.game; return { value: g.getVariable(0), message: g.message ? g.message.lines.join("|") : "", running: !!g.interpreter } })()'
  )
  check('return value stored', call.value === 7, call)
  check('caller continues', call.message === '调用完成', call)
  await win.webContents.executeJavaScript('window.__runtime.game.confirmMessage()')
  await sleep(300)

  // 递归上限：不应卡死
  const recursionStart = Date.now()
  await win.webContents.executeJavaScript('window.__runtime.game.startCommonEvent(6)')
  let stopped = false
  for (let i = 0; i < 40; i++) {
    await sleep(100)
    const running = await win.webContents.executeJavaScript('!!window.__runtime.game.interpreter')
    if (!running) {
      stopped = true
      break
    }
  }
  check('recursion stops', stopped, { ms: Date.now() - recursionStart })

  const failed = results.filter((item) => !item.ok)
  log('SUMMARY', JSON.stringify({ total: results.length, failed: failed.length }))
  app.quit()
  process.exit(failed.length ? 1 : 0)
}

app.whenReady().then(run).catch((err) => {
  log('failed', String(err && err.stack ? err.stack : err))
  app.quit()
  process.exit(1)
})
