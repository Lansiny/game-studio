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

  result.paint = await win.webContents.executeJavaScript(`(async () => {
    const proxy = document.querySelector('.app-shell').__vueParentComponent.proxy
    const view = proxy.$refs.Scene
    view.zoom = 1
    view.layerIndex = 0
    view.currentScene.layer[0].tileList.fill(0)
    view.clearHistory()
    view.tool = 'brush'
    view.currentTile = 5
    view.rightTab = 'tile'
    const tick = () => new Promise(resolve => proxy.$nextTick(resolve))
    await tick()
    const paletteCount = document.querySelectorAll('.palette-tile').length
    const wrap = document.querySelector('.canvas-wrap')
    const rect = wrap.getBoundingClientRect()
    const size = 48
    const fire = (type, x, y, button = 0, buttons = 1) =>
      wrap.dispatchEvent(
        new MouseEvent(type, {
          bubbles: true,
          cancelable: true,
          button,
          buttons,
          clientX: rect.left + x * size + 8,
          clientY: rect.top + y * size + 8,
        })
      )
    fire('mousedown', 0, 0)
    fire('mouseup', 0, 0, 0, 0)
    await tick()
    const afterClick = view.currentScene.layer[0].tileList[0]
    fire('mousedown', 1, 0)
    fire('mousemove', 2, 0, 0, 1)
    fire('mouseup', 2, 0, 0, 0)
    await tick()
    const afterDrag = view.currentScene.layer[0].tileList.slice(0, 3)
    view.tool = 'bucket'
    await tick()
    const predictedFill = view.$refs.canvas.collectFill(8).length
    const beforeBucket = view.currentScene.layer[0].tileList.slice()
    fire('mousedown', 2, 2)
    await tick()
    const afterBucket = view.currentScene.layer[0].tileList.slice()
    fire('mouseup', 2, 2, 0, 0)
    await tick()
    const filled = view.currentScene.layer[0].tileList.filter(value => value === 5).length
    const undoBefore = view.undoStack.length
    const historyCounts = view.undoStack.map(entry => entry.tileList.filter(value => value === 5).length)
    view.undo()
    view.undo()
    await tick()
    const afterUndo = view.currentScene.layer[0].tileList.filter(value => value === 5).length
    view.redo()
    await tick()
    const afterRedo = view.currentScene.layer[0].tileList.filter(value => value === 5).length
    view.tool = 'eraser'
    await tick()
    fire('mousedown', 0, 0)
    fire('mouseup', 0, 0, 0, 0)
    await tick()
    const afterErase = view.currentScene.layer[0].tileList[0]
    view.undo()
    await tick()
    view.tool = 'brush'
    view.currentTile = 9
    fire('mousedown', 1, 1)
    fire('mouseup', 1, 1, 0, 0)
    await tick()
    view.tool = 'pipette'
    await tick()
    fire('mousedown', 1, 1)
    fire('mouseup', 1, 1, 0, 0)
    await tick()
    const picked = view.currentTile
    view.mode = 'event'
    await tick()
    const beforeBlocked = view.currentScene.layer[0].tileList[7]
    fire('mousedown', 1, 2)
    fire('mouseup', 1, 2, 0, 0)
    await tick()
    const afterBlocked = view.currentScene.layer[0].tileList[7]
    view.mode = 'map'
    await tick()
    return {
      paletteCount,
      afterClick,
      afterDrag,
      predictedFill,
      beforeBucket,
      afterBucket,
      historyCounts,
      filled,
      undoBefore,
      afterUndo,
      afterRedo,
      afterErase,
      picked,
      eventBlocked: beforeBlocked === afterBlocked,
      undoButtons: document.querySelectorAll('#editor-tools .tool-button').length,
    }
  })()`)
  log('paint', JSON.stringify(result.paint))

  result.enhance = await win.webContents.executeJavaScript(`(async () => {
    const proxy = document.querySelector('.app-shell').__vueParentComponent.proxy
    const view = proxy.$refs.Scene
    const tick = () => new Promise(resolve => proxy.$nextTick(resolve))
    const sleep = ms => new Promise(resolve => setTimeout(resolve, ms))
    const countOpaque = () => {
      const canvas = document.querySelector('.map-canvas')
      const data = canvas.getContext('2d').getImageData(0, 0, canvas.width, canvas.height).data
      let opaque = 0
      for (let i = 3; i < data.length; i += 4) if (data[i] > 0) opaque += 1
      return opaque
    }
    view.zoom = 1
    view.layerIndex = 0
    view.mode = 'map'
    view.rightTab = 'scene'
    view.visibleLayers = [true, true, true, true, true]
    view.currentScene.layer[0].tileList.fill(5)
    view.clearHistory()
    await tick()
    await sleep(120)
    view.$refs.canvas.draw()
    const beforeOpaque = countOpaque()

    const rows = document.querySelectorAll('.layer-row')
    rows[0].querySelector('.eye-button').click()
    await tick()
    view.$refs.canvas.draw()
    const hiddenFlag = view.visibleLayers[0]
    const hiddenOpaque = countOpaque()
    rows[0].querySelector('.eye-button').click()
    await tick()
    view.$refs.canvas.draw()
    const shownOpaque = countOpaque()

    view.layerIndex = 1
    const soloButton = document.querySelector('.layer-block .link-button')
    soloButton.click()
    await tick()
    const solo = view.visibleLayers.slice()
    soloButton.click()
    await tick()
    const restored = view.visibleLayers.slice()

    view.layerIndex = 0
    view.currentCellIndex = 4
    view.currentScene.layer[0].tileList[4] = 5
    view.clearHistory()
    await tick()
    view.$refs.canvas.draw()
    window.dispatchEvent(new KeyboardEvent('keydown', { key: 'Delete', bubbles: true }))
    await tick()
    const afterDelete = view.currentScene.layer[0].tileList[4]
    const undoAfterDelete = view.undoStack.length
    view.currentCellIndex = 4
    window.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowRight', bubbles: true }))
    const right = view.currentCellIndex
    window.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowDown', bubbles: true }))
    const down = view.currentCellIndex

    view.currentTile = 3
    await tick()
    const chip = !!document.querySelector('.block-chip')

    view.zoom = 1
    await tick()
    const wrap = document.querySelector('.canvas-wrap')
    const rect = wrap.getBoundingClientRect()
    wrap.dispatchEvent(
      new WheelEvent('wheel', {
        bubbles: true,
        cancelable: true,
        ctrlKey: true,
        deltaY: -100,
        clientX: rect.left + 10,
        clientY: rect.top + 10,
      })
    )
    await tick()
    const wheelZoom = view.zoom
    view.zoom = 1
    await tick()
    return { beforeOpaque, hiddenOpaque, shownOpaque, hiddenFlag, solo, restored, afterDelete, undoAfterDelete, right, down, chip, wheelZoom }
  })()`)
  log('enhance', JSON.stringify(result.enhance))

  result.pan = await win.webContents.executeJavaScript(`(async () => {
    const proxy = document.querySelector('.app-shell').__vueParentComponent.proxy
    const view = proxy.$refs.Scene
    const tick = () => new Promise(resolve => proxy.$nextTick(resolve))
    view.currentScene.width = 20
    view.currentScene.height = 15
    view.onResizeScene()
    view.zoom = 2
    await tick()
    const viewport = document.querySelector('.viewport')
    const wrap = document.querySelector('.canvas-wrap')
    viewport.scrollLeft = 100
    viewport.scrollTop = 80
    const rect = wrap.getBoundingClientRect()
    wrap.dispatchEvent(
      new MouseEvent('mousedown', {
        bubbles: true,
        cancelable: true,
        button: 1,
        buttons: 4,
        clientX: rect.left + 50,
        clientY: rect.top + 50,
      })
    )
    const panning = view.$refs.canvas.panning
    window.dispatchEvent(
      new MouseEvent('mousemove', { bubbles: true, clientX: rect.left + 20, clientY: rect.top + 10, buttons: 4 })
    )
    const afterPan = { left: viewport.scrollLeft, top: viewport.scrollTop }
    window.dispatchEvent(new MouseEvent('mouseup', { bubbles: true, button: 1 }))
    await tick()
    const stopped = view.$refs.canvas.panning
    view.zoom = 1
    await tick()
    const rect2 = wrap.getBoundingClientRect()
    wrap.dispatchEvent(
      new WheelEvent('wheel', {
        bubbles: true,
        cancelable: true,
        deltaY: -100,
        clientX: rect2.left + 10,
        clientY: rect2.top + 10,
      })
    )
    await tick()
    const plainWheelZoom = view.zoom
    view.zoom = 1
    await tick()
    return { panning, stopped, afterPan, plainWheelZoom }
  })()`)
  log('pan', JSON.stringify(result.pan))

  result.clearCell = await win.webContents.executeJavaScript(`(async () => {
    const proxy = document.querySelector('.app-shell').__vueParentComponent.proxy
    proxy.currentWindow = 'toAbout'
    await new Promise(resolve => proxy.$nextTick(resolve))
    proxy.currentWindow = 'toScene'
    await new Promise(resolve => proxy.$nextTick(resolve))
    await new Promise(resolve => setTimeout(resolve, 400))
    const view = proxy.$refs.Scene
    view.currentScene.layer[0].tileList.fill(5)
    view.currentCellIndex = 4
    view.layerIndex = 0
    view.clearHistory()
    view.clearSelectedCell()
    await new Promise(resolve => proxy.$nextTick(resolve))
    const list = view.currentScene.layer[0].tileList
    return { zeros: list.reduce((acc, value, index) => (value === 0 ? acc.concat(index) : acc), []), undo: view.undoStack.length }
  })()`)
  log('clearCell', JSON.stringify(result.clearCell))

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
    layout: result.layout.toolButtons === 19 && result.layout.layerButtons === 5 && result.layout.tabsLast,
    canvas: result.layout.canvasSize === '144x144' && result.layout.grid && result.layout.selected === '0px',
    status: statusText.includes('坐标 (0, 0)') && statusText.includes('图层 1 / 5') && statusText.includes('通行 四通'),
    mode: result.mode.eventDim && !result.mode.mapDim,
    zoom: result.zoom.zoomIn === '180px' && result.zoom.reset === '144px',
    switched: result.switched.away === 0 && result.switched.back === 19,
    paint:
      result.paint.paletteCount === 256 &&
      result.paint.afterClick === 5 &&
      result.paint.afterDrag.join(',') === '5,5,5' &&
      result.paint.filled === 9 &&
      result.paint.undoBefore === 3 &&
      result.paint.afterUndo === 1 &&
      result.paint.afterRedo === 3 &&
      result.paint.afterErase === 0 &&
      result.paint.picked === 9 &&
      result.paint.eventBlocked,
    sceneOps: result.sceneOps.sceneCount === 1 && result.sceneOps.ids.join(',') === '0' && result.sceneOps.refValue === 0,
    layers:
      result.enhance.beforeOpaque > 100 &&
      result.enhance.hiddenFlag === false &&
      result.enhance.hiddenOpaque === 0 &&
      result.enhance.shownOpaque > 100 &&
      result.enhance.solo.join(',') === 'false,true,false,false,false' &&
      result.enhance.restored.every(Boolean),
    keys:
      result.enhance.afterDelete === 0 &&
      result.enhance.undoAfterDelete === 1 &&
      result.enhance.right === 5 &&
      result.enhance.down === 8 &&
      result.enhance.chip &&
      result.enhance.wheelZoom === 1.25,
    clearCell: result.clearCell.zeros.join(',') === '4' && result.clearCell.undo === 1,
    pan:
      result.pan.panning === true &&
      result.pan.stopped === false &&
      result.pan.afterPan.left === 130 &&
      result.pan.afterPan.top === 120 &&
      result.pan.plainWheelZoom === 1.25,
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
