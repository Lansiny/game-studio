<template>
  <ul class="list">
    <li
      v-for="(item, index) in list"
      :class="{ item: true, 'item-active': active === index }"
      :key="`list-${name}-${item.label}-${index}`"
    >
      <span :class="{ 'item-id': true, 'item-id-active': active === index }" :style="{ width: idLength + 'px' }">
        {{ index }}
      </span>
      <span class="item-label">{{ item.label }}</span>
    </li>
  </ul>
</template>

<script>
export default {
  name: 'SelectionList',
  props: {
    list: {
      type: Array,
      required: true,
      default() {
        return [{ label: '', value: 0 }]
      },
    },
    isDisabled: {
      type: Boolean,
      required: true,
      default() {
        return false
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
      required: true,
      default() {
        return 1000
      },
    },
    active: {
      type: Number,
      required: true,
      default() {
        return 0
      },
    },
  },
  data() {
    return {}
  },
  computed: {
    idLength() {
      let length = this.max.toString().length
      if (this.max % Math.pow(10, length - 1) === 0) {
        length -= 1
      }
      return length * 7
    },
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
  padding: 0px 2px;
  margin-right: 2px;
  border-right: 1px solid var(--color-list-label);
}

.item-label {
  display: inline-block;
  width: auto;
}

.item-active {
  background-color: var(--color-list-active-bg);
  color: var(--color-list-bg);
}

.item-id-active {
  border-right: 1px solid var(--color-list-bg);
}
</style>
