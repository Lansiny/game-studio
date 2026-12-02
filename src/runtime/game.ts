// 游戏运行时的核心状态：场景、玩家、事件、移动与通行判断。渲染交给 renderer.ts。
import type { AttrValue, Command, CommonEvent, DataClass, EventCondition, Scene, SystemConfig, Tileset } from '@/types'
import settings from '@/settings'
import type { ProjectPayload } from '@/project/reader'
import { Interpreter } from './interpreter'
import { EventInstance } from './event'
import { evaluateConditions, dataClass } from './conditions'
import { runScriptCommonEvent } from './script'

/** 0 下、1 左、2 右、3 上（图案行顺序） */
export type Direction = 0 | 1 | 2 | 3

export interface GameInput {
  up: boolean
  down: boolean
  left: boolean
  right: boolean
}

export interface PlayerSprite {
  image: string
  frameWidth: number
  frameHeight: number
  blockCols: number
  blockRows: number
  patternCols: number
  patternRows: number
  /** 4 表示按朝向换行；1 表示始终第一行 */
  directionCount: number
  /** 绘制时向上偏移的像素（0 或 settings.characterOffsetY） */
  offsetY: number
  block: number
  animated: boolean
}

export interface PlayerState {
  x: number
  y: number
  dir: Direction
  moving: boolean
  progress: number
  fromX: number
  fromY: number
  toX: number
  toY: number
  /** 0..2，对应图案列 */
  pattern: number
  speed: number
}

export interface MessageState {
  lines: string[]
  speaker: string
  /** 系统数据库「窗口样式」类里的数据项 id */
  styleId: number
  /** 0 下 / 1 中 / 2 上 */
  position: number
  /** 0 窗口 / 1 暗淡 / 2 透明 */
  background: number
}

export interface ChoiceState {
  options: string[]
  /** 非空时在选项末尾追加「取消」项 */
  cancelLabel: string
  /** 光标：0..options.length-1，等于 options.length 表示取消项 */
  index: number
  styleId: number
  /** 0 下 / 1 中 / 2 上 */
  position: number
  /** 0 窗口 / 1 暗淡 / 2 透明 */
  background: number
  storeVariableId: number
  cancelValue: number
}

export interface ScriptError {
  name: string
  message: string
}

export interface TransferRequest {
  sceneId: number
  x: number
  y: number
  direction: number
}

const DIR_X = [0, -1, 1, 0]
const DIR_Y = [1, 0, 0, -1]
const DIR_NAME = ['下', '左', '右', '上']

/** 图案列的循环顺序，和 RMMZ 一样是 0 → 1 → 2 → 1 */
const PATTERN_STEPS = [0, 1, 2, 1]

/** 事件图形朝向 2/4/6/8 → 图案行 0..3 */
const EVENT_DIRECTION_ROW: Record<number, number> = { 2: 0, 4: 1, 6: 2, 8: 3 }

function attrIdOf(dataClass: DataClass, label: string): number {
  const attr = dataClass.attr.find((item) => item.label === label)
  return attr ? attr.id : -1
}

function numberValue(dataClass: DataClass, itemIndex: number, label: string, fallback: number): number {
  const id = attrIdOf(dataClass, label)
  if (id < 0) return fallback
  const item = dataClass.itemList[itemIndex]
  if (!item) return fallback
  const value = Number(item.value[id])
  return Number.isFinite(value) ? value : fallback
}

export class Game {
  readonly payload: ProjectPayload
  readonly config: SystemConfig
  readonly cell: number
  sceneIndex: number
  scene: Scene | null
  tileset: Tileset | null
  readonly sprite: PlayerSprite | null
  readonly input: GameInput = { up: false, down: false, left: false, right: false }
  readonly player: PlayerState
  events: EventInstance[] = []
  readonly switches: Record<number, boolean> = {}
  readonly variables: Record<number, number> = {}
  interpreter: Interpreter | null = null
  message: MessageState | null = null
  choice: ChoiceState | null = null
  scriptError: ScriptError | null = null
  pendingTransfer: TransferRequest | null = null
  sceneChanged = false
  confirmQueued = false
  ready = false

  /** 脚本事件执行期间的参数/局部变量作用域 */
  scriptLocals: { names: string[]; values: AttrValue[] } | null = null

  private messageResolve: (() => void) | null = null
  private choiceResolve: ((index: number) => void) | null = null
  private frameWaiters: { frames: number; resolve: () => void }[] = []
  private transferResolve: (() => void) | null = null

  constructor(payload: ProjectPayload) {
    this.payload = payload
    this.config = payload.data.systemConfig
    this.cell = Math.max(1, Number(this.config.tileWidth) || 48)

    const scenes = payload.data.scene
    this.sceneIndex = Math.min(Math.max(0, Number(this.config.startSceneId) || 0), Math.max(0, scenes.length - 1))
    this.scene = scenes[this.sceneIndex] || null
    this.tileset = this.scene ? payload.data.tileset[this.scene.tilesetId] || null : null
    this.sprite = this.resolveSprite()
    this.initState()

    const width = this.scene ? Math.max(1, Number(this.scene.width) || 1) : 1
    const height = this.scene ? Math.max(1, Number(this.scene.height) || 1) : 1
    const startX = Math.min(Math.max(0, Number(this.config.startX) || 0), width - 1)
    const startY = Math.min(Math.max(0, Number(this.config.startY) || 0), height - 1)
    const speed = this.resolveSpeed()

    this.player = {
      x: startX,
      y: startY,
      dir: 0,
      moving: false,
      progress: 0,
      fromX: startX,
      fromY: startY,
      toX: startX,
      toY: startY,
      pattern: 1,
      speed,
    }
    this.loadEvents()
  }

  private initState() {
    // 开关/变量在储存数据库（VB 开关 / VN 数值），旧项目回退系统数据库
    const switchClass = dataClass(this.payload, 'switch')
    const switchAttr = switchClass ? attrIdOf(switchClass, '是否开启') : -1
    for (const item of switchClass?.itemList || []) {
      this.switches[item.id] = switchAttr >= 0 ? Boolean(item.value[switchAttr]) : false
    }
    const variableClass = dataClass(this.payload, 'variable')
    let initialAttr = -1
    if (variableClass) {
      initialAttr = attrIdOf(variableClass, '数值')
      if (initialAttr < 0) initialAttr = attrIdOf(variableClass, '初始值')
    }
    for (const item of variableClass?.itemList || []) {
      const value = initialAttr >= 0 ? Number(item.value[initialAttr]) : 0
      this.variables[item.id] = Number.isFinite(value) ? value : 0
    }
  }

  private loadEvents() {
    const raw = (this.scene?.event || []) as Scene['event']
    this.events = raw.map((item) => new EventInstance(item))
  }

  get directionName(): string {
    return DIR_NAME[this.player.dir] || ''
  }

  conditionState() {
    return { payload: this.payload, switches: this.switches, variables: this.variables }
  }

  commonEvent(id: number): CommonEvent | undefined {
    return this.payload.data.commonEvent.find((item) => item.id === id)
  }

  commandDefinition(key: string): DataClass | null {
    return this.payload.data.systemDB.find((item) => item.kind === 'command' && item.key === key) || null
  }

  getSwitch(id: number): boolean {
    return Boolean(this.switches[id])
  }

  setSwitch(id: number, value: boolean) {
    if (id >= 0) this.switches[id] = value
  }

  getVariable(id: number): number {
    return Number(this.variables[id]) || 0
  }

  setVariable(id: number, value: number) {
    if (id >= 0) this.variables[id] = Number(value) || 0
  }

  /** 脚本事件里按名称读参数/局部变量 */
  getLocal(name: string): AttrValue {
    const scope = this.scriptLocals
    if (!scope) return ''
    const index = scope.names.indexOf(String(name))
    return index < 0 || scope.values[index] === undefined ? '' : scope.values[index]
  }

  /** 脚本事件里按名称写参数/局部变量 */
  setLocal(name: string, value: AttrValue): void {
    const scope = this.scriptLocals
    if (!scope) return
    const index = scope.names.indexOf(String(name))
    if (index < 0) return
    scope.values[index] = value
  }

  log(...args: unknown[]) {
    console.log('[runtime]', ...args)
  }

  /** 玩家默认速度档位 → 系统数据库「移动速度」里对应数据项的「速度」值（格/秒） */
  private resolveSpeed(): number {
    const dataClass = this.payload.data.systemDB.find((item) => item.label === '移动速度')
    if (!dataClass) return 4
    const level = Math.min(Math.max(0, Number(this.config.playerSpeedLevel) || 0), dataClass.itemList.length - 1)
    return Math.max(0.5, numberValue(dataClass, level, '速度', 4))
  }

  /** 从角色数据项 + 精灵图格式解析出玩家用的切图参数 */
  private resolveSprite(): PlayerSprite | null {
    const { gameDB, systemDB } = this.payload.data
    const dataClass = gameDB[Math.min(Math.max(0, Number(this.config.playerClass) || 0), gameDB.length - 1)]
    if (!dataClass) return null
    const item = dataClass.itemList[Math.min(Math.max(0, Number(this.config.playerItem) || 0), dataClass.itemList.length - 1)]
    if (!item) return null

    const image = String(item.value[attrIdOf(dataClass, '行走图')] || '')
    const formatIndex = Math.max(0, Math.floor(numberValue(dataClass, item.id, '行走图格式', 0)))
    const block = Math.max(0, Math.floor(numberValue(dataClass, item.id, '行走图区块', 0)))

    const formatAttr = dataClass.attr.find((attr) => attr.label === '行走图格式')
    let formatClass: DataClass | undefined = formatAttr ? systemDB[formatAttr.quoteClass] : undefined
    if (!formatClass || formatClass.label !== '精灵图格式') {
      formatClass = systemDB.find((cls) => cls.label === '精灵图格式')
    }
    if (!image || !formatClass) return null
    const formatItem = formatClass.itemList[Math.min(formatIndex, formatClass.itemList.length - 1)]
    if (!formatItem) return null

    const read = (label: string, fallback: number) => {
      const id = attrIdOf(formatClass as DataClass, label)
      if (id < 0) return fallback
      const value = Number(formatItem.value[id])
      return Number.isFinite(value) ? value : fallback
    }

    return {
      image,
      frameWidth: Math.max(1, read('帧宽', 48)),
      frameHeight: Math.max(1, read('帧高', 48)),
      blockCols: Math.max(1, read('区块列数', 4)),
      blockRows: Math.max(1, read('区块行数', 2)),
      patternCols: Math.max(1, read('图案列数', 3)),
      patternRows: Math.max(1, read('图案行数', 4)),
      directionCount: read('方向数', 1) === 4 ? 4 : 1,
      offsetY: Number(formatItem.value[attrIdOf(formatClass, '是否偏移')]) ? settings.characterOffsetY : 0,
      block,
      animated: Boolean(formatItem.value[attrIdOf(formatClass, '行走动画')]),
    }
  }

  private tileAt(layer: Scene['layer'][number], x: number, y: number): number {
    if (!this.scene || !layer.tileList) return 0
    const width = Math.max(1, Number(this.scene.width) || 1)
    const height = Math.max(1, Number(this.scene.height) || 1)
    if (x < 0 || y < 0 || x >= width || y >= height) return 0
    const index = y * width + x
    if (index >= layer.tileList.length) return 0
    return Number(layer.tileList[index]) || 0
  }

  /** 通行度掩码：1 下、2 左、4 右、8 上；没有配置按 0 处理 */
  private maskOf(tileset: Tileset | null, number: number): number {
    if (!tileset || number <= 0) return 0
    const mask = Number(tileset.passability[number - 1])
    return Number.isFinite(mask) ? mask : 0
  }

  /** 指定格最上层的非空图块编号（0 表示没有） */
  tileNumberAt(x: number, y: number): number {
    let number = 0
    for (const layer of this.scene?.layer || []) {
      if (!layer || !layer.tileList) continue
      const value = this.tileAt(layer, x, y)
      if (value) number = value
    }
    return number
  }

  /** 指定格所有非空图块的通行度掩码并集 */
  passabilityAt(x: number, y: number): number {
    let mask = 0
    for (const layer of this.scene?.layer || []) {
      if (!layer || !layer.tileList) continue
      const value = this.tileAt(layer, x, y)
      if (value) mask |= this.maskOf(this.tileset, value)
    }
    return mask
  }

  /** 目标格是否有挡住玩家的同层事件（可穿过的事件不算） */
  private solidEventAt(x: number, y: number): boolean {
    for (const event of this.events) {
      if (event.x !== x || event.y !== y) continue
      const page = event.page(this)
      if (page && page.priority === 1 && !page.through) return true
    }
    return false
  }

  /** 移动方向 dir 时，目标格对应「进入」方向被挡的位；以及源格「离开」方向被挡的位 */
  private canPass(dir: Direction): boolean {
    if (!this.scene) return false
    const x = this.player.x
    const y = this.player.y
    const nx = x + DIR_X[dir]
    const ny = y + DIR_Y[dir]
    if (nx < 0 || ny < 0 || nx >= this.scene.width || ny >= this.scene.height) return false
    if (this.solidEventAt(nx, ny)) return false
    if (this.scene.isTileMap === false || this.scene.isTileMap === 0) return true

    const incoming = [8, 4, 2, 1][dir]
    const outgoing = [1, 2, 4, 8][dir]
    const layers = this.scene.layer || []
    for (const layer of layers) {
      if (!layer || !layer.tileList) continue
      const target = this.tileAt(layer, nx, ny)
      // 空格子不参与判断：只有放了图块、且该图块的通行度挡住了进入方向，才算不可走
      if (target && this.maskOf(this.tileset, target) & incoming) return false
      const source = this.tileAt(layer, x, y)
      if (source && this.maskOf(this.tileset, source) & outgoing) return false
    }
    return true
  }

  private pressedDirection(): Direction | null {
    if (this.input.down) return 0
    if (this.input.left) return 1
    if (this.input.right) return 2
    if (this.input.up) return 3
    return null
  }

  update(dt: number) {
    this.tickWaiters(dt)
    if (this.interpreter || this.pendingTransfer || this.message) return
    const player = this.player
    const step = Math.max(0, Math.min(0.1, dt))

    if (player.moving) {
      player.progress += step * player.speed
      if (player.progress >= 1) {
        player.x = player.toX
        player.y = player.toY
        player.progress = 0
        player.moving = false
        player.pattern = 1
        this.checkTouchTrigger()
      } else {
        player.pattern = PATTERN_STEPS[Math.min(PATTERN_STEPS.length - 1, Math.floor(player.progress * PATTERN_STEPS.length))]
      }
      return
    }

    if (this.confirmQueued) {
      this.confirmQueued = false
      if (this.checkActionTrigger()) return
    }
    if (this.checkAutorun()) return

    const dir = this.pressedDirection()
    if (dir === null) {
      player.pattern = 1
      return
    }
    player.dir = dir
    if (!this.canPass(dir)) {
      player.pattern = 1
      return
    }
    player.fromX = player.x
    player.fromY = player.y
    player.toX = player.x + DIR_X[dir]
    player.toY = player.y + DIR_Y[dir]
    player.moving = true
    player.progress = 0
    player.pattern = 0
  }

  private tickWaiters(dt: number) {
    if (!this.frameWaiters.length) return
    const frames = Math.max(0, Math.min(0.1, dt)) * 60
    const done: (() => void)[] = []
    this.frameWaiters = this.frameWaiters.filter((waiter) => {
      waiter.frames -= frames
      if (waiter.frames <= 0) {
        done.push(waiter.resolve)
        return false
      }
      return true
    })
    for (const resolve of done) resolve()
  }

  private pageEventAt(x: number, y: number, trigger: number) {
    for (const event of this.events) {
      if (event.x !== x || event.y !== y) continue
      const page = event.page(this)
      if (page && page.trigger === trigger && page.commonEventId > 0) return page
    }
    return null
  }

  private checkActionTrigger(): boolean {
    if (!this.scene) return false
    const tx = this.player.x + DIR_X[this.player.dir]
    const ty = this.player.y + DIR_Y[this.player.dir]
    const page = this.pageEventAt(tx, ty, 0)
    if (!page) return false
    return this.startCommonEvent(page.commonEventId)
  }

  private checkTouchTrigger(): boolean {
    const page = this.pageEventAt(this.player.x, this.player.y, 1)
    if (!page) return false
    return this.startCommonEvent(page.commonEventId)
  }

  private checkAutorun(): boolean {
    for (const event of this.events) {
      const page = event.page(this)
      if (page && page.trigger === 3 && page.commonEventId > 0) {
        return this.startCommonEvent(page.commonEventId)
      }
    }
    return false
  }

  /** 启动公共事件；脚本类型直接异步执行 */
  startCommonEvent(id: number): boolean {
    const commonEvent = this.commonEvent(id)
    if (!commonEvent) return false
    if (commonEvent.kind === 1) {
      void this.runScriptCommonEvent(commonEvent, [], 0)
      return true
    }
    if (!commonEvent.commands.length) return true
    this.interpreter = new Interpreter(this, commonEvent.commands, commonEvent)
    this.interpreter.start()
    return true
  }

  onInterpreterEnd(interpreter: Interpreter) {
    if (this.interpreter === interpreter) this.interpreter = null
  }

  showText(lines: string[], speaker = '', styleId = 1, position = 0, background = 0): Promise<void> {
    this.message = {
      lines: lines.length ? lines : [''],
      speaker,
      styleId: Math.max(0, Math.round(Number(styleId) || 0)),
      position: Math.min(2, Math.max(0, Math.round(Number(position) || 0))),
      background: Math.min(2, Math.max(0, Math.round(Number(background) || 0))),
    }
    return new Promise((resolve) => {
      this.messageResolve = resolve
    })
  }

  confirmMessage() {
    this.closeMessage()
  }

  closeMessage() {
    if (!this.message) return
    this.message = null
    const resolve = this.messageResolve
    this.messageResolve = null
    if (resolve) resolve()
  }

  showChoice(
    options: string[],
    cancelLabel = '',
    styleId = 1,
    position = 1,
    background = 0,
    storeVariableId = 0,
    cancelValue = -1,
  ): Promise<number> {
    this.choice = {
      options: options.length ? options : [''],
      cancelLabel,
      index: 0,
      styleId: Math.max(0, Math.round(Number(styleId) || 0)),
      position: Math.min(2, Math.max(0, Math.round(Number(position) || 0))),
      background: Math.min(2, Math.max(0, Math.round(Number(background) || 0))),
      storeVariableId: Math.max(0, Math.round(Number(storeVariableId) || 0)),
      cancelValue: Math.round(Number(cancelValue) || 0),
    }
    return new Promise((resolve) => {
      this.choiceResolve = resolve
    })
  }

  moveChoice(delta: number) {
    if (!this.choice) return
    const count = this.choice.options.length + (this.choice.cancelLabel ? 1 : 0)
    if (count <= 0) return
    this.choice.index = (this.choice.index + delta + count) % count
  }

  confirmChoice() {
    const choice = this.choice
    if (!choice) return
    this.finishChoice(choice.index)
  }

  cancelChoice() {
    const choice = this.choice
    if (!choice || !choice.cancelLabel) return
    this.finishChoice(-1)
  }

  private finishChoice(index: number) {
    const choice = this.choice
    if (!choice) return
    const result = index >= 0 ? index : choice.cancelValue
    if (choice.storeVariableId > 0) this.setVariable(choice.storeVariableId, result)
    this.choice = null
    const resolve = this.choiceResolve
    this.choiceResolve = null
    if (resolve) resolve(index)
  }

  waitFrames(frames: number): Promise<void> {
    if (frames <= 0) return Promise.resolve()
    return new Promise((resolve) => {
      this.frameWaiters.push({ frames, resolve })
    })
  }

  transferTo(sceneId: number, x: number, y: number, direction = 0): Promise<void> {
    this.pendingTransfer = { sceneId, x, y, direction }
    return new Promise((resolve) => {
      this.transferResolve = resolve
    })
  }

  /** 由运行时在淡出后调用：切场景、放玩家、重建事件列表 */
  applyTransfer() {
    const request = this.pendingTransfer
    if (!request) return
    const scenes = this.payload.data.scene
    if (!scenes.length) {
      this.pendingTransfer = null
      return
    }
    const index = Math.min(Math.max(0, request.sceneId), scenes.length - 1)
    this.sceneIndex = index
    this.scene = scenes[index] || null
    this.tileset = this.scene ? this.payload.data.tileset[this.scene.tilesetId] || null : null
    this.loadEvents()
    const width = this.scene ? Math.max(1, Number(this.scene.width) || 1) : 1
    const height = this.scene ? Math.max(1, Number(this.scene.height) || 1) : 1
    this.player.x = Math.min(Math.max(0, request.x), width - 1)
    this.player.y = Math.min(Math.max(0, request.y), height - 1)
    this.player.moving = false
    this.player.progress = 0
    this.player.pattern = 1
    if (request.direction) {
      const row = EVENT_DIRECTION_ROW[request.direction]
      if (row !== undefined) this.player.dir = row as Direction
    }
    this.sceneChanged = true
    this.pendingTransfer = null
  }

  finishTransfer() {
    const resolve = this.transferResolve
    this.transferResolve = null
    if (resolve) resolve()
  }

  async runScriptCommonEvent(commonEvent: CommonEvent, args: unknown[], storeVariableId: number) {
    try {
      return await runScriptCommonEvent(this, commonEvent, args, storeVariableId)
    } catch (error) {
      this.scriptError = {
        name: commonEvent.name || '公共事件 ' + commonEvent.id,
        message: error instanceof Error ? error.message : String(error),
      }
      this.log('脚本事件执行失败：' + commonEvent.name, error)
      return undefined
    }
  }

  /** 玩家脚底中心的像素坐标 */
  pixel(): { x: number; y: number } {
    const player = this.player
    const x = player.moving ? player.fromX + (player.toX - player.fromX) * player.progress : player.x
    const y = player.moving ? player.fromY + (player.toY - player.fromY) * player.progress : player.y
    return { x: (x + 0.5) * this.cell, y: (y + 1) * this.cell }
  }

  /** 相机目标位置（左上角，地图小于视口时居中） */
  private cameraTarget(viewWidth: number, viewHeight: number): { x: number; y: number; mapWidth: number; mapHeight: number } {
    const scene = this.scene
    const mapWidth = (scene ? Math.max(1, scene.width) : 1) * this.cell
    const mapHeight = (scene ? Math.max(1, scene.height) : 1) * this.cell
    const pixel = this.pixel()
    let x = pixel.x - viewWidth / 2
    let y = pixel.y - viewHeight / 2
    x = mapWidth <= viewWidth ? (mapWidth - viewWidth) / 2 : Math.min(Math.max(x, 0), mapWidth - viewWidth)
    y = mapHeight <= viewHeight ? (mapHeight - viewHeight) / 2 : Math.min(Math.max(y, 0), mapHeight - viewHeight)
    return { x, y, mapWidth, mapHeight }
  }

  private camX = 0
  private camY = 0
  private camReady = false

  /** 直接对准目标，用于启动和切场景 */
  snapCamera(viewWidth: number, viewHeight: number) {
    const target = this.cameraTarget(viewWidth, viewHeight)
    this.camX = target.x
    this.camY = target.y
    this.camReady = true
  }

  /** 相机平滑跟随：指数插值，接近目标时吸附，避免像素抖动 */
  updateCamera(dt: number, viewWidth: number, viewHeight: number) {
    if (!this.camReady) {
      this.snapCamera(viewWidth, viewHeight)
      return
    }
    const target = this.cameraTarget(viewWidth, viewHeight)
    const k = 1 - Math.exp(-14 * Math.max(0, Math.min(0.1, dt)))
    this.camX += (target.x - this.camX) * k
    this.camY += (target.y - this.camY) * k
    if (Math.abs(target.x - this.camX) < 0.25 && Math.abs(target.y - this.camY) < 0.25) {
      this.camX = target.x
      this.camY = target.y
    }
  }

  /** 当前相机左上角（取整后用于绘制） */
  camera(viewWidth: number, viewHeight: number): { x: number; y: number; mapWidth: number; mapHeight: number } {
    if (!this.camReady) this.snapCamera(viewWidth, viewHeight)
    const mapWidth = (this.scene ? Math.max(1, this.scene.width) : 1) * this.cell
    const mapHeight = (this.scene ? Math.max(1, this.scene.height) : 1) * this.cell
    return { x: Math.round(this.camX), y: Math.round(this.camY), mapWidth, mapHeight }
  }
}

