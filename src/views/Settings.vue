<template>
  <div>
    <el-container class="container">
      <el-aside><Menu active-index="/Settings"> </Menu></el-aside>
      <el-container>
        <el-main> Settings </el-main>
      </el-container>
    </el-container>
  </div>
</template>

<script>
import Menu from '@/layout/Menu.vue'
export default {
  name: 'Settings',
  components: { Menu },
  data() {
    return {}
  },
  methods: {},
}
</script>

<style lang="less" scoped>

</style>
