<template>
  <div class="ts-layout">
    <!-- 元件集列表 -->
    <section class="panel">
      <div class="panel-head">元件集</div>
      <div class="field-row">
        <label>名称</label>
        <input
          class="field-input"
          :value="currentTileset ? currentTileset.name : ''"
          :disabled="!currentTileset"
          placeholder="&lt;空&gt;"
          spellcheck="false"
          @input="onNameInput"
        />
      </div>
      <SelectionList
        v-if="tilesetList !== null"
        name="tileset"
        label="name"
        :styleList="{ position: 'static', flex: '1 1 0', minHeight: '0' }"
        :list="tilesetList"
        :max="maxTileset"
        :active="currentIndex"
        @onclick="onClick"
        @selectUp="onSelectUp"
        @selectDown="onSelectDown"
      />
      <div class="actions">
        <button title="新建一个元件集" @click="onInsert">新建</button>
        <button title="复制当前元件集" @click="onCopy">复制</button>
        <button title="删除当前元件集" :disabled="!tilesetList || tilesetList.length <= 1" @click="onDelete">
          删除
        </button>
      </div>
    </section>

    <!-- 图集预览 -->
    <section class="panel">
      <div class="panel-head">
        图集预览
        <span class="meta">{{ previewMeta }}</span>
      </div>
      <div class="preview-toolbar">
        <button title="缩小" :disabled="!hasImage" @click="zoomOut">－</button>
        <span class="zoom-text">{{ zoomPercent }}</span>
        <button title="放大" :disabled="!hasImage" @click="zoomIn">＋</button>
        <button title="适应当前区域" :disabled="!hasImage" @click="zoomFit">适应</button>
        <span class="toolbar-divider"></span>
        <button title="重新读取图片" :disabled="!hasImage" @click="reloadImage">重新加载</button>
        <span class="toolbar-divider"></span>
        <button title="切分预览" :class="{ active: mode === 'split' }" @click="mode = 'split'">切分</button>
        <button
          title="通行度配置：左键拖拽涂全堵，右键拖拽涂全通"
          :class="{ active: mode === 'passability' }"
          :disabled="!hasImage"
          @click="mode = 'passability'"
        >
          通行度
        </button>
        <span class="toolbar-divider"></span>
        <span class="selection-text">已选 {{ selectedTile ? '#' + selectedTile : '—' }}</span>
      </div>
      <div ref="scroll" class="preview-scroll">
        <div v-if="!hasImage" class="preview-empty">{{ emptyText }}</div>
        <div v-else class="preview-stage" :style="stageStyle">
          <img
            :key="imageKey"
            ref="image"
            class="preview-img"
            :src="imageSrc"
            alt=""
            @load="onImageLoad"
            @error="onImageError"
          />
          <div class="grid-overlay">
            <div
              v-for="tile in gridTiles"
              :key="tile.index"
              class="grid-tile"
              :class="{ selected: selectedTile === tile.index + 1, blocked: mode === 'passability' && tile.mask > 0 }"
              :style="tile.style"
              @click="selectTile(tile.index + 1)"
              @mousedown.prevent="onTileDown($event, tile.index + 1)"
              @mouseenter="onTileEnter($event, tile.index + 1)"
              @contextmenu.prevent
            >
              <span class="grid-index">{{ tile.index + 1 }}</span>
              <template v-if="mode === 'passability'">
                <span v-if="tile.mask & 8" class="edge edge-up"></span>
                <span v-if="tile.mask & 1" class="edge edge-down"></span>
                <span v-if="tile.mask & 2" class="edge edge-left"></span>
                <span v-if="tile.mask & 4" class="edge edge-right"></span>
              </template>
            </div>
          </div>
        </div>
      </div>
    </section>

    <!-- 属性 -->
    <section class="panel">
      <div class="panel-head">属性</div>
      <template v-if="currentTileset">
        <div class="prop-row">
          <label>图片</label>
          <input class="field-input" :value="currentTileset.image" readonly placeholder="未选择" />
          <button class="btn-inline" @click="selectImage">选择</button>
        </div>
        <div class="prop-row">
          <label>类别</label>
          <select v-model.number="currentTileset.kind" class="kind-select" @change="onKindChange">
            <option :value="0">普通（B/C 物件）</option>
            <option :value="2">地面自动图块（A2）</option>
            <option :value="3">屋顶与外墙（A3）</option>
            <option :value="4">迷宫墙体（A4）</option>
          </select>
        </div>
        <div class="prop-row">
          <label>块尺寸</label>
          <span class="readonly-value">{{ currentTileset.tileWidth }} × {{ currentTileset.tileHeight }}</span>
        </div>
        <div class="prop-row">
          <label>边距</label>
          <input v-model.number="currentTileset.margin" class="num-input" type="number" min="0" @change="recalcLayout" />
        </div>
        <div class="prop-row">
          <label>间距</label>
          <input v-model.number="currentTileset.spacing" class="num-input" type="number" min="0" @change="recalcLayout" />
        </div>
        <div class="prop-row">
          <label>列数</label>
          <input v-model.number="currentTileset.columns" class="num-input" type="number" min="1" @change="recalcLayout" />
        </div>
        <div class="prop-row">
          <label>行数</label>
          <span class="readonly-value">{{ layout.rows }}（自动）</span>
        </div>
        <div class="prop-row">
          <label>{{ isAutotile ? '组数' : '块数' }}</label>
          <span class="readonly-value">
            {{ totalCount }}<template v-if="isAutotile">（每组 {{ groupSizeText }}）</template>
          </span>
        </div>
        <div class="prop-row">
          <label>引用</label>
          <span class="readonly-value">{{ usedByScenes }} 个场景</span>
        </div>
        <div class="passability-block">
          <div class="passability-head">
            <span>通行度</span>
            <span class="passability-value">{{ selectedPassabilityText }}</span>
          </div>
          <div class="dir-pad" :class="{ autotile: isAutotile }">
            <button class="dir dir-up" :class="{ blocked: isDirectionBlocked(8) }" title="上方" @click="toggleDirection(8)">
              ↑
            </button>
            <button class="dir dir-left" :class="{ blocked: isDirectionBlocked(2) }" title="左侧" @click="toggleDirection(2)">
              ←
            </button>
            <span class="dir-center" :style="selectedTileStyle"></span>
            <button class="dir dir-right" :class="{ blocked: isDirectionBlocked(4) }" title="右侧" @click="toggleDirection(4)">
              →
            </button>
            <button class="dir dir-down" :class="{ blocked: isDirectionBlocked(1) }" title="下方" @click="toggleDirection(1)">
              ↓
            </button>
          </div>
          <div class="passability-actions">
            <button @click="setSelectedPassability(0)">四面全通</button>
            <button @click="setSelectedPassability(15)">四面全堵</button>
          </div>
          <div class="hint-block">红边 = 该方向不能走；0 = 四面可走，15 = 四面全堵。切到「通行度」后可在预览里拖拽批量刷。</div>
        </div>
        <div v-if="fitWarning" class="hint-block warn">{{ fitWarning }}</div>
        <div class="hint-block">块尺寸暂固定 48×48，可选尺寸等「游戏基本设置」再做。</div>
        <div class="hint-block">{{ groupNote }}</div>
        <div class="hint-block">动画帧暂未开放；0 留给空的格子。</div>
      </template>
      <div v-else class="preview-empty">还没有元件集，点左侧「新建」。</div>
    </section>
  </div>
</template>

<script>
import settings from '@/settings'
import SelectionList from '@/components/SelectionList.vue'
import { groupLayout, groupOrigin, groupSize, isAutotileTileset } from '@/tileset/autotile'

const path = window.require('path')
const { ipcRenderer } = window.require('electron')

const DIRECTION_BITS = [8, 1, 2, 4]
const DIRECTION_NAMES = { 8: '上', 1: '下', 2: '左', 4: '右' }

export default {
  name: 'Tileset',
  components: { SelectionList },
  data() {
    return {
      tilesetList: null,
      tilesetTemplate: null,
      maxTileset: 0,
      currentIndex: 0,
      imageNaturalWidth: 0,
      imageNaturalHeight: 0,
      imageFailed: false,
      imageKey: 0,
      zoom: 1,
      selectedTile: 0,
      mode: 'split',
      painting: false,
      paintMask: 15,
      dataChanged: false,
      commitTimer: null,
    }
  },
  computed: {
    currentTileset() {
      if (!this.tilesetList || !this.tilesetList.length) return null
      return this.tilesetList[this.currentIndex] || null
    },
    imageSrc() {
      const tileset = this.currentTileset
      if (!tileset || !tileset.image) return ''
      const abs = path.join(this.$store.state.prefixPath, 'Assets', tileset.image)
      return 'file:///' + encodeURI(abs.replace(/\\/g, '/')).replace(/#/g, '%23')
    },
    hasImage() {
      return !!this.imageSrc && !this.imageFailed
    },
    layout() {
      const tileset = this.currentTileset
      const width = this.imageNaturalWidth
      const height = this.imageNaturalHeight
      if (!tileset || !width || !height) return { columns: 0, rows: 0 }
      const fit = this.fit()
      const columns = Math.min(Math.max(1, tileset.columns || fit.columns), Math.max(1, fit.columns))
      return { columns, rows: fit.rows }
    },
    isAutotile() {
      return isAutotileTileset(this.currentTileset)
    },
    totalCount() {
      const tileset = this.currentTileset
      if (!tileset) return 0
      if (isAutotileTileset(tileset)) return groupLayout(tileset).count
      return (this.layout.rows || 0) * (this.layout.columns || 0)
    },
    groupSizeText() {
      if (this.currentTileset && this.currentTileset.kind === 4) return '墙顶 2×3 / 墙侧 2×2'
      const size = groupSize(this.currentTileset)
      return size.columns + '×' + size.rows + ' 块'
    },
    groupNote() {
      if (this.currentTileset && this.currentTileset.kind === 3) {
        return 'A3 屋顶 / 外墙按 2×2 图块（96×96）为一组、编号从 1 开始；场景里画的是组编号，四边按 16 种墙面图案拼接。'
      }
      if (this.currentTileset && this.currentTileset.kind === 4) {
        return 'A4 迷宫墙按「墙顶 3 行 / 墙侧 2 行」交替分带，每带 2 图块宽为一组、编号从 1 开始；墙顶用地面图案、墙侧用墙面图案。'
      }
      return 'A2 自动图块按 2×3 图块为一组、编号从 1 开始，场景里画的是组编号，相邻同类自动拼接；普通元件按单块编号。'
    },
    gridTiles() {
      const tileset = this.currentTileset
      const layout = this.layout
      if (!tileset || !this.hasImage || !layout.columns || !layout.rows) return []
      const zoom = this.zoom
      if (isAutotileTileset(tileset)) {
        const groups = groupLayout(tileset)
        const tiles = []
        for (let row = 0; row < groups.rows; row++) {
          for (let column = 0; column < groups.columns; column++) {
            const number = row * groups.columns + column + 1
            const origin = groupOrigin(tileset, number)
            if (!origin) continue
            if (origin.x + origin.width > this.imageNaturalWidth) continue
            if (origin.y + origin.height > this.imageNaturalHeight) continue
            tiles.push({
              index: number - 1,
              mask: this.passabilityAt(number),
              style: {
                left: origin.x * zoom + 'px',
                top: origin.y * zoom + 'px',
                width: origin.width * zoom + 'px',
                height: origin.height * zoom + 'px',
              },
            })
          }
        }
        return tiles
      }
      const tiles = []
      for (let row = 0; row < layout.rows; row++) {
        for (let column = 0; column < layout.columns; column++) {
          tiles.push({
            index: row * layout.columns + column,
            mask: this.passabilityAt(row * layout.columns + column + 1),
            style: {
              left: (tileset.margin + column * (tileset.tileWidth + tileset.spacing)) * zoom + 'px',
              top: (tileset.margin + row * (tileset.tileHeight + tileset.spacing)) * zoom + 'px',
              width: tileset.tileWidth * zoom + 'px',
              height: tileset.tileHeight * zoom + 'px',
            },
          })
        }
      }
      return tiles
    },
    stageStyle() {
      return {
        width: this.imageNaturalWidth * this.zoom + 'px',
        height: this.imageNaturalHeight * this.zoom + 'px',
      }
    },
    previewMeta() {
      if (!this.currentTileset) return '无元件集'
      if (!this.currentTileset.image) return '未选择图片'
      if (this.imageFailed) return '图片加载失败'
      if (!this.imageNaturalWidth) return '读取中…'
      if (this.isAutotile) {
        const groups = groupLayout(this.currentTileset)
        return `${this.imageNaturalWidth}×${this.imageNaturalHeight} · ${groups.columns} 列 × ${groups.rows} 行 · ${groups.count} 组`
      }
      return `${this.imageNaturalWidth}×${this.imageNaturalHeight} · ${this.layout.columns} 列 × ${this.layout.rows} 行 · ${
        this.layout.columns * this.layout.rows
      } 块`
    },
    zoomPercent() {
      return Math.round(this.zoom * 100) + '%'
    },
    usedByScenes() {
      const scenes = this.$store.getters.scene || []
      return scenes.filter(scene => scene.tilesetId === this.currentIndex).length
    },
    fitWarning() {
      const tileset = this.currentTileset
      const layout = this.layout
      if (!tileset || !this.imageNaturalWidth || !this.imageNaturalHeight) return ''
      if (!layout.columns || !layout.rows) return '图片放不下一个完整的块，检查边距、间距和块尺寸。'
      const tileWidth = Math.max(1, Number(tileset.tileWidth) || 1)
      const tileHeight = Math.max(1, Number(tileset.tileHeight) || 1)
      const margin = Math.max(0, Number(tileset.margin) || 0)
      const spacing = Math.max(0, Number(tileset.spacing) || 0)
      const usedWidth = margin * 2 + layout.columns * tileWidth + Math.max(0, layout.columns - 1) * spacing
      const usedHeight = margin * 2 + layout.rows * tileHeight + Math.max(0, layout.rows - 1) * spacing
      const restWidth = this.imageNaturalWidth - usedWidth
      const restHeight = this.imageNaturalHeight - usedHeight
      if (restWidth <= 0 && restHeight <= 0) return ''
      const parts = []
      if (restWidth > 0) parts.push('右侧 ' + restWidth + 'px')
      if (restHeight > 0) parts.push('底部 ' + restHeight + 'px')
      return '图片有 ' + parts.join('、') + ' 没有切进块里，检查边距、间距和列数。'
    },
    selectedPassabilityMask() {
      return this.passabilityAt(this.selectedTile)
    },
    selectedPassabilityText() {
      if (!this.selectedTile) return '未选块'
      const mask = this.selectedPassabilityMask
      if (mask === 0) return '0 · 四向可走'
      if (mask === 15) return '15 · 四面全堵'
      const blocked = DIRECTION_BITS.filter(bit => mask & bit).map(bit => DIRECTION_NAMES[bit])
      const passable = DIRECTION_BITS.filter(bit => !(mask & bit)).map(bit => DIRECTION_NAMES[bit])
      return `${mask} · 阻挡${blocked.join('')}，可走${passable.join('')}`
    },
    selectedTileStyle() {
      const tileset = this.currentTileset
      if (!tileset || !tileset.image || !this.selectedTile || !this.imageNaturalWidth) return null
      if (isAutotileTileset(tileset)) {
        const origin = groupOrigin(tileset, this.selectedTile)
        if (!origin) return null
        const cell = 32
        const scale = cell / origin.width
        return {
          width: cell + 'px',
          height: Math.round(origin.height * scale) + 'px',
          backgroundImage: 'url("' + this.imageSrc + '")',
          backgroundSize: this.imageNaturalWidth * scale + 'px ' + this.imageNaturalHeight * scale + 'px',
          backgroundPosition: -origin.x * scale + 'px ' + -origin.y * scale + 'px',
        }
      }
      const cell = 34
      const tileWidth = Math.max(1, tileset.tileWidth || 48)
      const tileHeight = Math.max(1, tileset.tileHeight || 48)
      const columns = Math.max(1, tileset.columns || 1)
      const rows = Math.max(1, tileset.rows || 1)
      const margin = Math.max(0, tileset.margin || 0)
      const spacing = Math.max(0, tileset.spacing || 0)
      const scale = cell / tileWidth
      const sheetWidth = margin * 2 + columns * tileWidth + Math.max(0, columns - 1) * spacing
      const sheetHeight = margin * 2 + rows * tileHeight + Math.max(0, rows - 1) * spacing
      const index = this.selectedTile - 1
      const column = index % columns
      const row = Math.floor(index / columns)
      return {
        width: cell + 'px',
        height: cell + 'px',
        backgroundImage: 'url("' + this.imageSrc + '")',
        backgroundSize: sheetWidth * scale + 'px ' + sheetHeight * scale + 'px',
        backgroundPosition:
          -(margin + column * (tileWidth + spacing)) * scale + 'px ' + -(margin + row * (tileHeight + spacing)) * scale + 'px',
      }
    },
    emptyText() {
      if (!this.currentTileset) return '点左侧「新建」添加一个元件集。'
      if (!this.currentTileset.image) return '还没有选择图集图片，在右侧点「选择」。'
      return '图片读取失败，确认文件还在 Assets 下。'
    },
  },
  watch: {
    currentIndex() {
      this.resetImage()
    },
    mode() {
      this.painting = false
    },
  },
  mounted() {
    this.loadData()
    this.maxTileset = settings.MaxTilesetQuantity
    this.tilesetTemplate = settings.tilesetTemplate
    this.$options.unwatchData = this.$watch('tilesetList', this.handleDataChange, { deep: true })
    window.addEventListener('mouseup', this.stopPassabilityPaint)
  },
  beforeDestroy() {
    window.removeEventListener('mouseup', this.stopPassabilityPaint)
    if (this.$options.unwatchData) this.$options.unwatchData()
    if (this.dataChanged) this.saveData()
  },
  methods: {
    loadData() {
      this.tilesetList = this.$store.getters.tileset
    },
    saveData() {
      if (this.tilesetList === null) return
      clearTimeout(this.commitTimer)
      this.commitTimer = null
      this.dataChanged = false
      this.$store.commit('writeTileset', this.tilesetList)
    },
    handleDataChange() {
      this.dataChanged = true
      clearTimeout(this.commitTimer)
      this.commitTimer = setTimeout(() => this.saveData(), 200)
    },
    onNameInput(event) {
      if (this.currentTileset) this.currentTileset.name = event.target.value
    },
    onClick(index) {
      this.currentIndex = index
    },
    onSelectUp() {
      if (this.currentIndex > 0) this.currentIndex -= 1
    },
    onSelectDown() {
      if (this.tilesetList && this.currentIndex < this.tilesetList.length - 1) this.currentIndex += 1
    },
    renumber() {
      if (!this.tilesetList) return
      this.tilesetList.forEach((item, index) => {
        item.id = index
      })
    },
    onInsert() {
      if (!this.tilesetList || this.tilesetList.length >= this.maxTileset) return
      const at = this.tilesetList.length ? this.currentIndex + 1 : 0
      const created = JSON.parse(JSON.stringify(this.tilesetTemplate))
      const tileSize = Number(this.$store.getters.systemConfig.tileWidth) || 48
      created.tileWidth = tileSize === 32 ? 32 : 48
      created.tileHeight = created.tileWidth
      created.id = at
      this.tilesetList.splice(at, 0, created)
      this.renumber()
      this.currentIndex = at
      this.resetImage()
    },
    onCopy() {
      if (!this.tilesetList || this.tilesetList.length >= this.maxTileset || !this.currentTileset) return
      const at = this.currentIndex + 1
      const copied = JSON.parse(JSON.stringify(this.currentTileset))
      copied.id = at
      this.tilesetList.splice(at, 0, copied)
      this.renumber()
      this.currentIndex = at
      this.resetImage()
    },
    async onDelete() {
      if (!this.tilesetList || this.tilesetList.length <= 1 || !this.currentTileset) return
      const at = this.currentIndex
      const answer = await ipcRenderer.invoke('dialog:message', {
        type: 'warning',
        title: '删除元件集',
        message: `删除元件集「${this.currentTileset.name || '未命名'}」？`,
        detail: '引用它的场景会把元件集重置为第 0 个。',
        buttons: ['删除', '取消'],
        defaultId: 1,
        cancelId: 1,
        noLink: true,
      })
      if (answer !== 0) return
      const scenes = this.$store.getters.scene || []
      let changed = false
      for (const scene of scenes) {
        if (scene.tilesetId === at) {
          scene.tilesetId = 0
          changed = true
        } else if (scene.tilesetId > at) {
          scene.tilesetId -= 1
          changed = true
        }
      }
      if (changed) this.$store.commit('writeScene', scenes)
      this.tilesetList.splice(at, 1)
      this.renumber()
      this.currentIndex = Math.min(at, this.tilesetList.length - 1)
      this.resetImage()
    },
    resetImage() {
      this.imageNaturalWidth = 0
      this.imageNaturalHeight = 0
      this.imageFailed = false
      this.imageKey += 1
      this.selectedTile = 0
      this.painting = false
    },
    onKindChange() {
      const tileset = this.currentTileset
      if (!tileset) return
      if (!Number.isFinite(Number(tileset.kind))) tileset.kind = 0
      this.selectedTile = 0
      this.painting = false
      this.buildPassability()
    },
    selectTile(number) {
      const total = this.totalCount
      if (number < 1 || number > total) return
      this.selectedTile = number
    },
    passabilityAt(number) {
      const tileset = this.currentTileset
      if (!tileset || !Array.isArray(tileset.passability) || !number) return 0
      return tileset.passability[number - 1] || 0
    },
    setPassability(number, mask) {
      const tileset = this.currentTileset
      if (!tileset || !number) return
      const total = this.totalCount
      if (number < 1 || number > total) return
      if (!Array.isArray(tileset.passability)) tileset.passability = []
      while (tileset.passability.length < total) tileset.passability.push(0)
      tileset.passability[number - 1] = Number(mask) & 15
    },
    setSelectedPassability(mask) {
      this.setPassability(this.selectedTile, mask)
    },
    toggleDirection(bit) {
      this.setSelectedPassability(this.selectedPassabilityMask ^ bit)
    },
    isDirectionBlocked(bit) {
      return (this.selectedPassabilityMask & bit) !== 0
    },
    onTileDown(event, number) {
      if (this.mode !== 'passability') return
      this.selectTile(number)
      this.painting = true
      this.paintMask = event.button === 2 ? 0 : 15
      this.setPassability(number, this.paintMask)
    },
    onTileEnter(event, number) {
      if (this.mode !== 'passability' || !this.painting) return
      this.setPassability(number, event.buttons & 2 ? 0 : this.paintMask)
    },
    stopPassabilityPaint() {
      this.painting = false
    },
    fit() {
      const tileset = this.currentTileset
      const width = this.imageNaturalWidth
      const height = this.imageNaturalHeight
      if (!tileset || !width || !height) return { columns: 0, rows: 0 }
      const tileWidth = Math.max(1, Number(tileset.tileWidth) || 1)
      const tileHeight = Math.max(1, Number(tileset.tileHeight) || 1)
      const margin = Math.max(0, Number(tileset.margin) || 0)
      const spacing = Math.max(0, Number(tileset.spacing) || 0)
      return {
        columns: Math.max(0, Math.floor((width - margin * 2 + spacing) / (tileWidth + spacing))),
        rows: Math.max(0, Math.floor((height - margin * 2 + spacing) / (tileHeight + spacing))),
      }
    },
    recalcLayout() {
      const tileset = this.currentTileset
      if (!tileset) return
      tileset.margin = Math.max(0, Number(tileset.margin) || 0)
      tileset.spacing = Math.max(0, Number(tileset.spacing) || 0)
      if (!tileset.tileWidth) tileset.tileWidth = 48
      if (!tileset.tileHeight) tileset.tileHeight = 48
      const fit = this.fit()
      if (fit.columns > 0) {
        const columns = Number(tileset.columns) || fit.columns
        tileset.columns = Math.min(Math.max(1, columns), fit.columns)
        tileset.rows = fit.rows
      }
      this.buildPassability()
    },
    buildPassability() {
      const tileset = this.currentTileset
      if (!tileset) return
      const total = this.totalCount
      if (!Array.isArray(tileset.passability)) tileset.passability = []
      if (tileset.passability.length !== total) {
        const next = new Array(total).fill(0)
        for (let i = 0; i < Math.min(total, tileset.passability.length); i++) next[i] = tileset.passability[i]
        tileset.passability = next
      }
    },
    onImageLoad(event) {
      this.imageFailed = false
      this.imageNaturalWidth = event.target.naturalWidth
      this.imageNaturalHeight = event.target.naturalHeight
      this.recalcLayout()
      this.autoFitIfNeeded()
    },
    autoFitIfNeeded() {
      this.$nextTick(() => {
        const element = this.$refs.scroll
        if (!element || !this.imageNaturalWidth || !this.imageNaturalHeight) return
        const availableWidth = element.clientWidth - 32
        const availableHeight = element.clientHeight - 32
        if (availableWidth <= 0 || availableHeight <= 0) return
        if (this.imageNaturalWidth * this.zoom <= availableWidth) return
        const scale = Math.min(availableWidth / this.imageNaturalWidth, availableHeight / this.imageNaturalHeight)
        this.zoom = Math.max(0.25, Math.min(1, Math.floor(scale * 20) / 20))
      })
    },
    onImageError() {
      this.imageFailed = true
      this.imageNaturalWidth = 0
      this.imageNaturalHeight = 0
    },
    async selectImage() {
      if (!this.currentTileset) return
      const prefix = this.$store.state.prefixPath
      try {
        const picked = await ipcRenderer.invoke('dialog:open', {
          title: '选择图集图片',
          defaultPath: path.join(prefix, 'Assets', 'Graphic', 'Tilesets'),
          properties: ['openFile'],
          filters: [{ name: '图片', extensions: ['png', 'jpg', 'jpeg', 'webp'] }],
        })
        if (!picked || !picked.length) return
        const relative = path.relative(path.join(prefix, 'Assets'), picked[0])
        if (relative.startsWith('..') || path.isAbsolute(relative)) {
          await ipcRenderer.invoke('dialog:message', {
            type: 'warning',
            title: '选择图集图片',
            message: '请选择 Assets 目录下的图片。',
            buttons: ['确定'],
            noLink: true,
          })
          return
        }
        this.currentTileset.image = relative
        this.resetImage()
      } catch (err) {
        this.imageFailed = true
        console.error('选择图集图片失败：', err)
      }
    },
    reloadImage() {
      this.resetImage()
    },
    zoomIn() {
      this.zoom = Math.min(4, Math.round((this.zoom + 0.25) * 100) / 100)
    },
    zoomOut() {
      this.zoom = Math.max(0.25, Math.round((this.zoom - 0.25) * 100) / 100)
    },
    zoomFit() {
      if (!this.imageNaturalWidth || !this.imageNaturalHeight) return
      const element = this.$refs.scroll
      const width = element ? element.clientWidth - 24 : 700
      const height = element ? element.clientHeight - 24 : 500
      const scale = Math.min(width / this.imageNaturalWidth, height / this.imageNaturalHeight)
      this.zoom = Math.max(0.25, Math.min(4, Math.floor(scale * 20) / 20))
    },
  },
}
</script>

<style scoped>
.ts-layout {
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
  display: flex;
  align-items: baseline;
  justify-content: space-between;
  gap: 8px;
  color: var(--text-muted);
  font-size: 13px;
  font-weight: 600;
  letter-spacing: 0.02em;
}

.panel-head .meta {
  color: var(--text-dim);
  font-size: 12px;
  font-weight: 400;
}

.field-row {
  flex: 0 0 auto;
  display: flex;
  align-items: center;
  gap: 8px;
}

.field-row label {
  position: static;
  width: 36px;
  color: var(--text-muted);
  font-size: 14px;
  text-align: right;
}

.field-input {
  position: static;
  flex: 1;
  min-width: 0;
}

.actions {
  flex: 0 0 auto;
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 6px;
}

.actions button,
.preview-toolbar button,
.btn-inline {
  position: static;
}

.actions button {
  height: 26px;
  font-size: 13px;
}

.preview-toolbar {
  flex: 0 0 auto;
  display: flex;
  align-items: center;
  gap: 6px;
}

.preview-toolbar button {
  height: 24px;
  min-width: 28px;
  padding: 0 8px;
  font-size: 13px;
}

.zoom-text {
  min-width: 46px;
  color: var(--text-dim);
  font-size: 12px;
  text-align: center;
}

.toolbar-divider {
  width: 1px;
  height: 16px;
  margin: 0 2px;
  background: var(--border);
}

.preview-scroll {
  flex: 1 1 0;
  min-height: 0;
  overflow: auto;
  background: var(--bg-0);
  border: 1px solid var(--border);
  border-radius: 8px;
}

.preview-empty {
  padding: 24px;
  color: var(--text-dim);
  font-size: 13px;
  line-height: 1.7;
}

.preview-stage {
  position: relative;
  margin: 12px;
}

.preview-img {
  display: block;
  width: 100%;
  height: 100%;
  image-rendering: pixelated;
  user-select: none;
}

.grid-overlay {
  position: absolute;
  inset: 0;
  pointer-events: none;
}

.grid-tile {
  position: absolute;
  box-sizing: border-box;
  pointer-events: auto;
  cursor: pointer;
  border: 1px solid rgba(79, 140, 255, 0.5);
}

.grid-tile:hover {
  border-color: rgba(255, 255, 255, 0.9);
  background: rgba(255, 255, 255, 0.08);
}

.grid-tile.selected {
  border-color: var(--accent);
  background: rgba(79, 140, 255, 0.18);
  box-shadow: inset 0 0 0 1px var(--accent);
}

.grid-tile.blocked {
  background: rgba(232, 88, 88, 0.24);
  border-color: rgba(255, 130, 130, 0.75);
}

.grid-tile.blocked:hover {
  background: rgba(232, 88, 88, 0.34);
}

.edge {
  position: absolute;
  background: rgba(255, 120, 120, 0.95);
  pointer-events: none;
}

.edge-up {
  left: 0;
  right: 0;
  top: 0;
  height: 3px;
}

.edge-down {
  left: 0;
  right: 0;
  bottom: 0;
  height: 3px;
}

.edge-left {
  left: 0;
  top: 0;
  bottom: 0;
  width: 3px;
}

.edge-right {
  right: 0;
  top: 0;
  bottom: 0;
  width: 3px;
}

.preview-toolbar button.active {
  background: var(--accent-soft);
  border-color: rgba(79, 140, 255, 0.45);
  color: var(--accent-hover);
}

.passability-block {
  flex: 0 0 auto;
  display: flex;
  flex-direction: column;
  gap: 8px;
  margin-top: 2px;
  padding-top: 10px;
  border-top: 1px solid var(--border);
}

.passability-head {
  display: flex;
  align-items: baseline;
  justify-content: space-between;
  color: var(--text-muted);
  font-size: 13px;
}

.passability-value {
  color: var(--accent-hover);
  font-size: 12px;
}

.dir-pad {
  display: grid;
  grid-template-columns: 34px 34px 34px;
  grid-template-rows: 26px 34px 26px;
  gap: 4px;
  justify-content: center;
  align-items: center;
}

.dir {
  position: static;
  width: 34px;
  height: 26px;
  padding: 0;
  background: var(--bg-2);
  border: 1px solid var(--border);
  border-radius: 6px;
  color: var(--text-muted);
  font-size: 14px;
}

.dir:hover {
  border-color: var(--text-muted);
  color: var(--text);
}

.dir.blocked {
  background: rgba(232, 88, 88, 0.22);
  border-color: rgba(255, 130, 130, 0.7);
  color: #ffb3b3;
}

.dir-up {
  grid-column: 2;
  grid-row: 1;
}

.dir-left {
  grid-column: 1;
  grid-row: 2;
}

.dir-center {
  grid-column: 2;
  grid-row: 2;
  width: 34px;
  height: 34px;
  border: 1px solid var(--border);
  border-radius: 6px;
  background-repeat: no-repeat;
  image-rendering: pixelated;
}

.dir-right {
  grid-column: 3;
  grid-row: 2;
}

.dir-down {
  grid-column: 2;
  grid-row: 3;
}

.passability-actions {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 6px;
}

.passability-actions button {
  position: static;
  height: 26px;
  font-size: 13px;
}

.selection-text {
  color: var(--accent-hover);
  font-size: 12px;
}

.grid-index {
  position: absolute;
  top: 1px;
  left: 2px;
  padding: 0 3px;
  border-radius: 3px;
  background: rgba(0, 0, 0, 0.55);
  color: #cfd8e6;
  font-size: 10px;
  line-height: 14px;
}

.prop-row {
  flex: 0 0 auto;
  display: grid;
  grid-template-columns: 56px minmax(0, 1fr) auto;
  align-items: center;
  gap: 8px;
}

.prop-row label {
  position: static;
  color: var(--text-muted);
  font-size: 13px;
  text-align: right;
}

.prop-row input {
  position: static;
  height: 26px;
}

.num-input {
  width: 90px;
}

.kind-select {
  position: static;
  width: 100%;
  height: 26px;
}

.dir-pad.autotile {
  grid-template-rows: 26px 48px 26px;
}

.readonly-value {
  display: flex;
  align-items: center;
  color: var(--text-dim);
  font-size: 13px;
}

.btn-inline {
  height: 26px;
  padding: 0 10px;
  font-size: 13px;
}

.hint-block {
  color: var(--text-dim);
  font-size: 12px;
  line-height: 1.7;
}

.hint-block.warn {
  color: #e8a34a;
}
</style>
