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
  margin-top: 10px;
  border: 1px solid var(--border);
  border-radius: var(--radius-lg);
  background: var(--bg-1);
  box-shadow: 0 2px 10px rgba(0, 0, 0, 0.22);
}

.box-body {
  height: 100%;
  width: 100%;
}

.box-label {
  display: inline-block;
  position: absolute;
  top: -10px;
  left: 12px;
  padding: 0 9px;
  line-height: 15px;
  border: 1px solid var(--border);
  border-radius: 999px;
  background: var(--bg-1);
  color: var(--text-muted);
  font-size: 12px;
  user-select: none;
  text-align: center;
}
</style>
