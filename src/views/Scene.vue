<template>
  <div>
    <Box x="2px" w="250px" :h="innerH - 60 + 'px'" :label="'场景目录'">
      <SelectionList
        v-if="sceneTemplate !== null && sceneList !== null"
        name="data-class"
        :styleList="{ left: '2px', top: '6px', width: '242px', height: innerH - 124 + 'px' }"
        :list="sceneList"
        :max="maxScene"
        :active="currentSceneIndex"
        @onclick="onClick"
        @dblclick="onDblClick"
        @cut="onCut"
        @copy="onCopy"
        @paste="onPaste"
        @clear="onClear"
        @del="onDel"
        @insert="onInsert"
        @selectUp="onSelectUp"
        @selectDown="onSelectDown"
        @moveUp="onMoveUp"
        @moveDown="onMoveDown"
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
      sceneList: [{ label: 'A' }, { label: 'B' }, { label: 'C' }],
      sceneTemplate: {},
    }
  },
  computed: {},
  mounted() {
    this.maxScene = settings.MaxSceneQuantity
    this.loadData()
  },
  methods: {
    loadData() {},
    saveData() {},
    onClick(index, name) {},
    onDblClick(index, name) {},
    onCut(index, name) {
      this.onCopy(index, name)
      this.onClear(index, name)
    },
    onCopy(index, name) {},
    onPaste(index, name) {},
    onClear(index, name) {},
    onDel(index, name) {},
    onInsert(index, name) {},
    onMoveUp(index, name) {},
    onMoveDown(index, name) {},
    onSelectUp(index, name) {},
    onSelectDown(index, name) {},
  },
}
</script>

<style lang="scss" scoped></style>
