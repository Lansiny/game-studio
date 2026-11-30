// A2 自动图块冒烟：元件编辑器按组显示、场景按邻居拼图、组编号绘制。用完即删。
const fs = require('fs')
const path = require('path')
const http = require('http')
const { app, BrowserWindow } = require('electron')

const root = process.cwd()
const tmp = path.join(root, '.tools', '.smoke-a2')
const dist = path.join(root, 'dist')
const preview = path.join(root, '.tools', 'preview', 'a2-editor.png')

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
      name: '地面自动图块',
      image: 'Graphic\\Tilesets\\rmmv_tilesets\\A2_outside.png',
      tileWidth: 48,
      tileHeight: 48,
      margin: 0,
      spacing: 0,
      columns: 16,
      rows: 12,
      kind: 2,
      passability: new Array(32).fill(0),
      animation: [],
    },
  ]
  fs.writeFileSync(path.join(tmp, 'Data', 'Tileset.json'), JSON.stringify(tileset))

  const zeros = () => new Array(64).fill(0)
  const ground = zeros()
  for (let y = 2; y <= 6; y++) for (let x = 1; x <= 5; x++) ground[y * 8 + x] = 2
  ground[0] = 3
  const layer = (tiles) => ({ mapImgPath: null, tileList: tiles })
  const scene = {
    id: 0,
    name: 'A2 测试',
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
      systemConfig: { gameTitle: 'smoke-a2', width: 768, height: 576, maxFPS: 60, minFPS: 12 },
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
    view.currentTile = 2
    await new Promise(resolve => proxy.$nextTick(resolve))
    view.$refs.canvas.draw()
    const canvas = document.querySelector('.map-canvas')
    const ctx = canvas.getContext('2d')
    const layer = view.currentScene.layer[0]
    const masks = {
      interior: view.$refs.canvas.autotileMask(layer, 4 * 8 + 3, 2),
      corner: view.$refs.canvas.autotileMask(layer, 2 * 8 + 1, 2),
      isolated: view.$refs.canvas.autotileMask(layer, 0, 3),
    }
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
      status: document.querySelector('.statusbar').textContent.replace(/\\s+/g, ' ').trim(),
      chip: !!document.querySelector('.block-chip'),
      masks,
      interior: hash(3, 4),
      corner: hash(1, 2),
      isolated: hash(0, 0),
      empty: hash(7, 7),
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

  result.paint = await win.webContents.executeJavaScript(`(async () => {
    const proxy = document.querySelector('.app-shell').__vueParentComponent.proxy
    const view = proxy.$refs.Scene
    const tick = () => new Promise(resolve => proxy.$nextTick(resolve))
    view.zoom = 1
    view.tool = 'brush'
    view.currentTile = 5
    view.layerIndex = 0
    await tick()
    const wrap = document.querySelector('.canvas-wrap')
    const rect = wrap.getBoundingClientRect()
    const fire = (type, x, y, button = 0, buttons = 1) =>
      wrap.dispatchEvent(
        new MouseEvent(type, {
          bubbles: true,
          cancelable: true,
          button,
          buttons,
          clientX: rect.left + x * 48 + 8,
          clientY: rect.top + y * 48 + 8,
        })
      )
    fire('mousedown', 7, 0)
    fire('mouseup', 7, 0, 0, 0)
    await tick()
    return { painted: view.currentScene.layer[0].tileList[7], undo: view.undoStack.length }
  })()`)
  log('paint', JSON.stringify(result.paint))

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
      cellWidth: Math.round(cells[0].width),
      columnStep: Math.round(cells[1].left - cells[0].left),
      rowStep: Math.round(cells[8].top - cells[0].top),
      lastRight: Math.round(cells[31].right - imgRect.left),
      lastBottom: Math.round(cells[31].bottom - imgRect.top),
      natural: view.imageNaturalWidth + 'x' + view.imageNaturalHeight,
    }
    const grids = document.querySelectorAll('.grid-tile').length
    const indexes = Array.from(document.querySelectorAll('.grid-index')).map(node => node.textContent)
    const first = view.gridTiles[0]
    view.selectTile(3)
    await new Promise(resolve => proxy.$nextTick(resolve))
    const selected = view.selectedTile
    const chip = document.querySelector('.dir-center').style.backgroundImage
    const propText = document.querySelectorAll('.ts-layout .panel')[2].textContent.replace(/\\s+/g, ' ').trim()
    return {
      scale,
      grids,
      firstIndex: indexes[0],
      lastIndex: indexes[indexes.length - 1],
      selected,
      chip: chip.startsWith('url('),
      kind: view.currentTileset.kind,
      groupRows: view.autotileGroups && view.autotileGroups.rows,
      propText: propText.slice(0, 120),
    }
  })()`)
  log('tileset', JSON.stringify(result.tileset))

  await sleep(800)
  const image2 = await win.webContents.capturePage()
  fs.writeFileSync(path.join(root, '.tools', 'preview', 'a2-tileset.png'), image2.toPNG())

  const checks = {
    palette: result.scene.palette === 32,
    groups: result.scene.groups.count === 32 && result.scene.groups.columns === 8 && result.scene.groups.rows === 4,
    autotile:
      result.scene.masks.interior === 255 &&
      result.scene.masks.corner === 28 &&
      result.scene.masks.isolated === 0 &&
      result.scene.interior.opaque > 2000 &&
      result.scene.corner.opaque > 1000 &&
      result.scene.isolated.opaque > 1000 &&
      result.scene.empty.opaque === 0 &&
      result.scene.interior.hash !== result.scene.corner.hash &&
      result.scene.interior.hash !== result.scene.isolated.hash &&
      result.scene.corner.hash !== result.scene.isolated.hash,
    paint: result.paint.painted === 5 && result.paint.undo === 1,
    scale:
      result.tileset.scale.imgWidth === result.tileset.scale.stageWidth &&
      result.tileset.scale.cellWidth === 72 &&
      result.tileset.scale.columnStep === 72 &&
      result.tileset.scale.rowStep === 108 &&
      Math.abs(result.tileset.scale.lastRight - 768 * 0.75) <= 1 &&
      Math.abs(result.tileset.scale.lastBottom - 576 * 0.75) <= 1,
    tileset:
      result.tileset.grids === 32 &&
      result.tileset.firstIndex === '1' &&
      result.tileset.lastIndex === '32' &&
      result.tileset.selected === 3 &&
      result.tileset.chip === true &&
      result.tileset.kind === 2 &&
      result.tileset.propText.includes('组数') &&
      result.tileset.propText.includes('32'),
  }

  console.log(JSON.stringify({ result, checks }, null, 2))
  const ok = Object.values(checks).every(Boolean)
  console.log(ok ? 'A2_SMOKE_OK' : 'A2_SMOKE_FAILED')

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
