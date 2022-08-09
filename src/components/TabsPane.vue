<template>
  <div :class="{ 'tabs-pane': true, '.tabs-pane-active': isActive }" >
    <div class="tabs-pane-ico" :style="{ 'background-image': `url(${iconPath})` }">
      <slot></slot>
    </div>
  </div>
</template>

<script>
export default {
  name: 'Tabs',
  props: {
    isActive: {
      type: Boolean,
      default() {
        return false
      },
    },
    iconPath: {
      type: String,
      default() {
        return ''
      },
    },
  },
  data() {
    return {}
  },
}
</script>

<style lang="scss" scoped>
.tabs-pane {
  float: left;
  margin-top: 2px;
  height: 20px;
  width: 20px;
  background-color: var(--color-bg);
  border-top: 1px solid var(--color-grey-light2);
  border-left: 1px solid var(--color-grey-light2);
  border-bottom: 2px solid var(--color-grey-light4);
  border-right: 2px solid var(--color-grey-light4);
  user-select: none;
}

.tabs-pane-active {
  box-shadow: 0.5px 0.5px 1px 1px var(--color-grey-light4) inset;
  border-top: 1.5px solid var(--color-grey-dark1);
  border-left: 1.5px solid var(--color-grey-dark1);
  border-bottom: 1.5px solid var(--color-grey-light3);
  border-right: 1.5px solid var(--color-grey-light3);
}

.tabs-pane-ico {
  height: 16px;
  width: 16px;
  margin: 2px;
}
</style>
