<template>
  <div v-if="scene !== null">
    <Box x="2px" w="250px" :h="this.innerH - 36 + 'px'" :label="$t('scene.list')">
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
      <label :style="{ left: '4px', top: listHeight + 20 + 'px' }">{{ $t('scene.name') }}</label>
      <input
        v-model="currentScene.name"
        :style="{ left: '36px', top: listHeight + 14 + 'px', width: 204 + 'px' }"
        spellcheck="false"
        :placeholder="$t('scene.emptyPlaceholder')"
        :title="$t('scene.nameTips')"
      />
      <!-- <label :style="{ left: '2px', top: listHeight + 46 + 'px' }">{{ $t('scene.size') }}</label> -->
      <label :style="{ left: '18px', top: listHeight + 46 + 'px' }">{{ $t('scene.width') }}</label>
      <input
        v-model="currentScene.width"
        :style="{ left: '74px', top: listHeight + 40 + 'px', width: '50px' }"
        type="number"
        :min="1"
        :max="200"
        @mousewheel="handleInputNumberWheel"
        @change="handleChangeInputNumber"
      />
      <label :style="{ left: '134px', top: listHeight + 46 + 'px' }">{{ $t('scene.height') }}</label>
      <input
        v-model="currentScene.height"
        :style="{ left: '190px', top: listHeight + 40 + 'px', width: '50px' }"
        type="number"
        :min="1"
        :max="200"
        @mousewheel="handleInputNumberWheel"
        @change="handleChangeInputNumber"
      />
    </Box>
    <Box x="256px" :w="designerW + 'px'" :h="this.innerH - 36 + 'px'" :label="$t('scene.design')"> </Box>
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
      currentSceneIndex: 0,
      currentCellX: 0,
      currentCellY: 0,
      scene: null,
      sceneTemplate: null,
      tmpScene: null,
    }
  },
  computed: {
    currentScene() {
      return this.scene[this.currentSceneIndex]
    },
    currentCell() {
      return {}
    },
    listHeight() {
      return this.innerH - 480
    },
    designerW() {
      return this.innerW - 260
    },
  },
  mounted() {
    this.maxScene = settings.MaxSceneQuantity
    this.sceneTemplate = settings.sceneTemplate
    this.loadData()
  },
  methods: {
    loadData() {
      this.scene = this.$store.getters.scene
    },
    saveData() {
      this.$store.commit('writeScene', this.scene)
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
      if (this.currentSceneIndex <= this.maxScene - 1) {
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
  },
}
</script>

<style scoped></style>
