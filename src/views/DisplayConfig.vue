<template>
  <div>
    <el-container class="container">
      <el-aside><Menu active-index="/DisplayConfig"></Menu></el-aside>
      <el-container>
        <el-main> DisplayConfig </el-main>
      </el-container>
    </el-container>
  </div>
</template>

<script>
import Menu from '@/components/Menu.vue'
export default {
  name: 'DisplayConfig',
  components: { Menu },
  data() {
    return {}
  },
  methods: {},
}
</script>

<style lang="scss" scoped>

</style>
