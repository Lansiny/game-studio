// 游戏基本设置冒烟：老配置补默认值、改标题/分辨率/图块/起始位置/角色、落盘、场景画布跟随格子尺寸。用完即删。
const fs = require('fs')
const path = require('path')
const http = require('http')
const { app, BrowserWindow } = require('electron')

const root = process.cwd()
const tmp = path.join(root, '.tools', '.smoke-settings')
const dist = path.join(root, 'dist')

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

function prepareProject() {
  fs.rmSync(tmp, { recursive: true, force: true })
  fs.cpSync(path.join(root, 'template'), tmp, { recursive: true })

  const tileset = [
    {
      id: 0,
      name: '测试图集',
      image: 'Graphic\\Tilesets\\rmmv_tilesets\\B_outside.png',
      tileWidth: 48,
      tileHeight: 48,
      margin: 0,
      spacing: 0,
      columns: 16,
      rows: 16,
      kind: 0,
      passability: [],
      animation: [],
    },
  ]
  fs.writeFileSync(path.join(tmp, 'Data', 'Tileset.json'), JSON.stringify(tileset))

  const zeros = () => new Array(9).fill(0)
  const layer = (tiles) => ({ mapImgPath: null, tileList: tiles })
  const scene = {
    id: 0,
    name: '设置测试',
    isTileMap: true,
    tilesetId: 0,
    width: 3,
    height: 3,
    layer: [layer(zeros()), layer(zeros()), layer(zeros()), layer(zeros()), layer(zeros())],
    event: [],
  }
  fs.writeFileSync(path.join(tmp, 'Scene', 'Map_0000.json'), JSON.stringify(scene))

  // 故意用只有旧字段的配置，验证缺字段补默认值
  const systemConfig = { gameTitle: '设置冒烟', width: 768, height: 576, maxFPS: 60, minFPS: 12 }
  fs.writeFileSync(path.join(tmp, 'Data', 'SystemConfig.json'), JSON.stringify(systemConfig))

  const gameDB = JSON.parse(fs.readFileSync(path.join(tmp, 'Data', 'GameDB.json'), 'utf-8'))
  return {
    prefixPath: tmp + path.sep,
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
      scene: [scene],
      gameDB,
      storeDB: JSON.parse(fs.readFileSync(path.join(tmp, 'Data', 'StoreDB.json'), 'utf-8')),
      systemDB: JSON.parse(fs.readFileSync(path.join(tmp, 'Data', 'SystemDB.json'), 'utf-8')),
      commonEvent: [],
      tileset,
      systemConfig,
    },
  }
}

const sleep = ms => new Promise(resolve => setTimeout(resolve, ms))

async function run() {
  const payload = JSON.stringify(prepareProject())
  const win = new BrowserWindow({
    show: true,
    width: 1400,
    height: 900,
    webPreferences: { webSecurity: false, nodeIntegration: true, contextIsolation: false },
  })
  win.webContents.on('console-message', (event, level, message) => log('renderer:', message))

  const server = await startServer()
  const port = server.address().port
  await win.loadURL('http://127.0.0.1:' + port + '/')
  await sleep(1200)

  const result = {}

  result.normalized = await win.webContents.executeJavaScript(`(async () => {
    const proxy = document.querySelector('.app-shell').__vueParentComponent.proxy
    proxy.$store.commit('loadProject', ${payload})
    proxy.currentWindow = 'toSettings'
    await new Promise(resolve => proxy.$nextTick(resolve))
    await new Promise(resolve => setTimeout(resolve, 400))
    const view = proxy.$refs.Settings
    const config = view.config
    return {
      title: config.gameTitle,
      version: config.gameVersion,
      fps: config.fps,
      tileWidth: config.tileWidth,
      tileHeight: config.tileHeight,
      startSceneId: config.startSceneId,
      startX: config.startX,
      startY: config.startY,
      playerClass: config.playerClass,
      playerItem: config.playerItem,
      playerStep: config.playerStep,
      eventStep: config.eventStep,
      fonts: config.fontFamilies.slice(),
      playerSpeedLevel: config.playerSpeedLevel,
      eventSpeedLevel: config.eventSpeedLevel,
      speedOptions: view.speedOptions.length,
      fields: document.querySelectorAll('.text-input, .num-input, .select-input').length,
      tabs: document.querySelectorAll('.app-toolbar .tab').length,
      preview: document.querySelector('.preview-screen').textContent.trim(),
      gridText: view.gridText,
    }
  })()`)
  log('normalized', JSON.stringify(result.normalized))
  await sleep(500)
  const shot = await win.webContents.capturePage()
  fs.mkdirSync(path.join(root, '.tools', 'preview'), { recursive: true })
  fs.writeFileSync(path.join(root, '.tools', 'preview', 'settings-dark.png'), shot.toPNG())

  result.edited = await win.webContents.executeJavaScript(`(async () => {
    const proxy = document.querySelector('.app-shell').__vueParentComponent.proxy
    const view = proxy.$refs.Settings
    const config = view.config
    config.gameTitle = '设置冒烟改'
    config.gameVersion = '1.2.3'
    config.width = 960
    config.height = 720
    config.fps = 30
    config.tileWidth = 32
    config.tileHeight = 32
    config.startX = 1
    config.startY = 1
    config.playerStep = 0.5
    config.eventStep = 1
    config.playerSpeedLevel = 0
    config.eventSpeedLevel = 5
    config.fontFamilies = ['F1', 'F2', 'F3', 'F4']
    config.playerClass = 0
    config.playerItem = 1
    view.clampAll()
    await new Promise(resolve => setTimeout(resolve, 450))
    const storeConfig = proxy.$store.getters.systemConfig
    return {
      dirty: proxy.$store.getters.isDirty,
      store: {
        gameTitle: storeConfig.gameTitle,
        gameVersion: storeConfig.gameVersion,
        width: storeConfig.width,
        height: storeConfig.height,
        fps: storeConfig.fps,
        tileWidth: storeConfig.tileWidth,
        startX: storeConfig.startX,
        playerStep: storeConfig.playerStep,
        eventStep: storeConfig.eventStep,
        playerSpeedLevel: storeConfig.playerSpeedLevel,
        eventSpeedLevel: storeConfig.eventSpeedLevel,
        fonts: storeConfig.fontFamilies.slice(),
        playerItem: storeConfig.playerItem,
      },
    }
  })()`)
  log('edited', JSON.stringify(result.edited))

  result.saved = await win.webContents.executeJavaScript(`(async () => {
    const proxy = document.querySelector('.app-shell').__vueParentComponent.proxy
    proxy.saveAll()
    await new Promise(resolve => setTimeout(resolve, 500))
    proxy.currentWindow = 'toScene'
    await new Promise(resolve => proxy.$nextTick(resolve))
    await new Promise(resolve => setTimeout(resolve, 900))
    const canvas = document.querySelector('.map-canvas')
    const view = proxy.$refs.Scene
    view.$refs.canvas.draw()
    return {
      dirty: proxy.$store.getters.isDirty,
      cellSize: view.cellSize,
      canvas: canvas.width + 'x' + canvas.height,
      cellText: Array.from(document.querySelectorAll('.readonly')).map(node => node.textContent.trim()).find(text => text.includes('跟随游戏基本设置')) || '',
      toolbarTabs: document.querySelectorAll('.app-toolbar .tab').length,
    }
  })()`)
  log('saved', JSON.stringify(result.saved))

  const fileConfig = JSON.parse(fs.readFileSync(path.join(tmp, 'Data', 'SystemConfig.json'), 'utf-8'))
  result.file = {
    gameTitle: fileConfig.gameTitle,
    gameVersion: fileConfig.gameVersion,
    width: fileConfig.width,
    height: fileConfig.height,
    fps: fileConfig.fps,
    tileWidth: fileConfig.tileWidth,
    tileHeight: fileConfig.tileHeight,
    startX: fileConfig.startX,
    startY: fileConfig.startY,
    playerItem: fileConfig.playerItem,
    playerStep: fileConfig.playerStep,
    eventStep: fileConfig.eventStep,
    playerSpeedLevel: fileConfig.playerSpeedLevel,
    eventSpeedLevel: fileConfig.eventSpeedLevel,
    fonts: fileConfig.fontFamilies,
    hasDefaults: fileConfig.playerClass === 0 && fileConfig.startSceneId === 0,
  }
  log('file', JSON.stringify(result.file))

  const checks = {
    normalized:
      result.normalized.version === '0.1.0' &&
      result.normalized.fps === 60 &&
      result.normalized.tileWidth === 48 &&
      result.normalized.tileHeight === 48 &&
      result.normalized.startSceneId === 0 &&
      result.normalized.playerStep === 1 &&
      result.normalized.eventStep === 1 &&
      result.normalized.playerSpeedLevel === 2 &&
      result.normalized.eventSpeedLevel === 2 &&
      result.normalized.fonts.length === 4 &&
      result.normalized.fonts[0] === 'Microsoft YaHei UI' &&
      result.normalized.speedOptions === 6 &&
      result.normalized.playerClass === 0 &&
      result.normalized.fields >= 16 &&
      result.normalized.tabs === 7 &&
      result.normalized.gridText === '16 × 12 格',
    edited:
      result.edited.dirty === true &&
      result.edited.store.gameTitle === '设置冒烟改' &&
      result.edited.store.gameVersion === '1.2.3' &&
      result.edited.store.width === 960 &&
      result.edited.store.fps === 30 &&
      result.edited.store.tileWidth === 32 &&
      result.edited.store.startX === 1 &&
      result.edited.store.playerStep === 0.5 &&
      result.edited.store.eventStep === 1 &&
      result.edited.store.playerSpeedLevel === 0 &&
      result.edited.store.eventSpeedLevel === 5 &&
      result.edited.store.fonts.join(',') === 'F1,F2,F3,F4' &&
      result.edited.store.playerItem === 1,
    saved:
      result.saved.dirty === false &&
      result.saved.cellSize === 32 &&
      result.saved.canvas === '96x96' &&
      result.saved.cellText.includes('32 × 32') &&
      result.saved.toolbarTabs === 7,
    file:
      result.file.gameTitle === '设置冒烟改' &&
      result.file.gameVersion === '1.2.3' &&
      result.file.width === 960 &&
      result.file.height === 720 &&
      result.file.fps === 30 &&
      result.file.tileWidth === 32 &&
      result.file.tileHeight === 32 &&
      result.file.startX === 1 &&
      result.file.startY === 1 &&
      result.file.playerItem === 1 &&
      result.file.playerStep === 0.5 &&
      result.file.eventStep === 1 &&
      result.file.playerSpeedLevel === 0 &&
      result.file.eventSpeedLevel === 5 &&
      result.file.fonts.join(',') === 'F1,F2,F3,F4' &&
      result.file.hasDefaults,
  }

  console.log(JSON.stringify({ result, checks }, null, 2))
  const ok = Object.values(checks).every(Boolean)
  console.log(ok ? 'SETTINGS_SMOKE_OK' : 'SETTINGS_SMOKE_FAILED')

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
