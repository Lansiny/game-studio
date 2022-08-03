<template>
  <div>
    <el-container class="container">
      <el-aside><NavMenu active-index="/Tileset"></NavMenu></el-aside>
      <el-container>
        <el-main> Tileset </el-main>
      </el-container>
    </el-container>
  </div>
</template>

<script>
import NavMenu from '@/components/NavMenu.vue'
export default {
  name: 'Tileset',
  components: { NavMenu },
  data() {
    return {}
  },
  methods: {},
}
</script>

<style lang="scss" scoped>

</style>
