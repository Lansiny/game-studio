<template>
  <el-container> CommonEvent </el-container>
</template>

<script>
export default {
  name: 'CommonEvent',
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
