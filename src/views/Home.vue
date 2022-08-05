<template>
  <el-container class="container"> Home </el-container>
</template>

<script>
const { ipcRenderer } = window.require('electron')

export default {
  name: 'Home',
  data() {
    return {}
  },
  mounted() {
    document.title = 'Game Studio'
    ipcRenderer.on('open-window-database', (event, arg) => {
      const { href } = this.$router.resolve({ path: '/GameDB' })
      const win = window.open(href, '_blank', 'width=1280, height=720, scrollbars=yes, resizable=no, toolbar=no')
      win.focus()
    })
  },
  methods: {},
}
</script>

<style lang="scss" scoped>
.container {
  height: 100vh;
}
</style>
