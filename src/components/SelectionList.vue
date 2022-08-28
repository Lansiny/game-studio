<template>
  <ul class="list" :style="styleList">
    <li
      v-for="(item, index) in list"
      :class="{ item: true, 'item-active': active === index }"
      :key="`list-${name}-${item.id ? item.id : index}`"
      tabindex="-1"
      :title="item.label ? item.label : item"
      @click="$emit('onclick', index, name)"
      @dblclick="$emit('ondblclick', index, name)"
      @keydown.ctrl.x="$emit('cut', index, name)"
      @keydown.ctrl.c="$emit('copy', index, name)"
      @keydown.ctrl.v="$emit('paste', index, name)"
      @keydown.ctrl.d="$emit('clear', index, name)"
      @keydown.delete="$emit('del', index, name)"
      @keydown.insert="$emit('insert', index, name)"
      @keydown.up="$emit('selectUp', index, name)"
      @keydown.down="$emit('selectDown', index, name)"
    >
      <span
        v-show="isShowId"
        :class="{ 'item-id': true, 'item-id-active': active === index }"
        :style="{ width: idLength + 'px' }"
      >
        {{ item.id }}
      </span>
      <span :class="{ 'item-label': true, 'item-label-active': active === index }">
        {{ item[label] ? item[label] : item[label] === '' ? item[label] : item }}
      </span>
    </li>
  </ul>
</template>

<script>
export default {
  name: 'SelectionList',
  props: {
    label: {
      type: String,
      default() {
        return 'label'
      },
    },
    styleList: {
      type: [Object, String],
      default() {
        return {}
      },
    },
    isShowId: {
      type: Boolean,
      default() {
        return true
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
  computed: {
    idLength() {
      let length = this.max.toString().length
      if (this.max % Math.pow(10, length - 1) === 0) {
        length -= 1
      }
      return length * 7 + 4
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
  white-space: nowrap;
  overflow: hidden;
  font-size: 12px;
  /* line-height: 1; */
}

.item-id {
  display: inline-block;
  text-align: right;
  padding-left: 4px;
  padding-right: 4px;
  border-right: 1px solid var(--color-list-label);
  color: var(--color-text);
}

.item-label {
  display: inline-block;
  padding-right: 4px;
  padding-left: 4px;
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
