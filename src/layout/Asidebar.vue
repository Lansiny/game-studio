<template>
  <div class="asidebar">
    <el-menu class="menu" default-active="1-1">
      <el-sub-menu index="1">
        <template #title>
          <el-icon>
            <Grid />
          </el-icon>
          <span>场景设计</span>
        </template>
        <el-menu-item-group>
          <el-menu-item index="1-1">
            <el-icon> <MapLocation /></el-icon>事件
          </el-menu-item>
          <el-menu-item index="1-2">
            <el-icon> <Picture /> </el-icon>图层 1
          </el-menu-item>
          <el-menu-item index="1-3">
            <el-icon> <Picture /> </el-icon>图层 2
          </el-menu-item>
          <el-menu-item index="1-4">
            <el-icon> <Picture /> </el-icon>图层 3
          </el-menu-item>
          <el-menu-item index="1-5">
            <el-icon> <Picture /> </el-icon>图层 4
          </el-menu-item>
          <el-menu-item index="1-6">
            <el-icon> <Picture /> </el-icon>图层 5
          </el-menu-item>
        </el-menu-item-group>
      </el-sub-menu>
      <el-sub-menu index="2">
        <template #title>
          <el-icon>
            <Collection />
          </el-icon>
          <span>数据管理</span>
        </template>
        <el-menu-item-group>
          <el-menu-item index="2-1">
            <el-icon> <OfficeBuilding /> </el-icon>游戏数据库
          </el-menu-item>
          <el-menu-item index="2-2">
            <el-icon> <Histogram /> </el-icon>动态数据库
          </el-menu-item>
          <el-menu-item index="2-3">
            <el-icon> <SetUp /> </el-icon>系统数据库
          </el-menu-item>
          <el-menu-item index="2-4">
            <el-icon> <Phone /> </el-icon>通用事件库
          </el-menu-item>
          <el-menu-item index="2-5">
            <el-icon> <Cpu /> </el-icon>地图元件配置
          </el-menu-item>
        </el-menu-item-group>
      </el-sub-menu>
      <el-sub-menu index="3">
        <template #title>
          <el-icon>
            <Setting />
          </el-icon>
          <span>游戏配置</span>
        </template>
        <el-menu-item-group>
          <el-menu-item index="3-1">
            <el-icon> <Operation /> </el-icon>系统设置
          </el-menu-item>
          <el-menu-item index="3-2">
            <el-icon> <Monitor /> </el-icon>显示设置
          </el-menu-item>
          <el-menu-item index="3-3">
            <el-icon> <Box /> </el-icon>游戏部署
          </el-menu-item>
        </el-menu-item-group>
      </el-sub-menu>
      <el-sub-menu index="4">
        <template #title>
          <el-icon>
            <Help />
          </el-icon>
          <span>帮助</span>
        </template>
        <el-menu-item-group>
          <el-menu-item index="4-1">
            <el-icon> <Reading /> </el-icon>手册
          </el-menu-item>
          <el-menu-item index="4-2">
            <el-icon> <InfoFilled /> </el-icon>关于
          </el-menu-item>
        </el-menu-item-group>
      </el-sub-menu>
    </el-menu>
  </div>
</template>

<script>
export default {
  name: 'Asidebar',
  data: function () {
    return {
      isCollapse: false,
    }
  },
}
</script>

<style lang="less" scoped>
.menu {
  width: 215px;
  border: 0px;
  user-select: none;
}
</style>
