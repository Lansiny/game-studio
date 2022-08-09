<template>
  <div id="app">
    <!-- 组件测试 -->
    <Tabs>
      <TabsPane title="新建项目" iconPath="/icon/file-add-line.png"></TabsPane>
      <TabsPane title="打开项目" iconPath="/icon/folder-open-line.png"></TabsPane>
      <TabsPane title="保存项目" iconPath="/icon/save-3-line.png"></TabsPane>
      <TabsDivider />
      <TabsPane title="切换到图层1" iconPath="/icon/number-1.png"></TabsPane>
      <TabsPane title="切换到图层2" iconPath="/icon/number-2.png"></TabsPane>
      <TabsPane title="切换到图层3" iconPath="/icon/number-3.png"></TabsPane>
      <TabsPane title="切换到图层4" iconPath="/icon/number-4.png"></TabsPane>
      <TabsPane title="切换到图层5" iconPath="/icon/number-5.png"></TabsPane>
      <TabsPane title="切换到事件图层" iconPath="/icon/map-pin-5-line.png"></TabsPane>
      <TabsDivider />
      <TabsPane title="剪切事件" iconPath="/icon/scissors-2-line.png"></TabsPane>
      <TabsPane title="复制事件" iconPath="/icon/file-copy-line.png"></TabsPane>
      <TabsPane title="粘贴事件" iconPath="/icon/file-4-line.png"></TabsPane>
      <TabsPane title="删除事件" iconPath="/icon/file-excel-line.png"></TabsPane>
      <TabsDivider />
      <TabsPane title="铅笔工具" iconPath="/icon/pencil-line.png"></TabsPane>
      <TabsPane title="油漆桶工具" iconPath="/icon/paint-line.png"></TabsPane>
      <TabsPane title="框选工具" iconPath="/icon/aspect-ratio-line.png"></TabsPane>
      <TabsDivider />
      <TabsPane title="场景设计" iconPath="/icon/map-2-line.png"></TabsPane>
      <TabsPane title="游戏数据库" iconPath="/icon/database-2-line.png"></TabsPane>
      <TabsPane title="用户数据库" iconPath="/icon/contacts-book-line.png"></TabsPane>
      <TabsPane title="系统数据库" iconPath="/icon/database-line.png"></TabsPane>
      <TabsPane title="公共事件" iconPath="/icon/node-tree.png"></TabsPane>
      <TabsPane title="地图元件" iconPath="/icon/dashboard-line.png"></TabsPane>
      <TabsDivider />
      <TabsPane title="游戏基本设置" iconPath="/icon/gamepad-line.png"></TabsPane>
      <TabsPane title="游戏显示设置" iconPath="/icon/computer-line.png"></TabsPane>
      <TabsDivider />
      <TabsPane title="编辑器选项" iconPath="/icon/settings-3-line.png"></TabsPane>
      <TabsPane title="项目打包" iconPath="/icon/folder-zip-line.png"></TabsPane>
      <TabsPane title="说明手册" iconPath="/icon/book-open-line.png"></TabsPane>
      <TabsDivider />
      <TabsPane title="游戏测试" iconPath="/icon/video-line.png"></TabsPane>
    </Tabs>
  </div>
</template>

<script>
const { ipcRenderer } = window.require('electron')
import settings from '@/settings'

import Tabs from '@/components/Tabs.vue'
import TabsPane from '@/components/TabsPane.vue'
import TabsDivider from '@/components/TabsDivider.vue'
export default {
  name: 'App',
  components: { Tabs, TabsPane, TabsDivider },
  data() {
    return {
      currentOpenedWindow: '',
      currentDB: 'GameDB',
      keyLock: false,
    }
  },
  methods: {
    test1(index) {
      console.log(index)
    },
    test2(index) {
      console.log(index)
    },
  },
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
