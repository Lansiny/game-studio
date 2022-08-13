<template>
  <ul class="list" :style="{ height: h, width: w, top: y, left: x }">
    <li
      v-for="(item, index) in list"
      :class="{ item: true, 'item-active': active === index }"
      :key="`list-${name}-${index}`"
      tabindex="-1"
      :title="item.label ? item.label : item"
      @click="$emit('onclick', index, item, name)"
      @dblclick="$emit('ondblclick', index, item, name)"
      @keydown.ctrl.x="cut"
      @keydown.ctrl.c="copy"
      @keydown.ctrl.v="paste"
      @keydown.delete="del"
      @keydown.up="$emit('moveup', index, item, name)"
      @keydown.down="$emit('movedown', index, item, name)"
    >
      <span
        v-show="isShowId"
        :class="{ 'item-id': true, 'item-id-active': active === index }"
        :style="{ width: idLength + 'px' }"
      >
        {{ index }}
      </span>
      <span :class="{ 'item-label': true, 'item-label-active': active === index }">{{ item.label ? item.label : item }}</span>
    </li>
  </ul>
</template>

<script>
export default {
  name: 'SelectionList',
  props: {
    isShowId: {
      type: Boolean,
      default() {
        return true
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
    w: {
      type: String,
      default() {
        return '100px'
      },
    },
    h: {
      type: String,
      default() {
        return '100px'
      },
    },
    emptyItem: {
      type: [Object, String],
      default() {
        return ''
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
    del() {
      const type = typeof this.emptyItem
      if (type === 'object') {
        const { ...template } = this.emptyItem
        this.list[this.active] = template
      } else {
        this.list[this.active] = this.emptyItem
      }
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

<style scoped>
.list {
  border: 2px inset var(--color-list-border);
  background-color: var(--color-list-bg);
  overflow: auto;
  position: absolute;
}
.item {
  user-select: none;
  color: var(--color-list-label);
  line-height: 1;
  white-space: nowrap;
  overflow: hidden;
}

.item-id {
  display: inline-block;
  text-align: right;
  padding-left: 2px;
  padding-right: 2px;
  border-right: 1px solid var(--color-list-label);
  color: var(--color-text);
}

.item-label {
  display: inline-block;
  padding-right: 6px;
  padding-left: 6px;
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
