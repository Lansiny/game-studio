<template>
  <div>
    <el-container class="container">
      <el-aside>
        <el-menu class="menu" :default-active="activeIndex" :collapse="isCollapse" router>
          <el-menu-item index="/Scene">
            <el-icon><MapLocation /></el-icon>
            <template #title>场景</template>
          </el-menu-item>
          <el-menu-item index="/Database">
            <el-icon><Coin /></el-icon>
            <template #title>数据库</template>
          </el-menu-item>
          <el-menu-item index="/CommonEvent">
            <el-icon><Phone /></el-icon>
            <template #title>通用事件</template>
          </el-menu-item>
          <el-menu-item index="/Tile">
            <el-icon><Cpu /></el-icon>
            <template #title>地图元件</template>
          </el-menu-item>
          <el-menu-item index="/System">
            <el-icon><Operation /></el-icon>
            <template #title>基本设置</template>
          </el-menu-item>
          <el-menu-item index="/Display">
            <el-icon><Monitor /></el-icon>
            <template #title>显示设置</template>
          </el-menu-item>
          <el-menu-item index="/Generation">
            <el-icon><Box /></el-icon>
            <template #title>游戏部署</template>
          </el-menu-item>
          <el-menu-item index="/Settings">
            <el-icon><Setting /></el-icon>
            <template #title>编辑器选项</template>
          </el-menu-item>
          <el-menu-item index="/Manual">
            <el-icon><Reading /></el-icon>
            <template #title>手册</template>
          </el-menu-item>
          <el-menu-item index="/About">
            <el-icon><InfoFilled /></el-icon>
            <template #title>关于</template>
          </el-menu-item>
        </el-menu>
      </el-aside>
      <el-main>
        <slot></slot>
      </el-main>
    </el-container>
  </div>
</template>

<script>
export default {
  name: 'Main',
  props: {
    activeIndex: {
      type: String,
      required: true,
      default() {
        return '/Scene'
      },
    },
  },
  data() {
    return {
      isCollapse: true,
    }
  },
  methods: {
    test() {
      console.log(this.defaultOpeneds)
    },
  },
}
</script>

<style lang="less" scoped>
.el-menu-item.is-active {
  color: var(--el-menu-active-color);
  background-color: #eaedf1;
}
.container {
  height: 100vh;
  .el-aside {
    padding: 0;
    width: 36px;
    background-color: var(--el-menu-bg-color);
    .menu {
      width: 36px;
      border: 0px;
      user-select: none;
      .el-menu-item {
        height: 50px;
      }
    }
  }
  .el-main {
    padding: 0;
    background-color: #eaedf1;
  }
}
</style>
