<template>
  <button class="button" :style="{ height, width, top: y, left: x, position, padding }">
    {{ label }}
  </button>
</template>

<script>
export default {
  name: 'Button',
  props: {
    label: {
      type: String,
      default() {
        return 'Button'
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
    padding: {
      type: String,
      default() {
        return '2px 8px'
      },
    },
  },
  data() {
    return {}
  },
}
</script>

<style lang="scss" scoped>
.button {
  font-family: '宋体';
  margin: 0;
  background-color: var(--color-grey-light1);
  border-top: 1px solid var(--color-light);
  border-left: 1px solid var(--color-light);
  border-bottom: 2px solid var(--color-grey-light4);
  border-right: 2px solid var(--color-grey-light4);
  user-select: none;
}

.button:active {
  box-shadow: 0px 0px 1px 1px var(--color-grey-light4) inset;
  border: 1.5px solid var(--color-grey-dark1);
}
</style>
