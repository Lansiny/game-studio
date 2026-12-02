<template>
  <Modal
    :visible="visible"
    :title="title"
    width="700px"
    @update:visible="$emit('update:visible', $event)"
    @close="$emit('close')"
  >
    <div class="command-form">
      <div v-for="attr in fields" :key="'field-' + attr.id" class="form-row">
        <label>{{ attr.label }}</label>
        <FieldControl
          :attr="attr"
          :modelValue="draft.value[attr.id]"
          :options="optionsFor(attr)"
          :locals="callerLocals"
          :prefixPath="context.prefixPath"
          @update:modelValue="setFieldValue(attr, $event)"
        />
      </div>

      <template v-if="isIf">
        <div class="section-head">
          <span>条件</span>
          <button type="button" class="tiny" title="添加条件" @click="addCondition">＋</button>
        </div>
        <div v-if="!conditions.length" class="section-empty">没有条件时按“成立”处理；至少加一条才有意义。</div>
        <div v-for="(condition, index) in conditions" :key="'cond-' + index" class="condition-row">
          <select v-model.number="condition.source" class="source-select" @change="onSourceChange(condition)">
            <option :value="0">开关</option>
            <option :value="1">变量</option>
            <option :value="2">数据项属性</option>
          </select>

          <template v-if="condition.source === 0">
            <select v-model.number="condition.switchId" class="grow">
              <option v-for="item in switchOptions" :key="'sw-' + item.value" :value="item.value">{{ item.label }}</option>
            </select>
            <span class="cond-tail">为开</span>
          </template>

          <template v-else-if="condition.source === 1">
            <select v-model.number="condition.variableId" class="grow">
              <option v-for="item in variableOptions" :key="'var-' + item.value" :value="item.value">{{ item.label }}</option>
            </select>
            <select v-model.number="condition.operator" class="op-select">
              <option v-for="op in operators" :key="'op-' + op.value" :value="op.value">{{ op.label }}</option>
            </select>
            <input v-model.number="condition.value" class="num-input" type="number" />
          </template>

          <template v-else>
            <select v-model="condition.db" class="db-select" @change="onDbChange(condition)">
              <option value="gameDB">游戏</option>
              <option value="storeDB">储存</option>
              <option value="systemDB">系统</option>
            </select>
            <select v-model.number="condition.classId" class="grow" @change="onClassChange(condition)">
              <option v-for="(dataClass, index) in classOptions(condition.db)" :key="'cls-' + index" :value="index">
                {{ dataClass.label }}
              </option>
            </select>
            <select v-model.number="condition.itemId" class="grow" @change="onItemChange(condition)">
              <option v-for="item in itemOptions(condition)" :key="'item-' + item.value" :value="item.value">
                {{ item.label }}
              </option>
            </select>
            <select v-model.number="condition.attrId" class="grow">
              <option v-for="attr in attrOptions(condition)" :key="'attr-' + attr.value" :value="attr.value">
                {{ attr.label }}
              </option>
            </select>
            <select v-model.number="condition.operator" class="op-select">
              <option v-for="op in operators" :key="'op2-' + op.value" :value="op.value">{{ op.label }}</option>
            </select>
            <input v-model="condition.value" class="num-input" type="text" />
          </template>

          <button type="button" class="tiny" title="删除条件" @click="removeCondition(index)">×</button>
        </div>
      </template>

      <template v-if="isCall">
        <div class="section-head"><span>调用参数</span></div>
        <div v-if="!targetEvent" class="section-empty">先选择公共事件。</div>
        <template v-else>
          <div v-if="targetParams.length" class="arg-list">
            <div v-for="(param, index) in targetParams" :key="'arg-' + index" class="arg-row">
              <span class="arg-name" :title="param.name">
                {{ param.name || '参数' + (index + 1) }}
                <em>{{ typeLabel(param.type) }}</em>
              </span>
              <select v-model.number="args[index].kind" class="arg-kind">
                <option :value="0">常量</option>
                <option :value="1">全局变量</option>
                <option :value="2">参数/局部</option>
              </select>
              <input
                v-if="args[index].kind === 0"
                v-model="args[index].value"
                class="grow"
                :type="param.type === 1 ? 'text' : 'number'"
                :placeholder="String(param.default === null || param.default === undefined ? '' : param.default)"
              />
              <select v-else-if="args[index].kind === 1" v-model.number="args[index].refIndex" class="grow">
                <option v-for="item in variableOptions" :key="'av-' + item.value" :value="item.value">{{ item.label }}</option>
              </select>
              <select v-else v-model="args[index].ref" class="grow">
                <option v-if="!callerLocals.length" value="">（当前事件没有参数/局部变量）</option>
                <option v-for="slot in callerLocals" :key="'as-' + slot.source + slot.index" :value="slot.source + ':' + slot.index">
                  {{ slot.source === 'param' ? '参数' : '局部' }}·{{ slot.label }}
                </option>
              </select>
            </div>
          </div>
          <div v-else class="section-empty">该事件没有参数。</div>

          <div v-if="targetReturns.length" class="form-row">
            <label>结果</label>
            <div class="result-row">
              <select v-model="storeMode" class="arg-kind">
                <option value="none">丢弃</option>
                <option value="global">存到全局变量</option>
                <option value="local">存到参数/局部</option>
              </select>
              <select v-if="storeMode === 'global'" v-model.number="storeIndex" class="grow">
                <option v-for="item in variableOptions" :key="'st-' + item.value" :value="item.value">{{ item.label }}</option>
              </select>
              <select v-if="storeMode === 'local'" v-model="storeLocal" class="grow">
                <option v-if="!callerLocals.length" value="">（当前事件没有参数/局部变量）</option>
                <option v-for="slot in callerLocals" :key="'stl-' + slot.source + slot.index" :value="slot.source + ':' + slot.index">
                  {{ slot.source === 'param' ? '参数' : '局部' }}·{{ slot.label }}
                </option>
              </select>
            </div>
          </div>
          <p v-else class="section-empty">该事件没有返回值。</p>
        </template>
      </template>
    </div>

    <template #footer>
      <button type="button" @click="$emit('update:visible', false)">取消</button>
      <button type="button" class="primary" @click="save">确定</button>
    </template>
  </Modal>
</template>

<script>
import Modal from '@/components/Modal.vue'
import FieldControl from '@/components/fields/FieldControl.vue'
import { displayCommandLabel } from '@/event/commandMeta'

function clone(value) {
  return JSON.parse(JSON.stringify(value))
}

export default {
  name: 'CommandForm',
  components: { Modal, FieldControl },
  props: {
    visible: {
      type: Boolean,
      default: false,
    },
    command: {
      type: Object,
      default() {
        return { key: '', indent: 0, value: {} }
      },
    },
    commandClass: {
      type: Object,
      default() {
        return null
      },
    },
    context: {
      type: Object,
      default() {
        return {}
      },
    },
  },
  data() {
    return {
      draft: { key: '', indent: 0, value: {}, extra: {} },
      args: [],
      storeMode: 'none',
      storeIndex: 0,
      storeLocal: '',
      operators: [
        { value: 0, label: '等于' },
        { value: 1, label: '大于等于' },
        { value: 2, label: '小于等于' },
        { value: 3, label: '大于' },
        { value: 4, label: '小于' },
        { value: 5, label: '不等于' },
      ],
    }
  },
  computed: {
    title() {
      return this.commandClass ? displayCommandLabel(this.commandClass.label) : '编辑命令'
    },
    fields() {
      if (!this.commandClass || !Array.isArray(this.commandClass.attr)) return []
      return this.commandClass.attr.filter((attr) => attr.type !== 0)
    },
    isIf() {
      return this.command.key === 'if'
    },
    isCall() {
      return this.command.key === 'callCommonEvent'
    },
    conditions() {
      if (!this.draft.extra || !Array.isArray(this.draft.extra.conditions)) return []
      return this.draft.extra.conditions
    },
    switchOptions() {
      return (this.context.switchItems || []).map((item, index) => ({
        value: Number(item.id) >= 0 ? Number(item.id) : index,
        label: `#${item.id === undefined ? index : item.id} ${item.label}`,
      }))
    },
    variableOptions() {
      return (this.context.variableItems || []).map((item, index) => ({
        value: Number(item.id) >= 0 ? Number(item.id) : index,
        label: `#${item.id === undefined ? index : item.id} ${item.label}`,
      }))
    },
    targetEvent() {
      const id = Number(this.draft.value[this.commonEventAttrId] || 0)
      return (this.context.commonEvents || []).find((item) => Number(item.id) === id) || null
    },
    targetParams() {
      return this.targetEvent ? this.targetEvent.params || [] : []
    },
    targetReturns() {
      return this.targetEvent ? this.targetEvent.returns || [] : []
    },
    callerLocals() {
      const event = this.context.callerEvent
      const list = []
      if (!event) return list
      for (let index = 0; index < (event.params || []).length; index++) {
        const param = event.params[index]
        list.push({ source: 'param', index, label: param.name || `参数${index + 1}`, type: param.type })
      }
      for (let index = 0; index < (event.locals || []).length; index++) {
        const param = event.locals[index]
        list.push({ source: 'local', index, label: param.name || `局部${index + 1}`, type: param.type })
      }
      return list
    },
    commonEventAttrId() {
      const attr = this.fields.find((item) => item.label === '公共事件')
      return attr ? attr.id : -1
    },
  },
  watch: {
    visible(value) {
      if (value) this.reset()
    },
  },
  methods: {
    reset() {
      this.draft = clone(this.command || { key: '', indent: 0, value: {}, extra: {} })
      if (!this.draft.value) this.draft.value = {}
      if (!this.draft.extra) this.draft.extra = {}
      for (const attr of this.fields) {
        if (this.draft.value[attr.id] === undefined) this.draft.value[attr.id] = this.defaultFor(attr)
        if (attr.type === 10) {
          const value = this.draft.value[attr.id]
          const isRef = value && typeof value === 'object' && 'source' in value && 'index' in value
          if (!isRef) {
            const first = this.callerLocals[0]
            this.draft.value[attr.id] = first
              ? { source: first.source, index: first.index }
              : 0
          }
        }
      }
      if (this.isIf && !Array.isArray(this.draft.extra.conditions)) this.draft.extra.conditions = []
      if (this.isCall) {
        this.syncArgs()
        const store = this.draft.extra.store
        if (store && Number(store.kind) === 1) {
          this.storeMode = 'local'
          this.storeLocal = `${store.source === 'param' ? 'param' : 'local'}:${Number(store.index) || 0}`
        } else if (store || Number(this.draft.extra.storeVariableId) > 0) {
          this.storeMode = 'global'
          this.storeIndex = store ? Number(store.index) || 0 : Number(this.draft.extra.storeVariableId) || 0
        } else {
          this.storeMode = 'none'
        }
      } else {
        this.args = []
        this.storeMode = 'none'
      }
    },
    syncArgs() {
      const existing = Array.isArray(this.draft.extra.args) ? this.draft.extra.args : []
      this.args = this.targetParams.map((param, index) => {
        const old = existing[index]
        if (old && typeof old === 'object' && 'kind' in old) {
          const kind = Number(old.kind) || 0
          return {
            kind,
            value: old.value === undefined || old.value === null ? param.default : old.value,
            refIndex: kind === 1 ? Number(old.value) || 0 : 0,
            ref: kind === 2 ? `${old.source === 'param' ? 'param' : 'local'}:${Number(old.index) || 0}` : '',
          }
        }
        return {
          kind: 0,
          value: param.default === undefined || param.default === null ? this.defaultForType(param.type) : param.default,
          refIndex: 0,
          ref: '',
        }
      })
      this.draft.extra.args = this.args
    },
    defaultForType(type) {
      if (type === 1) return ''
      if (type === 2) return false
      return 0
    },
    typeLabel(type) {
      return type === 1 ? '字符串' : type === 2 ? '布尔' : type === 3 ? '任意' : '数字'
    },
    normalizeConst(value, type) {
      if (type === 1) return String(value === undefined || value === null ? '' : value)
      if (type === 2) return Boolean(value)
      if (type === 3) return value
      const number = Number(value)
      return Number.isFinite(number) ? number : 0
    },
    setFieldValue(attr, value) {
      this.setValue(attr, value)
      if (attr.label === '公共事件') this.syncArgs()
    },
    defaultFor(attr) {
      if (attr.type === 2) return ''
      if (attr.type === 3) return false
      if (attr.type === 4) return ''
      return 0
    },
    setValue(attr, value) {
      this.draft.value[attr.id] = value
    },
    optionsFor(attr) {
      if (attr.type === 6) {
        return (attr.options || []).map((label, value) => ({ value, label: `${value} ${label}` }))
      }
      if (attr.type === 7) {
        return (this.context.scenes || []).map((scene, value) => ({ value, label: `#${value} ${scene.name || ''}` }))
      }
      if (attr.type === 8) {
        return (this.context.commonEvents || []).map((event) => ({
          value: Number(event.id) || 0,
          label: `#${event.id} ${event.name || ''}`,
        }))
      }
      if (attr.type === 5) {
        const db = attr.quoteDB || 'systemDB'
        const dataClass = (this.context.dbLists && this.context.dbLists[db] && this.context.dbLists[db][attr.quoteClass]) || null
        const items = dataClass && Array.isArray(dataClass.itemList) ? dataClass.itemList : []
        return items.map((item, index) => ({ value: index, label: `#${index} ${item.label}` }))
      }
      return []
    },
    classOptions(db) {
      return (this.context.dbLists && this.context.dbLists[db]) || []
    },
    itemOptions(condition) {
      const dataClass = this.classOptions(condition.db)[condition.classId]
      const items = dataClass && Array.isArray(dataClass.itemList) ? dataClass.itemList : []
      return items.map((item, index) => ({ value: Number(item.id) >= 0 ? Number(item.id) : index, label: `#${item.id} ${item.label}` }))
    },
    attrOptions(condition) {
      const dataClass = this.classOptions(condition.db)[condition.classId]
      const attrs = dataClass && Array.isArray(dataClass.attr) ? dataClass.attr : []
      return attrs
        .filter((attr) => attr.type === 1 || attr.type === 2 || attr.type === 3)
        .map((attr) => ({ value: attr.id, label: attr.label }))
    },
    addCondition() {
      if (!Array.isArray(this.draft.extra.conditions)) this.draft.extra.conditions = []
      this.draft.extra.conditions.push({
        source: 0,
        switchId: 0,
        variableId: 0,
        db: 'gameDB',
        classId: 0,
        itemId: 0,
        attrId: 0,
        operator: 0,
        value: 0,
      })
    },
    removeCondition(index) {
      this.draft.extra.conditions.splice(index, 1)
    },
    onSourceChange(condition) {
      if (condition.source === 0) condition.switchId = condition.switchId || 0
      if (condition.source === 1) condition.variableId = condition.variableId || 0
      if (condition.source === 2) {
        condition.db = condition.db || 'gameDB'
        condition.classId = condition.classId || 0
        condition.itemId = condition.itemId || 0
        condition.attrId = condition.attrId || 0
      }
    },
    onDbChange(condition) {
      condition.classId = 0
      condition.itemId = 0
      condition.attrId = 0
    },
    onClassChange(condition) {
      condition.itemId = 0
      condition.attrId = 0
    },
    onItemChange(condition) {
      const attrs = this.attrOptions(condition)
      condition.attrId = attrs.length ? attrs[0].value : 0
    },
    save() {
      if (this.isCall && this.targetEvent) {
        this.draft.extra.args = this.args.map((arg, index) => {
          const param = this.targetParams[index] || { type: 0 }
          if (arg.kind === 1) return { kind: 1, value: Number(arg.refIndex) || 0 }
          if (arg.kind === 2) {
            const [source, refIndex] = String(arg.ref || 'local:0').split(':')
            return { kind: 2, source: source === 'param' ? 'param' : 'local', index: Number(refIndex) || 0 }
          }
          return { kind: 0, value: this.normalizeConst(arg.value, param.type) }
        })
        if (this.targetReturns.length) {
          if (this.storeMode === 'global') {
            this.draft.extra.store = { kind: 0, index: Math.max(0, Number(this.storeIndex) || 0) }
            this.draft.extra.storeVariableId = Math.max(0, Number(this.storeIndex) || 0)
          } else if (this.storeMode === 'local') {
            const [source, index] = String(this.storeLocal || 'local:0').split(':')
            this.draft.extra.store = {
              kind: 1,
              source: source === 'param' ? 'param' : 'local',
              index: Number(index) || 0,
            }
            this.draft.extra.storeVariableId = 0
          } else {
            delete this.draft.extra.store
            this.draft.extra.storeVariableId = 0
          }
        } else {
          delete this.draft.extra.store
          this.draft.extra.storeVariableId = 0
        }
      } else if (this.isCall) {
        this.draft.extra.args = []
      }
      this.$emit('save', clone(this.draft))
      this.$emit('update:visible', false)
    },
  },
}
</script>

<style scoped>
.command-form {
  display: flex;
  flex-direction: column;
  gap: 10px;
}

.command-form :deep(input),
.command-form :deep(select),
.command-form :deep(textarea),
.command-form :deep(button) {
  position: static;
}

.form-row {
  display: grid;
  grid-template-columns: 120px minmax(0, 1fr);
  align-items: start;
  gap: 10px;
}

.form-row > label {
  position: static;
  padding-top: 5px;
  color: var(--text-muted);
  font-size: 13px;
  text-align: right;
  background: transparent;
}

.section-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-top: 4px;
  padding-top: 10px;
  border-top: 1px solid var(--border);
  color: var(--text-muted);
  font-size: 13px;
  font-weight: 600;
}

.section-empty {
  color: var(--text-dim);
  font-size: 12px;
  line-height: 1.5;
}

.arg-list {
  display: flex;
  flex-direction: column;
  gap: 6px;
}

.arg-row {
  display: flex;
  align-items: center;
  gap: 6px;
}

.arg-name {
  flex: 0 0 124px;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  color: var(--text-muted);
  font-size: 12px;
}

.arg-name em {
  margin-left: 4px;
  color: var(--text-dim);
  font-style: normal;
  font-size: 11px;
}

.arg-kind {
  flex: 0 0 96px;
  height: 28px;
  font-size: 12px;
}

.arg-row .grow,
.result-row .grow {
  flex: 1 1 0;
  min-width: 0;
  height: 28px;
  font-size: 12px;
}

.result-row {
  display: flex;
  align-items: center;
  gap: 8px;
}

.condition-row {
  display: flex;
  align-items: center;
  gap: 6px;
}

.condition-row select,
.condition-row input {
  position: static;
  height: 28px;
  font-size: 12px;
}

.source-select {
  flex: 0 0 78px;
}

.op-select {
  flex: 0 0 92px;
}

.db-select {
  flex: 0 0 64px;
}

.condition-row .grow {
  flex: 1 1 0;
  min-width: 0;
}

.cond-tail {
  flex: 0 0 auto;
  color: var(--text-dim);
  font-size: 12px;
}

.num-input {
  flex: 0 0 84px;
}

.tiny {
  position: static;
  flex: 0 0 26px;
  width: 26px;
  height: 26px;
  padding: 0;
  background: transparent;
  border: 1px solid var(--border);
  color: var(--text-muted);
}

.tiny:hover {
  background: var(--bg-3);
  color: var(--text);
}

.primary {
  background: var(--accent);
  border-color: var(--accent);
  color: #fff;
}

.primary:hover {
  background: var(--accent-hover);
}
</style>
