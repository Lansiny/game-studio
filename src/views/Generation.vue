<template>
  <div>
    <el-container class="container">
      <el-aside><Menu active-index="/Generation"> </Menu></el-aside>
      <el-container>
        <el-main> Generation </el-main>
      </el-container>
    </el-container>
  </div>
</template>

<script>
import Menu from '@/layout/Menu.vue'
export default {
  name: 'Generation',
  components: { Menu },
  data() {
    return {}
  },
  methods: {},
}
</script>

<style lang="less" scoped>

</style>
