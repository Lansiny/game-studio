<template>
  <!-- <el-dialog
    v-model="isShowcChangeLimit"
    top="30vh"
    width="500px"
    :title="currentChangeListName"
    append-to-body
    @opened="$refs['changeLimitInput'].focus()"
  >
    数量上限
    <el-input-number
      ref="changeLimitInput"
      v-model="newLimit"
      :min="1"
      :max="currentChangeListName === '类型' ? 1000 : currentChangeListName === '属性' ? 100 : 10000"
      value-on-clear="min"
      :style="{ width: '150px' }"
      controls-position="right"
      :disabled="dataList[currentType].namingType === 'Quote'"
      @keyup.enter="saveChangeLimit"
    />
    <template #footer>
      <button @click="isShowcChangeLimit = false">取消</button>
      <button @click="saveChangeLimit">确定</button>
    </template>
  </el-dialog> -->
</template>

<script>
export default {
  name: 'DialogChangeLimit',
  props: {},
  data() {
    return {}
  },
  computed: {},
  methods: {},
}
</script>

<style lang="scss" scoped>
.el-row {
  height: 57vh;
  // border: 1px solid #b9c2d0;
}
</style>
