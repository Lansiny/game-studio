// 游戏运行时的核心状态：场景、玩家、移动与通行判断。渲染交给 renderer.ts。
import type { DataClass, Scene, SystemConfig, Tileset } from '@/types'
import settings from '@/settings'
import type { ProjectPayload } from '@/project/reader'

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

const DIR_X = [0, -1, 1, 0]
const DIR_Y = [1, 0, 0, -1]
const DIR_NAME = ['下', '左', '右', '上']

/** 图案列的循环顺序，和 RMMZ 一样是 0 → 1 → 2 → 1 */
const PATTERN_STEPS = [0, 1, 2, 1]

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
  readonly sceneIndex: number
  readonly scene: Scene | null
  readonly tileset: Tileset | null
  readonly sprite: PlayerSprite | null
  readonly input: GameInput = { up: false, down: false, left: false, right: false }
  readonly player: PlayerState
  ready = false

  constructor(payload: ProjectPayload) {
    this.payload = payload
    this.config = payload.data.systemConfig
    this.cell = Math.max(1, Number(this.config.tileWidth) || 48)

    const scenes = payload.data.scene
    this.sceneIndex = Math.min(Math.max(0, Number(this.config.startSceneId) || 0), Math.max(0, scenes.length - 1))
    this.scene = scenes[this.sceneIndex] || null
    this.tileset = this.scene ? payload.data.tileset[this.scene.tilesetId] || null : null
    this.sprite = this.resolveSprite()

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
  }

  get directionName(): string {
    return DIR_NAME[this.player.dir] || ''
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

  /** 移动方向 dir 时，目标格对应「进入」方向被挡的位；以及源格「离开」方向被挡的位 */
  private canPass(dir: Direction): boolean {
    if (!this.scene) return false
    if (this.scene.isTileMap === false || this.scene.isTileMap === 0) return true
    const x = this.player.x
    const y = this.player.y
    const nx = x + DIR_X[dir]
    const ny = y + DIR_Y[dir]
    if (nx < 0 || ny < 0 || nx >= this.scene.width || ny >= this.scene.height) return false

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
      } else {
        player.pattern = PATTERN_STEPS[Math.min(PATTERN_STEPS.length - 1, Math.floor(player.progress * PATTERN_STEPS.length))]
      }
      return
    }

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

  /** 玩家脚底中心的像素坐标 */
  pixel(): { x: number; y: number } {
    const player = this.player
    const x = player.moving ? player.fromX + (player.toX - player.fromX) * player.progress : player.x
    const y = player.moving ? player.fromY + (player.toY - player.fromY) * player.progress : player.y
    return { x: (x + 0.5) * this.cell, y: (y + 1) * this.cell }
  }

  /** 相机左上角（地图小于视口时居中） */
  camera(viewWidth: number, viewHeight: number): { x: number; y: number; mapWidth: number; mapHeight: number } {
    const scene = this.scene
    const mapWidth = (scene ? Math.max(1, scene.width) : 1) * this.cell
    const mapHeight = (scene ? Math.max(1, scene.height) : 1) * this.cell
    const pixel = this.pixel()
    let x = pixel.x - viewWidth / 2
    let y = pixel.y - viewHeight / 2
    x = mapWidth <= viewWidth ? (mapWidth - viewWidth) / 2 : Math.min(Math.max(x, 0), mapWidth - viewWidth)
    y = mapHeight <= viewHeight ? (mapHeight - viewHeight) / 2 : Math.min(Math.max(y, 0), mapHeight - viewHeight)
    return { x: Math.round(x), y: Math.round(y), mapWidth, mapHeight }
  }
}
