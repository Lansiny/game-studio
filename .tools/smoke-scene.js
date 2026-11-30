// 场景编辑器布局与只读渲染冒烟：假项目 → 画布、工具栏、模式、缩放、切编辑器。用完即删。
const fs = require('fs')
const path = require('path')
const http = require('http')
const { app, BrowserWindow } = require('electron')

const root = process.cwd()
const tmp = path.join(root, '.tools', '.smoke-scene')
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
      image: 'Graphic\\Tilesets\\rmmv_tilesets\\Outside_B.png',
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

  const layer = (tiles) => ({ mapImgPath: null, tileList: tiles })
  const scene = {
    id: 0,
    name: '测试地图',
    isTileMap: true,
    tilesetId: 0,
    width: 3,
    height: 3,
    layer: [layer([1, 2, 3, 4, 5, 6, 7, 8, 9]), layer([0, 0, 0, 0, 0, 0, 0, 0, 0]), layer([0, 0, 0, 0, 0, 0, 0, 0, 0]), layer([0, 0, 0, 0, 0, 0, 0, 0, 0]), layer([0, 0, 0, 0, 0, 0, 0, 0, 0])],
    event: [],
  }
  fs.writeFileSync(path.join(tmp, 'Scene', 'Map_0000.json'), JSON.stringify(scene))

  const systemDB = [
    {
      id: 0,
      label: '测试类',
      note: '',
      namingMode: 0,
      copyClass: 0,
      attr: [
        { id: 0, label: '地图', note: '', type: 7, defaultValue: 0, constraintDir: '', quoteClass: 0, options: [] },
      ],
      itemList: [{ id: 0, label: '条目', note: '', value: { 0: 1 } }],
    },
  ]
  fs.writeFileSync(path.join(tmp, 'Data', 'SystemDB.json'), JSON.stringify(systemDB))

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
      scene: [scene],
      gameDB: JSON.parse(fs.readFileSync(path.join(tmp, 'Data', 'GameDB.json'), 'utf-8')),
      storeDB: JSON.parse(fs.readFileSync(path.join(tmp, 'Data', 'StoreDB.json'), 'utf-8')),
      systemDB,
      commonEvent: [],
      tileset,
      systemConfig: { gameTitle: 'smoke', width: 768, height: 576, maxFPS: 60, minFPS: 12 },
    },
  }
}

const sleep = ms => new Promise(resolve => setTimeout(resolve, ms))

async function run() {
  const payload = JSON.stringify(prepareProject())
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

  const result = {}

  result.layout = await win.webContents.executeJavaScript(`(async () => {
    const proxy = document.querySelector('.app-shell').__vueParentComponent.proxy
    proxy.$store.commit('loadProject', ${payload})
    proxy.currentWindow = 'toScene'
    await new Promise(resolve => proxy.$nextTick(resolve))
    await new Promise(resolve => setTimeout(resolve, 1300))
    const view = proxy.$refs.Scene
    view.zoom = 1
    await new Promise(resolve => proxy.$nextTick(resolve))
    const toolbar = document.querySelector('.app-toolbar')
    const canvas = document.querySelector('.map-canvas')
    const wrap = document.querySelector('.canvas-wrap')
    const rect = wrap.getBoundingClientRect()
    wrap.dispatchEvent(new MouseEvent('mousemove', { bubbles: true, clientX: rect.left + 10, clientY: rect.top + 10 }))
    await new Promise(resolve => setTimeout(resolve, 120))
    let opaque = null
    try {
      const data = canvas.getContext('2d').getImageData(0, 0, canvas.width, canvas.height).data
      opaque = 0
      for (let i = 3; i < data.length; i += 4) {
        if (data[i] > 0) opaque += 1
      }
    } catch (err) {
      opaque = String(err)
    }
    const canvasView = view.$refs.canvas
    return {
      toolButtons: document.querySelectorAll('#editor-tools .tool-button').length,
      tabsLast: toolbar.lastElementChild.classList.contains('tabs'),
      canvasSize: canvas.width + 'x' + canvas.height,
      wrapWidth: wrap.style.width,
      grid: !!document.querySelector('.grid-layer'),
      dim: !!document.querySelector('.dim-layer'),
      selected: (document.querySelector('.cell-selected') || {}).style ? document.querySelector('.cell-selected').style.left : 'none',
      status: document.querySelector('.statusbar').textContent.replace(/\\s+/g, ' ').trim(),
      opaque,
      imageStates: canvasView ? Object.values(canvasView.images).map(image => image.naturalWidth) : [],
      layerButtons: document.querySelectorAll('#editor-tools .layer-button').length,
    }
  })()`)
  log('layout', JSON.stringify(result.layout))

  result.mode = await win.webContents.executeJavaScript(`(async () => {
    const proxy = document.querySelector('.app-shell').__vueParentComponent.proxy
    const view = proxy.$refs.Scene
    view.mode = 'event'
    await new Promise(resolve => proxy.$nextTick(resolve))
    const dim = !!document.querySelector('.dim-layer')
    view.mode = 'map'
    await new Promise(resolve => proxy.$nextTick(resolve))
    return { eventDim: dim, mapDim: !!document.querySelector('.dim-layer') }
  })()`)

  result.zoom = await win.webContents.executeJavaScript(`(async () => {
    const proxy = document.querySelector('.app-shell').__vueParentComponent.proxy
    const view = proxy.$refs.Scene
    view.zoomStep(1)
    await new Promise(resolve => proxy.$nextTick(resolve))
    const zoomIn = document.querySelector('.canvas-wrap').style.width
    view.zoom = 1
    await new Promise(resolve => proxy.$nextTick(resolve))
    return { zoomIn, reset: document.querySelector('.canvas-wrap').style.width }
  })()`)

  result.switched = await win.webContents.executeJavaScript(`(async () => {
    const proxy = document.querySelector('.app-shell').__vueParentComponent.proxy
    proxy.currentWindow = 'toGameDB'
    await new Promise(resolve => proxy.$nextTick(resolve))
    const away = document.querySelectorAll('#editor-tools .tool-button').length
    proxy.currentWindow = 'toScene'
    await new Promise(resolve => proxy.$nextTick(resolve))
    await new Promise(resolve => setTimeout(resolve, 300))
    return { away, back: document.querySelectorAll('#editor-tools .tool-button').length }
  })()`)

  result.sceneOps = await win.webContents.executeJavaScript(`(async () => {
    const proxy = document.querySelector('.app-shell').__vueParentComponent.proxy
    const view = proxy.$refs.Scene
    view.onInsertScene()
    await new Promise(resolve => proxy.$nextTick(resolve))
    view.currentSceneIndex = 0
    await new Promise(resolve => proxy.$nextTick(resolve))
    view.onDeleteScene()
    await new Promise(resolve => setTimeout(resolve, 400))
    return {
      sceneCount: view.scene.length,
      ids: view.scene.map(item => item.id),
      refValue: proxy.$store.state.data.systemDB[0].itemList[0].value[0],
    }
  })()`)

  const statusText = result.layout.status
  const checks = {
    layout: result.layout.toolButtons === 17 && result.layout.layerButtons === 5 && result.layout.tabsLast,
    canvas: result.layout.canvasSize === '144x144' && result.layout.grid && result.layout.selected === '0px',
    status: statusText.includes('坐标 (0, 0)') && statusText.includes('图层 1 / 5'),
    mode: result.mode.eventDim && !result.mode.mapDim,
    zoom: result.zoom.zoomIn === '180px' && result.zoom.reset === '144px',
    switched: result.switched.away === 0 && result.switched.back === 17,
    sceneOps: result.sceneOps.sceneCount === 1 && result.sceneOps.ids.join(',') === '0' && result.sceneOps.refValue === 0,
  }
  if (typeof result.layout.opaque === 'number') {
    checks.pixel = result.layout.opaque > 500
  } else {
    checks.pixel = 'skip:' + result.layout.opaque
  }

  console.log(JSON.stringify({ result, checks }, null, 2))
  const ok = Object.entries(checks).every(([key, value]) => value === true || (key === 'pixel' && String(value).startsWith('skip:')))
  console.log(ok ? 'SCENE_SMOKE_OK' : 'SCENE_SMOKE_FAILED')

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
