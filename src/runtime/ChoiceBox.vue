<template>
  <div class="choice-window" :style="boxStyle">
    <ul class="options">
      <li
        v-for="(option, index) in options"
        :key="'option-' + index"
        class="option"
        :class="{ active: activeIndex === index }"
        :style="rowStyle(index)"
      >
        <span class="arrow">{{ activeIndex === index ? '▶' : '' }}</span>
        <span class="label">{{ option }}</span>
      </li>
      <li
        v-if="cancelLabel"
        class="option"
        :class="{ active: activeIndex === options.length }"
        :style="rowStyle(options.length)"
      >
        <span class="arrow">{{ activeIndex === options.length ? '▶' : '' }}</span>
        <span class="label">{{ cancelLabel }}</span>
      </li>
    </ul>
    <div class="hint">↑↓ 选择 · Z 确认{{ cancelLabel ? ' · X 取消' : '' }}</div>
  </div>
</template>

<script>
import { windowBoxCss } from './window'

export default {
  name: 'ChoiceBox',
  props: {
    style: {
      type: Object,
      required: true,
    },
    imageUrl: {
      type: String,
      default: '',
    },
    cursorUrl: {
      type: String,
      default: '',
    },
    options: {
      type: Array,
      default() {
        return []
      },
    },
    activeIndex: {
      type: Number,
      default: 0,
    },
    cancelLabel: {
      type: String,
      default: '',
    },
  },
  computed: {
    boxStyle() {
      return windowBoxCss(this.style, this.imageUrl)
    },
  },
  methods: {
    rowStyle(index) {
      const style = this.style
      const widths = `${style.cursorTop}px ${style.cursorRight}px ${style.cursorBottom}px ${style.cursorLeft}px`
      const base = {
        borderStyle: 'solid',
        borderWidth: widths,
        borderColor: 'transparent',
        boxSizing: 'border-box',
        padding: `0 ${Math.max(0, 10 - style.cursorRight)}px 0 ${Math.max(0, 10 - style.cursorLeft)}px`,
      }
      if (index !== this.activeIndex) return base
      if (this.cursorUrl) {
        return {
          ...base,
          borderImageSource: `url("${this.cursorUrl}")`,
          borderImageSlice: `${style.cursorTop} ${style.cursorRight} ${style.cursorBottom} ${style.cursorLeft} fill`,
          borderImageWidth: widths,
          borderImageRepeat: 'stretch',
        }
      }
      return { ...base, background: 'rgba(79, 140, 255, 0.28)' }
    },
  },
}
</script>

<style scoped>
.choice-window {
  box-sizing: border-box;
  width: 100%;
}

.options {
  margin: 0;
  padding: 0;
  list-style: none;
}

.option {
  display: flex;
  align-items: center;
  gap: 8px;
  min-height: 32px;
  white-space: nowrap;
  border-radius: 0;
}

.arrow {
  width: 12px;
  flex: none;
  opacity: 0.85;
}

.label {
  overflow: hidden;
  text-overflow: ellipsis;
}

.hint {
  margin-top: 8px;
  font-size: 12px;
  opacity: 0.55;
}
</style>
