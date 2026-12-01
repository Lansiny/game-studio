// 游戏运行时的绘制：把整张地图画进离屏 canvas，每帧按相机裁一块出来。
import type { Scene, Tileset } from '@/types'
import { drawAutotile, isAutotileTileset } from '@/tileset/autotile'
import type { Game } from './game'

const path: typeof import('path') = window.require('path')

type Layer = Scene['layer'][number]

export class RuntimeRenderer {
  readonly prefixPath: string
  readonly images = new Map<string, HTMLImageElement>()
  world: HTMLCanvasElement | null = null

  constructor(prefixPath: string) {
    this.prefixPath = prefixPath
  }

  private assetUrl(relative: string): string {
    const absolute = path.join(this.prefixPath, 'Assets', relative)
    return 'file:///' + encodeURI(absolute.replace(/\\/g, '/'))
  }

  load(relative: string): Promise<HTMLImageElement> {
    const cached = this.images.get(relative)
    if (cached) return Promise.resolve(cached)
    return new Promise((resolve, reject) => {
      const image = new Image()
      image.onload = () => {
        this.images.set(relative, image)
        resolve(image)
      }
      image.onerror = () => reject(new Error('图片加载失败：' + relative))
      image.src = this.assetUrl(relative)
    })
  }

  async preload(game: Game) {
    const urls = new Set<string>()
    if (game.tileset && game.tileset.image) urls.add(game.tileset.image)
    for (const layer of game.scene?.layer || []) {
      if (layer && layer.mapImgPath) urls.add(layer.mapImgPath)
    }
    if (game.sprite) urls.add(game.sprite.image)
    for (const event of game.events) {
      const page = event.page(game)
      if (page && page.graphic.characterName) urls.add(page.graphic.characterName)
    }
    await Promise.all([...urls].map((url) => this.load(url).catch(() => null)))
  }

  /** 把整张地图画进离屏 canvas，之后每帧只 blit */
  buildWorld(game: Game) {
    const scene = game.scene
    if (!scene) return
    const cell = game.cell
    const canvas = document.createElement('canvas')
    canvas.width = Math.max(1, scene.width * cell)
    canvas.height = Math.max(1, scene.height * cell)
    const ctx = canvas.getContext('2d')
    if (!ctx) return
    ctx.imageSmoothingEnabled = false

    const tileset = game.tileset
    const tilesetImage = tileset ? this.images.get(tileset.image) : undefined
    for (const layer of scene.layer || []) {
      if (!layer) continue
      if (layer.mapImgPath) {
        const image = this.images.get(layer.mapImgPath)
        if (image) ctx.drawImage(image, 0, 0)
        continue
      }
      if (!layer.tileList || !tileset || !tilesetImage) continue
      this.drawTileLayer(ctx, scene, layer, tileset, tilesetImage, cell)
    }
    this.world = canvas
  }

  private drawTileLayer(
    ctx: CanvasRenderingContext2D,
    scene: Scene,
    layer: Layer,
    tileset: Tileset,
    image: HTMLImageElement,
    cell: number
  ) {
    const width = Math.max(1, Number(scene.width) || 1)
    const height = Math.max(1, Number(scene.height) || 1)
    const columns = Math.max(1, Number(tileset.columns) || 1)
    const tileWidth = Math.max(1, Number(tileset.tileWidth) || 48)
    const tileHeight = Math.max(1, Number(tileset.tileHeight) || 48)
    const margin = Math.max(0, Number(tileset.margin) || 0)
    const spacing = Math.max(0, Number(tileset.spacing) || 0)
    const tiles = layer.tileList as number[]
    const limit = Math.min(tiles.length, width * height)

    for (let index = 0; index < limit; index++) {
      const number = Number(tiles[index]) || 0
      if (!number) continue
      const dx = (index % width) * cell
      const dy = Math.floor(index / width) * cell
      if (isAutotileTileset(tileset)) {
        drawAutotile(ctx, image, tileset, number, dx, dy, this.autotileMask(scene, layer, index, number), cell)
        continue
      }
      const column = (number - 1) % columns
      const row = Math.floor((number - 1) / columns)
      const sx = margin + column * (tileWidth + spacing)
      const sy = margin + row * (tileHeight + spacing)
      if (sx + tileWidth > image.naturalWidth || sy + tileHeight > image.naturalHeight) continue
      ctx.drawImage(image, sx, sy, tileWidth, tileHeight, dx, dy, cell, cell)
    }
  }

  private autotileMask(scene: Scene, layer: Layer, index: number, number: number): number {
    const width = Math.max(1, Number(scene.width) || 1)
    const height = Math.max(1, Number(scene.height) || 1)
    const tiles = layer.tileList as number[]
    const x = index % width
    const y = Math.floor(index / width)
    const same = (dx: number, dy: number) => {
      const nx = x + dx
      const ny = y + dy
      if (nx < 0 || ny < 0 || nx >= width || ny >= height) return false
      return (Number(tiles[ny * width + nx]) || 0) === number
    }
    let mask = 0
    if (same(0, -1)) mask |= 1
    if (same(1, -1)) mask |= 2
    if (same(1, 0)) mask |= 4
    if (same(1, 1)) mask |= 8
    if (same(0, 1)) mask |= 16
    if (same(-1, 1)) mask |= 32
    if (same(-1, 0)) mask |= 64
    if (same(-1, -1)) mask |= 128
    return mask
  }

  render(ctx: CanvasRenderingContext2D, game: Game) {
    const width = ctx.canvas.width
    const height = ctx.canvas.height
    ctx.imageSmoothingEnabled = false
    ctx.fillStyle = '#000000'
    ctx.fillRect(0, 0, width, height)
    if (!game.scene) return

    const camera = game.camera(width, height)
    if (this.world) ctx.drawImage(this.world, -camera.x, -camera.y)
    this.drawActors(ctx, game, camera)
  }

  /** 事件与玩家按优先级和脚底 y 排序绘制 */
  private drawActors(ctx: CanvasRenderingContext2D, game: Game, camera: { x: number; y: number }) {
    const below: { y: number; draw: () => void }[] = []
    const same: { y: number; draw: () => void }[] = []
    const above: { y: number; draw: () => void }[] = []
    for (const event of game.events) {
      const page = event.page(game)
      if (!page || !page.graphic.characterName) continue
      const item = { y: event.y, draw: () => this.drawEventSprite(ctx, game, event.x, event.y, page, camera) }
      if (page.priority === 0) below.push(item)
      else if (page.priority === 2) above.push(item)
      else same.push(item)
    }
    same.push({ y: game.player.y, draw: () => this.drawPlayer(ctx, game, camera) })
    same.sort((a, b) => a.y - b.y)
    for (const item of below) item.draw()
    for (const item of same) item.draw()
    for (const item of above) item.draw()
  }

  private drawEventSprite(
    ctx: CanvasRenderingContext2D,
    game: Game,
    x: number,
    y: number,
    page: { graphic: { characterName: string; characterIndex: number; direction: number; pattern: number } },
    camera: { x: number; y: number }
  ) {
    const image = this.images.get(page.graphic.characterName)
    if (!image) return
    const frame = 48
    const patternCols = 3
    const patternRows = 4
    const blockCols = 4
    const index = Math.max(0, Math.min(7, Number(page.graphic.characterIndex) || 0))
    const blockCol = index % blockCols
    const blockRow = Math.floor(index / blockCols)
    const rows: Record<number, number> = { 2: 0, 4: 1, 6: 2, 8: 3 }
    const row = rows[Number(page.graphic.direction)] ?? 0
    const pattern = Math.max(0, Math.min(2, Number(page.graphic.pattern) || 0))
    const sx = (blockCol * patternCols + pattern) * frame
    const sy = (blockRow * patternRows + row) * frame
    if (sx + frame > image.naturalWidth || sy + frame > image.naturalHeight) return
    const dx = Math.round((x + 0.5) * game.cell - frame / 2 - camera.x)
    const dy = Math.round((y + 1) * game.cell - frame - camera.y)
    ctx.drawImage(image, sx, sy, frame, frame, dx, dy, frame, frame)
  }

  private drawPlayer(ctx: CanvasRenderingContext2D, game: Game, camera: { x: number; y: number }) {
    const sprite = game.sprite
    if (!sprite) return
    const image = this.images.get(sprite.image)
    if (!image) return
    const player = game.player

    const row = sprite.directionCount === 4 ? player.dir : 0
    const patternRow = Math.min(row, sprite.patternRows - 1)
    const column = sprite.animated ? Math.min(player.pattern, sprite.patternCols - 1) : Math.min(1, sprite.patternCols - 1)
    const blockCol = sprite.block % sprite.blockCols
    const blockRow = Math.floor(sprite.block / sprite.blockCols)
    if (blockRow >= sprite.blockRows) return

    const sx = (blockCol * sprite.patternCols + column) * sprite.frameWidth
    const sy = (blockRow * sprite.patternRows + patternRow) * sprite.frameHeight
    if (sx + sprite.frameWidth > image.naturalWidth || sy + sprite.frameHeight > image.naturalHeight) return

    const pixel = game.pixel()
    const dx = Math.round(pixel.x - sprite.frameWidth / 2 - camera.x)
    const dy = Math.round(pixel.y - sprite.frameHeight - sprite.offsetY - camera.y)
    ctx.drawImage(image, sx, sy, sprite.frameWidth, sprite.frameHeight, dx, dy, sprite.frameWidth, sprite.frameHeight)
  }
}
