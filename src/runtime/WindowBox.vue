<template>
  <div class="window" :style="boxStyle">
    <div v-if="speaker" class="speaker">{{ speaker }}</div>
    <div class="lines">
      <div v-for="(line, index) in lines" :key="'line-' + index" class="line">{{ line }}</div>
    </div>
    <div class="next">确认 ▼</div>
  </div>
</template>

<script>
import { windowBoxCss } from './window'

export default {
  name: 'WindowBox',
  props: {
    style: {
      type: Object,
      required: true,
    },
    imageUrl: {
      type: String,
      default: '',
    },
    lines: {
      type: Array,
      default() {
        return ['']
      },
    },
    speaker: {
      type: String,
      default: '',
    },
  },
  computed: {
    boxStyle() {
      return windowBoxCss(this.style, this.imageUrl)
    },
  },
}
</script>

<style scoped>
.window {
  position: relative;
  box-sizing: border-box;
  width: 100%;
  white-space: pre-wrap;
  word-break: break-word;
}

.speaker {
  margin-bottom: 2px;
  font-weight: 600;
  opacity: 0.85;
}

.line {
  white-space: pre-wrap;
}

.next {
  position: absolute;
  right: 10px;
  bottom: 5px;
  font-size: 12px;
  opacity: 0.55;
}
</style>
