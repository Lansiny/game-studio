<template>
  <div class="box" :style="{ height: height, width: width, float: float, top: y, left: x, position: position }">
    <span class="box-label">{{ label }}</span>
    <div class="box-body clearfix">
      <slot></slot>
    </div>
  </div>
</template>

<script>
export default {
  name: 'Box',
  props: {
    float: {
      type: String,
      default() {
        return 'none'
      },
    },
    label: {
      type: String,
      default() {
        return 'Box'
      },
    },
    width: {
      type: String,
      default() {
        return 'auto'
      },
    },
    height: {
      type: String,
      default() {
        return 'auto'
      },
    },
    y: {
      type: String,
      default() {
        return '0px'
      },
    },
    x: {
      type: String,
      default() {
        return '0px'
      },
    },
    position: {
      type: String,
      default() {
        return 'absolute'
      },
    },
  },
  data() {
    return {}
  },
}
</script>

<style lang="scss" scoped>
.box {
  position: relative;
  padding: 5px;
  padding-top: 10px;
  margin: 12px 4px;
  border: 1px solid var(--color-box-border);
}

.box-body {
  height: 100%;
  width: 100%;
  // background-color: red;
}

.box-label {
  display: inline-block;
  position: absolute;
  top: -10px;
  padding: 0px 3px;
  background: var(--color-bg);
  text-align: center;
  font-size: 14px;
  user-select: none;
  color: var(--color-box-label);
}
</style>
