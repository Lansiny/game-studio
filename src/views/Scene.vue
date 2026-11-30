<template>
  <div v-if="scene !== null">
    <Box x="2px" w="250px" :h="this.innerH - 36 + 'px'" label="场景目录">
      <SelectionList
        name="data-class"
        :styleList="{ left: '3px', top: '8px', width: '242px', height: listHeight + 'px' }"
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
      <label :style="{ left: '4px', top: listHeight + 20 + 'px' }">{{ '名称' }}</label>
      <input
        v-model="currentScene.name"
        :style="{ left: '36px', top: listHeight + 14 + 'px', width: 204 + 'px' }"
        spellcheck="false"
        placeholder="&lt;请输入地图名称&gt;"
        title="建议不要超过14个全角字符."
      />
      <label :style="{ left: '18px', top: listHeight + 46 + 'px' }">{{ '宽（格）' }}</label>
      <input
        v-model="currentScene.width"
        :style="{ left: '74px', top: listHeight + 40 + 'px', width: '50px' }"
        type="number"
        :min="1"
        :max="maxSize"
        @mousewheel="handleInputNumberWheel"
        @change="handleChangeInputNumber"
      />
      <label :style="{ left: '134px', top: listHeight + 46 + 'px' }">{{ '高（格）' }}</label>
      <input
        v-model="currentScene.height"
        :style="{ left: '190px', top: listHeight + 40 + 'px', width: '50px' }"
        type="number"
        :min="1"
        :max="maxSize"
        @mousewheel="handleInputNumberWheel"
        @change="handleChangeInputNumber"
      />
    </Box>
    <Box x="256px" :w="designerW + 'px'" :h="this.innerH - 36 + 'px'" label="场景设计">
      <!-- 工具栏 -->
      <!-- 地图编辑 -->
      <div class="boundary" :style="{ width: designerW + 'px', height: this.innerH - 70 + 'px' }">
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
    </Box>
  </div>
</template>

<script>
import settings from '@/settings'
import SelectionList from '@/components/SelectionList.vue'
import Box from '@/components/Box.vue'
export default {
  name: 'Scene',
  components: { SelectionList, Box },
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
    this.cellSize = 48 // 暂时这么定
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
    listHeight() {
      return this.innerH - 480
    },
    designerW() {
      return this.innerW - 260
    },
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
.boundary {
  position: absolute;
  overflow: auto;
  padding: 0;
  margin: 0;
  top: 33px;
  border-top: 1px solid var(--color-box-border);
  background-color: var(--color-grey-dark4);
}

.grid {
  border: 2px solid rgba(255, 255, 255, 0);
  box-sizing: border-box;
  padding: 0;
  margin: 0;
  user-select: none;
}

.grid-active {
  border: 2px dashed var(--color-light);
}

.grid-hover:hover {
  border: 2px dashed rgba(0, 0, 0, 0.5);
}

.map {
  margin: 2px;
  position: absolute;
  background-color: var(--color-grey-light2);
  background-image: repeating-conic-gradient(var(--color-grey-light3) 0 25%, transparent 0 50%);
}
</style>
