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

          <div class="section-title">画面</div>
          <div class="row">
            <label>分辨率</label>
            <div class="inline-inputs">
              <input v-model.number="config.width" class="num-input" type="number" min="320" max="3840" step="1" @change="clampAll" />
              <span class="times">×</span>
              <input v-model.number="config.height" class="num-input" type="number" min="240" max="2160" step="1" @change="clampAll" />
              <span class="hint">像素</span>
            </div>
          </div>
          <div class="row">
            <label>帧率</label>
            <div class="inline-inputs">
              <input v-model.number="config.maxFPS" class="num-input" type="number" min="1" max="240" step="1" @change="clampAll" />
              <span class="hint">上限</span>
              <input v-model.number="config.minFPS" class="num-input" type="number" min="1" max="240" step="1" @change="clampAll" />
              <span class="hint">下限</span>
            </div>
          </div>

          <div class="section-title">图块</div>
          <div class="row">
            <label>图块尺寸</label>
            <select v-model.number="config.tileWidth" class="select-input" @change="onTileChange">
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
          <div class="row">
            <label>移动速度</label>
            <div class="inline-inputs">
              <input v-model.number="config.moveSpeed" class="num-input" type="number" min="0.5" max="20" step="0.5" @change="clampAll" />
              <span class="hint">格 / 秒</span>
            </div>
          </div>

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
      this.config.width = Math.min(3840, Math.max(320, Math.round(number(this.config.width, 768))))
      this.config.height = Math.min(2160, Math.max(240, Math.round(number(this.config.height, 576))))
      this.config.maxFPS = Math.min(240, Math.max(1, Math.round(number(this.config.maxFPS, 60))))
      this.config.minFPS = Math.min(240, Math.max(1, Math.round(number(this.config.minFPS, 12))))
      if (this.config.minFPS > this.config.maxFPS) this.config.minFPS = this.config.maxFPS
      this.config.tileWidth = this.config.tileWidth === 32 ? 32 : 48
      this.config.tileHeight = this.config.tileWidth
      const scene = this.startScene
      const maxX = scene ? Math.max(0, scene.width - 1) : 0
      const maxY = scene ? Math.max(0, scene.height - 1) : 0
      this.config.startX = Math.min(maxX, Math.max(0, Math.round(number(this.config.startX, 0))))
      this.config.startY = Math.min(maxY, Math.max(0, Math.round(number(this.config.startY, 0))))
      this.config.moveSpeed = Math.min(20, Math.max(0.5, Math.round(number(this.config.moveSpeed, 4) * 2) / 2))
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

.num-input {
  width: 96px;
}

.select-input {
  min-width: 260px;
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
