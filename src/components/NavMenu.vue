<template>
  <div>
    <el-menu class="navmenu" :default-active="activeIndex" :collapse="true" router>
      <el-menu-item index="/Project">
        <el-icon :size="20"><Folder /></el-icon>
        <template #title>项目</template>
      </el-menu-item>
      <el-menu-item index="/Scene" :disabled="!isAllEnable">
        <el-icon :size="20"><MapLocation /></el-icon>
        <template #title>场景</template>
      </el-menu-item>
      <el-menu-item index="/Database" :disabled="!isAllEnable">
        <el-icon :size="20"><Coin /></el-icon>
        <template #title>数据库</template>
      </el-menu-item>
      <el-menu-item index="/CommonEvent" :disabled="!isAllEnable">
        <el-icon :size="20"><Phone /></el-icon>
        <template #title>通用事件</template>
      </el-menu-item>
      <el-menu-item index="/Tileset" :disabled="!isAllEnable">
        <el-icon :size="20"><Cpu /></el-icon>
        <template #title>地图元件</template>
      </el-menu-item>
      <el-menu-item index="/SystemConfig" :disabled="!isAllEnable">
        <el-icon :size="20"><Operation /></el-icon>
        <template #title>基本设置</template>
      </el-menu-item>
      <el-menu-item index="/DisplayConfig" :disabled="!isAllEnable">
        <el-icon :size="20"><Monitor /></el-icon>
        <template #title>显示设置</template>
      </el-menu-item>
      <el-menu-item index="/EditorConfig" :disabled="!isAllEnable">
        <el-icon :size="20"><Setting /></el-icon>
        <template #title>编辑器选项</template>
      </el-menu-item>
      <el-menu-item index="/Manual" :disabled="!isAllEnable">
        <el-icon :size="20"><Reading /></el-icon>
        <template #title>手册</template>
      </el-menu-item>
    </el-menu>
  </div>
</template>

<script>
export default {
  name: 'NavMenu',
  props: {
    activeIndex: {
      type: String,
      required: true,
      default() {
        return '/Project'
      },
    },
    isAllEnable: {
      type: Boolean,
      // required: true,
      default() {
        return true
      },
    },
  },
}
</script>

<style lang="scss" scoped>
.el-menu-item.is-active {
  color: var(--el-menu-active-color);
  background-color: #eaedf1;
}

.navmenu {
  width: 36px;
  border: 0px;
  user-select: none;
  .el-menu-item {
    height: 50px;
  }
}
</style>
