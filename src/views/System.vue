<template>
  <div>
    <el-container class="container">
      <el-aside><Menu active-index="/System"> </Menu></el-aside>
      <el-container>
        <el-main> System </el-main>
      </el-container>
    </el-container>
  </div>
</template>

<script>
import Menu from '@/layout/Menu.vue'
export default {
  name: 'System',
  components: { Menu },
  data() {
    return {}
  },
  methods: {},
}
</script>

<style lang="less" scoped>

</style>
