<template>
  <input
    type="text"
    :value="text"
    @input="$emit('update:text', $event.target.value)"
    class="input"
    :placeholder="placeholder"
    :style="{ height: h, width: w, top: y, left: x, position }"
    spellcheck="false"
    :disabled="disabled"
  />
</template>

<script>
export default {
  name: 'InputText',
  emits: ['update:text'],
  props: {
    disabled: {
      type: Boolean,
      default() {
        return false
      },
    },
    text: {
      type: String,
      default() {
        return ''
      },
    },
    placeholder: {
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
  },
  data() {
    return {}
  },
}
</script>

<style lang="scss" scoped>
.input {
  font-family: '宋体';

  font-size: 12px;
  resize: none;
}

.input:focus {
  outline: 0;
}
</style>
