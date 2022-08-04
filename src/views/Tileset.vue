<template>
  <el-container> Tileset </el-container>
</template>

<script>
export default {
  name: 'Tileset',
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
