<template>
  <el-container>GameDB</el-container>
</template>

<script>
export default {
  name: 'GameDB',
  data() {
    return {}
  },
  computed: {},
  watch: {},
  mounted() {
    document.title = '游戏数据库'
    window.addEventListener('keydown', e => {
      if (e.altKey) {
        e.preventDefault()
      }
    })
  },
  beforeDestroy() {},
  methods: {},
}
</script>

<style lang="scss" scoped></style>
