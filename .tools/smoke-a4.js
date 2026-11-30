// A4 迷宫墙自动图块冒烟：墙顶 3 行 / 墙侧 2 行分带、组编号与两种图案。用完即删。
const fs = require('fs')
const path = require('path')
const http = require('http')
const { app, BrowserWindow } = require('electron')

const root = process.cwd()
const tmp = path.join(root, '.tools', '.smoke-a4')
const dist = path.join(root, 'dist')
const preview = path.join(root, '.tools', 'preview', 'a4-editor.png')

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
      name: '迷宫墙自动图块',
      image: 'Graphic\\Tilesets\\rmmv_tilesets\\A4_outside.png',
      tileWidth: 48,
      tileHeight: 48,
      margin: 0,
      spacing: 0,
      columns: 16,
      rows: 15,
      kind: 4,
      passability: new Array(48).fill(0),
      animation: [],
    },
  ]
  fs.writeFileSync(path.join(tmp, 'Data', 'Tileset.json'), JSON.stringify(tileset))

  const zeros = () => new Array(64).fill(0)
  const ground = zeros()
  for (let y = 1; y <= 3; y++) for (let x = 1; x <= 3; x++) ground[y * 8 + x] = 1
  for (let y = 5; y <= 7; y++) for (let x = 1; x <= 3; x++) ground[y * 8 + x] = 9
  ground[7] = 17
  const layer = (tiles) => ({ mapImgPath: null, tileList: tiles })
  const scene = {
    id: 0,
    name: 'A4 测试',
    isTileMap: true,
    tilesetId: 0,
    width: 8,
    height: 8,
    layer: [layer(ground), layer(zeros()), layer(zeros()), layer(zeros()), layer(zeros())],
    event: [],
  }
  fs.writeFileSync(path.join(tmp, 'Scene', 'Map_0000.json'), JSON.stringify(scene))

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
      gameDB: JSON.parse(fs.readFileSync(path.join(tmp, 'Data', 'GameDB.json'), 'utf-8')),
      storeDB: JSON.parse(fs.readFileSync(path.join(tmp, 'Data', 'StoreDB.json'), 'utf-8')),
      systemDB: JSON.parse(fs.readFileSync(path.join(tmp, 'Data', 'SystemDB.json'), 'utf-8')),
      commonEvent: [],
      tileset,
      systemConfig: { gameTitle: 'smoke-a4', width: 768, height: 576, maxFPS: 60, minFPS: 12 },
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

  result.scene = await win.webContents.executeJavaScript(`(async () => {
    const proxy = document.querySelector('.app-shell').__vueParentComponent.proxy
    proxy.$store.commit('loadProject', ${payload})
    proxy.currentWindow = 'toScene'
    await new Promise(resolve => proxy.$nextTick(resolve))
    await new Promise(resolve => setTimeout(resolve, 1600))
    const view = proxy.$refs.Scene
    view.zoom = 1
    view.rightTab = 'tile'
    view.currentTile = 1
    await new Promise(resolve => proxy.$nextTick(resolve))
    view.$refs.canvas.draw()
    const canvas = document.querySelector('.map-canvas')
    const ctx = canvas.getContext('2d')
    const layer = view.currentScene.layer[0]
    const hash = (x, y) => {
      const data = ctx.getImageData(x * 48, y * 48, 48, 48).data
      let sum = 0
      let opaque = 0
      for (let i = 0; i < data.length; i += 4) {
        if (data[i + 3] > 0) opaque += 1
        sum = (sum * 31 + data[i] * 3 + data[i + 1] * 5 + data[i + 2] * 7 + data[i + 3]) % 1000000007
      }
      return { hash: sum, opaque }
    }
    return {
      palette: document.querySelectorAll('.palette-tile').length,
      masks: {
        topInterior: view.$refs.canvas.autotileMask(layer, 2 * 8 + 2, 1),
        topCorner: view.$refs.canvas.autotileMask(layer, 1 * 8 + 1, 1),
        sideInterior: view.$refs.canvas.autotileMask(layer, 6 * 8 + 2, 9),
        sideCorner: view.$refs.canvas.autotileMask(layer, 5 * 8 + 1, 9),
        isolated: view.$refs.canvas.autotileMask(layer, 7, 17),
      },
      topInterior: hash(2, 2),
      topCorner: hash(1, 1),
      sideInterior: hash(2, 6),
      sideCorner: hash(1, 5),
      isolated: hash(7, 0),
      empty: hash(0, 7),
      canvasSize: canvas.width + 'x' + canvas.height,
      groups: view.autotileGroups,
    }
  })()`)
  log('scene', JSON.stringify(result.scene))

  const canvasShot = await win.webContents.executeJavaScript(
    `document.querySelector('.map-canvas').toDataURL('image/png')`
  )
  fs.mkdirSync(path.dirname(preview), { recursive: true })
  fs.writeFileSync(preview, Buffer.from(canvasShot.split(',')[1], 'base64'))
  log('screenshot', preview)

  result.tileset = await win.webContents.executeJavaScript(`(async () => {
    const proxy = document.querySelector('.app-shell').__vueParentComponent.proxy
    proxy.currentWindow = 'toTileset'
    await new Promise(resolve => proxy.$nextTick(resolve))
    await new Promise(resolve => setTimeout(resolve, 1600))
    const view = proxy.$refs.Tileset
    view.mode = 'passability'
    view.zoom = 0.75
    await new Promise(resolve => proxy.$nextTick(resolve))
    const img = document.querySelector('.preview-img')
    const stage = document.querySelector('.preview-stage')
    const imgRect = img.getBoundingClientRect()
    const stageRect = stage.getBoundingClientRect()
    const cells = Array.from(document.querySelectorAll('.grid-tile')).map(el => el.getBoundingClientRect())
    const scale = {
      imgWidth: Math.round(imgRect.width),
      stageWidth: Math.round(stageRect.width),
      firstHeight: Math.round(cells[0].height),
      secondRowTop: Math.round(cells[8].top - cells[0].top),
      secondRowHeight: Math.round(cells[8].height),
      lastRight: Math.round(cells[47].right - imgRect.left),
      lastBottom: Math.round(cells[47].bottom - imgRect.top),
    }
    const indexes = Array.from(document.querySelectorAll('.grid-index')).map(node => node.textContent)
    view.selectTile(9)
    await new Promise(resolve => proxy.$nextTick(resolve))
    const propText = document.querySelectorAll('.ts-layout .panel')[2].textContent.replace(/\\s+/g, ' ').trim()
    return {
      scale,
      grids: cells.length,
      firstIndex: indexes[0],
      lastIndex: indexes[indexes.length - 1],
      selected: view.selectedTile,
      kind: view.currentTileset.kind,
      propText: propText.slice(0, 130),
    }
  })()`)
  log('tileset', JSON.stringify(result.tileset))

  const checks = {
    palette: result.scene.palette === 48,
    groups: result.scene.groups.count === 48 && result.scene.groups.columns === 8 && result.scene.groups.rows === 6,
    masks:
      result.scene.masks.topInterior === 255 &&
      result.scene.masks.topCorner === 28 &&
      result.scene.masks.sideInterior === 255 &&
      result.scene.masks.sideCorner === 28 &&
      result.scene.masks.isolated === 0,
    pixels:
      result.scene.topInterior.opaque > 2000 &&
      result.scene.sideInterior.opaque > 2000 &&
      result.scene.empty.opaque === 0 &&
      result.scene.topInterior.hash !== result.scene.topCorner.hash &&
      result.scene.sideInterior.hash !== result.scene.sideCorner.hash &&
      result.scene.sideInterior.hash !== result.scene.topInterior.hash,
    scale:
      result.tileset.scale.imgWidth === result.tileset.scale.stageWidth &&
      result.tileset.scale.firstHeight === 108 &&
      result.tileset.scale.secondRowTop === 108 &&
      result.tileset.scale.secondRowHeight === 72 &&
      Math.abs(result.tileset.scale.lastRight - 768 * 0.75) <= 1 &&
      Math.abs(result.tileset.scale.lastBottom - 720 * 0.75) <= 1,
    tileset:
      result.tileset.grids === 48 &&
      result.tileset.firstIndex === '1' &&
      result.tileset.lastIndex === '48' &&
      result.tileset.selected === 9 &&
      result.tileset.kind === 4 &&
      result.tileset.propText.includes('组数') &&
      result.tileset.propText.includes('48') &&
      result.tileset.propText.includes('墙顶 2×3 / 墙侧 2×2'),
  }

  console.log(JSON.stringify({ result, checks }, null, 2))
  const ok = Object.values(checks).every(Boolean)
  console.log(ok ? 'A4_SMOKE_OK' : 'A4_SMOKE_FAILED')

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
