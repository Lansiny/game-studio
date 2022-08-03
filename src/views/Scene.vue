<template>
  <div>
    <el-container class="container">
      <el-aside><NavMenu active-index="/Scene"></NavMenu></el-aside>
      <el-container>
        <el-main> Scene </el-main>
      </el-container>
    </el-container>
  </div>
</template>

<script>
import NavMenu from '@/components/NavMenu.vue'
export default {
  name: 'Scene',
  components: { NavMenu },
  data() {
    return {}
  },
  methods: {},
}
</script>

<style lang="scss" scoped>

</style>
