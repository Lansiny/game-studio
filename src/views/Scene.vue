<template>
  <div v-if="currentScene" class="scene-layout">
    <!-- 场景列表 -->
    <section class="panel">
      <div class="panel-head">场景</div>
      <SelectionList
        name="scene"
        label="name"
        :styleList="{ position: 'static', flex: '1 1 0', minHeight: '0' }"
        :list="scene"
        :max="maxScene"
        :active="currentSceneIndex"
        @onclick="onClickScene"
        @selectUp="onSelectUpScene"
        @selectDown="onSelectDownScene"
      />
      <div class="field-row">
        <label>名称</label>
        <input
          v-model="currentScene.name"
          class="field-input"
          spellcheck="false"
          placeholder="&lt;请输入地图名称&gt;"
          title="建议不要超过14个全角字符."
        />
      </div>
      <div class="actions">
        <button title="在当前场景之后新建一个空场景" @click="onInsertScene">新建</button>
        <button title="复制当前场景" @click="onCopyScene">复制</button>
        <button title="删除当前场景" :disabled="scene.length <= 1" @click="onDeleteScene">删除</button>
      </div>
    </section>

    <!-- 画布 -->
    <section class="panel canvas-panel">
      <div ref="viewport" class="viewport">
        <div class="stage">
          <SceneCanvas
            ref="canvas"
            :scene="currentScene"
            :tileset="currentTileset"
            :zoom="zoom"
            :showGrid="showGrid"
            :preview="preview"
            :mode="mode"
            :activeLayerIndex="layerIndex"
            :selectedIndex="currentCellIndex"
            :tool="tool"
            :currentTile="currentTile"
            :visibleLayers="visibleLayers"
            :cellSize="cellSize"
            @hover-cell="onHoverCell"
            @click-cell="onClickCell"
            @zoom-change="onZoomStep"
            @paint-cell="onPaintCell"
            @fill-region="onFillRegion"
            @pick-tile="onPickTile"
            @stroke-start="onStrokeStart"
            @stroke-end="onStrokeEnd"
          />
        </div>
      </div>
      <div class="statusbar">
        <span class="status-item">坐标 {{ hoverText }}</span>
        <span class="status-item">图层 {{ layerIndex + 1 }} / {{ layerCount }}</span>
        <span class="status-item block-status">
          <span v-if="currentChipStyle" class="block-chip" :style="currentChipStyle"></span>
          {{ isAutotile ? '当前组' : '当前块' }} {{ currentTile ? '#' + currentTile : '—' }}
        </span>
        <span class="status-item">{{ isAutotile ? '组' : '块' }} {{ hoverTileText }}</span>
        <span class="status-item">通行 {{ hoverPassabilityText }}</span>
        <span class="status-item">{{ zoomPercent }}</span>
        <span v-if="tileLengthWarning" class="status-item warn">当前图层 tileList 长度与宽高不一致</span>
      </div>
    </section>

    <!-- 属性 / 事件 -->
    <section class="panel side-panel">
      <div class="tabs">
        <button class="tab" :class="{ active: rightTab === 'scene' }" @click="rightTab = 'scene'">场景</button>
        <button class="tab" :class="{ active: rightTab === 'tile' }" @click="rightTab = 'tile'">块</button>
        <button class="tab" :class="{ active: rightTab === 'event' }" @click="rightTab = 'event'">事件</button>
      </div>
      <template v-if="rightTab === 'scene'">
        <div class="field-row">
          <label>元件集</label>
          <select v-model.number="currentScene.tilesetId" class="field-input" :disabled="!tilesetList.length">
            <option v-if="!tilesetList.length" :value="0">（先在元件编辑器里新建）</option>
            <option v-for="(tileset, index) in tilesetList" :key="'ts-' + index" :value="index">
              {{ tileset.name || '元件集 ' + (index + 1) }}
            </option>
          </select>
        </div>
        <div class="field-row">
          <label>宽（格）</label>
          <input
            v-model.number="currentScene.width"
            class="num-input"
            type="number"
            :min="1"
            :max="maxSize"
            @change="onResizeScene"
          />
        </div>
        <div class="field-row">
          <label>高（格）</label>
          <input
            v-model.number="currentScene.height"
            class="num-input"
            type="number"
            :min="1"
            :max="maxSize"
            @change="onResizeScene"
          />
        </div>
        <div class="field-row">
          <label>格子</label>
          <span class="readonly">{{ cellSize }} × {{ cellSize }}（跟随游戏基本设置）</span>
        </div>
        <div class="layer-block">
          <div class="layer-block-head">
            <span>图层可见性</span>
            <button class="link-button" @click="toggleSoloLayer">
              {{ soloActive ? '显示全部' : '仅显示当前层' }}
            </button>
          </div>
          <div
            v-for="n in layerCount"
            :key="'vl-' + n"
            class="layer-row"
            :class="{ active: layerIndex === n - 1, hidden: !isLayerVisible(n - 1) }"
            @click="selectLayer(n - 1)"
          >
            <button
              class="eye-button"
              :title="isLayerVisible(n - 1) ? '隐藏图层' : '显示图层'"
              @click.stop="toggleLayerVisible(n - 1)"
            >
              <Icon :name="isLayerVisible(n - 1) ? 'eye' : 'eye-off'" />
            </button>
            <span class="layer-name">图层 {{ n }}</span>
            <span v-if="!isLayerVisible(n - 1)" class="layer-note">已隐藏</span>
          </div>
        </div>
      </template>
      <template v-else-if="rightTab === 'tile'">
        <div class="palette-head">
          <span>{{ isAutotile ? '当前组' : '当前块' }} {{ currentTile > 0 ? '#' + currentTile : '—' }}</span>
          <span v-if="currentTileset">
            {{ isAutotile ? autotileGroups.count + ' 组' : currentTileset.columns + ' × ' + currentTileset.rows }}
          </span>
        </div>
        <div v-if="paletteTiles.length" class="palette-wrap">
          <div class="palette-grid">
            <button
              v-for="tile in paletteTiles"
              :key="'tile-' + tile.number"
              class="palette-tile"
              :class="{ active: currentTile === tile.number }"
              :style="tile.style"
              :title="(isAutotile ? '自动图块组 #' : '块 #') + tile.number"
              @click="selectTile(tile.number)"
            ></button>
          </div>
        </div>
        <span v-else class="readonly">先在「场景」页签选择元件集，并确认图集图片能读取。</span>
      </template>
      <template v-else>
        <div class="field-row">
          <label>当前格</label>
          <span class="readonly">{{ cellText }}</span>
        </div>
        <div class="field-row">
          <label>事件</label>
          <span class="readonly">事件系统未实现</span>
        </div>
        <button class="wide-button" disabled>新建事件</button>
      </template>
    </section>

    <Teleport to="#editor-tools">
      <span class="divider"></span>
      <div class="tool-group">
        <button
          class="tool-button"
          :class="{ active: mode === 'map' }"
          title="地图模式：只显示地图，不显示事件格"
          @click="mode = 'map'"
        >
          <Icon name="map" />
        </button>
        <button
          class="tool-button"
          :class="{ active: mode === 'event' }"
          title="事件模式：淡化地图，显示事件格"
          @click="mode = 'event'"
        >
          <Icon name="zap" />
        </button>
      </div>
      <span class="divider"></span>
      <div class="tool-group">
        <button
          v-for="n in layerCount"
          :key="'layer-' + n"
          class="tool-button layer-button"
          :class="{ active: layerIndex === n - 1 }"
          :title="'图层 ' + n"
          @click="selectLayer(n - 1)"
        >
          {{ n }}
        </button>
      </div>
      <span class="divider"></span>
      <div class="tool-group">
        <button
          v-for="item in tools"
          :key="item.id"
          class="tool-button"
          :class="{ active: tool === item.id }"
          :title="item.label"
          :disabled="preview"
          @click="selectTool(item.id)"
        >
          <Icon :name="item.icon" />
        </button>
      </div>
      <span class="divider"></span>
      <div class="tool-group">
        <button class="tool-button" title="撤销（Ctrl+Z）" :disabled="!undoStack.length" @click="undo">
          <Icon name="undo" />
        </button>
        <button class="tool-button" title="重做（Ctrl+Y）" :disabled="!redoStack.length" @click="redo">
          <Icon name="redo" />
        </button>
      </div>
      <span class="divider"></span>
      <div class="tool-group">
        <button class="tool-button" :class="{ active: showGrid }" title="显示网格" @click="showGrid = !showGrid">
          <Icon name="grid" />
        </button>
        <button class="tool-button" :class="{ active: preview }" title="预览模式" @click="preview = !preview">
          <Icon name="play" />
        </button>
      </div>
      <span class="divider"></span>
      <div class="tool-group">
        <button class="tool-button" title="缩小" @click="zoomStep(-1)"><Icon name="zoom-out" /></button>
        <button class="tool-button zoom-text" title="重置为 100%" @click="zoom = 1">{{ zoomPercent }}</button>
        <button class="tool-button" title="放大" @click="zoomStep(1)"><Icon name="zoom-in" /></button>
        <button class="tool-button" title="适应窗口" @click="zoomFit"><Icon name="fit" /></button>
      </div>
    </Teleport>
  </div>
  <div v-else class="empty-state">
    <span>项目里还没有场景。</span>
    <button @click="onInsertScene">新建场景</button>
  </div>
</template>

<script>
import settings from '@/settings'
import SelectionList from '@/components/SelectionList.vue'
import SceneCanvas from '@/components/SceneCanvas.vue'
import Icon from '@/components/Icon.vue'
import { groupLayout, groupOrigin, isAutotileTileset } from '@/tileset/autotile'

const ZOOM_MIN = 0.25
const ZOOM_MAX = 4
const PALETTE_CELL = 40
const HISTORY_LIMIT = 100

function assetUrl(prefixPath, relativePath) {
  if (!relativePath) return ''
  const separator = prefixPath.endsWith('\\') || prefixPath.endsWith('/') ? '' : '\\'
  const abs = prefixPath + separator + 'Assets' + '\\' + relativePath
  return 'file:///' + encodeURI(abs.replace(/\\/g, '/')).replace(/#/g, '%23')
}

export default {
  name: 'Scene',
  components: { SelectionList, SceneCanvas, Icon },
  data() {
    return {
      scene: null,
      sceneTemplate: null,
      tilesetList: [],
      maxScene: 0,
      maxSize: 0,
      currentSceneIndex: 0,
      currentCellIndex: 0,
      layerIndex: 0,
      visibleLayers: [],
      mode: 'map',
      tool: 'brush',
      currentTile: 1,
      showGrid: true,
      preview: false,
      zoom: 1,
      rightTab: 'scene',
      hover: null,
      undoStack: [],
      redoStack: [],
      strokeSnapshot: null,
      lastWidth: 0,
      lastHeight: 0,
      dataChanged: false,
      commitTimer: null,
      tools: [
        { id: 'brush', icon: 'pencil', label: '画笔（B）' },
        { id: 'eraser', icon: 'eraser', label: '橡皮（E）' },
        { id: 'bucket', icon: 'bucket', label: '油漆桶（G）' },
        { id: 'pipette', icon: 'pipette', label: '吸管（I）' },
      ],
    }
  },
  computed: {
    currentScene() {
      if (!this.scene || !this.scene.length) return null
      return this.scene[this.currentSceneIndex] || null
    },
    currentLayer() {
      if (!this.currentScene) return null
      return this.currentScene.layer[this.layerIndex] || null
    },
    currentTileset() {
      if (!this.currentScene) return null
      return this.tilesetList[this.currentScene.tilesetId] || null
    },
    cellSize() {
      const config = this.$store.getters.systemConfig || {}
      const size = Number(config.tileWidth) || 48
      return size === 32 ? 32 : 48
    },
    layerCount() {
      return this.currentScene ? this.currentScene.layer.length : 0
    },
    zoomPercent() {
      return Math.round(this.zoom * 100) + '%'
    },
    tilesetSrc() {
      if (!this.currentTileset || !this.currentTileset.image) return ''
      return assetUrl(this.$store.state.prefixPath, this.currentTileset.image)
    },
    isAutotile() {
      return isAutotileTileset(this.currentTileset)
    },
    autotileGroups() {
      return groupLayout(this.currentTileset)
    },
    paletteTiles() {
      const tileset = this.currentTileset
      if (!tileset || !tileset.image || !tileset.columns || !tileset.rows) return []
      if (isAutotileTileset(tileset)) {
        const groups = groupLayout(tileset)
        const list = []
        for (let number = 1; number <= groups.count; number++) {
          list.push({ number, style: this.groupBackground(tileset, number, PALETTE_CELL) })
        }
        return list
      }
      const list = []
      for (let row = 0; row < tileset.rows; row++) {
        for (let column = 0; column < tileset.columns; column++) {
          const number = row * tileset.columns + column + 1
          list.push({ number, style: this.tileBackground(tileset, number, PALETTE_CELL) })
        }
      }
      return list
    },
    currentChipStyle() {
      if (this.isAutotile) {
        return (
          this.groupBackground(this.currentTileset, this.currentTile, 16) ||
          this.tileBackground(this.currentTileset, this.currentTile, 16)
        )
      }
      return this.tileBackground(this.currentTileset, this.currentTile, 16)
    },
    soloActive() {
      if (this.layerCount <= 1) return false
      for (let index = 0; index < this.layerCount; index++) {
        if (index !== this.layerIndex && this.visibleLayers[index] !== false) return false
      }
      return true
    },
    hoverText() {
      return this.hover ? `(${this.hover.x}, ${this.hover.y})` : '—'
    },
    hoverTileText() {
      if (!this.hover) return '—'
      const number = this.hover.tile || 0
      return number ? '#' + number : '空'
    },
    hoverPassabilityText() {
      if (!this.hover || !this.currentTileset) return '—'
      const number = this.hover.tile || 0
      if (!number) return '空'
      const mask = Number(this.currentTileset.passability[number - 1] || 0)
      if (mask === 0) return '四通'
      if (mask === 15) return '全堵'
      const names = []
      if (mask & 8) names.push('上')
      if (mask & 1) names.push('下')
      if (mask & 2) names.push('左')
      if (mask & 4) names.push('右')
      return '挡' + names.join('')
    },
    cellText() {
      if (!this.hover) return '—'
      return `(${this.hover.x}, ${this.hover.y})`
    },
    tileLengthWarning() {
      const layer = this.currentLayer
      if (!layer || !Array.isArray(layer.tileList) || !this.currentScene) return false
      return layer.tileList.length !== this.currentScene.width * this.currentScene.height
    },
  },
  watch: {
    currentSceneIndex() {
      this.syncSceneState()
    },
    currentTileset() {
      this.clampCurrentTile()
    },
  },
  mounted() {
    this.maxScene = settings.MaxSceneQuantity
    this.maxSize = settings.MaxTileMapSize
    this.sceneTemplate = settings.sceneTemplate
    this.loadData()
    this.zoomFit()
    window.addEventListener('keydown', this.onKeydown)
    this.$options.unwatchData = this.$watch('scene', this.handleSceneChange, { deep: true })
  },
  beforeDestroy() {
    window.removeEventListener('keydown', this.onKeydown)
    if (this.$options.unwatchData) this.$options.unwatchData()
    if (this.dataChanged) this.saveData()
  },
  methods: {
    loadData() {
      this.scene = this.$store.getters.scene
      this.tilesetList = this.$store.getters.tileset
      this.syncSceneState()
    },
    syncSceneState() {
      const scene = this.currentScene
      if (!scene) return
      this.lastWidth = scene.width
      this.lastHeight = scene.height
      this.layerIndex = Math.min(this.layerIndex, Math.max(0, scene.layer.length - 1))
      this.visibleLayers = scene.layer.map((layer, index) => this.visibleLayers[index] !== false)
      this.currentCellIndex = Math.min(this.currentCellIndex, Math.max(0, scene.width * scene.height - 1))
      this.clampCurrentTile()
      this.clearHistory()
    },
    clampCurrentTile() {
      const tileset = this.currentTileset
      if (!tileset) return
      const max = isAutotileTileset(tileset)
        ? groupLayout(tileset).count
        : Math.max(0, (tileset.columns || 0) * (tileset.rows || 0))
      if (this.currentTile < 1 || this.currentTile > max) this.currentTile = max > 0 ? 1 : 0
    },
    clearHistory() {
      this.undoStack = []
      this.redoStack = []
      this.strokeSnapshot = null
    },
    saveData() {
      clearTimeout(this.commitTimer)
      this.commitTimer = null
      if (this.scene === null) return
      this.$store.commit('writeScene', this.scene)
      this.dataChanged = false
    },
    handleSceneChange() {
      this.dataChanged = true
      clearTimeout(this.commitTimer)
      this.commitTimer = setTimeout(() => this.saveData(), 200)
    },
    onClickScene(index) {
      this.currentSceneIndex = index
    },
    tileBackground(tileset, number, cellSize) {
      if (!tileset || !tileset.image || !number) return null
      const tileWidth = Math.max(1, tileset.tileWidth || 48)
      const tileHeight = Math.max(1, tileset.tileHeight || 48)
      const columns = Math.max(1, tileset.columns || 1)
      const rows = Math.max(1, tileset.rows || 1)
      const margin = Math.max(0, tileset.margin || 0)
      const spacing = Math.max(0, tileset.spacing || 0)
      const scale = cellSize / tileWidth
      const sheetWidth = margin * 2 + columns * tileWidth + Math.max(0, columns - 1) * spacing
      const sheetHeight = margin * 2 + rows * tileHeight + Math.max(0, rows - 1) * spacing
      const index = number - 1
      const column = index % columns
      const row = Math.floor(index / columns)
      if (row < 0 || row >= rows) return null
      return {
        width: cellSize + 'px',
        height: cellSize + 'px',
        backgroundImage: 'url("' + this.tilesetSrc + '")',
        backgroundSize: sheetWidth * scale + 'px ' + sheetHeight * scale + 'px',
        backgroundPosition:
          -(margin + column * (tileWidth + spacing)) * scale + 'px ' + -(margin + row * (tileHeight + spacing)) * scale + 'px',
      }
    },
    // A2 自动图块：一组 2×3 块，缩略图按组宽等比缩放。
    groupBackground(tileset, number, cellWidth) {
      if (!tileset || !tileset.image || !number) return null
      const origin = groupOrigin(tileset, number)
      if (!origin) return null
      const tileWidth = Math.max(1, tileset.tileWidth || 48)
      const tileHeight = Math.max(1, tileset.tileHeight || 48)
      const columns = Math.max(1, tileset.columns || 1)
      const rows = Math.max(1, tileset.rows || 1)
      const margin = Math.max(0, tileset.margin || 0)
      const spacing = Math.max(0, tileset.spacing || 0)
      const sheetWidth = margin * 2 + columns * tileWidth + Math.max(0, columns - 1) * spacing
      const sheetHeight = margin * 2 + rows * tileHeight + Math.max(0, rows - 1) * spacing
      const scale = cellWidth / origin.width
      return {
        width: cellWidth + 'px',
        height: Math.round(origin.height * scale) + 'px',
        backgroundImage: 'url("' + this.tilesetSrc + '")',
        backgroundSize: sheetWidth * scale + 'px ' + sheetHeight * scale + 'px',
        backgroundPosition: -origin.x * scale + 'px ' + -origin.y * scale + 'px',
      }
    },
    isLayerVisible(index) {
      return this.visibleLayers[index] !== false
    },
    selectLayer(index) {
      if (index < 0 || index >= this.layerCount) return
      this.layerIndex = index
      if (!this.isLayerVisible(index)) this.visibleLayers[index] = true
    },
    toggleLayerVisible(index) {
      this.visibleLayers[index] = !this.isLayerVisible(index)
    },
    toggleSoloLayer() {
      if (this.soloActive) {
        this.visibleLayers = this.visibleLayers.map(() => true)
        return
      }
      this.visibleLayers = this.visibleLayers.map((visible, index) => index === this.layerIndex)
    },
    clearSelectedCell() {
      const layer = this.currentLayer
      if (!layer || !Array.isArray(layer.tileList)) return
      const index = this.currentCellIndex
      if (index < 0 || index >= layer.tileList.length || layer.tileList[index] === 0) return
      this.onStrokeStart()
      layer.tileList[index] = 0
      this.onStrokeEnd()
    },
    onSelectUpScene() {
      if (this.currentSceneIndex > 0) this.currentSceneIndex -= 1
    },
    onSelectDownScene() {
      if (this.currentSceneIndex < this.scene.length - 1) this.currentSceneIndex += 1
    },
    onInsertScene() {
      if (this.scene.length >= this.maxScene) return
      const at = this.currentScene ? this.currentSceneIndex + 1 : 0
      const created = JSON.parse(JSON.stringify(this.sceneTemplate))
      created.id = at
      created.name = '新建地图'
      created.tilesetId = 0
      created.layer = created.layer.map(() => ({
        mapImgPath: null,
        tileList: new Array(created.width * created.height).fill(0),
      }))
      this.scene.splice(at, 0, created)
      this.renumberScenes()
      this.currentSceneIndex = at
      this.currentCellIndex = 0
      this.syncSceneState()
    },
    onCopyScene() {
      if (!this.currentScene || this.scene.length >= this.maxScene) return
      const at = this.currentSceneIndex + 1
      const copied = JSON.parse(JSON.stringify(this.currentScene))
      copied.id = at
      this.scene.splice(at, 0, copied)
      this.renumberScenes()
      this.currentSceneIndex = at
      this.currentCellIndex = 0
      this.syncSceneState()
    },
    onDeleteScene() {
      if (this.scene.length <= 1) return
      const at = this.currentSceneIndex
      this.scene.splice(at, 1)
      this.renumberScenes()
      this.remapSceneRefs(at)
      this.currentSceneIndex = Math.min(at, this.scene.length - 1)
      this.currentCellIndex = 0
      this.syncSceneState()
    },
    renumberScenes() {
      this.scene.forEach((scene, index) => {
        scene.id = index
      })
    },
    remapSceneRefs(removedIndex) {
      const sources = [
        { name: 'gameDB', list: this.$store.getters.gameDB, mutation: 'writeGameDB' },
        { name: 'storeDB', list: this.$store.getters.storeDB, mutation: 'writeStoreDB' },
        { name: 'systemDB', list: this.$store.getters.systemDB, mutation: 'writeSystemDB' },
      ]
      for (const source of sources) {
        let changed = false
        for (const dataClass of source.list) {
          for (const attr of dataClass.attr) {
            if (attr.type !== 7) continue
            for (const item of dataClass.itemList) {
              const value = item.value[attr.id]
              if (value === removedIndex) {
                item.value[attr.id] = 0
                changed = true
              } else if (typeof value === 'number' && value > removedIndex) {
                item.value[attr.id] = value - 1
                changed = true
              }
            }
          }
        }
        if (changed) this.$store.commit(source.mutation, source.list)
      }
    },
    onResizeScene() {
      const scene = this.currentScene
      if (!scene) return
      const width = Math.min(this.maxSize, Math.max(1, Math.round(Number(scene.width) || 1)))
      const height = Math.min(this.maxSize, Math.max(1, Math.round(Number(scene.height) || 1)))
      const oldWidth = this.lastWidth || width
      const oldHeight = this.lastHeight || height
      scene.width = width
      scene.height = height
      for (const layer of scene.layer) {
        if (!Array.isArray(layer.tileList)) continue
        const next = new Array(width * height).fill(0)
        for (let y = 0; y < Math.min(height, oldHeight); y++) {
          for (let x = 0; x < Math.min(width, oldWidth); x++) {
            next[y * width + x] = layer.tileList[y * oldWidth + x] || 0
          }
        }
        layer.tileList = next
      }
      this.lastWidth = width
      this.lastHeight = height
      this.currentCellIndex = 0
    },
    onHoverCell(cell) {
      this.hover = cell
    },
    onClickCell(cell) {
      this.currentCellIndex = cell.index
    },
    selectTool(id) {
      this.tool = id
      if (id === 'brush') this.rightTab = 'tile'
    },
    selectTile(number) {
      this.currentTile = number
      this.tool = 'brush'
    },
    onPaintCell({ index, tile }) {
      const layer = this.currentLayer
      if (!layer || !Array.isArray(layer.tileList)) return
      if (index < 0 || index >= layer.tileList.length) return
      if (layer.tileList[index] === tile) return
      layer.tileList[index] = tile
    },
    onFillRegion({ indices, tile }) {
      const layer = this.currentLayer
      if (!layer || !Array.isArray(layer.tileList)) return
      for (const index of indices) {
        if (index >= 0 && index < layer.tileList.length) layer.tileList[index] = tile
      }
    },
    onPickTile(tile) {
      if (!tile) return
      this.currentTile = tile
      this.tool = 'brush'
    },
    onStrokeStart() {
      const layer = this.currentLayer
      if (!layer || !Array.isArray(layer.tileList)) return
      this.strokeSnapshot = {
        sceneIndex: this.currentSceneIndex,
        layerIndex: this.layerIndex,
        tileList: layer.tileList.slice(),
      }
    },
    onStrokeEnd() {
      const snapshot = this.strokeSnapshot
      this.strokeSnapshot = null
      if (!snapshot) return
      const scene = this.scene[snapshot.sceneIndex]
      const layer = scene && scene.layer[snapshot.layerIndex]
      if (!layer || !Array.isArray(layer.tileList)) return
      if (this.sameTiles(snapshot.tileList, layer.tileList)) return
      this.undoStack.push(snapshot)
      if (this.undoStack.length > HISTORY_LIMIT) this.undoStack.shift()
      this.redoStack = []
    },
    sameTiles(a, b) {
      if (a.length !== b.length) return false
      for (let i = 0; i < a.length; i++) {
        if (a[i] !== b[i]) return false
      }
      return true
    },
    undo() {
      const entry = this.undoStack.pop()
      if (!entry) return
      const scene = this.scene[entry.sceneIndex]
      const layer = scene && scene.layer[entry.layerIndex]
      if (!layer || !Array.isArray(layer.tileList)) return
      this.redoStack.push({ ...entry, tileList: layer.tileList.slice() })
      layer.tileList = entry.tileList.slice()
      this.layerIndex = entry.layerIndex
    },
    redo() {
      const entry = this.redoStack.pop()
      if (!entry) return
      const scene = this.scene[entry.sceneIndex]
      const layer = scene && scene.layer[entry.layerIndex]
      if (!layer || !Array.isArray(layer.tileList)) return
      this.undoStack.push({ ...entry, tileList: layer.tileList.slice() })
      layer.tileList = entry.tileList.slice()
      this.layerIndex = entry.layerIndex
    },
    zoomStep(direction) {
      this.zoom = Math.max(ZOOM_MIN, Math.min(ZOOM_MAX, Math.round((this.zoom + direction * 0.25) * 100) / 100))
    },
    onZoomStep(payload) {
      const direction = typeof payload === 'number' ? payload : payload.direction
      const next = Math.max(ZOOM_MIN, Math.min(ZOOM_MAX, Math.round((this.zoom + direction * 0.25) * 100) / 100))
      if (!payload || typeof payload !== 'object' || !Number.isFinite(payload.clientX)) {
        this.zoom = next
        return
      }
      this.zoomAtClient(payload.clientX, payload.clientY, next)
    },
    zoomAtClient(clientX, clientY, next) {
      const viewport = this.$refs.viewport
      if (!viewport) {
        this.zoom = next
        return
      }
      const rect = viewport.getBoundingClientRect()
      const x = clientX - rect.left
      const y = clientY - rect.top
      const contentX = (viewport.scrollLeft + x) / this.zoom
      const contentY = (viewport.scrollTop + y) / this.zoom
      this.zoom = next
      this.$nextTick(() => {
        viewport.scrollLeft = contentX * this.zoom - x
        viewport.scrollTop = contentY * this.zoom - y
      })
    },
    zoomFit() {
      const scene = this.currentScene
      const viewport = this.$refs.viewport
      if (!scene || !viewport) return
      const width = Math.max(1, scene.width * this.cellSize)
      const height = Math.max(1, scene.height * this.cellSize)
      const availableWidth = viewport.clientWidth - 32
      const availableHeight = viewport.clientHeight - 32
      if (availableWidth <= 0 || availableHeight <= 0) return
      const scale = Math.min(availableWidth / width, availableHeight / height)
      this.zoom = Math.max(ZOOM_MIN, Math.min(ZOOM_MAX, Math.floor(scale * 20) / 20))
    },
    onKeydown(event) {
      const tag = (document.activeElement && document.activeElement.tagName) || ''
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return
      const key = (event.key || '').toLowerCase()
      if (event.ctrlKey && key === 'z' && !event.shiftKey) {
        event.preventDefault()
        this.undo()
        return
      }
      if (event.ctrlKey && (key === 'y' || (event.shiftKey && key === 'z'))) {
        event.preventDefault()
        this.redo()
        return
      }
      const toolKeys = { b: 'brush', e: 'eraser', g: 'bucket', i: 'pipette' }
      if (toolKeys[key]) {
        this.tool = toolKeys[key]
        return
      }
      if (/^[1-5]$/.test(key)) {
        const index = Number(key) - 1
        if (index < this.layerCount) this.selectLayer(index)
        return
      }
      if (key === 'delete' || key === 'backspace') {
        event.preventDefault()
        this.clearSelectedCell()
        return
      }
      if (key.indexOf('arrow') === 0) {
        const scene = this.currentScene
        if (!scene) return
        event.preventDefault()
        const width = Math.max(1, scene.width)
        const total = width * scene.height
        let index = this.currentCellIndex
        if (key === 'arrowleft' && index % width > 0) index -= 1
        if (key === 'arrowright' && index % width < width - 1) index += 1
        if (key === 'arrowup' && index >= width) index -= width
        if (key === 'arrowdown' && index + width < total) index += width
        this.currentCellIndex = Math.max(0, Math.min(total - 1, index))
      }
    },
  },
}
</script>

<style scoped>
.scene-layout {
  position: absolute;
  inset: 0;
  display: grid;
  grid-template-columns: 260px minmax(0, 1fr) 300px;
  gap: 10px;
  padding: 10px;
  min-height: 0;
}

.panel {
  display: flex;
  flex-direction: column;
  gap: 8px;
  min-height: 0;
  padding: 12px;
  background: var(--bg-1);
  border: 1px solid var(--border);
  border-radius: var(--radius-lg);
  box-shadow: 0 2px 10px rgba(0, 0, 0, 0.22);
  overflow: hidden;
}

.panel-head {
  flex: 0 0 auto;
  color: var(--text-muted);
  font-size: 13px;
  font-weight: 600;
  letter-spacing: 0.02em;
}

.field-row {
  flex: 0 0 auto;
  display: flex;
  align-items: center;
  gap: 8px;
}

.field-row label {
  position: static;
  width: 64px;
  color: var(--text-muted);
  font-size: 13px;
  text-align: right;
  white-space: nowrap;
}

.field-input,
.num-input {
  position: static;
}

.field-input {
  flex: 1;
  min-width: 0;
}

.num-input {
  width: 80px;
}

.readonly {
  color: var(--text-dim);
  font-size: 12px;
  line-height: 1.5;
}

.layer-block {
  flex: 0 0 auto;
  display: flex;
  flex-direction: column;
  gap: 3px;
  margin-top: 2px;
  padding-top: 10px;
  border-top: 1px solid var(--border);
}

.layer-block-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  color: var(--text-muted);
  font-size: 13px;
}

.link-button {
  position: static;
  height: 22px;
  padding: 0 6px;
  background: transparent;
  border: 1px solid transparent;
  color: var(--accent);
  font-size: 12px;
}

.link-button:hover {
  background: var(--bg-3);
}

.layer-row {
  display: flex;
  align-items: center;
  gap: 8px;
  height: 26px;
  padding: 0 6px;
  border-radius: 6px;
  color: var(--text-muted);
  font-size: 13px;
  cursor: pointer;
  user-select: none;
}

.layer-row:hover {
  background: var(--bg-2);
}

.layer-row.active {
  background: var(--accent-soft);
  color: var(--accent-hover);
}

.layer-row.hidden .layer-name {
  color: var(--text-dim);
  text-decoration: line-through;
}

.eye-button {
  position: static;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 22px;
  height: 22px;
  padding: 0;
  background: transparent;
  border: 1px solid transparent;
}

.layer-name {
  flex: 1;
}

.layer-note {
  color: var(--text-dim);
  font-size: 11px;
}

.block-status {
  display: inline-flex;
  align-items: center;
  gap: 6px;
}

.block-chip {
  display: inline-block;
  flex: 0 0 auto;
  width: 16px;
  height: 16px;
  border: 1px solid var(--border);
  border-radius: 3px;
  background-repeat: no-repeat;
  image-rendering: pixelated;
}

.actions {
  flex: 0 0 auto;
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 6px;
}

.actions button {
  position: static;
  height: 26px;
  font-size: 13px;
}

.canvas-panel {
  gap: 8px;
}

.viewport {
  flex: 1 1 0;
  min-height: 0;
  overflow: auto;
  background: var(--bg-0);
  border: 1px solid var(--border);
  border-radius: 8px;
}

.stage {
  display: flex;
  min-width: 100%;
  min-height: 100%;
  width: max-content;
  padding: 16px;
}

.canvas-panel :deep(.canvas-wrap) {
  margin: auto;
}

.statusbar {
  flex: 0 0 22px;
  display: flex;
  align-items: center;
  gap: 16px;
  color: var(--text-dim);
  font-size: 12px;
  white-space: nowrap;
  overflow: hidden;
}

.status-item.warn {
  color: #e8a34a;
}

.side-panel {
  gap: 10px;
}

.tabs {
  flex: 0 0 auto;
  display: flex;
  gap: 4px;
  padding: 3px;
  background: var(--bg-0);
  border: 1px solid var(--border);
  border-radius: 8px;
}

.tab {
  position: static;
  flex: 1;
  height: 24px;
  font-size: 13px;
  background: transparent;
  border: 1px solid transparent;
  border-radius: 6px;
  color: var(--text-muted);
}

.tab:hover {
  background: var(--bg-3);
  color: var(--text);
}

.tab.active {
  background: var(--accent-soft);
  border-color: rgba(79, 140, 255, 0.35);
  color: var(--accent-hover);
}

.wide-button {
  position: static;
  height: 26px;
  font-size: 13px;
}

.palette-head {
  flex: 0 0 auto;
  display: flex;
  align-items: center;
  justify-content: space-between;
  color: var(--text-dim);
  font-size: 12px;
}

.palette-wrap {
  flex: 1 1 0;
  min-height: 0;
  overflow: auto;
}

.palette-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, 40px);
  gap: 6px;
}

.palette-tile {
  position: static;
  width: 40px;
  height: 40px;
  padding: 0;
  border: 1px solid var(--border);
  border-radius: 6px;
  background-repeat: no-repeat;
  image-rendering: pixelated;
}

.palette-tile:hover {
  border-color: var(--text-muted);
}

.palette-tile.active {
  border-color: var(--accent);
  box-shadow: 0 0 0 1px var(--accent);
}

.empty-state {
  position: absolute;
  inset: 0;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 12px;
  color: var(--text-muted);
  font-size: 14px;
}

.empty-state button {
  position: static;
  height: 28px;
  padding: 0 14px;
}

/* Teleport 到全局工具栏的内容 */
.divider {
  width: 1px;
  height: 18px;
  margin: 0 4px;
  background: var(--border);
}

.tool-group {
  display: flex;
  align-items: center;
  gap: 2px;
}

.tool-button {
  position: static;
  width: 30px;
  height: 26px;
  padding: 0;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  background: transparent;
  border: 1px solid transparent;
  border-radius: 6px;
  color: var(--text-muted);
  font-size: 13px;
}

.tool-button:hover:not(:disabled) {
  background: var(--bg-3);
  color: var(--text);
}

.tool-button.active {
  background: var(--accent-soft);
  border-color: rgba(79, 140, 255, 0.35);
  color: var(--accent-hover);
}

.tool-button:disabled {
  opacity: 0.35;
}

.layer-button {
  width: 24px;
  font-weight: 600;
}

.zoom-text {
  width: 46px;
  font-size: 12px;
}
</style>
