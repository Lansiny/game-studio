<template>
  <el-container> Manual </el-container>
</template>

<script>
export default {
  name: 'Manual',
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
