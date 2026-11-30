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
  computed: {
    windowTitle() {
      if (!this.$store.state.isOpened) {
        return settings.defaultTitle
      }
      const gameTitle = this.$store.getters.systemConfig.gameTitle || ''
      const prefix = this.$store.getters.isDirty ? '未保存·' : ''
      return `${prefix}${gameTitle} - ${settings.defaultTitle}`
    },
  },
  watch: {
    windowTitle: {
      immediate: true,
      handler(title) {
        document.title = title
      },
    },
  },
  mounted() {
    this.handleResize()
    window.addEventListener('resize', this.handleResize)
    ipcRenderer.on('menu-action', this.onMenuAction)
  },
  beforeDestroy() {
    window.removeEventListener('resize', this.handleResize)
    ipcRenderer.removeListener('menu-action', this.onMenuAction)
  },
  methods: {
    enterEditor() {
      this.currentWindow = 'toScene'
      ipcRenderer.send('menu-state', true)
    },
    async confirmDiscard() {
      if (!this.$store.getters.isDirty) {
        return true
      }
      const index = await ipcRenderer.invoke('dialog:message', {
        type: 'warning',
        title: '未保存的更改',
        message: '项目有未保存的更改。',
        detail: '继续操作会丢弃这些更改。',
        buttons: ['继续', '取消'],
        defaultId: 1,
        cancelId: 1,
        noLink: true,
      })
      return index === 0
    },
    showMessage(message) {
      return ipcRenderer.invoke('dialog:message', {
        type: 'error',
        title: '提示',
        message,
        buttons: ['确定'],
        noLink: true,
      })
    },
    saveAll() {
      if (!this.$store.state.isOpened) {
        return
      }
      try {
        if (this.$refs.Scene) this.$refs.Scene.saveData()
        if (this.$refs.GameDB) this.$refs.GameDB.saveData()
        if (this.$refs.StoreDB) this.$refs.StoreDB.saveData()
        if (this.$refs.SystemDB) this.$refs.SystemDB.saveData()
        if (this.$refs.CommonEvent) this.$refs.CommonEvent.saveData()
        if (this.$refs.Tileset) this.$refs.Tileset.saveData()
        this.$store.commit('saveProject')
      } catch (err) {
        this.showMessage('保存失败：' + err)
      }
    },
    async newProject() {
      const picked = await ipcRenderer.invoke('dialog:open', {
        title: '新建项目：选择一个空目录',
        properties: ['openDirectory', 'createDirectory'],
      })
      if (!picked || !picked.length) {
        return
      }
      const result = await this.$store.dispatch('createProject', picked[0])
      if (!result.ok) {
        this.showMessage(result.message)
        return
      }
      this.enterEditor()
    },
    async onMenuAction(event, handle) {
      if (handle === 'openProject') {
        if (!(await this.confirmDiscard())) return
        if (await this.$store.dispatch('openProject')) {
          this.enterEditor()
        }
      } else if (handle === 'newProject') {
        if (!(await this.confirmDiscard())) return
        await this.newProject()
      } else if (handle === 'closeProject') {
        if (!(await this.confirmDiscard())) return
        this.$store.commit('closeProject')
        this.currentWindow = 'toAbout'
        ipcRenderer.send('menu-state', false)
      } else if (handle === 'saveAll') {
        this.saveAll()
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
