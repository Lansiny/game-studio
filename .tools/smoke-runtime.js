// 游戏运行时冒烟：假项目 → 独立窗口 → 渲染、相机、四方向移动、通行度。用完即删。
const fs = require('fs')
const path = require('path')
const http = require('http')
const { app, BrowserWindow } = require('electron')

const root = process.cwd()
const tmp = path.join(root, '.tools', '.smoke-runtime')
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
      image: 'Graphic\\Tilesets\\rmmv_tilesets\\A2_outside.png',
      tileWidth: 48,
      tileHeight: 48,
      margin: 0,
      spacing: 0,
      columns: 16,
      rows: 12,
      kind: 2,
      passability: [0, 15],
      animation: [],
    },
  ]
  fs.writeFileSync(path.join(tmp, 'Data', 'Tileset.json'), JSON.stringify(tileset))

  const width = 10
  const height = 8
  const floor = []
  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      floor.push(x === 5 ? 2 : 1)
    }
  }
  const zeros = () => new Array(width * height).fill(0)
  const scene = {
    id: 0,
    name: '测试地图',
    isTileMap: true,
    tilesetId: 0,
    width,
    height,
    layer: [
      { mapImgPath: null, tileList: floor },
      { mapImgPath: null, tileList: zeros() },
      { mapImgPath: null, tileList: zeros() },
      { mapImgPath: null, tileList: zeros() },
      { mapImgPath: null, tileList: zeros() },
    ],
    event: [
      {
        id: 1,
        name: '测试事件',
        x: 4,
        y: 2,
        pages: [
          {
            conditions: [],
            graphic: { characterName: '', characterIndex: 0, direction: 2, pattern: 0, tileId: 0 },
            trigger: 0,
            priority: 1,
            through: false,
            commonEventId: 1,
          },
        ],
      },
      {
        id: 2,
        name: '可穿过事件',
        x: 2,
        y: 3,
        pages: [
          {
            conditions: [],
            graphic: { characterName: '', characterIndex: 0, direction: 2, pattern: 0, tileId: 0 },
            trigger: 1,
            priority: 1,
            through: true,
            commonEventId: 1,
          },
        ],
      },
    ],
  }
  fs.writeFileSync(path.join(tmp, 'Scene', 'Map_0000.json'), JSON.stringify(scene))

  const commonEvents = [
    {
      id: 1,
      name: '欢迎',
      kind: 0,
      trigger: 0,
      switchId: 0,
      commands: [
        { key: 'text', indent: 0, value: { 1: '旅行者', 2: '欢迎来到测试。', 3: 0, 4: 0 } },
        { key: 'switch', indent: 0, value: { 1: 0, 2: 1 } },
        { key: 'wait', indent: 0, value: { 1: 30 } },
      ],
      script: { params: [], returns: [], body: '' },
    },
    {
      id: 2,
      name: '传送',
      kind: 0,
      trigger: 0,
      switchId: 0,
      commands: [{ key: 'transfer', indent: 0, value: { 1: 0, 2: 8, 3: 1, 4: 0, 5: 2 } }],
      script: { params: [], returns: [], body: '' },
    },
    {
      id: 3,
      name: '加一',
      kind: 1,
      trigger: 0,
      switchId: 0,
      commands: [],
      script: {
        params: [{ name: 'n', type: 0, default: 0 }],
        returns: [{ name: '结果', type: 0, default: 0 }],
        body: 'return args[0] + 1',
      },
    },
  ]
  fs.writeFileSync(path.join(tmp, 'Data', 'CommonEvent.json'), JSON.stringify(commonEvents))

  const config = {
    gameTitle: '运行时冒烟',
    gameVersion: '0.1.0',
    width: 768,
    height: 576,
    fps: 60,
    tileWidth: 48,
    tileHeight: 48,
    startSceneId: 0,
    startX: 1,
    startY: 1,
    playerClass: 0,
    playerItem: 0,
    playerStep: 1,
    eventStep: 1,
    fontFamilies: ['Microsoft YaHei UI', 'Microsoft YaHei', 'SimHei', 'sans-serif'],
    playerSpeedLevel: 2,
    eventSpeedLevel: 2,
  }
  fs.writeFileSync(path.join(tmp, 'Data', 'SystemConfig.json'), JSON.stringify(config))
  return tmp + path.sep
}

const sleep = ms => new Promise(resolve => setTimeout(resolve, ms))

async function waitReady(win) {
  for (let i = 0; i < 100; i++) {
    try {
      const ready = await win.webContents.executeJavaScript('!!window.__runtimeReady')
      if (ready) return true
    } catch (err) {
      // 页面还没加载完
    }
    await sleep(100)
  }
  return false
}

async function run() {
  const prefixPath = prepareProject()
  const { ipcMain } = require('electron')
  ipcMain.handle('runtime:bootstrap', () => ({ prefixPath }))

  const win = new BrowserWindow({
    show: true,
    width: 768,
    height: 576,
    useContentSize: true,
    webPreferences: { webSecurity: false, nodeIntegration: true, contextIsolation: false, backgroundThrottling: false },
  })
  win.webContents.on('console-message', (event, level, message) => log('renderer:', message))

  const server = await startServer()
  const port = server.address().port
  await win.loadURL('http://127.0.0.1:' + port + '/?mode=game')
  win.show()
  win.focus()
  const ready = await waitReady(win)
  if (!ready) {
    log('FAILED 运行时没有就绪')
    app.quit()
    process.exit(1)
  }

  const result = {}
  const read = async (expression) => {
    const text = await win.webContents.executeJavaScript('JSON.stringify(' + expression + ')')
    return JSON.parse(text)
  }
  result.boot = await read(`(() => {
    const runtime = window.__runtime
    const game = runtime.game
    const canvas = document.querySelector('canvas')
    return {
      canvas: canvas.width + 'x' + canvas.height,
      scene: game.scene.name,
      sprite: game.sprite,
      world: runtime.renderer.world ? runtime.renderer.world.width + 'x' + runtime.renderer.world.height : 'none',
      images: runtime.renderer.images.size,
      x: game.player.x,
      y: game.player.y,
      speed: game.player.speed,
      camera: game.camera(canvas.width, canvas.height),
    }
  })()`)
  log('boot', JSON.stringify(result.boot))

  await win.webContents.executeJavaScript('window.__runtime.game.input.right = true')
  await sleep(1300)
  result.right = await read(
    '({ x: window.__runtime.game.player.x, y: window.__runtime.game.player.y, moving: window.__runtime.game.player.moving, dir: window.__runtime.game.player.dir })'
  )
  log('right', JSON.stringify(result.right))

  await win.webContents.executeJavaScript('window.__runtime.game.input.right = false; window.__runtime.game.input.up = true')
  await sleep(600)
  result.up = await read('({ x: window.__runtime.game.player.x, y: window.__runtime.game.player.y })')
  log('up', JSON.stringify(result.up))

  await win.webContents.executeJavaScript('window.__runtime.game.input.up = false; window.__runtime.game.input.left = true')
  await sleep(300)
  await win.webContents.executeJavaScript('window.__runtime.game.input.left = false')
  await sleep(150)
  result.left = await read('({ x: window.__runtime.game.player.x, y: window.__runtime.game.player.y })')
  log('left', JSON.stringify(result.left))

  // 事件：行动键触发公共事件（文字 → 开关 → 等待）
  result.debug = await read(
    '({ commonEvents: window.__runtime.game.payload.data.commonEvent.length, events: window.__runtime.game.events.length, ce1: !!window.__runtime.game.commonEvent(1), ce3: window.__runtime.game.commonEvent(3) ? window.__runtime.game.commonEvent(3).script.body : "none", x: window.__runtime.game.player.x, y: window.__runtime.game.player.y })'
  )
  log('debug', JSON.stringify(result.debug))
  await win.webContents.executeJavaScript(
    '(() => { const g = window.__runtime.game; g.player.moving = false; g.player.progress = 0; g.player.x = 3; g.player.y = 2; g.player.dir = 0; })()'
  )
  await win.webContents.executeJavaScript('window.__runtime.game.input.right = true')
  await sleep(400)
  result.blocked = await read('({ x: window.__runtime.game.player.x, y: window.__runtime.game.player.y, dir: window.__runtime.game.player.dir })')
  await win.webContents.executeJavaScript('window.__runtime.game.input.right = false')
  log('blocked', JSON.stringify(result.blocked))

  await win.webContents.executeJavaScript('window.__runtime.game.confirmQueued = true')
  await sleep(300)
  result.event = await read(
    "({ message: window.__runtime.game.message ? window.__runtime.game.message.lines.join('|') : '', running: !!window.__runtime.game.interpreter })"
  )
  log('event', JSON.stringify(result.event))

  await win.webContents.executeJavaScript('window.__runtime.game.confirmMessage()')
  await sleep(900)
  result.eventAfter = await read('({ running: !!window.__runtime.game.interpreter, switch: window.__runtime.game.getSwitch(0) })')
  log('eventAfter', JSON.stringify(result.eventAfter))

  // 可穿过事件：踩格子触发
  await win.webContents.executeJavaScript(
    '(() => { const g = window.__runtime.game; g.player.moving = false; g.player.progress = 0; g.player.x = 1; g.player.y = 3; g.player.dir = 2; })()'
  )
  await win.webContents.executeJavaScript('window.__runtime.game.input.right = true')
  await sleep(500)
  await win.webContents.executeJavaScript('window.__runtime.game.input.right = false')
  result.touch = await read(
    "({ x: window.__runtime.game.player.x, y: window.__runtime.game.player.y, message: window.__runtime.game.message ? window.__runtime.game.message.lines.join('|') : '' })"
  )
  await win.webContents.executeJavaScript('window.__runtime.game.confirmMessage()')
  await sleep(800)
  log('touch', JSON.stringify(result.touch))

  // 脚本公共事件：带参数与返回值
  result.script = await win.webContents.executeJavaScript(
    '(async () => { const g = window.__runtime.game; const ce = g.commonEvent(3); return await g.runScriptCommonEvent(ce, [41], 0); })()'
  )
  result.scriptError = await read('window.__runtime.game.scriptError ? window.__runtime.game.scriptError.message : "none"')
  log('script', result.script, 'scriptError', result.scriptError)

  // 场所移动命令
  await win.webContents.executeJavaScript('window.__runtime.game.startCommonEvent(2)')
  await sleep(900)
  result.transfer = await read('({ scene: window.__runtime.game.sceneIndex, x: window.__runtime.game.player.x, y: window.__runtime.game.player.y })')
  log('transfer', JSON.stringify(result.transfer))

  result.hud = await win.webContents.executeJavaScript(
    "document.querySelector('.hud') ? document.querySelector('.hud').textContent.replace(/\\s+/g, ' ').trim() : 'none'"
  )
  log('hud', result.hud)

  const shot = await win.webContents.capturePage()
  fs.mkdirSync(path.join(root, '.tools', 'preview'), { recursive: true })
  fs.writeFileSync(path.join(root, '.tools', 'preview', 'runtime-dark.png'), shot.toPNG())

  const sprite = result.boot.sprite
  const ok =
    result.boot.canvas === '768x576' &&
    result.boot.scene === '测试地图' &&
    result.boot.world === '480x384' &&
    result.boot.images >= 2 &&
    sprite.frameWidth === 48 &&
    sprite.frameHeight === 48 &&
    sprite.blockCols === 4 &&
    sprite.patternCols === 3 &&
    sprite.patternRows === 4 &&
    sprite.directionCount === 4 &&
    sprite.offsetY === 6 &&
    result.boot.speed === 4 &&
    result.boot.x === 1 &&
    result.boot.y === 1 &&
    result.boot.camera.x === -144 &&
    result.boot.camera.y === -96 &&
    result.right.x === 4 &&
    result.right.y === 1 &&
    result.right.moving === false &&
    result.right.dir === 2 &&
    result.up.x === 4 &&
    result.up.y === 0 &&
    result.left.x === 3 &&
    result.left.y === 0 &&
    result.event.message === '欢迎来到测试。' &&
    result.event.running === true &&
    result.blocked.x === 3 &&
    result.blocked.y === 2 &&
    result.blocked.dir === 2 &&
    result.eventAfter.running === false &&
    result.eventAfter.switch === true &&
    result.touch.x === 2 &&
    result.touch.y === 3 &&
    result.touch.message === '欢迎来到测试。' &&
    result.script === 42 &&
    result.transfer.scene === 0 &&
    result.transfer.x === 8 &&
    result.transfer.y === 1 &&
    result.hud.includes('测试地图')
  console.log(ok ? 'RUNTIME_SMOKE_OK' : 'RUNTIME_SMOKE_FAIL')
  app.quit()
  process.exit(ok ? 0 : 1)
}

app.whenReady().then(run).catch(err => {
  console.error(err)
  app.quit()
  process.exit(1)
})

