<template>
  <div
    class="canvas-wrap"
    :class="{ 'mode-event': mode === 'event', panning: panning }"
    :style="{ width: styleWidth, height: styleHeight }"
    @mousedown="onMouseDown"
    @mouseup="onMouseUp"
    @mousemove="onMouseMove"
    @mouseleave="onMouseLeave"
    @click="onClick"
    @wheel="onWheel"
    @auxclick.prevent
    @contextmenu.prevent
  >
    <canvas ref="canvas" class="map-canvas" :style="{ width: styleWidth, height: styleHeight }"></canvas>
    <div v-if="showGrid && !preview" class="grid-layer" :style="gridStyle"></div>
    <div v-if="mode === 'event'" class="dim-layer"></div>
    <div v-if="!preview && hoverIndex >= 0 && hoverIndex !== selectedIndex" class="cell-hover" :style="cellStyle(hoverIndex)"></div>
    <div v-if="!preview && selectedIndex >= 0" class="cell-selected" :style="cellStyle(selectedIndex)"></div>
    <div v-if="hintText" class="canvas-hint">{{ hintText }}</div>
  </div>
</template>

<script>
import { drawAutotile, isAutotileTileset } from '@/tileset/autotile'

function fileUrl(prefixPath, relativePath) {
  const sep = relativePath.indexOf('/') >= 0 && relativePath.indexOf('\\') < 0 ? '/' : '\\'
  const abs = prefixPath + (prefixPath.endsWith('\\') || prefixPath.endsWith('/') ? '' : sep) + 'Assets' + sep + relativePath
  return 'file:///' + encodeURI(abs.replace(/\\/g, '/')).replace(/#/g, '%23')
}

export default {
  name: 'SceneCanvas',
  props: {
    scene: {
      type: Object,
      required: true,
    },
    tileset: {
      type: Object,
      default: null,
    },
    zoom: {
      type: Number,
      default: 1,
    },
    showGrid: {
      type: Boolean,
      default: true,
    },
    preview: {
      type: Boolean,
      default: false,
    },
    mode: {
      type: String,
      default: 'map',
    },
    activeLayerIndex: {
      type: Number,
      default: 0,
    },
    selectedIndex: {
      type: Number,
      default: -1,
    },
    tool: {
      type: String,
      default: 'brush',
    },
    currentTile: {
      type: Number,
      default: 1,
    },
    visibleLayers: {
      type: Array,
      default: () => [],
    },
    cellSize: {
      type: Number,
      default: 48,
    },
  },
  data() {
    return {
      images: {},
      failed: {},
      hoverIndex: -1,
      drawing: null,
      drawTimer: 0,
      panning: false,
      panState: null,
      panMoveHandler: null,
      panUpHandler: null,
    }
  },
  computed: {
    pixelWidth() {
      return Math.max(0, (this.scene.width || 0) * this.cellSize)
    },
    pixelHeight() {
      return Math.max(0, (this.scene.height || 0) * this.cellSize)
    },
    styleWidth() {
      return this.pixelWidth * this.zoom + 'px'
    },
    styleHeight() {
      return this.pixelHeight * this.zoom + 'px'
    },
    gridStyle() {
      const size = this.cellSize * this.zoom + 'px'
      return { backgroundSize: size + ' ' + size }
    },
    totalCells() {
      return Math.max(0, (this.scene.width || 0) * (this.scene.height || 0))
    },
    imagePaths() {
      const list = []
      if (this.tileset && this.tileset.image) list.push(this.tileset.image)
      for (const layer of this.scene.layer || []) {
        if (!Array.isArray(layer.tileList) && layer.mapImgPath) list.push(layer.mapImgPath)
      }
      return Array.from(new Set(list))
    },
    hintText() {
      if (!this.pixelWidth || !this.pixelHeight) return '场景尺寸无效'
      if (this.scene.isTileMap && !this.tileset) return '这个场景还没有选择元件集'
      if (this.tileset && this.tileset.image && this.failed[this.tileset.image]) return '元件集图片读取失败'
      const missingLayer = (this.scene.layer || []).find(
        layer => !Array.isArray(layer.tileList) && layer.mapImgPath && this.failed[layer.mapImgPath]
      )
      if (missingLayer) return '图层图片读取失败：' + missingLayer.mapImgPath
      return ''
    },
  },
  watch: {
    scene: {
      deep: true,
      handler() {
        this.loadImages()
        this.scheduleDraw()
      },
    },
    tileset: {
      deep: true,
      handler() {
        this.loadImages()
        this.scheduleDraw()
      },
    },
    visibleLayers: {
      deep: true,
      handler() {
        this.scheduleDraw()
      },
    },
    cellSize() {
      this.scheduleDraw()
    },
  },
  mounted() {
    this.loadImages()
    this.scheduleDraw()
  },
  beforeDestroy() {
    this.endPan()
  },
  methods: {
    scheduleDraw() {
      if (this.drawTimer) return
      this.drawTimer = requestAnimationFrame(() => {
        this.drawTimer = 0
        this.draw()
      })
    },
    layerTileList() {
      const layer = (this.scene.layer || [])[this.activeLayerIndex]
      if (!layer || !Array.isArray(layer.tileList)) return null
      return layer.tileList
    },
    tileValueAt(index) {
      const list = this.layerTileList()
      return list ? list[index] || 0 : 0
    },
    canPaint() {
      return !this.preview && this.mode === 'map' && !!this.layerTileList()
    },
    cellStyle(index) {
      const width = Math.max(1, this.scene.width || 1)
      const x = (index % width) * this.cellSize * this.zoom
      const y = Math.floor(index / width) * this.cellSize * this.zoom
      const size = this.cellSize * this.zoom
      return {
        left: x + 'px',
        top: y + 'px',
        width: size + 'px',
        height: size + 'px',
      }
    },
    loadImages() {
      const prefix = this.$store.state.prefixPath
      for (const relativePath of this.imagePaths) {
        if (this.images[relativePath] || this.failed[relativePath]) continue
        const image = new Image()
        image.onload = () => this.scheduleDraw()
        image.onerror = () => {
          this.failed[relativePath] = true
          this.scheduleDraw()
        }
        this.images[relativePath] = image
        image.src = fileUrl(prefix, relativePath)
      }
    },
    draw() {
      const canvas = this.$refs.canvas
      if (!canvas || !this.pixelWidth || !this.pixelHeight) return
      const ctx = canvas.getContext('2d')
      canvas.width = this.pixelWidth
      canvas.height = this.pixelHeight
      ctx.imageSmoothingEnabled = false
      ctx.clearRect(0, 0, canvas.width, canvas.height)

      const scene = this.scene
      const layers = scene.layer || []
      for (let index = 0; index < layers.length; index++) {
        if (this.visibleLayers[index] === false) continue
        const layer = layers[index]
        if (!Array.isArray(layer.tileList)) {
          const image = layer.mapImgPath ? this.images[layer.mapImgPath] : null
          if (image && image.naturalWidth) {
            ctx.drawImage(image, 0, 0, this.pixelWidth, this.pixelHeight)
          }
          continue
        }
        this.drawTileLayer(ctx, layer)
      }
    },
    drawTileLayer(ctx, layer) {
      const tileset = this.tileset
      if (!tileset || !tileset.image) return
      const image = this.images[tileset.image]
      if (!image || !image.naturalWidth) return
      if (isAutotileTileset(tileset)) {
        this.drawAutotileLayer(ctx, layer, image)
        return
      }
      const columns = Math.max(1, tileset.columns || 1)
      const width = Math.max(1, this.scene.width || 1)
      const limit = Math.min(layer.tileList.length, this.totalCells)
      for (let index = 0; index < limit; index++) {
        const number = layer.tileList[index]
        if (!number) continue
        const tileIndex = number - 1
        const column = tileIndex % columns
        const row = Math.floor(tileIndex / columns)
        if (row < 0 || (tileset.rows && row >= tileset.rows)) continue
        const sourceWidth = tileset.tileWidth
        const sourceHeight = tileset.tileHeight
        const sourceX = (tileset.margin || 0) + column * (sourceWidth + (tileset.spacing || 0))
        const sourceY = (tileset.margin || 0) + row * (sourceHeight + (tileset.spacing || 0))
        if (sourceX + sourceWidth > image.naturalWidth || sourceY + sourceHeight > image.naturalHeight) continue
        ctx.drawImage(
          image,
          sourceX,
          sourceY,
          sourceWidth,
          sourceHeight,
          (index % width) * this.cellSize,
          Math.floor(index / width) * this.cellSize,
          this.cellSize,
          this.cellSize
        )
      }
    },
    // A2 自动图块：每个格子同一组编号的邻居决定 4 个 24×24 象限的拼法。
    drawAutotileLayer(ctx, layer, image) {
      const tileset = this.tileset
      const width = Math.max(1, this.scene.width || 1)
      const limit = Math.min(layer.tileList.length, this.totalCells)
      for (let index = 0; index < limit; index++) {
        const number = layer.tileList[index]
        if (!number) continue
        const left = (index % width) * this.cellSize
        const top = Math.floor(index / width) * this.cellSize
        drawAutotile(ctx, image, tileset, number, left, top, this.autotileMask(layer, index, number))
      }
    },
    autotileMask(layer, index, number) {
      const width = Math.max(1, this.scene.width || 1)
      const height = Math.max(1, this.scene.height || 1)
      const x = index % width
      const y = Math.floor(index / width)
      const same = (dx, dy) => {
        const nx = x + dx
        const ny = y + dy
        if (nx < 0 || ny < 0 || nx >= width || ny >= height) return false
        return (layer.tileList[ny * width + nx] || 0) === number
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
    },
    cellFromEvent(event) {
      const rect = this.$el.getBoundingClientRect()
      const size = this.cellSize * this.zoom
      if (!size) return null
      const x = Math.floor((event.clientX - rect.left) / size)
      const y = Math.floor((event.clientY - rect.top) / size)
      if (x < 0 || y < 0 || x >= this.scene.width || y >= this.scene.height) return null
      return { x, y, index: y * this.scene.width + x }
    },
    onMouseMove(event) {
      if (this.panning) return
      const cell = this.cellFromEvent(event)
      const next = cell ? cell.index : -1
      if (next !== this.hoverIndex) {
        this.hoverIndex = next
        if (cell) {
          this.$emit('hover-cell', { x: cell.x, y: cell.y, index: cell.index, tile: this.tileAt(cell.index) })
        } else {
          this.$emit('hover-cell', null)
        }
      }
      if (!this.drawing || !cell) return
      if (cell.index === this.drawing.index) return
      this.drawing.index = cell.index
      if (this.drawing.erase || event.buttons & 2) {
        this.paintCell(cell.index, 0)
      } else if (event.buttons & 1) {
        this.paintCell(cell.index, this.tool === 'eraser' ? 0 : this.currentTile)
      }
    },
    onMouseDown(event) {
      if (event.button === 1) {
        event.preventDefault()
        this.startPan(event)
        return
      }
      const cell = this.cellFromEvent(event)
      if (!cell || !this.canPaint()) return
      if (event.button === 2) {
        event.preventDefault()
        this.$emit('stroke-start')
        this.drawing = { erase: true, index: cell.index }
        this.paintCell(cell.index, 0)
        return
      }
      if (event.button !== 0) return
      if (this.tool === 'pipette') {
        const tile = this.tileValueAt(cell.index)
        if (tile > 0) this.$emit('pick-tile', tile)
        return
      }
      this.$emit('stroke-start')
      if (this.tool === 'bucket') {
        const indices = this.collectFill(cell.index)
        if (indices.length) this.$emit('fill-region', { indices, tile: this.currentTile })
        this.$emit('stroke-end')
        return
      }
      this.drawing = { erase: this.tool === 'eraser', index: cell.index }
      this.paintCell(cell.index, this.tool === 'eraser' ? 0 : this.currentTile)
    },
    onMouseUp() {
      this.finishStroke()
    },
    finishStroke() {
      if (!this.drawing) return
      this.drawing = null
      this.$emit('stroke-end')
    },
    paintCell(index, tile) {
      this.$emit('paint-cell', { index, tile })
    },
    collectFill(startIndex) {
      const list = this.layerTileList()
      if (!list) return []
      const width = Math.max(1, this.scene.width)
      const height = Math.max(1, this.scene.height)
      const target = list[startIndex] || 0
      const value = this.tool === 'eraser' ? 0 : this.currentTile
      if (target === value) return []
      const seen = new Set([startIndex])
      const stack = [startIndex]
      const result = []
      while (stack.length) {
        const index = stack.pop()
        result.push(index)
        const x = index % width
        const y = Math.floor(index / width)
        const neighbors = []
        if (x > 0) neighbors.push(index - 1)
        if (x < width - 1) neighbors.push(index + 1)
        if (y > 0) neighbors.push(index - width)
        if (y < height - 1) neighbors.push(index + width)
        for (const neighbor of neighbors) {
          if (seen.has(neighbor)) continue
          seen.add(neighbor)
          if ((list[neighbor] || 0) === target) stack.push(neighbor)
        }
      }
      return result
    },
    onMouseLeave() {
      this.hoverIndex = -1
      this.$emit('hover-cell', null)
      this.finishStroke()
    },
    onClick(event) {
      const cell = this.cellFromEvent(event)
      if (cell) this.$emit('click-cell', { x: cell.x, y: cell.y, index: cell.index })
    },
    onWheel(event) {
      event.preventDefault()
      const delta = event.deltaY !== 0 ? event.deltaY : event.deltaX
      if (!delta) return
      this.$emit('zoom-change', {
        direction: delta > 0 ? -1 : 1,
        clientX: event.clientX,
        clientY: event.clientY,
      })
    },
    scrollParent() {
      return this.$el && this.$el.closest ? this.$el.closest('.viewport') : null
    },
    startPan(event) {
      const viewport = this.scrollParent()
      if (!viewport) return
      this.panning = true
      this.panState = {
        x: event.clientX,
        y: event.clientY,
        left: viewport.scrollLeft,
        top: viewport.scrollTop,
      }
      this.hoverIndex = -1
      this.$emit('hover-cell', null)
      this.panMoveHandler = this.onPanMove.bind(this)
      this.panUpHandler = this.endPan.bind(this)
      window.addEventListener('mousemove', this.panMoveHandler)
      window.addEventListener('mouseup', this.panUpHandler)
    },
    onPanMove(event) {
      if (!this.panning || !this.panState) return
      const viewport = this.scrollParent()
      if (!viewport) return
      viewport.scrollLeft = this.panState.left - (event.clientX - this.panState.x)
      viewport.scrollTop = this.panState.top - (event.clientY - this.panState.y)
    },
    endPan() {
      if (!this.panning) return
      this.panning = false
      this.panState = null
      if (this.panMoveHandler) window.removeEventListener('mousemove', this.panMoveHandler)
      if (this.panUpHandler) window.removeEventListener('mouseup', this.panUpHandler)
      this.panMoveHandler = null
      this.panUpHandler = null
    },
    tileAt(index) {
      const layer = (this.scene.layer || [])[this.activeLayerIndex]
      if (!layer || !Array.isArray(layer.tileList)) return 0
      return layer.tileList[index] || 0
    },
  },
}
</script>

<style scoped>
.canvas-wrap {
  position: relative;
  flex: 0 0 auto;
  background-color: var(--bg-2);
  background-image: repeating-conic-gradient(var(--bg-3) 0 25%, transparent 0 50%);
  background-size: 24px 24px;
  image-rendering: pixelated;
  cursor: crosshair;
  user-select: none;
}

.canvas-wrap.panning {
  cursor: grabbing;
}

.map-canvas {
  display: block;
  image-rendering: pixelated;
}

.grid-layer {
  position: absolute;
  inset: 0;
  pointer-events: none;
  background-image: linear-gradient(to right, rgba(255, 255, 255, 0.08) 1px, transparent 1px),
    linear-gradient(to bottom, rgba(255, 255, 255, 0.08) 1px, transparent 1px);
}

.dim-layer {
  position: absolute;
  inset: 0;
  pointer-events: none;
  background: rgba(9, 11, 16, 0.45);
}

.cell-hover {
  position: absolute;
  pointer-events: none;
  border: 2px dashed rgba(255, 255, 255, 0.35);
  box-sizing: border-box;
}

.cell-selected {
  position: absolute;
  pointer-events: none;
  border: 2px solid var(--accent);
  box-sizing: border-box;
}

.canvas-hint {
  position: absolute;
  left: 50%;
  top: 50%;
  transform: translate(-50%, -50%);
  padding: 8px 14px;
  border: 1px solid var(--border);
  border-radius: 8px;
  background: rgba(15, 17, 21, 0.85);
  color: var(--text-muted);
  font-size: 13px;
  white-space: nowrap;
}
</style>
