<template>
  <span class="label" :style="{ height: h, width: w, top: y, left: x, position, padding, 'font-size': fontSize }">
    <slot></slot>
  </span>
</template>

<script>
export default {
  name: 'Label',
  props: {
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
    padding: {
      type: String,
      default() {
        return '0'
      },
    },
    fontSize: {
      type: String,
      default() {
        return '12px'
      },
    },
  },
  data() {
    return {}
  },
}
</script>

<style lang="scss" scoped>
.label {
  font-family: '宋体';
  display: inline-block;
  background-color: var(--color-bg);
  user-select: none;
}
</style>
