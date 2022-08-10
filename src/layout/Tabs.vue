<template>
  <div class="tabs">
    <div title="新建项目" :class="{ 'tabs-pane': true, 'tabs-pane-active': false }">
      <div class="tabs-pane-ico" style="background-image: url(/icon/file-add-line.png)" />
    </div>
    <div title="打开项目" :class="{ 'tabs-pane': true, 'tabs-pane-active': false }">
      <div class="tabs-pane-ico" style="background-image: url(/icon/folder-open-line.png)" />
    </div>
    <div title="保存项目" :class="{ 'tabs-pane': true, 'tabs-pane-active': false }">
      <div class="tabs-pane-ico" style="background-image: url(/icon/save-3-line.png)" />
    </div>
    <div class="tabs-divider" />
    <div title="切换到图层1" :class="{ 'tabs-pane': true, 'tabs-pane-active': false }">
      <div class="tabs-pane-ico" style="background-image: url(/icon/number-1.png)" />
    </div>
    <div title="切换到图层2" :class="{ 'tabs-pane': true, 'tabs-pane-active': false }">
      <div class="tabs-pane-ico" style="background-image: url(/icon/number-2.png)" />
    </div>
    <div title="切换到图层3" :class="{ 'tabs-pane': true, 'tabs-pane-active': false }">
      <div class="tabs-pane-ico" style="background-image: url(/icon/number-3.png)" />
    </div>
    <div title="切换到图层4" :class="{ 'tabs-pane': true, 'tabs-pane-active': false }">
      <div class="tabs-pane-ico" style="background-image: url(/icon/number-4.png)" />
    </div>
    <div title="切换到图层5" :class="{ 'tabs-pane': true, 'tabs-pane-active': false }">
      <div class="tabs-pane-ico" style="background-image: url(/icon/number-5.png)" />
    </div>
    <div title="切换到事件图层" :class="{ 'tabs-pane': true, 'tabs-pane-active': false }">
      <div class="tabs-pane-ico" style="background-image: url(/icon/map-pin-5-line.png)" />
    </div>
    <div class="tabs-divider" />
    <div title="剪切事件" :class="{ 'tabs-pane': true, 'tabs-pane-active': false }">
      <div class="tabs-pane-ico" style="background-image: url(/icon/scissors-2-line.png)" />
    </div>
    <div title="复制事件" :class="{ 'tabs-pane': true, 'tabs-pane-active': false }">
      <div class="tabs-pane-ico" style="background-image: url(/icon/file-copy-line.png)" />
    </div>
    <div title="粘贴事件" :class="{ 'tabs-pane': true, 'tabs-pane-active': false }">
      <div class="tabs-pane-ico" style="background-image: url(/icon/file-4-line.png)" />
    </div>
    <div title="删除事件" :class="{ 'tabs-pane': true, 'tabs-pane-active': false }">
      <div class="tabs-pane-ico" style="background-image: url(/icon/file-excel-line.png)" />
    </div>
    <div class="tabs-divider" />
    <div title="铅笔工具" :class="{ 'tabs-pane': true, 'tabs-pane-active': false }">
      <div class="tabs-pane-ico" style="background-image: url(/icon/pencil-line.png)" />
    </div>
    <div title="油漆桶工具" :class="{ 'tabs-pane': true, 'tabs-pane-active': false }">
      <div class="tabs-pane-ico" style="background-image: url(/icon/paint-line.png)" />
    </div>
    <div title="框选工具" :class="{ 'tabs-pane': true, 'tabs-pane-active': false }">
      <div class="tabs-pane-ico" style="background-image: url(/icon/aspect-ratio-line.png)" />
    </div>
    <div class="tabs-divider" />
    <div title="场景设计" :class="{ 'tabs-pane': true, 'tabs-pane-active': false }">
      <div class="tabs-pane-ico" style="background-image: url(/icon/map-2-line.png)" />
    </div>
    <div title="游戏数据库" :class="{ 'tabs-pane': true, 'tabs-pane-active': false }">
      <div class="tabs-pane-ico" style="background-image: url(/icon/database-2-line.png)" />
    </div>
    <div title="用户数据库" :class="{ 'tabs-pane': true, 'tabs-pane-active': false }">
      <div class="tabs-pane-ico" style="background-image: url(/icon/contacts-book-line.png)" />
    </div>
    <div title="系统数据库" :class="{ 'tabs-pane': true, 'tabs-pane-active': false }">
      <div class="tabs-pane-ico" style="background-image: url(/icon/database-line.png)" />
    </div>
    <div title="公共事件" :class="{ 'tabs-pane': true, 'tabs-pane-active': false }">
      <div class="tabs-pane-ico" style="background-image: url(/icon/node-tree.png)" />
    </div>
    <div title="地图元件" :class="{ 'tabs-pane': true, 'tabs-pane-active': false }">
      <div class="tabs-pane-ico" style="background-image: url(/icon/dashboard-line.png)" />
    </div>
    <div class="tabs-divider" />
    <div title="游戏基本设置" :class="{ 'tabs-pane': true, 'tabs-pane-active': false }">
      <div class="tabs-pane-ico" style="background-image: url(/icon/gamepad-line.png)" />
    </div>
    <div title="游戏显示设置" :class="{ 'tabs-pane': true, 'tabs-pane-active': false }">
      <div class="tabs-pane-ico" style="background-image: url(/icon/computer-line.png)" />
    </div>
    <div class="tabs-divider" />
    <div title="编辑器选项" :class="{ 'tabs-pane': true, 'tabs-pane-active': false }">
      <div class="tabs-pane-ico" style="background-image: url(/icon/settings-3-line.png)" />
    </div>
    <div title="项目打包" :class="{ 'tabs-pane': true, 'tabs-pane-active': false }">
      <div class="tabs-pane-ico" style="background-image: url(/icon/folder-zip-line.png)" />
    </div>
    <div title="说明手册" :class="{ 'tabs-pane': true, 'tabs-pane-active': false }">
      <div class="tabs-pane-ico" style="background-image: url(/icon/book-open-line.png)" />
    </div>
    <div class="tabs-divider" />
    <div title="游戏测试" :class="{ 'tabs-pane': true, 'tabs-pane-active': false }">
      <div class="tabs-pane-ico" style="background-image: url(/icon/video-line.png)" />
    </div>
  </div>
</template>

<script>
export default {
  name: 'Tabs',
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

.tabs-pane {
  float: left;
  margin-top: 2px;
  height: 20px;
  width: 20px;
  background-color: var(--color-bg);
  border-top: 1px solid var(--color-light);
  border-left: 1px solid var(--color-light);
  border-bottom: 2px solid var(--color-grey-dark1);
  border-right: 2px solid var(--color-grey-dark1);
  user-select: none;
}

.tabs-pane-active {
  box-shadow: 0.5px 0.5px 1px 1px var(--color-grey-light4) inset;
  border-top: 1.5px solid var(--color-grey-dark1);
  border-left: 1.5px solid var(--color-grey-dark1);
  border-bottom: 1.5px solid var(--color-grey-light3);
  border-right: 1.5px solid var(--color-grey-light3);
}

.tabs-pane-ico {
  height: 16px;
  width: 16px;
  margin: 2px;
}
</style>
