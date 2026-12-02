<template>
  <Modal
    :visible="visible"
    title="参数与返回"
    width="760px"
    @update:visible="$emit('update:visible', $event)"
    @close="$emit('close')"
  >
    <div class="signature">
      <p class="hint">
        参数由调用方传入；局部变量每次调用重新初始化。命令型公共事件最多返回一个值，脚本型可以返回多个。
      </p>

      <section class="block">
        <header class="block-head">
          <span>参数</span>
          <span class="block-meta">{{ draft.params.length }} / 8</span>
          <button type="button" class="tiny" :disabled="draft.params.length >= 8" @click="addRow('params')">＋</button>
        </header>
        <div v-if="!draft.params.length" class="empty">没有参数。</div>
        <div v-for="(row, index) in draft.params" :key="'param-' + index" class="row">
          <input v-model="row.name" class="name-input" spellcheck="false" :placeholder="'参数' + (index + 1)" />
          <select v-model.number="row.type" class="type-select">
            <option v-for="item in typeOptions" :key="'t-' + item.value" :value="item.value">{{ item.label }}</option>
          </select>
          <DefaultEditor :row="row" />
          <button type="button" class="tiny" title="删除" @click="draft.params.splice(index, 1)">×</button>
        </div>
      </section>

      <section class="block">
        <header class="block-head">
          <span>局部变量</span>
          <span class="block-meta">{{ draft.locals.length }} / 16</span>
          <button type="button" class="tiny" :disabled="draft.locals.length >= 16" @click="addRow('locals')">＋</button>
        </header>
        <div v-if="!draft.locals.length" class="empty">没有局部变量。</div>
        <div v-for="(row, index) in draft.locals" :key="'local-' + index" class="row">
          <input v-model="row.name" class="name-input" spellcheck="false" :placeholder="'局部' + (index + 1)" />
          <select v-model.number="row.type" class="type-select">
            <option v-for="item in typeOptions" :key="'lt-' + item.value" :value="item.value">{{ item.label }}</option>
          </select>
          <DefaultEditor :row="row" />
          <button type="button" class="tiny" title="删除" @click="draft.locals.splice(index, 1)">×</button>
        </div>
      </section>

      <section class="block">
        <header class="block-head">
          <span>返回值</span>
          <span v-if="isCommand" class="block-meta">最多 1 个</span>
          <button
            v-if="!isCommand"
            type="button"
            class="tiny"
            @click="addRow('returns')"
          >＋</button>
          <button
            v-else
            type="button"
            class="tiny"
            :disabled="draft.returns.length >= 1"
            @click="addReturn"
          >＋</button>
        </header>

        <div v-if="isCommand" class="return-config">
          <label class="check-line">
            <input type="checkbox" :checked="draft.returns.length > 0" @change="toggleReturn($event.target.checked)" />
            <span>有返回值</span>
          </label>
          <template v-if="draft.returns.length">
            <div class="row">
              <input v-model="draft.returns[0].name" class="name-input" spellcheck="false" placeholder="返回值名称" />
              <select v-model.number="draft.returns[0].type" class="type-select">
                <option v-for="item in typeOptions" :key="'rt-' + item.value" :value="item.value">{{ item.label }}</option>
              </select>
            </div>
            <div class="row">
              <select v-model.number="returnScope" class="source-select">
                <option :value="0">来源：参数</option>
                <option :value="1">来源：局部变量</option>
                <option :value="2">来源：常量</option>
              </select>
              <select v-if="returnScope !== 2" v-model.number="returnIndex" class="grow">
                <option v-for="slot in sourceSlots" :key="'slot-' + slot.value" :value="slot.value">{{ slot.label }}</option>
              </select>
              <input v-else v-model="returnConstant" class="grow" placeholder="常量值" />
            </div>
          </template>
        </div>

        <template v-else>
          <div v-if="!draft.returns.length" class="empty">没有返回值。</div>
          <div v-for="(row, index) in draft.returns" :key="'ret-' + index" class="row">
            <input v-model="row.name" class="name-input" spellcheck="false" :placeholder="'返回' + (index + 1)" />
            <select v-model.number="row.type" class="type-select">
              <option v-for="item in typeOptions" :key="'rtt-' + item.value" :value="item.value">{{ item.label }}</option>
            </select>
            <DefaultEditor :row="row" />
            <button type="button" class="tiny" title="删除" @click="draft.returns.splice(index, 1)">×</button>
          </div>
        </template>
      </section>
    </div>

    <template #footer>
      <button type="button" @click="$emit('update:visible', false)">取消</button>
      <button type="button" class="primary" @click="save">确定</button>
    </template>
  </Modal>
</template>

<script>
import Modal from '@/components/Modal.vue'
import DefaultEditor from '@/components/event/DefaultValueEditor.vue'

function clone(value) {
  return JSON.parse(JSON.stringify(value))
}

export default {
  name: 'SignatureForm',
  components: { Modal, DefaultEditor },
  props: {
    visible: {
      type: Boolean,
      default: false,
    },
    event: {
      type: Object,
      default() {
        return null
      },
    },
  },
  data() {
    return {
      draft: { params: [], locals: [], returns: [] },
      returnScope: 1,
      returnIndex: 0,
      returnConstant: '',
      typeOptions: [
        { value: 0, label: '数字' },
        { value: 1, label: '字符串' },
        { value: 2, label: '布尔' },
        { value: 3, label: '任意' },
      ],
    }
  },
  computed: {
    isCommand() {
      return !this.event || this.event.kind !== 1
    },
    sourceSlots() {
      const list = []
      if (this.returnScope === 0) {
        this.draft.params.forEach((row, index) =>
          list.push({ value: index, label: `参数·${row.name || index + 1}` })
        )
      } else {
        this.draft.locals.forEach((row, index) =>
          list.push({ value: index, label: `局部·${row.name || index + 1}` })
        )
      }
      return list
    },
  },
  watch: {
    visible(value) {
      if (value) this.reset()
    },
  },
  methods: {
    reset() {
      const source = this.event || {}
      this.draft = {
        params: clone(source.params || []),
        locals: clone(source.locals || []),
        returns: clone(source.returns || []),
      }
      const returnSource = source.returnSource || null
      this.returnScope = returnSource ? returnSource.scope : 1
      this.returnIndex = returnSource && returnSource.index !== undefined ? returnSource.index : 0
      this.returnConstant =
        returnSource && returnSource.value !== undefined && returnSource.value !== null
          ? String(returnSource.value)
          : ''
    },
    addRow(field) {
      const row = { name: '', type: 0, default: 0 }
      if (field === 'params') row.default = 0
      this.draft[field].push(row)
    },
    addReturn() {
      if (this.draft.returns.length) return
      this.draft.returns.push({ name: '结果', type: 0, default: 0 })
    },
    toggleReturn(checked) {
      if (checked) {
        this.addReturn()
      } else {
        this.draft.returns = []
      }
    },
    save() {
      const params = this.draft.params
        .filter((row) => row.name.trim())
        .map((row) => ({ name: row.name.trim(), type: row.type, default: row.default }))
      const locals = this.draft.locals
        .filter((row) => row.name.trim())
        .map((row) => ({ name: row.name.trim(), type: row.type, default: row.default }))
      let returns = this.draft.returns
        .filter((row) => row.name.trim())
        .map((row) => ({ name: row.name.trim(), type: row.type, default: row.default }))
      let returnSource = null
      if (!this.isCommand) {
        returnSource = null
      } else if (returns.length) {
        returns = returns.slice(0, 1)
        if (this.returnScope === 2) {
          const type = returns[0].type
          const value = type === 1 ? this.returnConstant : Number(this.returnConstant) || 0
          returnSource = { scope: 2, value }
        } else {
          const index = Math.max(0, Number(this.returnIndex) || 0)
          returnSource = { scope: this.returnScope, index }
        }
      } else {
        returns = []
      }
      this.$emit('save', { params, locals, returns, returnSource })
      this.$emit('update:visible', false)
    },
  },
}
</script>

<style scoped>
.signature {
  display: flex;
  flex-direction: column;
  gap: 14px;
}

.signature :deep(input),
.signature :deep(select),
.signature :deep(button) {
  position: static;
}

.hint {
  margin: 0;
  color: var(--text-dim);
  font-size: 12px;
  line-height: 1.6;
}

.block {
  display: flex;
  flex-direction: column;
  gap: 6px;
}

.block-head {
  display: flex;
  align-items: center;
  gap: 8px;
  color: var(--text-muted);
  font-size: 13px;
  font-weight: 600;
}

.block-meta {
  margin-left: auto;
  color: var(--text-dim);
  font-size: 11px;
  font-weight: 400;
}

.row {
  display: flex;
  align-items: center;
  gap: 8px;
}

.row input,
.row select {
  position: static;
  height: 28px;
  font-size: 12px;
}

.name-input {
  flex: 0 0 160px;
}

.type-select {
  flex: 0 0 88px;
}

.source-select {
  flex: 0 0 128px;
}

.grow {
  flex: 1 1 0;
  min-width: 0;
}

.default-input {
  flex: 1 1 0;
  min-width: 0;
}

.empty {
  color: var(--text-dim);
  font-size: 12px;
}

.return-config {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.check-line {
  position: static;
  display: inline-flex;
  align-items: center;
  gap: 6px;
  background: transparent;
  color: var(--text-muted);
  font-size: 13px;
}

.check-line input {
  width: 16px;
  height: 16px;
  margin: 0;
}

.tiny {
  position: static;
  width: 26px;
  height: 26px;
  padding: 0;
  background: transparent;
  border: 1px solid var(--border);
  color: var(--text-muted);
}

.tiny:hover:not(:disabled) {
  background: var(--bg-3);
  color: var(--text);
}

.primary {
  background: var(--accent);
  border-color: var(--accent);
  color: #fff;
}
</style>
