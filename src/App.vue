<template>
  <div id="app">
    <!-- 工具栏 -->

    <!-- 场景目录 -->

    <!-- 场景编辑 -->

    <!-- 二级窗口 -->
    <Database :isShow="currentOpenedWindow === 'Database'" :currentDB="currentDB" />
    <!-- 组件测试 -->

  </div>
</template>

<script>
const { ipcRenderer } = window.require('electron')
import settings from '@/settings'
import Database from '@/views/Database.vue'

export default {
  name: 'App',
  components: { Database },
  data() {
    return {

      currentOpenedWindow: '',
      currentDB: 'GameDB',
      keyLock: false,
    }
  },
  methods: {},
  mounted() {
    ipcRenderer.on('window-open-database', (event, arg) => {
      this.currentOpenedWindow = 'Database'
      this.currentDB = arg
      this.keyLock = true
    })
    ipcRenderer.on('project-ctl', (event, arg) => {
      if (arg) this.$store.commit(`${arg}Project`)
    })
    document.title = settings.defaultTitle
  },
}
</script>

<style lang="scss" scoped></style>
