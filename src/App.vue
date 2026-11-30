<template>
  <div id="app">
    <div class="container">
      <!-- 场景 -->
      <Scene v-if="currentWindow === 'toScene'" ref="Scene" :innerH="innerH" :innerW="innerW" />
      <!--数据库 -->
      <Database v-if="currentWindow === 'toGameDB'" ref="GameDB" currentDB="gameDB" :innerH="innerH" :innerW="innerW" />
      <Database v-if="currentWindow === 'toStoreDB'" ref="StoreDB" currentDB="storeDB" :innerH="innerH" :innerW="innerW" />
      <Database v-if="currentWindow === 'toSystemDB'" ref="SystemDB" currentDB="systemDB" :innerH="innerH" :innerW="innerW" />
      <!-- 公共事件 -->
      <CommonEvent v-if="currentWindow === 'toCommonEvent'" ref="CommonEvent" />
      <!-- 地图元件 -->
      <Tileset v-if="currentWindow === 'toTileset'" ref="Tileset" />

      <About v-if="currentWindow === 'toAbout'" ref="About" />
    </div>
  </div>
</template>

<script>
import settings from '@/settings'

import Scene from '@/views/Scene.vue'
import Database from '@/views/Database.vue'
import CommonEvent from '@/views/CommonEvent.vue'
import Tileset from '@/views/Tileset.vue'
import About from '@/views/About.vue'

const { ipcRenderer } = window.require('electron')

export default {
  name: 'App',
  components: { Scene, Database, CommonEvent, Tileset, About },
  data() {
    return {
      innerH: 0,
      innerW: 0,
      currentWindow: 'toAbout',
    }
  },
  mounted() {
    this.handleResize()
    document.title = settings.defaultTitle
    window.addEventListener('resize', this.handleResize)
    ipcRenderer.on('menu-action', this.onMenuAction)
  },
  beforeDestroy() {
    window.removeEventListener('resize', this.handleResize)
    ipcRenderer.removeListener('menu-action', this.onMenuAction)
  },
  methods: {
    saveAll() {
      if (this.$store.state.isOpened) {
        if (this.$refs.Scene) this.$refs.Scene.saveData()
        if (this.$refs.GameDB) this.$refs.GameDB.saveData()
        if (this.$refs.StoreDB) this.$refs.StoreDB.saveData()
        if (this.$refs.SystemDB) this.$refs.SystemDB.saveData()
        if (this.$refs.CommonEvent) this.$refs.CommonEvent.saveData()
        if (this.$refs.Tileset) this.$refs.Tileset.saveData()
        this.$store.commit('saveProject')
      }
    },
    async onMenuAction(event, handle) {
      if (handle === 'openProject') {
        const opened = await this.$store.dispatch('openProject')
        if (opened) {
          this.currentWindow = 'toScene'
          ipcRenderer.send('menu-state', true)
        }
      } else if (handle === 'closeProject') {
        this.$store.commit('closeProject')
        this.currentWindow = 'toAbout'
        ipcRenderer.send('menu-state', false)
      } else if (handle === 'saveAll') {
        this.saveAll()
      } else if (handle === 'newProject') {
        this.$store.commit('newProject')
      } else if (handle.startsWith('to')) {
        this.currentWindow = handle
      }
    },
    handleResize() {
      this.innerH = window.innerHeight
      this.innerW = window.innerWidth
    },
  },
}
</script>

<style scoped>
.container {
  position: relative;
}
</style>
