<template>
  <el-button class="button" text>
    <slot></slot>
  </el-button>
</template>
<script>
export default {
  name: 'Button',
}
</script>

<style lang="less" scoped>
.button {
  font-size: 14px;
  padding: 0px 10px;
  margin: 0 5px;
  // background-color: #f3f5f8;
  border-radius: 4px;
  border: 1px solid var(--el-button-border-color);
  user-select: none;
  cursor: pointer;
}
.button:hover {
  // background-color: #eaedf1;
}
.button:active {
  // background-color: #b9c2d0;
}
</style>
