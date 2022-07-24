<template>
  <div>
    <el-container class="container">
      <el-aside><Menu active-index="/About"> </Menu></el-aside>
      <el-container>
        <el-main> About </el-main>
      </el-container>
    </el-container>
  </div>
</template>

<script>
import Menu from '@/layout/Menu.vue'
export default {
  name: 'About',
  components: { Menu },
  data() {
    return {}
  },
  methods: {},
}
</script>

<style lang="less" scoped>

</style>
