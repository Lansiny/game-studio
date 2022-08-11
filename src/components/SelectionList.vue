<template>
  <ul class="list" :style="{ height: h, width: w, top: y, left: x, position }">
    <li
      v-for="(item, index) in list"
      :class="{ item: true, 'item-active': active === index }"
      :style="{ width: `calc(12px + ${w})` }"
      :key="`list-${name}-${index}`"
      tabindex="-1"
      :title="item.note ? item.note : index + '&nbsp;' + item.label"
      @click="$emit('onclick', index, item, name)"
      @dblclick="$emit('ondblclick', index, item, name)"
      @keydown.ctrl.x="cut"
      @keydown.ctrl.c="copy"
      @keydown.ctrl.v="paste"
      @keydown.delete="del"
    >
      <span :class="[{ 'item-id': true, 'item-id-active': active === index }]" :style="{ width: idLength + 'px' }">
        {{ index }}
      </span>
      <span :class="{ 'item-label': true, 'item-label-active': active === index }">{{ getLabel(item.label, index) }}</span>
    </li>
  </ul>
</template>

<script>
export default {
  name: 'SelectionList',
  props: {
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
    w: {
      type: String,
      default() {
        return 'calc(100% - 4px)'
      },
    },
    h: {
      type: String,
      default() {
        return 'calc(100% - 4px)'
      },
    },
    emptyItem: {
      type: Object,
      default() {
        return { label: '', note: '' }
      },
    },
    list: {
      type: Array,
      default() {
        return [{ label: '', note: '' }]
      },
    },
    name: {
      type: String,
      required: true,
      default() {
        return 'List'
      },
    },
    max: {
      type: Number,
      default() {
        return 1000
      },
    },
    active: {
      type: Number,
      default() {
        return 0
      },
    },
    labelMaxWidth: {
      type: Number,
      default() {
        return 12 * 20
      },
    },
  },
  data() {
    return {
      clipboard: {},
    }
  },
  computed: {
    idLength() {
      let length = this.max.toString().length
      if (this.max % Math.pow(10, length - 1) === 0) {
        length -= 1
      }
      return length * 6 + 6
    },
  },
  methods: {
    getLabel(label) {
      let str = label
      let canvas = document.createElement('canvas')
      let context = canvas.getContext('2d')
      context.font = '14px 宋体'
      let strWidth = context.measureText(label).width
      canvas = null
      context = null
      if (strWidth > this.labelMaxWidth) {
        return str.slice(0, this.labelMaxWidth / 14 - 2) + '...'
      } else {
        return str
      }
    },
    del() {
      const { ...template } = this.emptyItem
      this.list[this.active] = template
    },
    cut() {
      const { ...clipboard } = this.list[this.active]
      this.clipboard = clipboard
      this.del()
    },
    copy() {
      const { ...clipboard } = this.list[this.active]
      this.clipboard = clipboard
    },
    paste() {
      const { ...clipboard } = this.clipboard
      this.list[this.active] = clipboard
    },
  },
}
</script>

<style lang="scss" scoped>
.list {
  border: 2px inset var(--color-list-border);
  background-color: var(--color-list-bg);
  overflow-y: auto;
}
.item {
  font-size: 12px;
  user-select: none;
  color: var(--color-list-label);
  line-height: 1;
}

.item-id {
  display: inline-block;
  text-align: right;
  padding-left: 2px;
  padding-right: 4px;
  margin-right: 4px;
  border-right: 1px solid var(--color-list-label);
  color: var(--color-text);
}

.item-label {
  display: inline-block;
  width: auto;
  color: var(--color-text);
}

.item-active {
  background-color: var(--color-list-active-bg);
}

.item-id-active {
  border-right: 1px solid var(--color-list-bg);
  color: var(--color-list-bg);
}

.item-label-active {
  color: var(--color-list-bg);
}
</style>
