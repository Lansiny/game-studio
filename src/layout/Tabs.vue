<template>
  <div class="tabs">
    <TabsPane title="新建项目" iconPath="/icon/file-add-line.png" />
    <TabsPane title="打开项目" iconPath="/icon/folder-open-line.png" />
    <TabsPane title="保存项目" iconPath="/icon/save-3-line.png" />
    <div class="tabs-divider" />
    <TabsPane title="切换到图层1" iconPath="/icon/number-1.png" />
    <TabsPane title="切换到图层2" iconPath="/icon/number-2.png" />
    <TabsPane title="切换到图层3" iconPath="/icon/number-3.png" />
    <TabsPane title="切换到图层4" iconPath="/icon/number-4.png" />
    <TabsPane title="切换到图层5" iconPath="/icon/number-5.png" />
    <TabsPane title="切换到事件图层" iconPath="/icon/map-pin-5-line.png" />
    <div class="tabs-divider" />
    <TabsPane title="剪切事件" iconPath="/icon/scissors-2-line.png" />
    <TabsPane title="复制事件" iconPath="/icon/file-copy-line.png" />
    <TabsPane title="粘贴事件" iconPath="/icon/file-4-line.png" />
    <TabsPane title="删除事件" iconPath="/icon/file-excel-line.png" />
    <div class="tabs-divider" />
    <TabsPane title="铅笔工具" iconPath="/icon/pencil-line.png" />
    <TabsPane title="油漆桶工具" iconPath="/icon/paint-line.png" />
    <TabsPane title="框选工具" iconPath="/icon/aspect-ratio-line.png" />
    <div class="tabs-divider" />
    <TabsPane title="场景设计" iconPath="/icon/map-2-line.png" />
    <TabsPane title="游戏数据库" iconPath="/icon/database-2-line.png" />
    <TabsPane title="用户数据库" iconPath="/icon/contacts-book-line.png" />
    <TabsPane title="系统数据库" iconPath="/icon/database-line.png" />
    <TabsPane title="公共事件" iconPath="/icon/node-tree.png" />
    <TabsPane title="地图元件" iconPath="/icon/dashboard-line.png" />
    <div class="tabs-divider" />
    <TabsPane title="游戏基本设置" iconPath="/icon/gamepad-line.png" />
    <TabsPane title="游戏显示设置" iconPath="/icon/computer-line.png" />
    <TabsDivider />
    <TabsPane title="编辑器选项" iconPath="/icon/settings-3-line.png" />
    <TabsPane title="项目打包" iconPath="/icon/folder-zip-line.png" />
    <TabsPane title="说明手册" iconPath="/icon/book-open-line.png" />
    <div class="tabs-divider" />
    <TabsPane title="游戏测试" iconPath="/icon/video-line.png" />
  </div>
</template>

<script>
import TabsPane from '@/components/TabsPane.vue'
export default {
  name: 'Tabs',
  components: { TabsPane },
  data() {
    return {}
  },
}
</script>

<style lang="scss" scoped>
.tabs {
  padding: 0 4px;
  height: 24px;
  width: calc(100% - 8px);
  margin-top: 2px;
  background-color: var(--color-bg);
  border-top: 1px solid var(--color-grey-light4);
  border-bottom: 2px solid var(--color-grey-light4);
}

.tabs-divider {
  float: left;
  height: 20px;
  width: 10px;
  // margin: 0px 5px;
  // margin-top: 3px;
  // background-color: var(--color-grey-light4);
}
</style>
