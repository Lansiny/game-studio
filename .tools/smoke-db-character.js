// 角色行走图配置冒烟：模板项目 → GameDB 新属性、跨库引用、SystemDB 精灵图格式。用完即删。
const fs = require('fs')
const path = require('path')
const http = require('http')
const { app, BrowserWindow } = require('electron')

const root = process.cwd()
const dist = path.join(root, 'dist')
const template = path.join(root, 'template')

function log(...args) {
  console.log('[smoke]', ...args)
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
    if (!file.startsWith(dist)) {
      response.writeHead(403)
      response.end()
      return
    }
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
  return new Promise(resolve => server.listen(0, '127.0.0.1', () => resolve(server)))
}

function readJSON(name) {
  return JSON.parse(fs.readFileSync(path.join(template, 'Data', name), 'utf8'))
}

function preparePayload() {
  const scene = [JSON.parse(fs.readFileSync(path.join(template, 'Scene', 'Map_0000.json'), 'utf8'))]
  return {
    prefixPath: template + path.sep,
    assetsPath: {},
    dataPath: {
      'GameDB.json': path.join(template, 'Data', 'GameDB.json'),
      'StoreDB.json': path.join(template, 'Data', 'StoreDB.json'),
      'SystemDB.json': path.join(template, 'Data', 'SystemDB.json'),
      'Tileset.json': path.join(template, 'Data', 'Tileset.json'),
      'CommonEvent.json': path.join(template, 'Data', 'CommonEvent.json'),
      'SystemConfig.json': path.join(template, 'Data', 'SystemConfig.json'),
    },
    projectStatus: {},
    data: {
      scene,
      gameDB: readJSON('GameDB.json'),
      storeDB: readJSON('StoreDB.json'),
      systemDB: readJSON('SystemDB.json'),
      commonEvent: readJSON('CommonEvent.json'),
      tileset: readJSON('Tileset.json'),
      systemConfig: readJSON('SystemConfig.json'),
    },
  }
}

const sleep = ms => new Promise(resolve => setTimeout(resolve, ms))

async function run() {
  const payload = JSON.stringify(preparePayload())
  const win = new BrowserWindow({
    show: false,
    width: 1400,
    height: 900,
    webPreferences: { webSecurity: false, nodeIntegration: true, contextIsolation: false },
  })
  win.webContents.on('console-message', (event, level, message) => log('renderer:', message))

  const server = await startServer()
  const port = server.address().port
  await win.loadURL('http://127.0.0.1:' + port + '/')
  await sleep(1000)

  const result = await win.webContents.executeJavaScript(`(async () => {
    const proxy = document.querySelector('.app-shell').__vueParentComponent.proxy
    const tick = () => new Promise(resolve => proxy.$nextTick(resolve))
    const wait = ms => new Promise(resolve => setTimeout(resolve, ms))
    proxy.$store.commit('loadProject', ${payload})
    proxy.currentWindow = 'toGameDB'
    await tick()
    await wait(500)
    const db = proxy.$refs.GameDB
    const gameDB = proxy.$store.getters.gameDB
    const character = gameDB[0]
    const out = {}
    out.classLabels = gameDB.map(c => c.label)
    out.attrLabels = character.attr.map(a => a.label)
    out.formatAttr = character.attr[6]
    out.item0 = character.itemList[0].value
    out.quoteItems = db.getQuoteItemList(character.attr[6]).map(it => it.label)

    db.currentClassIndex = 0
    db.currentAttrIndex = 6
    db.currentMode = 1
    await tick()
    await wait(120)
    out.quoteClassCount = db.quoteClassList.length
    const dbSelect = [...document.querySelectorAll('.editor-body select')].find(sel => sel.querySelector('option[value="systemDB"]'))
    out.quoteDBValue = dbSelect ? dbSelect.value : 'missing'

    db.currentMode = 0
    await tick()
    await wait(120)
    const formatSelect = [...document.querySelectorAll('.editor-body select')].find(sel => sel.querySelectorAll('option').length === 6 && sel.textContent.includes('标准 48'))
    out.formatOptions = formatSelect ? formatSelect.querySelectorAll('option').length : 0
    out.formatValue = formatSelect ? formatSelect.value : 'missing'

    proxy.currentWindow = 'toSystemDB'
    await tick()
    await wait(500)
    const systemDB = proxy.$store.getters.systemDB
    const formats = systemDB[systemDB.length - 1]
    out.systemClassCount = systemDB.length
    out.systemLast = { label: formats.label, attrs: formats.attr.map(a => a.label), items: formats.itemList.length }
    out.format0 = formats.itemList[0].value
    out.crystal = formats.itemList[5].value
    return out
  })()`)

  log('result', JSON.stringify(result))
  const ok =
    result.attrLabels.includes('行走图') &&
    result.attrLabels.includes('行走图格式') &&
    result.attrLabels.includes('行走图区块') &&
    result.attrLabels.length === 8 &&
    result.item0[8] === undefined &&
    result.item0[9] === undefined &&
    result.formatAttr.quoteDB === 'systemDB' &&
    result.formatAttr.quoteClass === 21 &&
    result.item0[5] === 'Graphic\\Characters\\rmmv_character\\Actor1.png' &&
    result.quoteItems.length === 6 &&
    result.quoteClassCount === 22 &&
    result.quoteDBValue === 'systemDB' &&
    result.formatOptions === 6 &&
    result.formatValue === '0' &&
    result.systemClassCount === 22 &&
    result.systemLast.label === '精灵图格式' &&
    result.systemLast.attrs.length === 9 &&
    result.systemLast.attrs.includes('方向数') &&
    result.systemLast.attrs.includes('是否偏移') &&
    result.format0['7'] === 4 &&
    result.format0['8'] === 1 &&
    result.crystal['7'] === 1 &&
    result.crystal['8'] === 0 &&
    result.systemLast.items === 6 &&
    result.crystal['0'] === 48 &&
    result.crystal['1'] === 96 &&
    result.crystal['2'] === 4 &&
    result.crystal['3'] === 8 &&
    result.crystal['4'] === 3 &&
    result.crystal['5'] === 1
  console.log(ok ? 'CHARACTER_CONFIG_SMOKE_OK' : 'CHARACTER_CONFIG_SMOKE_FAIL')
  app.quit()
  process.exit(ok ? 0 : 1)
}

app.whenReady().then(run).catch(err => {
  console.error(err)
  app.quit()
  process.exit(1)
})

