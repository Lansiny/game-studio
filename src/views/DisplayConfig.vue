<template>
  <div>
    <el-container class="container">
      <el-aside><NavMenu active-index="/DisplayConfig"></NavMenu></el-aside>
      <el-container>
        <el-main> DisplayConfig </el-main>
      </el-container>
    </el-container>
  </div>
</template>

<script>
import NavMenu from '@/components/NavMenu.vue'
export default {
  name: 'DisplayConfig',
  components: { NavMenu },
  data() {
    return {}
  },
  methods: {},
}
</script>

<style lang="scss" scoped>

</style>
