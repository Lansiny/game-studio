<template>
  <div class="box" :style="{ height: h, width: w, top: y, left: x, position }">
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
    label: {
      type: String,
      default() {
        return 'Box'
      },
    },
    w: {
      type: String,
      default() {
        return 'auto'
      },
    },
    h: {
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
  padding: 5px;
  padding-top: 8px;
  margin: 10px 4px;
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
  top: -8px;
  padding: 0px 3px;
  background: var(--color-bg);
  text-align: center;
  font-size: 12px;
  user-select: none;
  color: var(--color-box-label);
}
</style>
