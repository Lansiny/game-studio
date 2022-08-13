<template>
  <span class="label" :style="{ height: h, width: w, top: y, left: x, 'text-align': textAlign }">
    <slot></slot>
  </span>
</template>

<script>
export default {
  name: 'Label',
  props: {
    textAlign: {
      type: String,
      default() {
        return 'center'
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
  },
  data() {
    return {}
  },
}
</script>

<style scoped>
.label {
  position: absolute;
  display: inline-block;
  background-color: var(--color-bg);
  user-select: none;
  padding: 0;
}
</style>
