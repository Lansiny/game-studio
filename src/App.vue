<template>
  <div id="app">
    <Menu></Menu>
    <Tabs></Tabs>
    <!-- 场景 -->
    <div class="container">
      <Scene v-if="false" />
      <!--数据库 -->
      <Database v-if="true" :currentDB="'GameDB'" :innerH="innerH" :innerW="innerW" />
      <!-- 公共事件 -->
      <!-- 地图元件 -->
    </div>
  </div>
</template>

<script>
import settings from '@/settings'
import Menu from '@/layout/Menu.vue'
import Tabs from '@/layout/Tabs.vue'

import Scene from '@/views/Scene.vue'
import Database from '@/views/Database.vue'
const { ipcRenderer } = window.require('electron')

export default {
  name: 'App',
  components: { Menu, Tabs, Scene, Database },
  data() {
    return {
      innerH: 0,
      innerW: 0,
    }
  },
  mounted() {
    this.handleResize()
    document.title = settings.defaultTitle
    window.addEventListener('keydown', e => {
      console.log(e.key)
      if (e.key === 'F5') {
        location.reload()
      } else if (e.key === 'F12') {
        ipcRenderer.send('open-devtools')
      }
    })

    window.addEventListener('resize', this.handleResize)
  },
  methods: {
    handleResize() {
      this.innerH = window.innerHeight
      this.innerW = window.innerWidth
    },
  },
}
</script>

<style lang="scss" scoped>
.container {
  position: relative;
}
</style>
