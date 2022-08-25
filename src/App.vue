<template>
  <div id="app">
    <Menu :menu="menu" @clickMenuItem="handleClickMenuItem"></Menu>
    <Tabs :menu="menu"></Tabs>

    <div class="container">
      <!-- 场景 -->
      <!-- <Scene v-if="currentWindow === 'toScene'" :innerH="innerH" :innerW="innerW" /> -->
      <!--数据库 -->
      <Database v-if="currentWindow === 'toGameDB'" ref="GameDB" currentDB="gameDB" :innerH="innerH" :innerW="innerW" />
      <Database v-if="currentWindow === 'toStoreDB'" ref="StoreDB" currentDB="storeDB" :innerH="innerH" :innerW="innerW" />
      <Database v-if="currentWindow === 'toSystemDB'" ref="SystemDB" currentDB="systemDB" :innerH="innerH" :innerW="innerW" />
      <!-- 公共事件 -->
      <CommonEvent v-show="currentWindow === 'toCommonEvent'" ref="CommonEvent" />
      <!-- 地图元件 -->
      <Tileset v-show="currentWindow === 'toTileset'" ref="Tileset" />
    </div>
  </div>
</template>

<script>
const { ipcRenderer } = window.require('electron')
import settings from '@/settings'
import Menu from '@/layout/Menu.vue'
import Tabs from '@/layout/Tabs.vue'

import Scene from '@/views/Scene.vue'
import Database from '@/views/Database.vue'
import CommonEvent from '@/views/CommonEvent.vue'
import Tileset from '@/views/Tileset.vue'

export default {
  name: 'App',
  components: { Menu, Tabs, Scene, Database, CommonEvent, Tileset },
  data() {
    return {
      innerH: 0,
      innerW: 0,
      currentWindow: 'toScene',
      menu: [
        {
          label: this.$t('menu.project'),
          submenu: [
            { label: this.$t('menu.newProject'), handle: 'newProject', type: 'action', disabled: false },
            { label: this.$t('menu.openProject'), handle: 'openProject', type: 'action', disabled: false },
            { label: this.$t('menu.saveAll'), handle: 'saveAll', type: 'action', disabled: true },
            { label: this.$t('menu.closeProject'), handle: 'closeProject', type: 'action', disabled: true },
            { type: 'divider' },
            { label: this.$t('menu.settings'), handle: 'settings', type: 'openWindow', disabled: false },
            { type: 'divider' },
            { label: this.$t('menu.reload'), handle: 'reload', type: 'action', disabled: false },
            { label: this.$t('menu.exit'), handle: 'exit', type: 'action', disabled: false },
          ],
        },
        {
          label: this.$t('menu.window'),
          submenu: [
            { label: this.$t('menu.scene'), handle: 'toScene', type: 'openWindow', disabled: true },
            { label: this.$t('menu.gameDB'), handle: 'toGameDB', type: 'openWindow', disabled: true },
            { label: this.$t('menu.storeDB'), handle: 'toStoreDB', type: 'openWindow', disabled: true },
            { label: this.$t('menu.systemDB'), handle: 'toSystemDB', type: 'openWindow', disabled: true },
            { label: this.$t('menu.commonEvent'), handle: 'toCommonEvent', type: 'openWindow', disabled: true },
            { label: this.$t('menu.tileset'), handle: 'toTileset', type: 'openWindow', disabled: true },
          ],
        },
        {
          label: this.$t('menu.game'),
          submenu: [
            { label: this.$t('menu.gameTest'), handle: 'gameTest', type: 'action', disabled: true },
            { type: 'divider' },
            { label: this.$t('menu.systemConfig'), handle: 'systemConfig', type: 'openWindow', disabled: true },
            { label: this.$t('menu.gameGenerate'), handle: 'gameGenerate', type: 'openWindow', disabled: true },
          ],
        },
        {
          label: this.$t('menu.help'),
          submenu: [
            { label: this.$t('menu.guide'), handle: 'guide', type: 'action', disabled: false },
            { label: this.$t('menu.about'), handle: 'about', type: 'openWindow', disabled: false },
            { type: 'divider' },
            { label: this.$t('menu.devTools'), handle: 'devTools', type: 'action', disabled: false },
          ],
        },
      ],
    }
  },
  mounted() {
    this.handleResize()
    document.title = settings.defaultTitle
    window.addEventListener('keydown', e => {
      if (e.key === 'F5') this.$store.commit('reload')
      else if (e.key === 'F12') this.$store.commit('devTools')
      else if (e.ctrlKey && e.key === 'o') this.$store.commit('openProject')
      else if (e.ctrlKey && e.key === 's') this.saveAll()
    })

    window.addEventListener('resize', this.handleResize)
  },
  methods: {
    saveAll() {
      if (this.$store.state.isOpened) {
        if (this.$refs.GameDB) this.$refs.GameDB.saveData()
        if (this.$refs.StoreDB) this.$refs.StoreDB.saveData()
        if (this.$refs.SystemDB) this.$refs.SystemDB.saveData()
        if (this.$refs.CommonEvent) this.$refs.CommonEvent.saveData()
        if (this.$refs.Tileset) this.$refs.Tileset.saveData()
        this.$store.commit('saveProject')
      }
    },
    handleClickMenuItem(handle, type, disabled = true) {
      if (!disabled) {
        if (type === 'action') {
          if (handle === 'newProject') {
            // if (this.$store.state.isOpened) {
            //   this.changeMenuDisabledStatus('open')
            // }
          } else if (handle === 'openProject') {
            this.$store.commit('openProject')
            if (this.$store.state.isOpened) {
              this.changeMenuDisabledStatus('open')
            }
          } else if (handle === 'closeProject') {
            this.$store.commit('closeProject')
            if (!this.$store.state.isOpened) {
              this.changeMenuDisabledStatus('close')
              this.currentWindow = 'toScene'
            }
          } else if (handle === 'reload') this.$store.commit('reload')
          else if (handle === 'devTools') this.$store.commit('devTools')
          else if (handle === 'exit') this.$store.commit('exit')
          else if (handle === 'saveAll') this.saveAll()
        } else if (type === 'openWindow') this.currentWindow = handle
      }
    },
    changeMenuDisabledStatus(type) {
      const flag = {
        newProject: true,
        openProject: true,
        reload: true,
        devTools: true,
        exit: true,
        settings: true,
        manual: true,
        about: true,
      }
      if (type === 'open') {
        for (let i = 0; i < this.menu.length; i++) {
          for (let j = 0; j < this.menu[i].submenu.length; j++) {
            this.menu[i].submenu[j].disabled = false
          }
        }
      } else if (type === 'close') {
        for (let i = 0; i < this.menu.length; i++) {
          for (let j = 0; j < this.menu[i].submenu.length; j++) {
            if (!flag[this.menu[i].submenu[j].handle]) {
              this.menu[i].submenu[j].disabled = true
            }
          }
        }
      }
    },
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
