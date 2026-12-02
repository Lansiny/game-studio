<template>
  <Teleport to="body">
    <div v-if="visible" class="modal-mask" @mousedown.self="onMaskDown">
      <div class="modal" :style="{ width: width }" role="dialog" aria-modal="true">
        <header class="modal-head">
          <h3 class="modal-title">{{ title }}</h3>
          <button class="modal-close" title="关闭（Esc）" @click="close">
            <Icon name="x" />
          </button>
        </header>
        <div class="modal-body">
          <slot></slot>
        </div>
        <footer v-if="$slots.footer" class="modal-footer">
          <slot name="footer"></slot>
        </footer>
      </div>
    </div>
  </Teleport>
</template>

<script>
import Icon from '@/components/Icon.vue'

export default {
  name: 'Modal',
  components: { Icon },
  props: {
    visible: {
      type: Boolean,
      default: false,
    },
    title: {
      type: String,
      default: '',
    },
    width: {
      type: String,
      default: '640px',
    },
    closeOnMask: {
      type: Boolean,
      default: true,
    },
  },
  watch: {
    visible(value) {
      if (value) {
        document.addEventListener('keydown', this.onKeydown)
      } else {
        document.removeEventListener('keydown', this.onKeydown)
      }
    },
  },
  mounted() {
    if (this.visible) document.addEventListener('keydown', this.onKeydown)
  },
  beforeDestroy() {
    document.removeEventListener('keydown', this.onKeydown)
  },
  methods: {
    onKeydown(event) {
      if (event.key === 'Escape' && this.visible) {
        event.stopPropagation()
        this.close()
      }
    },
    onMaskDown() {
      if (this.closeOnMask) this.close()
    },
    close() {
      this.$emit('update:visible', false)
      this.$emit('close')
    },
  },
}
</script>

<style scoped>
.modal-mask {
  position: fixed;
  inset: 0;
  z-index: 2000;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 24px;
  background: rgba(6, 8, 12, 0.62);
}

.modal {
  display: flex;
  flex-direction: column;
  max-width: calc(100vw - 48px);
  max-height: calc(100vh - 48px);
  background: var(--bg-1);
  border: 1px solid var(--border);
  border-radius: 10px;
  box-shadow: 0 18px 48px rgba(0, 0, 0, 0.45);
  overflow: hidden;
}

.modal-head {
  flex: 0 0 42px;
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 0 8px 0 16px;
  border-bottom: 1px solid var(--border);
}

.modal-title {
  margin: 0;
  font-size: 14px;
  font-weight: 600;
  color: var(--text);
}

.modal-close {
  position: static;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 28px;
  height: 28px;
  padding: 0;
  background: transparent;
  border: 1px solid transparent;
  border-radius: 6px;
  color: var(--text-muted);
}

.modal-close:hover {
  background: var(--bg-3);
  color: var(--text);
}

.modal-body {
  flex: 1 1 auto;
  min-height: 0;
  overflow: auto;
  padding: 16px;
}

.modal-footer {
  flex: 0 0 auto;
  display: flex;
  justify-content: flex-end;
  gap: 8px;
  padding: 10px 16px;
  border-top: 1px solid var(--border);
}

.modal-footer :deep(button) {
  position: static;
  min-width: 72px;
  height: 30px;
  padding: 0 14px;
}
</style>
