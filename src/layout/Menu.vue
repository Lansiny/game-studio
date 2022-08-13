<template>
  <div class="menu">
    <div
      v-for="(item, itemIndex) in menu"
      :key="'menu' + itemIndex"
      :class="{ 'menu-item': true, 'menu-item-active': activeItemIndex === itemIndex, 'menu-item-active-off': !isClick }"
      :style="{ 'z-index': isClick ? 1000 : 'auto' }"
      tabindex="-1"
      @click="clickItem(itemIndex)"
      @mouseenter="mouseenterItem(itemIndex)"
    >
      {{ item.label }}
      <div class="submenu" v-show="activeItemIndex === itemIndex" :style="{ width: getSubmenuWidth(itemIndex) + 'px' }">
        <div
          v-for="(subitem, subitemIndex) in item.submenu"
          :key="'submenu' + item.label + subitem.label + subitemIndex"
          :class="{ 'submenu-item': subitem.type !== 'divider', 'submenu-divider': subitem.type === 'divider' }"
          @click="subitem.click"
        >
          {{ subitem.label ? subitem.label : '' }}
        </div>
      </div>
    </div>
    <div v-show="isClick" class="submenu-modal" @click="clickModal" />
  </div>
</template>

<script>
export default {
  name: 'Menu',
  props: {},
  data() {
    return {
      isClick: false,
      activeItemIndex: null,
      menu: [
        {
          label: '项目',
          submenu: [
            { label: '新建项目', click() {} },
            { label: '打开项目', click() {} },
            { label: '全部保存', click() {} },
            { label: '关闭项目', click() {} },
            { type: 'divider' },
            { label: '游戏部署', click() {} },
            { label: '首选项', click() {} },
            { type: 'divider' },
            {
              label: '重新载入',
              click() {
                location.reload()
              },
            },
            {
              label: '开发者工具',
              click() {
                ipcRenderer.send('open-devtools')
              },
            },
            { label: '退出', click() {} },
          ],
        },
        {
          label: '编辑',
          submenu: [
            { label: '剪切事件', click() {} },
            { label: '复制事件', click() {} },
            { label: '粘贴事件', click() {} },
            { label: '删除事件', click() {} },
          ],
        },
        {
          label: '图层',
          submenu: [
            { label: '切换到 事件图层', click() {} },
            { label: '切换到 图层 1', click() {} },
            { label: '切换到 图层 2', click() {} },
            { label: '切换到 图层 3', click() {} },
            { label: '切换到 图层 4', click() {} },
            { label: '切换到 图层 5', click() {} },
          ],
        },
        {
          label: '工具',
          submenu: [
            { label: '铅笔', click() {} },
            { label: '油漆桶', click() {} },
            { label: '选区', click() {} },
          ],
        },
        {
          label: '视图',
          submenu: [
            { label: '场景设计', click() {} },
            { label: '游戏数据库', click() {} },
            { label: '用户数据库', click() {} },
            { label: '系统数据库', click() {} },
            { label: '公共事件', click() {} },
            { label: '地图元件', click() {} },
          ],
        },
        {
          label: '系统',
          submenu: [
            { label: '游戏基本设置', click() {} },
            { label: '游戏显示设置', click() {} },
            { label: '当前场景设置', click() {} },
            { type: 'divider' },
            { label: '游戏测试', click() {} },
          ],
        },
        {
          label: '帮助',
          submenu: [
            { label: '使用说明手册', click() {} },
            { label: '关于', click() {} },
          ],
        },
      ],
    }
  },
  methods: {
    getSubmenuWidth(index) {
      let labelLength = 0
      for (let i = 0; i < this.menu[index].submenu.length; i++) {
        const label = this.menu[index].submenu[i].label
        if (label && label.length > labelLength) {
          labelLength = label.length
        }
      }
      return 100 + 13 * labelLength
    },
    clickItem(index) {
      if (this.isClick) {
        this.clickModal()
      } else {
        this.activeItemIndex = index
        this.isClick = true
      }
    },
    clickModal() {
      this.activeItemIndex = null
      this.isClick = false
    },
    mouseenterItem(index) {
      if (this.isClick) {
        this.activeItemIndex = index
      }
    },
  },
}
</script>

<style scoped>
.menu {
  height: 18px;
  width: 100%;
  background-color: var(--color-light);
}

.menu-item {
  position: relative;
  display: block;
  float: left;
  font-family: 'Microsoft YaHei';
  font-size: 12px;
  line-height: 1.4;
  padding: 0 6px;
  height: 17px;
  width: auto;
  user-select: none;
  background-color: var(--color-menu-bg);
  border: 1px solid var(--color-menu-bg);
}

.menu-item-active {
  background-color: var(--color-menu-item-active-bg);
  border: 1px solid var(--color-menu-item-active-border);
}

.menu-item-active:hover {
  background-color: var(--color-menu-item-active-bg);
  border: 1px solid var(--color-menu-item-active-border);
}

.menu-item-active-off:hover {
  background-color: var(--color-menu-item-hover-bg);
  border: 1px solid var(--color-menu-item-hover-border);
}

.submenu-modal {
  width: 100%;
  height: 100%;
  position: absolute;
  z-index: 999;
  /* background-color: black;
  opacity: 0.1; */
}
.submenu {
  position: absolute;
  left: -1px;
  top: 18px;
  font-size: 13px;
  line-height: 1.4;
  padding: 2px;
  width: 500px;
  user-select: none;
  background-color: var(--color-bg);
  border: 1px solid var(--color-grey-light3);
  z-index: 1001;
}

.submenu-divider {
  margin: 4px 0px;
  margin-left: 30px;
  width: calc(100% - 30px);
  height: 1px;
  background-color: var(--color-grey-light3);
}

.submenu-item {
  font-family: 'Microsoft YaHei';
  width: calc(100% - 30px);
  padding: 3px 0px;
  padding-left: 30px;
}

.submenu-item:hover {
  background-color: var(--color-menu-item-hover-border);
}
</style>
