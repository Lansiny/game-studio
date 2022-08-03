<template>
  <div>
    <el-container class="container">
      <el-aside><Menu active-index="/EditorConfig"></Menu></el-aside>
      <el-container>
        <el-main> EditorConfig </el-main>
      </el-container>
    </el-container>
  </div>
</template>

<script>
import Menu from '@/components/Menu.vue'
export default {
  name: 'EditorConfig',
  components: { Menu },
  data() {
    return {}
  },
  methods: {},
}
</script>

<style lang="scss" scoped></style>
