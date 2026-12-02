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
          :prefixPath="context.prefixPath"
          @update:modelValue="setValue(attr, $event)"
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
        <div class="section-head"><span>调用信息</span></div>
        <div class="section-empty">
          目标签名：{{ targetSignature }}
        </div>
        <div class="form-row">
          <label>结果变量</label>
          <select v-model.number="draft.extra.storeVariableId" class="grow">
            <option :value="0">丢弃返回值</option>
            <option v-for="item in variableOptions" :key="'ret-' + item.value" :value="item.value">
              {{ item.label }}
            </option>
          </select>
        </div>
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
    targetSignature() {
      const targetId = Number(this.draft.value[this.commonEventAttrId] || 0)
      const target = (this.context.commonEvents || []).find((item) => item.id === targetId)
      if (!target) return '未选择公共事件'
      const params = target.params || []
      const returns = target.returns || []
      const parts = []
      if (params.length) parts.push(`参数 ${params.length} 个：${params.map((item) => item.name).join('、')}`)
      if (returns.length) parts.push(`返回 ${returns.length} 个`)
      return parts.length ? parts.join('；') : '无参数、无返回值'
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
      }
      if (this.isIf && !Array.isArray(this.draft.extra.conditions)) this.draft.extra.conditions = []
      if (this.isCall && this.draft.extra.storeVariableId === undefined) this.draft.extra.storeVariableId = 0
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
