<template>
  <el-dialog top="30vh" :title="currentChangeListName" width="500px" @opened="$refs['changeLimitInput'].focus()">
    <el-row>
      <el-col></el-col>
    </el-row>
    <template #footer>
      <span>
        <el-button @click="handleCancel = false">取消</el-button>
        <el-button type="primary" @click="handleCancel">确定</el-button>
      </span>
    </template>
  </el-dialog>
</template>

<script>
export default {
  name: 'AssetsSelectDialog',
  props: {
    assetsType: {
      type: String,
      required: true,
      default() {
        return 'Graphic'
      },
    },
  },
}
</script>

<style lang="scss" scoped></style>
