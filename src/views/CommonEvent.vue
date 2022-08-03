<template>
  <div>
    <el-container class="container">
      <el-aside><Menu active-index="/CommonEvent"></Menu></el-aside>
      <el-container>
        <el-main> CommonEvent </el-main>
      </el-container>
    </el-container>
  </div>
</template>

<script>
import Menu from '@/components/Menu.vue'
export default {
  name: 'CommonEvent',
  components: { Menu },
  data() {
    return {}
  },
  methods: {},
}
</script>

<style lang="scss" scoped></style>
