<template>
  <div id="app">
    <Menu :menu="menu" @clickMenuItem="handleClickMenuItem"></Menu>
    <Tabs ref="tabs"></Tabs>

    <div class="container">
      <!-- 场景 -->
      <Scene v-if="currentWindow === 'toScene'" />
      <!--数据库 -->
      <Database v-if="currentWindow === 'toDB'" :currentDB="currentDB" :innerH="innerH" :innerW="innerW" />
      <!-- 公共事件 -->
      <CommonEvent v-if="currentWindow === 'toCommonEvent'" />
      <!-- 地图元件 -->
      <Tileset v-if="currentWindow === 'toTileset'" />
    </div>
  </div>
</template>

<script>
import settings from '@/settings'
import Menu from '@/layout/Menu.vue'
import Tabs from '@/layout/Tabs.vue'

import Scene from '@/views/Scene.vue'
import Database from '@/views/Database.vue'
import CommonEvent from '@/views/CommonEvent.vue'
import Tileset from '@/views/Tileset.vue'
const { ipcRenderer } = window.require('electron')

export default {
  name: 'App',
  components: { Menu, Tabs, Scene, Database, CommonEvent, Tileset },
  data() {
    return {
      innerH: 0,
      innerW: 0,
      currentWindow: 'toDB',
      currentDB: 'GameDB',
      menu: [],
    }
  },
  mounted() {
    this.handleResize()
    this.menu = settings.menuList
    document.title = settings.defaultTitle
    window.addEventListener('keydown', e => {
      if (e.key === 'F5') {
        this.handleReload()
      } else if (e.key === 'F12') {
        this.handleDevtools()
      }
    })

    window.addEventListener('resize', this.handleResize)
  },
  methods: {
    handleResize() {
      this.innerH = window.innerHeight
      this.innerW = window.innerWidth
    },

    handleClickMenuItem(handle, type, disabled) {
      if (!disabled) {
        if (type === 'ctrl') {
          if (handle === 'newProject') {
          } else if (handle === 'openProject') {
            this.changeMenuDisabledStatus('open')
          } else if (handle === 'saveAll') {
          } else if (handle === 'closeProject') {
            this.changeMenuDisabledStatus('close')
          } else if (handle === 'reload') {
            this.handleReload()
          } else if (handle === 'devTools') {
            this.handleDevtools()
          } else if (handle === 'exit') {
          } else if (handle === 'devTools') {
          } else if (handle === 'devTools') {
          }
        } else if (type === 'openWindow') {
          this.currentWindow = handle
          this.currentDB = ''
          if (handle === 'toGameDB') {
            this.currentWindow = 'toDB'
            this.currentDB = 'GameDB'
          } else if (handle === 'toUserDB') {
            this.currentWindow = 'toDB'
            this.currentDB = 'UserDB'
          } else if (handle === 'toSystemDB') {
            this.currentWindow = 'toDB'
            this.currentDB = 'SystemDB'
          }
        }
      }
    },
    handleDevtools() {
      ipcRenderer.send('open-devtools')
    },
    handleReload() {
      location.reload()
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
  },
}
</script>

<style lang="scss" scoped>
.container {
  position: relative;
}
</style>
