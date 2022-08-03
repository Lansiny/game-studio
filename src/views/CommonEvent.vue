<template>
  <div>
    <el-container class="container">
      <el-aside><NavMenu active-index="/CommonEvent"></NavMenu></el-aside>
      <el-container>
        <el-main> CommonEvent </el-main>
      </el-container>
    </el-container>
  </div>
</template>

<script>
import NavMenu from '@/components/NavMenu.vue'
export default {
  name: 'CommonEvent',
  components: { NavMenu },
  data() {
    return {}
  },
  methods: {},
}
</script>

<style lang="scss" scoped></style>
