<template>
  <div>
    <el-container class="container">
      <!-- <el-header height="40px">
          <Navbar></Navbar>
        </el-header> -->
      <el-container>
        <el-aside>
          <Asidebar></Asidebar>
        </el-aside>
        <el-container>
          <el-main>
            <slot></slot>
          </el-main>
        </el-container>
      </el-container>
    </el-container>
  </div>
</template>

<script>
import Navbar from '@/layout/Navbar.vue'
import Asidebar from '@/layout/Asidebar.vue'

export default {
  name: 'Main',
  components: {
    Navbar,
    Asidebar,
  },
}
</script>

<style lang="less" scoped>
.container {
  height: 100vh;
  .el-header {
    padding: 0;
    background-color: #eaedf1;
  }
  .el-aside {
    padding: 0;
    width: 215px;
    background-color: var(--el-menu-bg-color);
  }
  .el-main {
    padding: 0;
    background-color: #eaedf1;
  }
}
</style>
