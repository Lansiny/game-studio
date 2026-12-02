<template>
  <div class="field-control">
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
  </div>
</template>

<script>
const { ipcRenderer } = window.require('electron')
const path = window.require('path')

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
    prefixPath: {
      type: String,
      default: '',
    },
    disabled: {
      type: Boolean,
      default: false,
    },
  },
  computed: {
    boolValue() {
      return this.modelValue === true || this.modelValue === 1 || this.modelValue === '1'
    },
    textValue() {
      return this.modelValue === undefined || this.modelValue === null ? '' : String(this.modelValue)
    },
    numberValue() {
      const number = Number(this.modelValue)
      return Number.isFinite(number) ? number : 0
    },
    selectValue() {
      const number = Number(this.modelValue)
      return Number.isFinite(number) ? number : 0
    },
  },
  methods: {
    emit(value) {
      this.$emit('update:modelValue', value)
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

.grow {
  flex: 1 1 0;
  min-width: 0;
  height: 28px;
}

.num-input {
  width: 120px;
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
