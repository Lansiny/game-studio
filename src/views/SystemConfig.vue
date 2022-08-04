<template>
  <el-container> SystemConfig </el-container>
</template>

<script>
export default {
  name: 'SystemConfig',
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
