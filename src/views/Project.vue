<template>
  <div>
    <el-container class="container">
      <el-aside><Menu active-index="/Project"> </Menu></el-aside>
      <el-container>
        <el-main>
          <!-- TODO: 新增 项目文件读取功能 -->
          <el-button @click="handleSelectFileBtn">打开工程</el-button>
        </el-main>
      </el-container>
    </el-container>
  </div>
</template>

<script>
import Menu from '@/layout/Menu.vue'
// const fs = window.require('fs')
const { dialog } = window.require('@electron/remote')

export default {
  name: 'Project',
  components: { Menu },
  data() {
    return {
      projectFilePath: '',
    }
  },
  mounted() {},
  methods: {
    handleSelectFileBtn() {
      const path = dialog.showOpenDialogSync({
        title: '请选择文件 game.project',
        defaultPath:'game.project',
        filters: [{ name: 'Project', extensions: ['project'] }],
      })[0]
      console.log(path)
    },
  },
}
</script>

<style lang="less" scoped></style>
