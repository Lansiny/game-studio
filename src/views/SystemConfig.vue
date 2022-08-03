<template>
  <div>
    <el-container class="container">
      <el-aside><NavMenu active-index="/SystemConfig"></NavMenu></el-aside>
      <el-container>
        <el-main> SystemConfig </el-main>
      </el-container>
    </el-container>
  </div>
</template>

<script>
import NavMenu from '@/components/NavMenu.vue'
export default {
  name: 'SystemConfig',
  components: { NavMenu },
  data() {
    return {}
  },
  methods: {},
}
</script>

<style lang="scss" scoped>

</style>
