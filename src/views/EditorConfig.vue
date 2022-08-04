<template>
  <el-container> EditorConfig </el-container>
</template>

<script>
export default {
  name: 'EditorConfig',
  data() {
    return {}
  },
  mounted() {
    this.$store.commit('setCurrentPage', this.$route.path)
  },
  methods: {},
}
</script>

<style lang="scss" scoped></style>
