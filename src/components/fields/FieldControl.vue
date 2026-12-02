<template>
  <div class="field-control">
    <!-- 取值来源：常量或参数/局部变量 -->
    <template v-if="attr.allowRef">
      <select class="source-select" :value="refChoice" @change="onRefChoiceChange">
        <option value="const">常量</option>
        <option v-for="slot in locals" :key="'ref-' + slot.source + slot.index" :value="slot.source + ':' + slot.index">
          {{ slot.source === 'param' ? '参数' : '局部' }}·{{ slot.label }}
        </option>
      </select>
    </template>

    <template v-if="attr.type === 10">
      <select class="grow" :value="slotChoice" @change="onSlotChange">
        <option v-if="!locals.length" value="">（先定义参数或局部变量）</option>
        <option v-for="slot in locals" :key="'slot-' + slot.source + slot.index" :value="slot.source + ':' + slot.index">
          {{ slot.source === 'param' ? '参数' : '局部' }}·{{ slot.label }}
        </option>
      </select>
    </template>

    <template v-else-if="showConstant">
      <template v-if="attr.type === 3">
        <label class="check-line">
          <input type="checkbox" :checked="boolValue" :disabled="disabled" @change="emit($event.target.checked)" />
          <span>开</span>
        </label>
      </template>
      <template v-else-if="attr.type === 4">
        <input
          class="grow"
          type="text"
          spellcheck="false"
          :value="textValue"
          :title="textValue"
          :disabled="disabled"
          @input="emit($event.target.value)"
        />
        <button type="button" class="compact" :disabled="disabled" @click="pickAsset">选择</button>
      </template>
      <template v-else-if="attr.type === 5 || attr.type === 6 || attr.type === 7 || attr.type === 8">
        <select :value="selectValue" class="grow" :disabled="disabled" @change="emit(Number($event.target.value))">
          <option v-if="!options.length" :value="0">（没有可选项）</option>
          <option v-for="option in options" :key="'opt-' + option.value" :value="option.value">{{ option.label }}</option>
        </select>
      </template>
      <template v-else-if="attr.type === 2">
        <textarea
          class="text-area"
          spellcheck="false"
          :value="textValue"
          :disabled="disabled"
          @input="emit($event.target.value)"
        ></textarea>
      </template>
      <template v-else>
        <input
          class="num-input"
          type="number"
          :value="numberValue"
          :disabled="disabled"
          @input="emit(Number($event.target.value))"
        />
      </template>
    </template>
  </div>
</template>

<script>
const { ipcRenderer } = window.require('electron')
const path = window.require('path')

function isRef(value) {
  return Boolean(value && typeof value === 'object' && 'source' in value && 'index' in value)
}

export default {
  name: 'FieldControl',
  props: {
    attr: {
      type: Object,
      required: true,
    },
    modelValue: {
      type: [String, Number, Boolean, Object],
      default: '',
    },
    options: {
      type: Array,
      default() {
        return []
      },
    },
    locals: {
      type: Array,
      default() {
        return []
      },
    },
    prefixPath: {
      type: String,
      default: '',
    },
    disabled: {
      type: Boolean,
      default: false,
    },
  },
  data() {
    return {
      constantValue: '',
    }
  },
  computed: {
    refChoice() {
      if (!isRef(this.modelValue)) return 'const'
      const ref = this.modelValue
      return ref.source + ':' + ref.index
    },
    showConstant() {
      if (this.attr.type === 10) return false
      if (!this.attr.allowRef) return true
      return !isRef(this.modelValue)
    },
    slotChoice() {
      return isRef(this.modelValue) ? this.modelValue.source + ':' + this.modelValue.index : ''
    },
    boolValue() {
      return this.modelValue === true || this.modelValue === 1 || this.modelValue === '1'
    },
    textValue() {
      const value = isRef(this.modelValue) ? this.constantValue : this.modelValue
      return value === undefined || value === null ? '' : String(value)
    },
    numberValue() {
      const value = isRef(this.modelValue) ? this.constantValue : this.modelValue
      const number = Number(value)
      return Number.isFinite(number) ? number : 0
    },
    selectValue() {
      const number = Number(this.modelValue)
      return Number.isFinite(number) ? number : 0
    },
  },
  watch: {
    modelValue: {
      immediate: true,
      handler(value) {
        if (!isRef(value)) this.constantValue = value
      },
    },
  },
  methods: {
    emit(value) {
      this.constantValue = value
      this.$emit('update:modelValue', value)
    },
    onRefChoiceChange(event) {
      const choice = event.target.value
      if (choice === 'const') {
        this.emit(this.constantValue)
        return
      }
      const [source, index] = choice.split(':')
      this.$emit('update:modelValue', { source, index: Number(index) })
    },
    onSlotChange(event) {
      const choice = event.target.value
      if (!choice) return
      const [source, index] = choice.split(':')
      this.$emit('update:modelValue', { source, index: Number(index) })
    },
    async pickAsset() {
      if (this.disabled) return
      try {
        const picked = await ipcRenderer.invoke('dialog:open', {
          title: '选择',
          defaultPath: path.join(this.prefixPath || '', '/Assets/', this.attr.constraintDir || ''),
        })
        if (!picked || !picked.length) return
        const base = path.join(this.prefixPath || '', '/Assets/')
        this.emit(picked[0].split(base)[1])
      } catch (err) {
        return
      }
    },
  },
}
</script>

<style scoped>
.field-control {
  display: flex;
  align-items: center;
  gap: 8px;
  min-width: 0;
}

.field-control :deep(input),
.field-control :deep(select),
.field-control :deep(textarea),
.field-control :deep(button) {
  position: static;
}

.source-select {
  flex: 0 0 108px;
  height: 28px;
  font-size: 12px;
}

.grow {
  flex: 1 1 0;
  min-width: 0;
  height: 28px;
}

.num-input {
  width: 100px;
  height: 28px;
}

.text-area {
  flex: 1 1 0;
  width: 100%;
  min-height: 64px;
  padding: 6px 8px;
  line-height: 1.5;
  resize: vertical;
}

.compact {
  width: 56px;
  height: 26px;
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
</style>
