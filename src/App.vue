<template>
  <div id="app">
    <el-container class="container">
      <el-aside><NavMenu /></el-aside>
      <router-view />
    </el-container>
  </div>
</template>

<script>
import NavMenu from '@/layout/NavMenu.vue'
export default {
  name: 'App',
  components: { NavMenu },
}
</script>

<style lang="scss" scoped>
.container {
  height: 100vh;
}
</style>
