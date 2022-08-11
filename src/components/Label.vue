<template>
  <span class="label" :style="{ height, width, top: y, left: x, position, padding, 'font-size': fontSize }">
    <slot></slot>
  </span>
</template>

<script>
export default {
  name: 'Label',
  props: {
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
    padding: {
      type: String,
      default() {
        return '2px 4px'
      },
    },
    fontSize: {
      type: String,
      default() {
        return '14px'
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
