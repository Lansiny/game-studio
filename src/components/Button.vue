<template>
  <button :class="{ button: true, 'button-active': active }" :style="{ height: h, width: w, top: y, left: x, position, padding }">
    <!-- 用了label就最好别用slot -->
    {{ label }}
    <slot></slot>
  </button>
</template>

<script>
export default {
  name: 'Button',
  props: {
    active: {
      type: Boolean,
      default() {
        return false
      },
    },
    label: {
      type: String,
      default() {
        return ''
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
  font-size: 12px;
  margin: 0;
  background-color: var(--color-grey-light1);
  border-top: 1px solid var(--color-light);
  border-left: 1px solid var(--color-light);
  border-bottom: 2px solid var(--color-grey-light4);
  border-right: 2px solid var(--color-grey-light4);
  user-select: none;
}

.button-active {
  box-shadow: 0px 0px 1px 1px var(--color-grey-light4) inset;
  border: 1.5px solid var(--color-grey-dark1);
}

.button:active {
  box-shadow: 0px 0px 1px 1px var(--color-grey-light4) inset;
  border: 1.5px solid var(--color-grey-dark1);
}
</style>
