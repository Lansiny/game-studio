<template>
  <div class="box" :style="{ height: h, width: w, top: y, left: x }">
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
        return ''
      },
    },
    w: {
      type: String,
      default() {
        return '300px'
      },
    },
    h: {
      type: String,
      default() {
        return '200px'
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
.box {
  position: absolute;
  padding-top: 8px;
  margin-top: 10px;
  border: 1px solid var(--color-box-border);
}

.box-body {
  height: 100%;
  width: 100%;
}

.box-label {
  display: inline-block;
  position: absolute;
  top: -8px;
  margin-left: 6px;
  padding: 0px 3px;
  background: var(--color-bg);
  text-align: center;
  user-select: none;
  color: var(--color-box-label);
}
</style>
