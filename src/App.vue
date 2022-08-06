<template>
  <div id="app">
    <!-- 顶部工具栏 -->

    <!-- 场景目录 -->

    <!-- 场景编辑 -->

    <!-- 弹窗 -->
  </div>
</template>

<script>
const { ipcRenderer } = window.require('electron')

export default {
  name: 'App',
  data() {
    return {
      pathList: {},
      prefixPath: '',
    }
  },
  methods: {},
  mounted() {
    document.title = 'Game Studio'
    ipcRenderer.on('window-open', (event, arg) => {
      if (arg === 'GameDB') {
      } else if (arg === 'ActiveDB') {
      } else if (arg === 'SystemDB') {
      } else if (arg === 'CommonEvent') {
      }
    })
    ipcRenderer.on('project-ctl', (event, arg) => {
      if (arg === 'new') {
        this.$store.commit('newProject')
      } else if (arg === 'open') {
        this.$store.commit('openProject')
        if (this.$store.state.isOpened) {
          ipcRenderer.sendSync('project-ctl-result', 'open')
        }
      } else if (arg === 'save') {
        this.$store.commit('saveProject')
      } else if (arg === 'close') {
        this.$store.commit('closeProject')
      }
    })
  },
}
</script>

<style lang="scss" scoped></style>
