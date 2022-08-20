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
      treeData: {
        label: '',
        list: [
          {
            label: 'A',
            list: [
              {
                label: 'A-1',
              },
              {
                label: 'A-2',
                list: [
                  {
                    label: 'A-2-1',
                  },
                ],
              },
              {
                label: 'A-3',
              },
              {
                label: 'A-4',
                list: [
                  {
                    label: 'A-4-1',
                  },
                  {
                    label: 'A-4-2',
                  },
                  {
                    label: 'A-4-3',
                  },
                ],
              },
            ],
          },
          {
            label: 'B',
            list: [
              {
                label: 'B-1',
              },
            ],
          },
          {
            label: 'C',
            list: [
              {
                label: 'C-1',
              },
              {
                label: 'C-2',
              },
            ],
          },
        ],
      },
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
