<template>
  <label class="label" :style="styleList">
    <slot></slot>
  </label>
</template>

<script>
export default {
  name: 'Label',
  props: {
    styleList: {
      type: [Object, String],
      default() {
        return {}
      },
    },
  },
  data() {
    return {}
  },
}
</script>

<style scoped></style>
