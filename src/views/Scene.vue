<template>
  <div v-if="scene !== null" class="scene-layout">
    <section class="panel">
      <div class="panel-head">{{ '场景目录' }}</div>
      <SelectionList
        name="data-class"
        :styleList="{ position: 'static', flex: '1 1 0', minHeight: '0' }"
        :list="scene"
        label="name"
        :max="maxScene"
        :active="currentSceneIndex"
        @onclick="onClickScene"
        @copy="onCopyScene"
        @paste="onPasteScene"
        @del="onDelScene"
        @selectUp="onSelectUpScene"
        @selectDown="onSelectDownScene"
      />
      <div class="field-row">
        <label>{{ '名称' }}</label>
        <input
          v-model="currentScene.name"
          class="field-input"
          spellcheck="false"
          placeholder="&lt;请输入地图名称&gt;"
          title="建议不要超过14个全角字符."
        />
      </div>
      <div class="field-row">
        <label class="w-70">{{ '宽（格）' }}</label>
        <input
          v-model="currentScene.width"
          class="num-input"
          type="number"
          :min="1"
          :max="maxSize"
          @mousewheel="handleInputNumberWheel"
          @change="handleChangeInputNumber"
        />
      </div>
      <div class="field-row">
        <label class="w-70">{{ '高（格）' }}</label>
        <input
          v-model="currentScene.height"
          class="num-input"
          type="number"
          :min="1"
          :max="maxSize"
          @mousewheel="handleInputNumberWheel"
          @change="handleChangeInputNumber"
        />
      </div>
    </section>

    <section class="panel scene-panel">
      <div class="panel-head">{{ '场景设计' }}</div>
      <!-- 地图编辑 -->
      <div class="boundary">
        <!-- 瓦片地图画布 -->
        <canvas
          class="map"
          :ref="'canvas'"
          :style="{
            width: currentScene.width * cellSize + 'px',
            height: currentScene.height * cellSize + 'px',
            'background-size': cellSize + 'px' + ' ' + cellSize + 'px',
          }"
        ></canvas>
        <!-- 选择框网格 -->
        <div
          v-if="currentLayer.tileList !== null"
          :style="{ position: 'absolute', display: 'inline-grid', 'grid-template-columns': getMapWidthCell(), margin: '2px' }"
        >
          <div
            v-for="(tile, index) in currentLayer.tileList"
            :key="'cell' + index"
            :class="{
              grid: true,
              'grid-active': getIsCellActive(index),
              'grid-hover': getIsCellHover(index),
            }"
            :style="{
              width: cellSize + 'px',
              height: cellSize + 'px',
              'background-size': cellSize + 'px' + ' ' + cellSize + 'px',
            }"
            @click="handleClickCell(index)"
          ></div>
        </div>

        <!-- 遮罩 -->
        <!-- 远景 -->
      </div>
    </section>
  </div>
</template>

<script>
import settings from '@/settings'
import SelectionList from '@/components/SelectionList.vue'
export default {
  name: 'Scene',
  components: { SelectionList },
  props: {
    innerH: {
      type: Number,
      required: true,
    },
    innerW: {
      type: Number,
      required: true,
    },
  },
  data() {
    return {
      maxScene: 0,
      maxSize: 0,
      currentSceneIndex: 0,
      currentLayerIndex: 0,
      currentCellIndex: 0,
      editMode: 'layer', // event事件,preview预览,layer图层
      cellSize: 32,
      scene: null,
      sceneTemplate: null,
      tmpScene: null,
      ctx: null,
      canvas: null,
      dataChanged: false,
      commitTimer: null,
    }
  },
  mounted() {
    this.cellSize = 48 // 暂固定 48×48，之后跟随「游戏基本设置」的图块尺寸
    this.maxSize = settings.MaxTileMapSize
    this.maxScene = settings.MaxSceneQuantity
    this.sceneTemplate = settings.sceneTemplate
    this.loadData()
    if (this.scene !== null) {
      let that = this
      that.$nextTick(function () {
        that.canvas = that.$refs.canvas
        that.ctx = that.canvas.getContext('2d')
      })
    }
    this.$options.unwatchData = this.$watch('scene', this.handleSceneChange, { deep: true })
  },
  beforeDestroy() {
    if (this.$options.unwatchData) this.$options.unwatchData()
    if (this.dataChanged) this.saveData()
  },
  computed: {
    currentScene() {
      return this.scene[this.currentSceneIndex]
    },
    currentLayer() {
      return this.currentScene.layer[this.currentLayerIndex]
    },
    currentCell() {
      return this.currentLayer.tileList[this.currentCellIndex]
    },
    currentX() {},
    currentY() {},
  },
  methods: {
    drawCell() {},
    drawOtherLayer(){

    },
    drawCurrentLayer(){

    },
    handleClickCell(index) {
      this.currentCellIndex = index
      if (this.editMode === 'layer') {
        this.drawCell()
      } else if (this.editMode === 'event') {

      }
    },
    getIsCellActive(index) {
      return this.currentCellIndex === index && this.editMode === 'event'
    },
    getIsCellHover(index) {
      return this.editMode === 'layer'
    },
    getMapWidthCell() {
      let str = ''
      for (let i = 0; i < this.currentScene.width; i++) {
        str += 'auto '
      }
      return str
    },
    onClickScene(index, name) {
      this.currentSceneIndex = index
    },
    onCopyScene(index, name) {
      this.tmpScene = JSON.stringify(this.currentScene)
    },
    onPasteScene(index, name) {
      const id = this.currentScene.id
      this.scene[this.currentSceneIndex] = JSON.parse(this.tmpScene)
      this.scene[this.currentSceneIndex].id = id
    },
    onDelScene(index, name) {
      if (this.scene.length > 1) {
        if (this.currentSceneIndex === this.scene.length - 1) {
          this.currentSceneIndex -= 1
        }
        this.scene.pop()
      }
    },
    onSelectUpScene(index, name) {
      if (this.currentSceneIndex > 0) {
        this.currentSceneIndex -= 1
      }
    },
    onSelectDownScene(index, name) {
      if (this.currentSceneIndex < this.scene.length - 1) {
        this.currentSceneIndex += 1
      }
    },
    handleInputNumberWheel(e) {
      e.preventDefault()
      const step = Number(e.target.step) || 1
      const min = Number(e.target.min) || -Infinity
      const max = Number(e.target.max) || Infinity
      if (e.target.value > min && e.deltaY > 0) {
        e.target.value = parseInt(e.target.value) - step
      }
      if (e.target.value < max && e.deltaY < 0) {
        e.target.value = parseInt(e.target.value) + step
      }
    },
    handleChangeInputNumber(e) {
      const min = Number(e.target.min) || -Infinity
      const max = Number(e.target.max) || Infinity
      if (e.target.value < min) {
        e.target.value = min
      }
      if (e.target.value > max) {
        e.target.value = max
      }
    },
    handleSceneChange() {
      this.dataChanged = true
      clearTimeout(this.commitTimer)
      this.commitTimer = setTimeout(() => this.saveData(), 200)
    },
    loadData() {
      this.scene = this.$store.getters.scene
    },
    saveData() {
      clearTimeout(this.commitTimer)
      this.commitTimer = null
      if (this.scene === null) return
      this.$store.commit('writeScene', this.scene)
      this.dataChanged = false
    },
  },
}
</script>

<style scoped>
.scene-layout {
  position: absolute;
  inset: 0;
  display: grid;
  grid-template-columns: 280px minmax(0, 1fr);
  gap: 10px;
  padding: 10px;
  min-height: 0;
}

.panel {
  display: flex;
  flex-direction: column;
  gap: 10px;
  min-height: 0;
  padding: 12px;
  background: var(--bg-1);
  border: 1px solid var(--border);
  border-radius: var(--radius-lg);
  box-shadow: 0 2px 10px rgba(0, 0, 0, 0.22);
  overflow: hidden;
}

.panel-head {
  color: var(--text-muted);
  font-size: 13px;
  font-weight: 600;
  letter-spacing: 0.02em;
}

.field-row {
  display: flex;
  align-items: center;
  gap: 8px;
}

.field-row label {
  position: static;
  width: 44px;
  color: var(--text-muted);
  font-size: 14px;
  text-align: right;
  white-space: nowrap;
}

.field-row label.w-70 {
  width: 70px;
}

.field-input {
  position: static;
  flex: 1;
  min-width: 0;
}

.num-input {
  position: static;
  width: 60px;
}

.boundary {
  position: relative;
  flex: 1 1 0;
  min-height: 0;
  overflow: auto;
  padding: 0;
  margin: 0;
  border: 1px solid var(--border);
  border-radius: var(--radius-md);
  background-color: var(--bg-2);
}

.grid {
  border: 2px solid rgba(255, 255, 255, 0);
  box-sizing: border-box;
  padding: 0;
  margin: 0;
  user-select: none;
}

.grid-active {
  border: 2px dashed var(--accent);
}

.grid-hover:hover {
  border: 2px dashed rgba(255, 255, 255, 0.22);
}

.map {
  position: absolute;
  margin: 2px;
  background-color: var(--bg-2);
  background-image: repeating-conic-gradient(var(--bg-3) 0 25%, transparent 0 50%);
}
</style>
