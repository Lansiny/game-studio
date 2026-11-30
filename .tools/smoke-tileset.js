// 地图元件编辑器的功能冒烟：加载假项目 → 预览切分 → 删除/新建 → 保存落盘。用完即删。
const fs = require('fs')
const path = require('path')
const http = require('http')
const { app, BrowserWindow } = require('electron')

const root = process.cwd()
const tmp = path.join(root, '.tools', '.smoke-project')
const dist = path.join(root, 'dist')

function startServer() {
  const types = {
    '.html': 'text/html',
    '.js': 'text/javascript',
    '.css': 'text/css',
    '.png': 'image/png',
    '.jpg': 'image/jpeg',
    '.jpeg': 'image/jpeg',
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

function log(...args) {
  console.log('[smoke]', ...args)
}

function prepareProject() {
  fs.rmSync(tmp, { recursive: true, force: true })
  fs.cpSync(path.join(root, 'template'), tmp, { recursive: true })

  const tileset = [
    {
      id: 0,
      name: '测试图集',
      image: 'Graphic\\Tilesets\\rmmv_tilesets\\outside_objects.png',
      tileWidth: 48,
      tileHeight: 48,
      margin: 0,
      spacing: 0,
      columns: 16,
      rows: 16,
      passability: [],
      animation: [],
    },
    {
      id: 1,
      name: '第二套',
      image: '',
      tileWidth: 48,
      tileHeight: 48,
      margin: 0,
      spacing: 0,
      columns: 16,
      rows: 16,
      passability: [],
      animation: [],
    },
  ]
  fs.writeFileSync(path.join(tmp, 'Data', 'Tileset.json'), JSON.stringify(tileset))

  const scene = []
  for (const name of fs.readdirSync(path.join(tmp, 'Scene'))) {
    const match = /^Map_(\d+)\.json$/.exec(name)
    if (!match) continue
    const value = JSON.parse(fs.readFileSync(path.join(tmp, 'Scene', name), 'utf-8'))
    value.tilesetId = 1
    scene[Number(match[1])] = value
  }

  return {
    prefixPath: tmp + path.sep,
    assetsPath: {},
    dataPath: {
      'GameDB.json': path.join(tmp, 'Data', 'GameDB.json'),
      'StoreDB.json': path.join(tmp, 'Data', 'StoreDB.json'),
      'SystemDB.json': path.join(tmp, 'Data', 'SystemDB.json'),
      'Tileset.json': path.join(tmp, 'Data', 'Tileset.json'),
      'CommonEvent.json': path.join(tmp, 'Data', 'CommonEvent.json'),
      'SystemConfig.json': path.join(tmp, 'Data', 'SystemConfig.json'),
    },
    projectStatus: {},
    data: {
      scene,
      gameDB: [],
      storeDB: [],
      systemDB: [],
      commonEvent: [],
      tileset,
      systemConfig: { gameTitle: 'smoke', width: 768, height: 576, maxFPS: 60, minFPS: 12 },
    },
  }
}

const sleep = ms => new Promise(resolve => setTimeout(resolve, ms))

async function run() {
  log('preparing project')
  const payload = JSON.stringify(prepareProject())

  const win = new BrowserWindow({
    show: false,
    webPreferences: { webSecurity: false, nodeIntegration: true, contextIsolation: false },
  })
  win.webContents.on('console-message', (event, level, message) => log('renderer:', message))
  win.webContents.on('render-process-gone', (event, details) => log('render gone', details))

  log('starting static server')
  const server = await startServer()
  const port = server.address().port
  log('loading', 'http://127.0.0.1:' + port + '/')
  await win.loadURL('http://127.0.0.1:' + port + '/')
  log('loaded')
  await sleep(1000)

  const result = {}

  result.opened = await win.webContents.executeJavaScript(`(async () => {
    const proxy = document.querySelector('.app-shell').__vueParentComponent.proxy
    proxy.$store.commit('loadProject', ${payload})
    proxy.currentWindow = 'toTileset'
    await new Promise(resolve => proxy.$nextTick(resolve))
    await new Promise(resolve => setTimeout(resolve, 800))
    const view = proxy.$refs.Tileset
    const img = document.querySelector('.preview-img')
    return {
      listCount: view.tilesetList.length,
      columns: view.layout.columns,
      rows: view.layout.rows,
      gridTiles: document.querySelectorAll('.grid-tile').length,
      natural: img ? img.naturalWidth + 'x' + img.naturalHeight : 'none',
      meta: (document.querySelector('.panel-head .meta') || {}).textContent || '',
      firstIndex: (document.querySelector('.grid-index') || {}).textContent || '',
      lastIndex: (document.querySelectorAll('.grid-index')[255] || {}).textContent || '',
    }
  })()`)
  log('opened', JSON.stringify(result.opened))

  result.passability = await win.webContents.executeJavaScript(`(async () => {
    const proxy = document.querySelector('.app-shell').__vueParentComponent.proxy
    const view = proxy.$refs.Tileset
    const tick = () => new Promise(resolve => proxy.$nextTick(resolve))
    view.mode = 'passability'
    await tick()
    view.selectTile(1)
    view.toggleDirection(8)
    view.toggleDirection(1)
    const maskUpDown = view.passabilityAt(1)
    view.setSelectedPassability(15)
    const maskAll = view.passabilityAt(1)
    view.setSelectedPassability(0)
    const maskNone = view.passabilityAt(1)

    const tiles = document.querySelectorAll('.grid-tile')
    const press = (element, button = 0, buttons = 1) =>
      element.dispatchEvent(new MouseEvent('mousedown', { bubbles: true, cancelable: true, button, buttons }))
    press(tiles[1])
    tiles[2].dispatchEvent(new MouseEvent('mouseenter', { bubbles: true, buttons: 1 }))
    tiles[3].dispatchEvent(new MouseEvent('mouseenter', { bubbles: true, buttons: 1 }))
    window.dispatchEvent(new MouseEvent('mouseup', { bubbles: true }))
    const painted = [2, 3, 4].map(number => view.passabilityAt(number))
    press(tiles[1], 2, 2)
    window.dispatchEvent(new MouseEvent('mouseup', { bubbles: true }))
    const cleared = view.passabilityAt(2)
    await tick()
    const blockedCount = document.querySelectorAll('.grid-tile.blocked').length
    const edgeCount = document.querySelectorAll('.grid-tile .edge').length

    view.selectTile(3)
    await tick()
    const blockedDirs = document.querySelectorAll('.dir.blocked').length
    const textAll = document.querySelector('.passability-value').textContent
    view.selectTile(1)
    await tick()
    const textNone = document.querySelector('.passability-value').textContent

    view.saveData()
    proxy.$store.commit('saveProject')
    return {
      maskUpDown,
      maskAll,
      maskNone,
      painted,
      cleared,
      blockedCount,
      edgeCount,
      blockedDirs,
      textAll,
      textNone,
      arrayLength: view.currentTileset.passability.length,
    }
  })()`)
  log('passability', JSON.stringify(result.passability))
  const passFile = JSON.parse(fs.readFileSync(path.join(tmp, 'Data', 'Tileset.json'), 'utf-8'))
  result.passFile = { length: passFile[0].passability.length, tile2: passFile[0].passability[1], tile3: passFile[0].passability[2] }
  log('passFile', JSON.stringify(result.passFile))

  result.deleted = await win.webContents.executeJavaScript(`(async () => {
    const proxy = document.querySelector('.app-shell').__vueParentComponent.proxy
    const view = proxy.$refs.Tileset
    const ipc = require('electron').ipcRenderer
    const original = ipc.invoke.bind(ipc)
    ipc.invoke = (channel, ...args) => (channel === 'dialog:message' ? Promise.resolve(0) : original(channel, ...args))
    await view.onDelete()
    ipc.invoke = original
    await new Promise(resolve => setTimeout(resolve, 300))
    return { count: view.tilesetList.length, ids: view.tilesetList.map(item => item.id), sceneTilesetId: proxy.$store.state.data.scene[0].tilesetId }
  })()`)
  log('deleted', JSON.stringify(result.deleted))

  result.inserted = await win.webContents.executeJavaScript(`(async () => {
    const proxy = document.querySelector('.app-shell').__vueParentComponent.proxy
    const view = proxy.$refs.Tileset
    view.onInsert()
    await new Promise(resolve => setTimeout(resolve, 300))
    return { count: view.tilesetList.length, ids: view.tilesetList.map(item => item.id), current: view.currentIndex }
  })()`)
  log('inserted', JSON.stringify(result.inserted))

  result.saved = await win.webContents.executeJavaScript(`(async () => {
    const proxy = document.querySelector('.app-shell').__vueParentComponent.proxy
    const view = proxy.$refs.Tileset
    view.saveData()
    proxy.$store.commit('saveProject')
    return true
  })()`)

  await sleep(400)
  const savedTilesets = JSON.parse(fs.readFileSync(path.join(tmp, 'Data', 'Tileset.json'), 'utf-8'))
  result.file = { count: savedTilesets.length, names: savedTilesets.map(item => item.name), rows: savedTilesets.map(item => item.rows) }
  result.sceneFile = JSON.parse(fs.readFileSync(path.join(tmp, 'Scene', 'Map_0000.json'), 'utf-8')).tilesetId

  const checks = {
    opened: result.opened.listCount === 2 && result.opened.columns === 16 && result.opened.gridTiles === 256,
    image: result.opened.natural === '768x768' && /16 列 × 16 行/.test(result.opened.meta),
    numbering: result.opened.firstIndex === '1' && result.opened.lastIndex === '256',
    deleted: result.deleted.count === 1 && result.deleted.sceneTilesetId === 0,
    inserted: result.inserted.count === 2 && result.inserted.ids.join(',') === '0,1',
    saved: result.file.count === 2 && result.sceneFile === 0,
    passability:
      result.passability.maskUpDown === 9 &&
      result.passability.maskAll === 15 &&
      result.passability.maskNone === 0 &&
      result.passability.painted.join(',') === '15,15,15' &&
      result.passability.cleared === 0 &&
      result.passability.blockedCount === 2 &&
      result.passability.edgeCount === 8 &&
      result.passability.blockedDirs === 4 &&
      /四面全堵/.test(result.passability.textAll) &&
      /四向可走/.test(result.passability.textNone) &&
      result.passability.arrayLength === 256,
    passFile: result.passFile.length === 256 && result.passFile.tile2 === 0 && result.passFile.tile3 === 15,
  }

  console.log(JSON.stringify({ result, checks }, null, 2))
  const ok = Object.values(checks).every(Boolean)
  console.log(ok ? 'TILESET_SMOKE_OK' : 'TILESET_SMOKE_FAILED')

  fs.rmSync(tmp, { recursive: true, force: true })
  server.close()
  app.quit()
  process.exitCode = ok ? 0 : 1
}

app.whenReady().then(() =>
  run().catch(err => {
    console.error('[smoke] FAILED', err)
    process.exitCode = 1
    app.quit()
  })
)
