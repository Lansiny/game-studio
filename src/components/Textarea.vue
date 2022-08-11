<template>
  <textarea v-model="text" class="textarea" :style="{ height, width, top: y, left: x, position }" />
</template>

<script>
export default {
  name: 'Textarea',
  props: {
    text: {
      type: String,
      default() {
        return ''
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
  },
  data() {
    return {}
  },
}
</script>

<style lang="scss" scoped>
.textarea {
  resize: none;
}

.textarea:focus {
  outline: 0;
}
</style>
