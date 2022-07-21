<template>
  <div>
    <el-container class="container">
      <el-aside><Menu active-index="/Project"> </Menu></el-aside>
      <el-container>
        <el-main> Project </el-main>
      </el-container>
    </el-container>
  </div>
</template>

<script>
import Menu from '@/layout/Menu.vue'
// import project from '@/project'
// const fs = window.require('fs')
export default {
  name: 'Project',
  components: { Menu },
  data() {
    return {}
  },
  mounted() {
    // let database = fs.readFileSync(project.dataPath, 'utf-8')
    // console.log(database)
    // if (!dataList) {
    //   const database = JSON.parse(fs.readFileSync(project.dataPath, 'utf-8'))
    //   dataList = database.dataList
    // } else {
    //   dataList = JSON.parse(dataList)
    // }
    // this.dataList = dataList
  },
  methods: {},
}
</script>

<style lang="less" scoped>
.container {
  height: 100vh;
  .el-aside {
    padding: 0;
    width: 36px;
    background-color: var(--el-menu-bg-color);
  }
  .el-main {
    padding: 4px;
    // padding-left: 4px;
    height: 100vh;
    background-color: #eaedf1;
  }
  .el-footer {
    padding: 0 4px;
    margin-bottom: 4px;
    background-color: #eaedf1;
  }
}
</style>
