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
      if (index !== this.activeIndex) return {}
      if (this.cursorUrl) {
        return {
          backgroundImage: `url("${this.cursorUrl}")`,
          backgroundSize: '100% 100%',
          backgroundRepeat: 'no-repeat',
        }
      }
      return { background: 'rgba(79, 140, 255, 0.28)' }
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
  padding: 4px 10px;
  white-space: nowrap;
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
