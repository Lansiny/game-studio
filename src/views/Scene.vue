<template>
  <el-container> Scene </el-container>
</template>

<script>
export default {
  name: 'Scene',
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
