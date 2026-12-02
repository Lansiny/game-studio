<template>
  <Modal
    :visible="visible"
    title="插入命令"
    width="720px"
    @update:visible="$emit('update:visible', $event)"
    @close="$emit('close')"
  >
    <div class="picker">
      <input ref="search" v-model="keyword" class="search" placeholder="搜索命令…" spellcheck="false" @keydown="onKeydown" />
      <div class="picker-body">
        <ul class="categories">
          <li
            v-for="group in groups"
            :key="group.id"
            :class="{ active: group.id === category }"
            @click="selectCategory(group.id)"
          >
            <span>{{ group.label }}</span>
            <span class="num">{{ group.items.length }}</span>
          </li>
        </ul>
        <ul ref="list" class="commands" @keydown="onKeydown">
          <li
            v-for="(item, index) in items"
            :key="item.key"
            :class="{ active: index === highlight }"
            @mouseenter="highlight = index"
            @click="pick(item)"
            @dblclick="pick(item)"
          >
            <Icon class="cmd-icon" :name="item.icon" />
            <div class="meta">
              <span class="name">{{ item.label }}</span>
              <span v-if="item.note" class="note">{{ item.note }}</span>
            </div>
          </li>
          <li v-if="!items.length" class="empty">没有匹配的命令</li>
        </ul>
      </div>
      <p class="hint">双击或 Enter 插入 · Esc 关闭</p>
    </div>
  </Modal>
</template>

<script>
import Modal from '@/components/Modal.vue'
import Icon from '@/components/Icon.vue'

export default {
  name: 'CommandPicker',
  components: { Modal, Icon },
  props: {
    visible: {
      type: Boolean,
      default: false,
    },
    groups: {
      type: Array,
      default() {
        return []
      },
    },
  },
  data() {
    return {
      keyword: '',
      category: '',
      highlight: 0,
    }
  },
  computed: {
    filteredGroups() {
      const keyword = this.keyword.trim().toLowerCase()
      return this.groups
        .map((group) => ({
          ...group,
          items: keyword
            ? group.items.filter(
                (item) =>
                  item.label.toLowerCase().includes(keyword) || (item.note || '').toLowerCase().includes(keyword)
              )
            : group.items,
        }))
        .filter((group) => group.items.length)
    },
    activeGroups() {
      if (!this.keyword.trim()) return this.filteredGroups
      const items = []
      for (const group of this.filteredGroups) items.push(...group.items)
      return [{ id: 'search', label: '搜索结果', items }]
    },
    items() {
      const group = this.activeGroups.find((item) => item.id === this.category) || this.activeGroups[0]
      return group ? group.items : []
    },
  },
  watch: {
    visible(value) {
      if (!value) return
      this.keyword = ''
      this.category = this.groups.length ? this.groups[0].id : ''
      this.highlight = 0
      this.$nextTick(() => {
        if (this.$refs.search) this.$refs.search.focus()
      })
    },
    keyword() {
      this.category = this.activeGroups.length ? this.activeGroups[0].id : ''
      this.highlight = 0
    },
    items() {
      this.highlight = 0
    },
  },
  methods: {
    selectCategory(id) {
      this.category = id
      this.highlight = 0
    },
    pick(item) {
      if (!item) return
      this.$emit('pick', item.key)
    },
    onKeydown(event) {
      const key = event.key
      if (key === 'ArrowDown') {
        event.preventDefault()
        if (this.items.length) this.highlight = Math.min(this.items.length - 1, this.highlight + 1)
        return
      }
      if (key === 'ArrowUp') {
        event.preventDefault()
        if (this.items.length) this.highlight = Math.max(0, this.highlight - 1)
        return
      }
      if (key === 'Enter') {
        event.preventDefault()
        this.pick(this.items[this.highlight])
      }
    },
  },
}
</script>

<style scoped>
.picker {
  display: flex;
  flex-direction: column;
  gap: 10px;
}

.search {
  position: static;
  width: 100%;
  height: 30px;
  padding: 0 10px;
}

.picker-body {
  display: grid;
  grid-template-columns: 160px minmax(0, 1fr);
  gap: 8px;
  min-height: 320px;
}

.categories {
  margin: 0;
  padding: 6px;
  list-style: none;
  border: 1px solid var(--border);
  border-radius: 8px;
  background: var(--bg-0);
  overflow: auto;
}

.categories li {
  display: flex;
  align-items: center;
  justify-content: space-between;
  height: 30px;
  padding: 0 8px;
  border-radius: 6px;
  color: var(--text-muted);
  font-size: 13px;
  cursor: pointer;
  user-select: none;
}

.categories li:hover {
  background: var(--bg-2);
}

.categories li.active {
  background: var(--accent-soft);
  color: var(--accent-hover);
}

.categories .num {
  color: var(--text-dim);
  font-size: 11px;
}

.commands {
  margin: 0;
  padding: 6px;
  list-style: none;
  border: 1px solid var(--border);
  border-radius: 8px;
  overflow: auto;
}

.commands li {
  display: flex;
  align-items: center;
  gap: 10px;
  min-height: 44px;
  padding: 6px 10px;
  border-radius: 6px;
  cursor: pointer;
  user-select: none;
}

.commands li:hover,
.commands li.active {
  background: var(--bg-2);
}

.commands li.active {
  background: var(--accent-soft);
}

.commands .cmd-icon {
  color: var(--accent);
}

.meta {
  display: flex;
  flex-direction: column;
  gap: 2px;
  min-width: 0;
}

.meta .name {
  color: var(--text);
  font-size: 13px;
}

.meta .note {
  color: var(--text-dim);
  font-size: 12px;
  line-height: 1.4;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.empty {
  justify-content: center;
  color: var(--text-dim);
  font-size: 13px;
  cursor: default;
}

.hint {
  margin: 0;
  color: var(--text-dim);
  font-size: 12px;
}
</style>
