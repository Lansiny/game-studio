// 冒烟：公共事件编辑器的列表、插入、表单、分支、撤销与保存。
const fs = require('fs')
const path = require('path')
const http = require('http')
const { app, BrowserWindow, ipcMain } = require('electron')

const root = process.cwd()
const dist = path.join(root, 'dist')
const tmp = path.join(root, '.tools', 'tmp-common-event')
const logFile = path.join(root, '.tools', 'smoke-common-event.log')
const results = []

function log(...args) {
  fs.appendFileSync(logFile, args.map((item) => (typeof item === 'string' ? item : JSON.stringify(item))).join(' ') + '\n')
}
function check(name, ok, detail) {
  results.push({ name, ok: Boolean(ok), detail })
  log(ok ? 'PASS' : 'FAIL', name, detail === undefined ? '' : JSON.stringify(detail))
}
function sleep(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms))
}

function resetTmp() {
  fs.rmSync(tmp, { recursive: true, force: true })
  fs.cpSync(path.join(root, 'template'), tmp, { recursive: true })
}

function startServer() {
  const types = {
    '.html': 'text/html',
    '.js': 'text/javascript',
    '.css': 'text/css',
    '.png': 'image/png',
    '.jpg': 'image/jpeg',
    '.svg': 'image/svg+xml',
    '.otf': 'font/otf',
    '.ttf': 'font/ttf',
    '.ico': 'image/x-icon',
  }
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

async function run() {
  fs.writeFileSync(logFile, '')
  resetTmp()
  ipcMain.handle('dialog:open', () => [path.join(tmp, 'game.project')])
  ipcMain.handle('dialog:message', () => 0)

  const win = new BrowserWindow({
    show: true,
    width: 1280,
    height: 800,
    useContentSize: true,
    webPreferences: {
      webSecurity: false,
      nodeIntegration: true,
      contextIsolation: false,
      backgroundThrottling: false,
    },
  })
  win.webContents.on('console-message', (event, level, message) => {
    if (String(message).includes('Electron Security Warning')) return
    log('renderer:', message)
  })

  const server = await startServer()
  await win.loadURL(`http://127.0.0.1:${server.address().port}/`)
  await sleep(1200)
  win.webContents.send('menu-action', 'openProject')
  await sleep(1500)
  win.webContents.send('menu-action', 'toCommonEvent')
  await sleep(800)

  const js = (code) => win.webContents.executeJavaScript(code)

  await js(`(() => { window.confirm = () => true })()`)

  const initial = await js(`JSON.stringify({
    rows: document.querySelectorAll('.ce-row').length,
    tools: document.querySelectorAll('#editor-tools .tool-button').length,
    title: document.title,
  })`)
  check('open editor', JSON.parse(initial).rows >= 2, initial)

  // 新建公共事件
  await js(`(() => {
    const buttons = Array.from(document.querySelectorAll('.actions button'))
    const target = buttons.find((item) => item.innerText.trim() === '新建')
    if (target) target.click()
  })()`)
  await sleep(400)
  const created = await js(`JSON.stringify({
    rows: document.querySelectorAll('.ce-row').length,
    active: document.querySelector('.ce-row.active') ? document.querySelector('.ce-row.active').innerText : '',
    nameFocused: document.activeElement === document.querySelector('.name-input'),
  })`)
  check('create event', JSON.parse(created).rows === 5, created)

  // 改名
  await js(`(() => {
    const input = document.querySelector('.name-input')
    input.value = '冒烟事件'
    input.dispatchEvent(new Event('input', { bubbles: true }))
    input.dispatchEvent(new Event('change', { bubbles: true }))
  })()`)
  await sleep(300)
  const renamed = await js(`JSON.stringify(Array.from(document.querySelectorAll('.ce-row')).map((el) => el.innerText.replace(/\\s+/g, ' ').trim()))`)
  check('rename event', renamed.includes('冒烟事件'), renamed)

  // 插入显示文字
  await js(`(() => {
    const button = Array.from(document.querySelectorAll('#editor-tools .tool-button')).find((el) => el.title.includes('插入命令'))
    if (button) button.click()
  })()`)
  await sleep(400)
  const picker = await js(`JSON.stringify({
    open: !!document.querySelector('.modal'),
    items: Array.from(document.querySelectorAll('.commands li .name')).map((el) => el.innerText),
  })`)
  check('open picker', JSON.parse(picker).open, picker)

  await js(`(() => {
    const item = Array.from(document.querySelectorAll('.commands li')).find((el) => el.innerText.includes('显示文字'))
    if (item) item.dispatchEvent(new MouseEvent('click', { bubbles: true }))
  })()`)
  await sleep(500)
  const form = await js(`JSON.stringify({
    open: !!document.querySelector('.modal'),
    textareas: document.querySelectorAll('.command-form textarea').length,
    inputs: document.querySelectorAll('.command-form input').length,
  })`)
  check('open command form', JSON.parse(form).open, form)

  // 填说话人和内容
  await js(`(() => {
    const textareas = document.querySelectorAll('.command-form textarea')
    if (textareas[0]) {
      textareas[0].value = '测试员'
      textareas[0].dispatchEvent(new Event('input', { bubbles: true }))
    }
    if (textareas[1]) {
      textareas[1].value = '冒烟测试内容'
      textareas[1].dispatchEvent(new Event('input', { bubbles: true }))
    }
  })()`)
  await sleep(200)
  await js(`(() => {
    const button = Array.from(document.querySelectorAll('.modal-footer button')).find((el) => el.innerText.trim() === '确定')
    if (button) button.click()
  })()`)
  await sleep(500)
  const afterText = await js(`JSON.stringify({
    commands: Array.from(document.querySelectorAll('.command-row')).map((el) => el.innerText.replace(/\\s+/g, ' ').trim()),
  })`)
  check('insert text command', JSON.parse(afterText).commands.some((line) => line.includes('测试员') && line.includes('冒烟测试内容')), afterText)

  // 插入条件分支（选中第 1 行后插入）
  await js(`(() => { const row = document.querySelectorAll('.command-row')[0]; if (row) row.click() })()`)
  await sleep(200)
  await js(`(() => {
    const button = Array.from(document.querySelectorAll('#editor-tools .tool-button')).find((el) => el.title.includes('插入命令'))
    if (button) button.click()
  })()`)
  await sleep(400)
  await js(`(() => {
    const category = Array.from(document.querySelectorAll('.categories li')).find((el) => el.innerText.includes('流程控制'))
    if (category) category.click()
  })()`)
  await sleep(200)
  await js(`(() => {
    const item = Array.from(document.querySelectorAll('.commands li')).find((el) => el.innerText.includes('条件分支'))
    if (item) item.dispatchEvent(new MouseEvent('click', { bubbles: true }))
  })()`)
  await sleep(500)
  // 添加一条条件
  await js(`(() => {
    const button = Array.from(document.querySelectorAll('.command-form button')).find((el) => el.innerText.trim() === '＋')
    if (button) button.click()
  })()`)
  await sleep(200)
  await js(`(() => {
    const button = Array.from(document.querySelectorAll('.modal-footer button')).find((el) => el.innerText.trim() === '确定')
    if (button) button.click()
  })()`)
  await sleep(500)
  const afterIf = await js(`JSON.stringify({
    commands: Array.from(document.querySelectorAll('.command-row')).map((el) => el.innerText.replace(/\\s+/g, ' ').trim()),
    count: document.querySelectorAll('.command-row').length,
  })`)
  check('insert if block', JSON.parse(afterIf).count === 3, afterIf)

  // 选中 if 行，添加否则
  await js(`(() => { const rows = document.querySelectorAll('.command-row'); if (rows[1]) rows[1].click() })()`)
  await sleep(200)
  await js(`(() => {
    const button = Array.from(document.querySelectorAll('#editor-tools .tool-button')).find((el) => el.title.includes('添加否则'))
    if (button && !button.disabled) button.click()
  })()`)
  await sleep(400)
  const afterElse = await js(`JSON.stringify({
    count: document.querySelectorAll('.command-row').length,
    commands: Array.from(document.querySelectorAll('.command-row')).map((el) => el.innerText.replace(/\\s+/g, ' ').trim()),
  })`)
  check('add else', JSON.parse(afterElse).count === 4, afterElse)

  // 撤销 / 重做
  await js(`(() => {
    const button = Array.from(document.querySelectorAll('#editor-tools .tool-button')).find((el) => el.title.includes('撤销'))
    if (button) button.click()
  })()`)
  await sleep(300)
  const afterUndo = await js(`document.querySelectorAll('.command-row').length`)
  check('undo removes else', afterUndo === 3, afterUndo)
  await js(`(() => {
    const button = Array.from(document.querySelectorAll('#editor-tools .tool-button')).find((el) => el.title.includes('重做'))
    if (button) button.click()
  })()`)
  await sleep(300)
  const afterRedo = await js(`document.querySelectorAll('.command-row').length`)
  check('redo restores else', afterRedo === 4, afterRedo)

  // 签名弹窗：查看模板里的 #4 加法
  await js(`(() => {
    const row = Array.from(document.querySelectorAll('.ce-row')).find((el) => el.innerText.includes('加法'))
    if (row) row.click()
  })()`)
  await sleep(300)
  await js(`(() => {
    const button = Array.from(document.querySelectorAll('.ce-head button')).find((el) => el.title.includes('参数'))
    if (button) button.click()
  })()`)
  await sleep(500)
  const signature = await js(`JSON.stringify({
    open: !!document.querySelector('.signature'),
    params: document.querySelectorAll('.signature .block:nth-of-type(1) .row').length,
    locals: document.querySelectorAll('.signature .block:nth-of-type(2) .row').length,
    returnChecked: document.querySelector('.return-config input[type=checkbox]') ? document.querySelector('.return-config input[type=checkbox]').checked : false,
  })`)
  check('signature form', JSON.parse(signature).open && JSON.parse(signature).params === 2, signature)
  await js(`(() => {
    const button = Array.from(document.querySelectorAll('.modal-footer button')).find((el) => el.innerText.trim() === '取消')
    if (button) button.click()
  })()`)
  await sleep(300)

  // 回到冒烟事件，插入“公共事件”调用并填实参
  await js(`(() => {
    const row = Array.from(document.querySelectorAll('.ce-row')).find((el) => el.innerText.includes('冒烟事件'))
    if (row) row.click()
  })()`)
  await sleep(300)
  const lastIndex = await js(`document.querySelectorAll('.command-row').length - 1`)
  await js(`(() => { const rows = document.querySelectorAll('.command-row'); if (rows[rows.length - 1]) rows[rows.length - 1].click() })()`)
  await sleep(200)
  await js(`(() => {
    const button = Array.from(document.querySelectorAll('#editor-tools .tool-button')).find((el) => el.title.includes('插入命令'))
    if (button) button.click()
  })()`)
  await sleep(400)
  await js(`(() => {
    const category = Array.from(document.querySelectorAll('.categories li')).find((el) => el.innerText.includes('流程控制'))
    if (category) category.click()
  })()`)
  await sleep(200)
  await js(`(() => {
    const item = Array.from(document.querySelectorAll('.commands li')).find((el) => el.innerText.includes('公共事件'))
    if (item) item.dispatchEvent(new MouseEvent('click', { bubbles: true }))
  })()`)
  await sleep(500)
  const callForm = await js(`JSON.stringify({
    open: !!document.querySelector('.command-form'),
    rows: document.querySelectorAll('.command-form .form-row').length,
    args: document.querySelectorAll('.arg-row').length,
  })`)
  check('call form opens', JSON.parse(callForm).open, callForm)

  await js(`(() => {
    const row = Array.from(document.querySelectorAll('.command-form .form-row')).find((el) => el.innerText.includes('公共事件'))
    if (!row) return
    const select = row.querySelector('select')
    select.value = '4'
    select.dispatchEvent(new Event('change', { bubbles: true }))
  })()`)
  await sleep(400)
  const callArgs = await js(`document.querySelectorAll('.arg-row').length`)
  check('call args rendered', callArgs === 2, callArgs)
  await js(`(() => {
    const inputs = document.querySelectorAll('.arg-row input')
    if (inputs[0]) { inputs[0].value = '3'; inputs[0].dispatchEvent(new Event('input', { bubbles: true })) }
    if (inputs[1]) { inputs[1].value = '4'; inputs[1].dispatchEvent(new Event('input', { bubbles: true })) }
    const resultSelect = document.querySelector('.result-row select')
    if (resultSelect) {
      resultSelect.value = 'global'
      resultSelect.dispatchEvent(new Event('change', { bubbles: true }))
    }
  })()`)
  await sleep(300)
  await js(`(() => {
    const button = Array.from(document.querySelectorAll('.modal-footer button')).find((el) => el.innerText.trim() === '确定')
    if (button) button.click()
  })()`)
  await sleep(500)
  const callRow = await js(`JSON.stringify({
    commands: Array.from(document.querySelectorAll('.command-row')).map((el) => el.innerText.replace(/\\s+/g, ' ').trim()),
    argsPresent: Array.from(document.querySelectorAll('.command-row')).some((el) => el.innerText.includes('加法')),
  })`)
  check('call command inserted', JSON.parse(callRow).commands.length === 5, callRow)

  // 保存并检查文件
  win.webContents.send('menu-action', 'saveAll')
  await sleep(800)
  const saved = JSON.parse(fs.readFileSync(path.join(tmp, 'Data', 'CommonEvent.json'), 'utf-8'))
  const createdEvent = saved.find((item) => item.name === '冒烟事件')
  check('saved event exists', Boolean(createdEvent), saved.map((item) => item.name))
  check(
    'saved text command',
    Boolean(
      createdEvent &&
        createdEvent.commands.some(
          (command) => command.key === 'text' && String(command.value[1]).includes('测试员') && String(command.value[2]).includes('冒烟测试内容')
        )
    ),
    createdEvent && createdEvent.commands
  )
  check(
    'saved if/else structure',
    Boolean(createdEvent && createdEvent.commands.some((command) => command.key === 'if') && createdEvent.commands.some((command) => command.key === 'else')),
    createdEvent && createdEvent.commands.map((command) => command.key)
  )

  try {
    fs.mkdirSync(path.join(root, '.tools', 'preview'), { recursive: true })
    const shot = await win.webContents.capturePage()
    fs.writeFileSync(path.join(root, '.tools', 'preview', 'common-event-edited.png'), shot.toPNG())
  } catch (err) {
    log('capture skipped', String(err))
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


