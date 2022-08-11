<template>
  <input
    type="number"
    :value="number"
    @input="$emit('update:number', $event.target.value)"
    @change="handelChange($event)"
    class="input"
    :placeholder="placeholder"
    :style="{ height: h, width: w, top: y, left: x, position }"
    spellcheck="false"
    :disabled="disabled"
    :max="max"
    :min="min"
    @mousewheel="handleWheel"
  />
</template>

<script>
export default {
  name: 'InputNumber',
  emits: ['update:number'],
  props: {
    disabled: {
      type: Boolean,
      default() {
        return false
      },
    },
    number: {
      type: [Number, String],
      default() {
        return 0
      },
    },
    min: {
      type: Number,
      default() {
        return -Infinity
      },
    },
    max: {
      type: Number,
      default() {
        return Infinity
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
  methods: {
    handleWheel(e) {
      // 好像啥也不用干
    },
    handelChange(e) {
      console.log(e.target.value)
      if (e.target.value > this.max) {
        e.target.value = this.max
      }
      if (e.target.value < this.min) {
        e.target.value = this.min
      }
    },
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
