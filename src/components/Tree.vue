<template>
  <div class="tree">
    <div class="tree-item">
      <span class="tree-icon-none" v-if="!isOpenable"></span>
      <span class="tree-icon" v-if="isOpenable" @click="toggle">{{ isOpened ? '－' : '＋' }}</span>
      <span class="tree-text">{{ treeData.label }}</span>
    </div>
    <ul v-if="isOpenable" v-show="isOpened">
      <Tree v-for="(item, index) in treeData.list" :treeData="item" :key="'tree' + item.label + index"></Tree>
    </ul>
  </div>
</template>

<script>
export default {
  name: 'Tree',
  props: {
    treeData: {
      type: Object,
      required: true,
    },
    active: {
      type: Number,
      default() {
        return 0
      },
    },
    name: {
      type: String,
      required: true,
      default() {
        return 'Tree'
      },
    },
  },
  computed: {
    isOpenable() {
      return this.treeData.list && this.treeData.list.length
    },
  },
  data() {
    return {
      isOpened: false,
    }
  },
  methods: {
    toggle() {
      this.isOpened = !this.isOpened
    },
  },
}
</script>

<style scoped>
.tree {
  background-color: var(--color-list-bg);
  user-select: none;
}

.tree ul {
  padding-left: 18px;
}

.tree-item {
  height: 16px;
}

.tree-icon {
  display: inline-block;
  margin-right: 6px;
  height: 11px;
  width: 12px;
  font-size: 12px;
  border: 1px solid var(--color-text);
  cursor: pointer;
}

.tree-icon-none {
  display: inline-block;
  margin-right: 6px;
  height: 11px;
  width: 12px;
  font-size: 12px;
  border: 1px solid var(--color-list-bg);
}

.tree-text {
  /* height: 16px; */
}
</style>
