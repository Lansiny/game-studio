<template>
  <div class="app-shell">
    <header class="app-toolbar">
      <div class="group">
        <button class="icon-btn" title="新建项目" @click="newProject">
          <Icon name="file-plus" />
        </button>
        <button class="icon-btn" title="打开项目（Ctrl+O）" @click="openProject">
          <Icon name="folder" />
        </button>
        <button
          class="icon-btn"
          :class="{ accent: isDirty }"
          title="全部保存（Ctrl+S）"
          :disabled="!isOpened"
          @click="saveAll"
        >
          <Icon name="save" />
        </button>
        <button class="icon-btn" title="游戏测试（F5）" :disabled="!isOpened" @click="gameTest">
          <Icon name="play" />
        </button>
      </div>
      <!-- 当前编辑器的工具由各视图 Teleport 进来 -->
      <div id="editor-tools" class="editor-tools"></div>
      <span class="spacer"></span>
      <span v-if="isOpened && isDirty" class="dirty-badge">未保存</span>
      <nav class="tabs">
        <button
          v-for="tab in tabs"
          :key="tab.handle"
          class="tab"
          :class="{ active: currentWindow === tab.handle }"
          :disabled="!isOpened"
          :title="tab.label"
          @click="go(tab.handle)"
        >
          <Icon :name="tab.icon" />
        </button>
      </nav>
    </header>
    <div class="container">
      <!-- 场景 -->
      <Scene v-if="currentWindow === 'toScene'" ref="Scene" />
      <!--数据库 -->
      <Database v-if="currentWindow === 'toGameDB'" ref="GameDB" currentDB="gameDB" :innerH="innerH" :innerW="innerW" />
      <Database v-if="currentWindow === 'toStoreDB'" ref="StoreDB" currentDB="storeDB" :innerH="innerH" :innerW="innerW" />
      <Database v-if="currentWindow === 'toSystemDB'" ref="SystemDB" currentDB="systemDB" :innerH="innerH" :innerW="innerW" />
      <!-- 公共事件 -->
      <CommonEvent v-if="currentWindow === 'toCommonEvent'" ref="CommonEvent" />
      <!-- 地图元件 -->
      <Tileset v-if="currentWindow === 'toTileset'" ref="Tileset" />
      <!-- 游戏基本设置 -->
      <Settings v-if="currentWindow === 'toSettings'" ref="Settings" />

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
import Settings from '@/views/Settings.vue'
import About from '@/views/About.vue'
import Icon from '@/components/Icon.vue'

const { ipcRenderer } = window.require('electron')

const TOOLBAR_HEIGHT = 38

export default {
  name: 'App',
  components: { Scene, Database, CommonEvent, Tileset, Settings, About, Icon },
  data() {
    return {
      innerH: 0,
      innerW: 0,
      currentWindow: 'toAbout',
      tabs: [
        { handle: 'toScene', label: '场景编辑器', icon: 'map' },
        { handle: 'toGameDB', label: '游戏数据库', icon: 'database' },
        { handle: 'toStoreDB', label: '储存数据库', icon: 'archive' },
        { handle: 'toSystemDB', label: '系统数据库', icon: 'list' },
        { handle: 'toCommonEvent', label: '公共事件编辑器', icon: 'zap' },
        { handle: 'toTileset', label: '地图元件编辑器', icon: 'grid' },
        { handle: 'toSettings', label: '游戏基本设置', icon: 'gear' },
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
    async openProject() {
      if (!(await this.confirmDiscard())) {
        return
      }
      if (await this.$store.dispatch('openProject')) {
        this.enterEditor()
      }
    },
    async newProject() {
      if (!(await this.confirmDiscard())) {
        return
      }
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
    async closeProject() {
      if (!(await this.confirmDiscard())) {
        return
      }
      this.$store.commit('closeProject')
      this.currentWindow = 'toAbout'
      ipcRenderer.send('menu-state', false)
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
        if (this.$refs.Settings) this.$refs.Settings.saveData()
        this.$store.commit('saveProject')
      } catch (err) {
        this.showMessage('保存失败：' + err)
      }
    },
    async gameTest() {
      if (!this.isOpened) {
        return
      }
      // 先把当前编辑器的待写改动落盘，运行时读的是磁盘上的项目
      this.saveAll()
      const config = this.$store.getters.systemConfig
      try {
        const result = await ipcRenderer.invoke('runtime:open', {
          prefixPath: this.$store.state.prefixPath,
          width: config.width,
          height: config.height,
          title: `${config.gameTitle || '游戏'} ${config.gameVersion || ''}`.trim(),
        })
        if (!result || !result.ok) {
          this.showMessage((result && result.message) || '无法启动游戏窗口')
        }
      } catch (err) {
        this.showMessage('启动游戏失败：' + err)
      }
    },
    async onMenuAction(event, handle) {
      if (handle === 'openProject') {
        await this.openProject()
      } else if (handle === 'newProject') {
        await this.newProject()
      } else if (handle === 'closeProject') {
        await this.closeProject()
      } else if (handle === 'saveAll') {
        this.saveAll()
      } else if (handle === 'gameTest') {
        this.gameTest()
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
  flex: 0 0 38px;
  height: 38px;
  display: flex;
  align-items: center;
  gap: 6px;
  padding: 0 8px;
  border-bottom: 1px solid var(--border);
  background: var(--bg-1);
  user-select: none;
}

.group,
.tabs {
  display: flex;
  gap: 2px;
}

.editor-tools {
  display: flex;
  align-items: center;
  gap: 2px;
  min-width: 0;
  overflow: hidden;
}

.spacer {
  flex: 1 1 auto;
}

.divider {
  width: 1px;
  height: 18px;
  margin: 0 4px;
  background: var(--border);
}

.icon-btn,
.tab {
  position: static;
  width: 30px;
  height: 26px;
  padding: 0;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  background: transparent;
  border: 1px solid transparent;
  border-radius: 6px;
  color: var(--text-muted);
}

.icon-btn:hover:not(:disabled),
.tab:hover:not(:disabled) {
  background: var(--bg-3);
  border-color: transparent;
  color: var(--text);
}

.icon-btn:active,
.tab:active {
  background: var(--bg-4);
  border-color: transparent;
}

.icon-btn.accent {
  color: var(--accent-hover);
}

.tab.active {
  background: var(--accent-soft);
  border-color: rgba(79, 140, 255, 0.35);
  color: var(--accent-hover);
}

.icon-btn:disabled,
.tab:disabled {
  opacity: 0.35;
  background: transparent;
}

.dirty-badge {
  margin-left: 4px;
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
