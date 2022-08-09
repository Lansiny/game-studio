<template>
  <div class="tabs">
    <slot></slot>
  </div>
</template>

<script>
export default {
  name: 'Tabs',
  props: {},
  data() {
    return {}
  },
}
</script>

<style lang="scss" scoped>
.tabs {
  padding: 0 4px;
  height: 24px;
  width: calc(100% - 8px);
  margin-top: 2px;
  background-color: var(--color-bg);
  border-top: 1px solid var(--color-grey-light4);
  border-bottom: 2px solid var(--color-grey-light4);
}
</style>
