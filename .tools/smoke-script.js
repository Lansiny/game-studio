// 冒烟：公共事件脚本模式（编辑器语法检查、脚本事件参数/局部变量/返回值）。
const fs = require('fs')
const path = require('path')
const http = require('http')
const { app, BrowserWindow, ipcMain } = require('electron')

const root = process.cwd()
const dist = path.join(root, 'dist')
const tmp = path.join(root, '.tools', 'tmp-script')
const logFile = path.join(root, '.tools', 'smoke-script.log')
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
  events.push({
    id: 7,
    name: '脚本加法',
    kind: 1,
    trigger: 0,
    switchId: 0,
    params: [
      { name: 'x', type: 0, default: 0 },
      { name: 'y', type: 0, default: 0 },
    ],
    locals: [{ name: 'sum', type: 0, default: 0 }],
    returns: [{ name: '和', type: 0, default: 0 }],
    returnSource: { scope: 2, value: 0 },
    commands: [],
    script: { body: "const total = Number(args[0]) + Number(args[1])\ngame.setLocal('sum', total)\nreturn game.getLocal('sum')" },
  })
  events.push({
    id: 8,
    name: '脚本加法调用',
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
        value: { 1: 7 },
        extra: {
          args: [
            { kind: 0, value: 2 },
            { kind: 0, value: 3 },
          ],
          store: { kind: 0, index: 0 },
          storeVariableId: 0,
        },
      },
    ],
    script: { body: '' },
  })
  fs.writeFileSync(path.join(tmp, 'Data', 'CommonEvent.json'), JSON.stringify(events))
  return tmp + path.sep
}

function makeWindow(width, height) {
  return new BrowserWindow({
    show: true,
    width,
    height,
    useContentSize: true,
    webPreferences: { webSecurity: false, nodeIntegration: true, contextIsolation: false, backgroundThrottling: false },
  })
}

async function editorPart(serverPort) {
  const win = makeWindow(1280, 800)
  win.webContents.on('console-message', (event, level, message) => {
    if (!String(message).includes('Electron Security Warning')) log('renderer:', message)
  })
  await win.loadURL(`http://127.0.0.1:${serverPort}/`)
  await sleep(1200)
  win.webContents.send('menu-action', 'openProject')
  await sleep(1500)
  win.webContents.send('menu-action', 'toCommonEvent')
  await sleep(800)
  const js = (code) => win.webContents.executeJavaScript(code)

  await js(`(() => { window.confirm = () => true })()`)
  await js(`(() => {
    const row = Array.from(document.querySelectorAll('.ce-row')).find((el) => el.innerText.includes('加法'))
    if (row) row.click()
  })()`)
  await sleep(300)
  await js(`(() => {
    const button = Array.from(document.querySelectorAll('.segmented button')).find((el) => el.innerText.trim() === '脚本')
    if (button) button.click()
  })()`)
  await sleep(400)

  const opened = JSON.parse(await js(`JSON.stringify({
    script: !!document.querySelector('.script-text'),
    meta: document.querySelector('.script-meta') ? document.querySelector('.script-meta').innerText.replace(/\\s+/g, ' ').trim() : '',
    gutter: document.querySelectorAll('.script-gutter').length,
  })`))
  check('script mode opens', opened.script && opened.meta.includes('2 参数') && opened.meta.includes('1 局部'), opened)

  await js(`(() => {
    const input = document.querySelector('.script-text')
    input.value = 'if ('
    input.dispatchEvent(new Event('input', { bubbles: true }))
  })()`)
  await sleep(200)
  await js(`(() => {
    const button = Array.from(document.querySelectorAll('#editor-tools .tool-button')).find((el) => el.title.includes('语法检查'))
    if (button) button.click()
  })()`)
  await sleep(400)
  const bad = JSON.parse(await js(`JSON.stringify({
    error: document.querySelector('.script-error') ? document.querySelector('.script-error').innerText : '',
    ok: !!document.querySelector('.script-ok'),
  })`))
  check('syntax error shown', bad.error.includes('第') && !bad.ok, bad)

  const body = "const total = Number(args[0]) + Number(args[1])\ngame.setLocal('sum', total)\nreturn game.getLocal('sum')"
  await js(`(() => {
    const input = document.querySelector('.script-text')
    input.value = ${JSON.stringify(body)}
    input.dispatchEvent(new Event('input', { bubbles: true }))
  })()`)
  await sleep(200)
  await js(`(() => {
    const button = Array.from(document.querySelectorAll('#editor-tools .tool-button')).find((el) => el.title.includes('语法检查'))
    if (button) button.click()
  })()`)
  await sleep(400)
  const good = JSON.parse(await js(`JSON.stringify({
    error: document.querySelector('.script-error') ? document.querySelector('.script-error').innerText : '',
    ok: !!document.querySelector('.script-ok'),
    lines: document.querySelectorAll('.script-gutter').length,
  })`))
  check('syntax ok', good.ok && !good.error, good)

  const modeAtCapture = await js(`document.querySelector('.segmented button.active') ? document.querySelector('.segmented button.active').innerText.trim() : ''`)
  check('script segment active', modeAtCapture === '脚本', modeAtCapture)
  await sleep(600)

  try {
    fs.mkdirSync(path.join(root, '.tools', 'preview'), { recursive: true })
    const shot = await win.webContents.capturePage()
    fs.writeFileSync(path.join(root, '.tools', 'preview', 'common-event-script.png'), shot.toPNG())
  } catch (err) {
    log('capture skipped', String(err))
  }

  win.webContents.send('menu-action', 'saveAll')
  await sleep(800)
  const saved = JSON.parse(fs.readFileSync(path.join(tmp, 'Data', 'CommonEvent.json'), 'utf-8'))
  const event4 = saved.find((item) => item.id === 4)
  check('script saved', event4.kind === 1 && String(event4.script.body).includes('getLocal'), event4)

  await js(`(() => {
    const button = Array.from(document.querySelectorAll('.segmented button')).find((el) => el.innerText.trim() === '命令列表')
    if (button) button.click()
  })()`)
  await sleep(400)
  const backRows = await js(`document.querySelectorAll('.command-row').length`)
  check('commands preserved', backRows >= 2, backRows)

  win.hide()
}

async function runtimePart(serverPort, prefixPath) {
  ipcMain.removeHandler('runtime:bootstrap')
  ipcMain.handle('runtime:bootstrap', () => ({ prefixPath }))
  const win = makeWindow(768, 576)
  win.webContents.on('console-message', (event, level, message) => {
    if (!String(message).includes('Electron Security Warning')) log('renderer:', message)
  })
  await win.loadURL(`http://127.0.0.1:${serverPort}/?mode=game`)
  for (let i = 0; i < 100; i++) {
    if (await win.webContents.executeJavaScript('!!window.__runtimeReady')) break
    await sleep(100)
  }
  const js = (code) => win.webContents.executeJavaScript(code)
  await js('window.__runtime.game.startCommonEvent(8)')
  await sleep(600)
  const state = JSON.parse(await js(`JSON.stringify({
    value: window.__runtime.game.getVariable(0),
    running: !!window.__runtime.game.interpreter,
    locals: window.__runtime.game.scriptLocals,
  })`))
  check('script params & locals', state.value === 5 && !state.running, state)
  win.destroy()
}

async function run() {
  fs.writeFileSync(logFile, '')
  const prefixPath = prepareProject()
  ipcMain.handle('dialog:open', () => [path.join(tmp, 'game.project')])
  ipcMain.handle('dialog:message', () => 0)
  const server = await startServer()
  const port = server.address().port
  try {
    await editorPart(port)
    await runtimePart(port, prefixPath)
  } finally {
    server.close()
  }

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
