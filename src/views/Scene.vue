<template>
  <div>
    <Box x="2px" w="250px" :h="innerH - 60 + 'px'">
      <SelectionList
        v-if="sceneTemplate !== null && sceneList !== null"
        name="data-class"
        :styleList="{ left: '2px', top: '6px', width: '242px', height: innerH - 124 + 'px' }"
        :list="sceneList"
        :max="maxScene"
        :active="currentSceneIndex"
        @onclick="onClickScene"
        @dblclick="onDblClickScene"
        @copy="onCopyScene"
        @paste="onPasteScene"
        @del="onDelScene"
        @selectUp="onSelectUpScene"
        @selectDown="onSelectDownScene"
      />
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
      currentSceneIndex: 0,
      currentX: 0,
      currentY: 0,
      sceneList: [{ label: 'A' }, { label: 'B' }, { label: 'C' }],
      sceneTemplate: {},
    }
  },
  computed: {
    currentScene() {
      return this.sceneList[this.currentSceneIndex]
    },
    currentCell() {
      return {}
    },
  },
  mounted() {
    this.maxScene = settings.MaxSceneQuantity
    this.loadData()
  },
  methods: {
    loadData() {},
    saveData() {},
    onClickScene(index, name) {
      this.currentSceneIndex = index
    },
    onDblClickScene(index, name) {},
    onCopyScene(index, name) {},
    onPasteScene(index, name) {},
    onDelScene(index, name) {},
    onSelectUpScene(index, name) {},
    onSelectDownScene(index, name) {},
  },
}
</script>

<style lang="scss" scoped></style>
