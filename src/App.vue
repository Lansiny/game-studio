<template>
  <div id="app">
    <!-- 工具栏 -->

    <!-- 场景目录 -->

    <!-- 场景编辑 -->

    <!-- 二级窗口 -->
    <Database :isShow="currentOpenedWindow === 'Database'" :currentDB="currentDB" />
    <!-- 组件测试 -->
    <Box label="数据类型(类)" width="200px" height="100px"></Box>
    <Box label="数据条目(项)" width="100px" height="200px"></Box>
    <SelectionList />
  </div>
</template>

<script>
const { ipcRenderer } = window.require('electron')
import settings from '@/settings'
import Database from '@/views/Database.vue'
import Box from '@/components/Box.vue'
import SelectionList from '@/components/SelectionList.vue'
export default {
  name: 'App',
  components: { Database, Box, SelectionList },
  data() {
    return {
      listTestData: [{ label: 'A' }, { label: 'B' }, { label: 'C' }, { label: 'D' }],

      currentOpenedWindow: '',
      currentDB: '',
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
