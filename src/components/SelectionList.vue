<template>
  <ul class="list">
    <li
      v-for="(item, index) in list"
      :class="{ item: true, 'item-active': active === index }"
      :key="`list-${name}-${item.label}-${index}`"
      tabindex="-1"
      :title="item.note ? item.note : index + '&nbsp;' + item.label"
      @click="select(index)"
      @dblclick="$emit('ondblclick', item, name)"
      @keydown.ctrl.x="cut"
      @keydown.ctrl.c="copy"
      @keydown.ctrl.v="paste"
      @keydown.delete="del"
    >
      <span :class="[{ 'item-id': true, 'item-id-active': active === index }]" :style="{ width: idLength + 'px' }">
        {{ index }}
      </span>
      <span :class="{ 'item-label': true, 'item-label-active': active === index }">{{ item.label }}</span>
    </li>
  </ul>
</template>

<script>
export default {
  name: 'SelectionList',
  props: {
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
    defaultActive: {
      type: Number,
      default() {
        return 0
      },
    },
  },
  data() {
    return {
      active: this.defaultActive,
      clipboard: {},
    }
  },
  computed: {
    idLength() {
      let length = this.max.toString().length
      if (this.max % Math.pow(10, length - 1) === 0) {
        length -= 1
      }
      return length * 7 + 6
    },
  },
  methods: {
    select(index) {
      this.active = index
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
  mounted() {
    console.log(this.list)
  },
}
</script>

<style lang="scss" scoped>
.list {
  width: calc(100% - 4px);
  border: 2px inset var(--color-list-border);
  background-color: var(--color-list-bg);
  height: calc(100% - 4px);
  overflow-y: auto;
}
.item {
  font-size: 14px;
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
