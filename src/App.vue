<template>
  <div id="app" class="app-shell">
    <header class="app-toolbar">
      <div class="brand">Game Studio</div>
      <nav class="tabs">
        <button
          v-for="tab in tabs"
          :key="tab.handle"
          class="tab"
          :class="{ active: currentWindow === tab.handle }"
          :disabled="!isOpened"
          @click="go(tab.handle)"
        >
          {{ tab.label }}
        </button>
      </nav>
      <span v-if="isOpened && isDirty" class="dirty-badge">未保存</span>
    </header>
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

const TOOLBAR_HEIGHT = 48

export default {
  name: 'App',
  components: { Scene, Database, CommonEvent, Tileset, About },
  data() {
    return {
      innerH: 0,
      innerW: 0,
      currentWindow: 'toAbout',
      tabs: [
        { handle: 'toScene', label: '场景编辑器' },
        { handle: 'toGameDB', label: '游戏数据库' },
        { handle: 'toStoreDB', label: '储存数据库' },
        { handle: 'toSystemDB', label: '系统数据库' },
        { handle: 'toCommonEvent', label: '公共事件编辑器' },
        { handle: 'toTileset', label: '地图元件编辑器' },
      ],
    }
  },
  computed: {
    isOpened() {
      return this.$store.state.isOpened
    },
    isDirty() {
      return this.$store.getters.isDirty
    },
    windowTitle() {
      if (!this.isOpened) {
        return settings.defaultTitle
      }
      const gameTitle = this.$store.getters.systemConfig.gameTitle || ''
      const prefix = this.isDirty ? '未保存·' : ''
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
    go(handle) {
      if (!this.isOpened) {
        return
      }
      this.currentWindow = handle
    },
    enterEditor() {
      this.currentWindow = 'toScene'
      ipcRenderer.send('menu-state', true)
    },
    async confirmDiscard() {
      if (!this.isDirty) {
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
      if (!this.isOpened) {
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
        this.go(handle)
      }
    },
    handleResize() {
      this.innerH = window.innerHeight - TOOLBAR_HEIGHT
      this.innerW = window.innerWidth
    },
  },
}
</script>

<style scoped>
.app-shell {
  display: flex;
  flex-direction: column;
  height: 100vh;
  background: var(--bg-0);
}

.app-toolbar {
  flex: 0 0 48px;
  height: 48px;
  display: flex;
  align-items: center;
  gap: 22px;
  padding: 0 16px;
  border-bottom: 1px solid var(--border);
  background: var(--bg-1);
  user-select: none;
}

.brand {
  font-size: 13px;
  font-weight: 600;
  letter-spacing: 0.04em;
  color: var(--text-muted);
}

.tabs {
  display: flex;
  gap: 4px;
}

.tab {
  position: static;
  height: 32px;
  padding: 0 14px;
  font-size: 15px;
  background: transparent;
  border: 1px solid transparent;
  border-radius: var(--radius-md);
  color: var(--text-muted);
}

.tab:hover:not(:disabled) {
  background: var(--bg-3);
  border-color: transparent;
  color: var(--text);
}

.tab.active {
  background: var(--accent-soft);
  border-color: rgba(79, 140, 255, 0.35);
  color: var(--text);
}

.tab:disabled {
  background: transparent;
  border-color: transparent;
  opacity: 0.45;
}

.dirty-badge {
  margin-left: auto;
  padding: 2px 10px;
  border: 1px solid rgba(79, 140, 255, 0.35);
  border-radius: 999px;
  color: var(--accent-hover);
  font-size: 12px;
}

.container {
  position: relative;
  flex: 1;
  min-height: 0;
  overflow: hidden;
}
</style>
