<template>
  <div class="settings-layout">
    <section class="panel">
      <div class="panel-head">
        游戏基本设置
        <span class="meta">SystemConfig.json</span>
      </div>
      <div class="settings-scroll">
        <template v-if="config">
          <div class="section-title">基本信息</div>
          <div class="row">
            <label>游戏标题</label>
            <input v-model="config.gameTitle" class="text-input" maxlength="60" spellcheck="false" placeholder="未命名游戏" />
            <span class="hint">同时用于窗口标题</span>
          </div>
          <div class="row">
            <label>游戏版本</label>
            <input v-model="config.gameVersion" class="text-input version-input" maxlength="24" spellcheck="false" placeholder="0.1.0" />
            <span class="hint">显示用，建议语义化版本号</span>
          </div>

          <div class="section-title">画面</div>
          <div class="dual-row">
            <div class="field">
              <label>分辨率</label>
              <select class="select-input" :value="resolutionKey" @change="onResolutionChange">
                <option v-for="option in resolutionOptions" :key="option.key" :value="option.key">
                  {{ option.label }}
                </option>
              </select>
            </div>
            <div class="field">
              <label>帧率</label>
              <select v-model.number="config.fps" class="select-input short-select">
                <option :value="60">60 FPS</option>
                <option :value="30">30 FPS</option>
              </select>
            </div>
          </div>

          <div class="section-title">图块</div>
          <div class="row">
            <label>图块尺寸</label>
            <select v-model.number="config.tileWidth" class="select-input short-select" @change="onTileChange">
              <option :value="32">32 × 32</option>
              <option :value="48">48 × 48</option>
            </select>
            <span class="hint">只支持 32 / 48；场景画布按这个格子尺寸渲染，新元件集也用它</span>
          </div>

          <div class="section-title">起始位置</div>
          <div class="row">
            <label>场景</label>
            <select v-model.number="config.startSceneId" class="select-input" @change="onSceneChange">
              <option v-if="!scenes.length" :value="0">还没有场景</option>
              <option v-for="(scene, index) in scenes" :key="'start-scene-' + index" :value="index">
                {{ index }} · {{ scene.name || '未命名' }}（{{ scene.width }} × {{ scene.height }}）
              </option>
            </select>
          </div>
          <div class="row">
            <label>坐标</label>
            <div class="inline-inputs">
              <input v-model.number="config.startX" class="num-input" type="number" min="0" step="1" @change="clampAll" />
              <span class="times">,</span>
              <input v-model.number="config.startY" class="num-input" type="number" min="0" step="1" @change="clampAll" />
              <span class="hint">{{ startHint }}</span>
            </div>
          </div>

          <div class="section-title">玩家角色</div>
          <div class="row">
            <label>数据类</label>
            <select v-model.number="config.playerClass" class="select-input" @change="onPlayerClassChange">
              <option v-if="!gameDB.length" :value="0">游戏数据库为空</option>
              <option v-for="(dataClass, index) in gameDB" :key="'player-class-' + index" :value="index">
                {{ index }} · {{ dataClass.label || '未命名' }}（{{ (dataClass.itemList || []).length }} 项）
              </option>
            </select>
          </div>
          <div class="row">
            <label>角色</label>
            <select v-model.number="config.playerItem" class="select-input">
              <option v-if="!playerItems.length" :value="0">该数据类没有数据项</option>
              <option v-for="(item, index) in playerItems" :key="'player-item-' + index" :value="index">
                {{ index }} · {{ item.label || '未命名' }}
              </option>
            </select>
          </div>

          <div class="section-title">移动</div>
          <div class="dual-row">
            <div class="field">
              <label>玩家步幅</label>
              <select v-model.number="config.playerStep" class="select-input short-select">
                <option :value="1">一格</option>
                <option :value="0.5">半格</option>
              </select>
            </div>
            <div class="field">
              <label>事件步幅</label>
              <select v-model.number="config.eventStep" class="select-input short-select">
                <option :value="1">一格</option>
                <option :value="0.5">半格</option>
              </select>
            </div>
          </div>
          <div class="dual-row">
            <div class="field">
              <label>玩家默认速度</label>
              <select v-model.number="config.playerSpeedLevel" class="select-input" :disabled="!speedOptions.length">
                <option v-if="!speedOptions.length" :value="2">系统数据库缺少「移动速度」类</option>
                <option v-for="option in speedOptions" :key="'player-speed-' + option.value" :value="option.value">
                  {{ option.label }}
                </option>
              </select>
            </div>
            <div class="field">
              <label>事件默认速度</label>
              <select v-model.number="config.eventSpeedLevel" class="select-input" :disabled="!speedOptions.length">
                <option v-if="!speedOptions.length" :value="2">系统数据库缺少「移动速度」类</option>
                <option v-for="option in speedOptions" :key="'event-speed-' + option.value" :value="option.value">
                  {{ option.label }}
                </option>
              </select>
            </div>
          </div>
          <div class="hint-block">
            速度档位定义在系统数据库的「移动速度」类里（六个数据项），事件编辑器之后按这六档选；这里只设默认档位。
            <template v-if="!speedOptions.length">当前项目没有这个类，先在系统数据库里新建。</template>
          </div>

          <div class="section-title">字体</div>
          <div class="font-row">
            <div class="field">
              <label>主字体</label>
              <input v-model="config.fontFamilies[0]" class="text-input font-input" maxlength="40" spellcheck="false" />
            </div>
            <div v-for="index in 3" :key="'font-' + index" class="field">
              <label>备用 {{ index }}</label>
              <input v-model="config.fontFamilies[index]" class="text-input font-input" maxlength="40" spellcheck="false" />
            </div>
          </div>
          <div class="hint-block">按顺序回退：主字体优先，找不到时依次用备用 1–3。</div>

          <div class="section-title">画面预览</div>
          <div class="preview-stage">
            <div class="preview-screen" :style="previewStyle">
              <span>{{ config.width }} × {{ config.height }} · {{ gridText }}</span>
            </div>
          </div>

          <div class="hint-block">
            更改会自动暂存（200ms），用工具栏「全部保存」或 Ctrl+S 落盘。图块尺寸改动后，已有元件集仍按各自记录的单块尺寸切图。
          </div>
        </template>
        <div v-else class="empty-tip">还没有打开项目。</div>
      </div>
    </section>
  </div>
</template>

<script>
const RESOLUTIONS = [
  { width: 640, height: 480, label: '640 × 480（4:3）' },
  { width: 768, height: 576, label: '768 × 576（4:3）' },
  { width: 800, height: 600, label: '800 × 600（4:3）' },
  { width: 1024, height: 768, label: '1024 × 768（4:3）' },
  { width: 1280, height: 720, label: '1280 × 720（16:9）' },
  { width: 1280, height: 960, label: '1280 × 960（4:3）' },
  { width: 1920, height: 1080, label: '1920 × 1080（16:9）' },
]

export default {
  name: 'Settings',
  data() {
    return {
      config: null,
      dataChanged: false,
      commitTimer: null,
    }
  },
  computed: {
    scenes() {
      return this.$store.getters.scene || []
    },
    gameDB() {
      return this.$store.getters.gameDB || []
    },
    systemDB() {
      return this.$store.getters.systemDB || []
    },
    playerItems() {
      if (!this.config) return []
      const dataClass = this.gameDB[this.config.playerClass]
      return dataClass && Array.isArray(dataClass.itemList) ? dataClass.itemList : []
    },
    startScene() {
      if (!this.config) return null
      return this.scenes[this.config.startSceneId] || null
    },
    startHint() {
      const scene = this.startScene
      if (!scene) return '还没有场景'
      const x = Math.min(Math.max(0, this.config.startX || 0), Math.max(0, scene.width - 1))
      const y = Math.min(Math.max(0, this.config.startY || 0), Math.max(0, scene.height - 1))
      return `有效范围 0..${Math.max(0, scene.width - 1)}, 0..${Math.max(0, scene.height - 1)}（当前 ${x}, ${y}）`
    },
    resolutionKey() {
      if (!this.config) return ''
      return `${this.config.width}x${this.config.height}`
    },
    resolutionOptions() {
      const options = RESOLUTIONS.map(option => ({
        key: `${option.width}x${option.height}`,
        label: option.label,
        width: option.width,
        height: option.height,
      }))
      if (this.config && !options.some(option => option.key === this.resolutionKey)) {
        options.push({
          key: this.resolutionKey,
          label: `当前 ${this.config.width} × ${this.config.height}`,
          width: this.config.width,
          height: this.config.height,
        })
      }
      return options
    },
    speedClass() {
      return this.systemDB.find(dataClass => (dataClass.label || '').trim() === '移动速度') || null
    },
    speedOptions() {
      const dataClass = this.speedClass
      if (!dataClass || !Array.isArray(dataClass.itemList)) return []
      const attrs = Array.isArray(dataClass.attr) ? dataClass.attr : []
      const speedAttr = attrs.find(attr => attr.type === 1) || attrs[0]
      return dataClass.itemList.map((item, index) => {
        const value = item && item.value && speedAttr ? item.value[speedAttr.id] : undefined
        const speed = value === undefined || value === null || value === '' ? '—' : value
        return {
          value: index,
          label: `${item.label || '档位 ' + (index + 1)} · ${speed} 格/秒`,
        }
      })
    },
    previewScale() {
      if (!this.config) return 1
      const width = Math.max(320, Number(this.config.width) || 768)
      const height = Math.max(240, Number(this.config.height) || 576)
      return Math.min(360 / width, 220 / height, 1)
    },
    previewStyle() {
      if (!this.config) return {}
      const scale = this.previewScale
      const tileWidth = Math.max(1, Number(this.config.tileWidth) || 48)
      const tileHeight = Math.max(1, Number(this.config.tileHeight) || 48)
      return {
        width: this.config.width * scale + 'px',
        height: this.config.height * scale + 'px',
        backgroundSize: `${tileWidth * scale}px ${tileHeight * scale}px`,
      }
    },
    gridText() {
      if (!this.config) return ''
      const tileWidth = Math.max(1, Number(this.config.tileWidth) || 48)
      const tileHeight = Math.max(1, Number(this.config.tileHeight) || 48)
      return `${Math.floor(this.config.width / tileWidth)} × ${Math.floor(this.config.height / tileHeight)} 格`
    },
  },
  mounted() {
    this.loadData()
    this.$options.unwatchConfig = this.$watch('config', this.onConfigChange, { deep: true })
  },
  beforeDestroy() {
    if (this.$options.unwatchConfig) this.$options.unwatchConfig()
    clearTimeout(this.commitTimer)
    if (this.dataChanged && this.config) {
      this.clampAll()
      this.commit()
    }
  },
  methods: {
    loadData() {
      this.config = JSON.parse(JSON.stringify(this.$store.getters.systemConfig))
      if (!Array.isArray(this.config.fontFamilies)) this.config.fontFamilies = ['', '', '', '']
      while (this.config.fontFamilies.length < 4) this.config.fontFamilies.push('')
    },
    onConfigChange() {
      this.dataChanged = true
      clearTimeout(this.commitTimer)
      this.commitTimer = setTimeout(() => this.commit(), 200)
    },
    commit() {
      clearTimeout(this.commitTimer)
      this.commitTimer = null
      this.dataChanged = false
      if (!this.config) return
      this.$store.commit('writeSystemConfig', this.config)
    },
    saveData() {
      if (!this.config) return
      this.clampAll()
      this.commit()
    },
    clampAll() {
      if (!this.config) return
      const number = (value, fallback) => {
        const parsed = Number(value)
        return Number.isFinite(parsed) ? parsed : fallback
      }
      this.config.fps = number(this.config.fps, 60) === 30 ? 30 : 60
      this.config.tileWidth = this.config.tileWidth === 32 ? 32 : 48
      this.config.tileHeight = this.config.tileWidth
      this.config.playerStep = number(this.config.playerStep, 1) === 0.5 ? 0.5 : 1
      this.config.eventStep = number(this.config.eventStep, 1) === 0.5 ? 0.5 : 1
      const clampLevel = value => Math.min(5, Math.max(0, Math.round(number(value, 2))))
      this.config.playerSpeedLevel = clampLevel(this.config.playerSpeedLevel)
      this.config.eventSpeedLevel = clampLevel(this.config.eventSpeedLevel)
      this.config.gameVersion = String(this.config.gameVersion || '').trim()
      if (!Array.isArray(this.config.fontFamilies)) this.config.fontFamilies = []
      while (this.config.fontFamilies.length < 4) this.config.fontFamilies.push('')
      this.config.fontFamilies = this.config.fontFamilies.slice(0, 4).map(value => String(value || '').trim())
      const scene = this.startScene
      const maxX = scene ? Math.max(0, scene.width - 1) : 0
      const maxY = scene ? Math.max(0, scene.height - 1) : 0
      this.config.startX = Math.min(maxX, Math.max(0, Math.round(number(this.config.startX, 0))))
      this.config.startY = Math.min(maxY, Math.max(0, Math.round(number(this.config.startY, 0))))
    },
    onResolutionChange(event) {
      if (!this.config) return
      const [width, height] = String(event.target.value).split('x').map(Number)
      if (!Number.isFinite(width) || !Number.isFinite(height)) return
      this.config.width = width
      this.config.height = height
    },
    onTileChange() {
      if (!this.config) return
      this.config.tileWidth = this.config.tileWidth === 32 ? 32 : 48
      this.config.tileHeight = this.config.tileWidth
    },
    onSceneChange() {
      if (!this.config) return
      const scene = this.startScene
      if (!scene) return
      this.config.startX = Math.min(this.config.startX || 0, Math.max(0, scene.width - 1))
      this.config.startY = Math.min(this.config.startY || 0, Math.max(0, scene.height - 1))
    },
    onPlayerClassChange() {
      if (!this.config) return
      const items = this.playerItems
      if (!items.length) this.config.playerItem = 0
      else if (this.config.playerItem >= items.length) this.config.playerItem = 0
    },
  },
}
</script>

<style scoped>
.settings-layout {
  position: absolute;
  inset: 0;
  display: flex;
  justify-content: center;
  padding: 14px;
  overflow: hidden;
}

.panel {
  display: flex;
  flex-direction: column;
  gap: 10px;
  width: min(900px, 100%);
  min-height: 0;
  padding: 14px 16px;
  background: var(--bg-1);
  border: 1px solid var(--border);
  border-radius: var(--radius-lg);
  box-shadow: 0 2px 10px rgba(0, 0, 0, 0.22);
}

.panel-head {
  display: flex;
  align-items: baseline;
  justify-content: space-between;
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

.settings-scroll {
  flex: 1 1 0;
  min-height: 0;
  overflow: auto;
  padding-right: 6px;
}

.section-title {
  margin: 14px 0 8px;
  padding-top: 10px;
  border-top: 1px solid var(--border);
  color: var(--text);
  font-size: 13px;
  font-weight: 600;
}

.section-title:first-child {
  margin-top: 0;
  padding-top: 0;
  border-top: 0;
}

.row {
  display: grid;
  grid-template-columns: 88px auto 1fr;
  align-items: center;
  gap: 10px;
  margin-bottom: 8px;
}

.row label {
  position: static;
  color: var(--text-muted);
  font-size: 13px;
  text-align: right;
}

.dual-row {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 10px 16px;
  margin-bottom: 8px;
}

.field {
  display: grid;
  grid-template-columns: 88px minmax(0, 1fr);
  align-items: center;
  gap: 10px;
}

.field label {
  position: static;
  color: var(--text-muted);
  font-size: 13px;
  text-align: right;
}

.text-input,
.num-input,
.select-input {
  position: static;
  height: 28px;
  padding: 0 8px;
  color: var(--text);
  background: var(--bg-0);
  border: 1px solid var(--border);
  border-radius: 6px;
}

.text-input {
  width: 320px;
}

.version-input {
  width: 140px;
}

.num-input {
  width: 96px;
}

.select-input {
  min-width: 260px;
}

.short-select {
  min-width: 0;
  width: 180px;
}

.inline-inputs {
  display: flex;
  align-items: center;
  gap: 6px;
}

.times {
  color: var(--text-dim);
}

.hint {
  color: var(--text-dim);
  font-size: 12px;
}

.font-row {
  display: grid;
  grid-template-columns: repeat(4, minmax(0, 1fr));
  gap: 10px;
}

.font-row .field {
  grid-template-columns: 1fr;
  gap: 4px;
}

.font-row .field label {
  text-align: left;
}

.font-input {
  width: 100%;
}

.preview-stage {
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 10px;
  background: var(--bg-0);
  border: 1px solid var(--border);
  border-radius: 8px;
}

.preview-screen {
  display: flex;
  align-items: center;
  justify-content: center;
  background-color: #141821;
  background-image: linear-gradient(to right, rgba(79, 140, 255, 0.22) 1px, transparent 1px),
    linear-gradient(to bottom, rgba(79, 140, 255, 0.22) 1px, transparent 1px);
  border: 1px solid rgba(79, 140, 255, 0.45);
  color: var(--text-dim);
  font-size: 12px;
  white-space: nowrap;
}

.hint-block {
  margin-top: 12px;
  color: var(--text-dim);
  font-size: 12px;
  line-height: 1.7;
}

.empty-tip {
  padding: 24px;
  color: var(--text-dim);
  font-size: 13px;
}
</style>
