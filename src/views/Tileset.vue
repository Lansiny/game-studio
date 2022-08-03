<template>
  <div>
    <el-container class="container">
      <el-aside><Menu active-index="/Tileset"></Menu></el-aside>
      <el-container>
        <el-main> Tileset </el-main>
      </el-container>
    </el-container>
  </div>
</template>

<script>
import Menu from '@/components/Menu.vue'
export default {
  name: 'Tileset',
  components: { Menu },
  data() {
    return {}
  },
  methods: {},
}
</script>

<style lang="scss" scoped>

</style>
