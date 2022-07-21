<template>
  <div>
    <el-container class="container">
      <el-aside><Menu active-index="/CommonEvent"> </Menu></el-aside>
      <el-container>
        <el-main> CommonEvent </el-main>
      </el-container>
    </el-container>
  </div>
</template>

<script>
import Menu from '@/layout/Menu.vue'
export default {
  name: 'CommonEvent',
  components: { Menu },
  data() {
    return {}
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
