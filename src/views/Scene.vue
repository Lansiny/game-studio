<template>
  <div>
    <el-container class="container">
      <el-aside><Menu active-index="/Scene"> </Menu></el-aside>
      <el-container>
        <el-main> Scene </el-main>
      </el-container>
    </el-container>
  </div>
</template>

<script>
import Menu from '@/layout/Menu.vue'
export default {
  name: 'Scene',
  components: { Menu },
  data() {
    return {}
  },
  methods: {},
}
</script>

<style lang="less" scoped>

</style>
