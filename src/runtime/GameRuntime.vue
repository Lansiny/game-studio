<template>
  <div class="runtime" :style="{ width: viewW + 'px', height: viewH + 'px' }">
    <canvas ref="canvas" class="screen" :width="viewW" :height="viewH"></canvas>
    <div v-if="error" class="error">{{ error }}</div>
    <div v-else-if="scriptErrorView" class="error">
      脚本公共事件执行失败：{{ scriptErrorView.name }}<br />{{ scriptErrorView.message }}
    </div>
    <div v-else-if="hud.visible" class="hud">
      <span class="scene">{{ hud.scene }}</span>
      <span>{{ hud.x }}, {{ hud.y }}</span>
      <span>{{ hud.dir }}</span>
      <span>{{ hud.speed }} 格/秒</span>
      <span>{{ hud.fps }} FPS</span>
    </div>
    <div v-if="messageView && messageView.background === 1" class="message-dim"></div>
    <div v-if="messageView" class="message-layer" :class="'pos-' + messageView.position">
      <WindowBox
        :style="windowStyle"
        :image-url="windowImageUrl"
        :speaker="messageView.speaker"
        :lines="messageView.lines"
      />
    </div>
    <div v-if="choiceView && choiceView.background === 1" class="message-dim"></div>
    <div v-if="choiceView" class="choice-layer" :class="'pos-' + choiceView.position">
      <ChoiceBox
        :style="windowStyle"
        :image-url="windowImageUrl"
        :cursor-url="windowCursorUrl"
        :options="choiceView.options"
        :active-index="choiceView.index"
        :cancel-label="choiceView.cancelLabel"
      />
    </div>
    <div class="fade" :class="{ 'fade-on': fade }"></div>
    <div v-if="!error && !messageView && !choiceView" class="hint">Esc 退出 · F3 调试 · Z/回车 确认</div>
  </div>
</template>

<script>
import { readProject } from '@/project/reader'
import { Game } from './game'
import { RuntimeRenderer } from './renderer'
import WindowBox from './WindowBox.vue'
import ChoiceBox from './ChoiceBox.vue'
import { resolveWindowStyle } from './window'

const { ipcRenderer } = window.require('electron')

const KEY_DIRECTION = {
  ArrowUp: 'up',
  ArrowDown: 'down',
  ArrowLeft: 'left',
  ArrowRight: 'right',
  w: 'up',
  a: 'left',
  s: 'down',
  d: 'right',
}

export default {
  name: 'GameRuntime',
  components: { WindowBox, ChoiceBox },
  data() {
    return {
      viewW: 768,
      viewH: 576,
      error: '',
      game: null,
      renderer: null,
      ctx: null,
      raf: 0,
      lastTime: 0,
      frames: 0,
      fpsTime: 0,
      hud: { visible: true, scene: '', x: 0, y: 0, dir: '', speed: 0, fps: 0 },
      fade: false,
      transferring: false,
      messageView: null,
      messageKey: '',
      choiceView: null,
      windowStyle: null,
      windowImageUrl: '',
      windowCursorUrl: '',
      scriptErrorView: null,
    }
  },
  async mounted() {
    window.addEventListener('keydown', this.onKeyDown)
    window.addEventListener('keyup', this.onKeyUp)
    await this.start()
  },
  beforeDestroy() {
    window.removeEventListener('keydown', this.onKeyDown)
    window.removeEventListener('keyup', this.onKeyUp)
    if (this.raf) cancelAnimationFrame(this.raf)
    this.raf = 0
  },
  methods: {
    async start() {
      try {
        const info = await ipcRenderer.invoke('runtime:bootstrap')
        if (!info || !info.prefixPath) throw new Error('没有收到项目路径')
        const payload = readProject(info.prefixPath)
        this.game = new Game(payload)
        this.viewW = this.game.config.width
        this.viewH = this.game.config.height
        this.renderer = new RuntimeRenderer(info.prefixPath)
        await this.renderer.preload(this.game)
        this.renderer.buildWorld(this.game)
        await this.$nextTick()
        this.ctx = this.$refs.canvas.getContext('2d')
        this.game.ready = true
        this.game.snapCamera(this.viewW, this.viewH)
        window.__game = this.game
        window.__runtime = { game: this.game, renderer: this.renderer, vm: this }
        window.__runtimeReady = true
        this.lastTime = performance.now()
        this.fpsTime = this.lastTime
        this.raf = requestAnimationFrame(this.tick)
      } catch (err) {
        this.error = '运行时启动失败：' + (err && err.message ? err.message : err)
      }
    },
    tick(time) {
      const dt = Math.min(0.1, Math.max(0, (time - this.lastTime) / 1000))
      this.lastTime = time
      if (this.game && this.renderer && this.ctx) {
        this.game.update(dt)
        if (this.game.pendingTransfer) void this.handleTransfer()
        this.game.updateCamera(dt, this.viewW, this.viewH)
        this.syncView()
        this.renderer.render(this.ctx, this.game)
        this.frames += 1
        if (time - this.fpsTime >= 500) {
          this.hud.fps = Math.round((this.frames * 1000) / (time - this.fpsTime))
          this.frames = 0
          this.fpsTime = time
          this.syncHud()
        }
      }
      this.raf = requestAnimationFrame(this.tick)
    },
    wait(ms) {
      return new Promise((resolve) => setTimeout(resolve, ms))
    },
    async handleTransfer() {
      if (!this.game || !this.game.pendingTransfer || this.transferring) return
      this.transferring = true
      this.fade = true
      await this.wait(240)
      this.game.applyTransfer()
      await this.renderer.preload(this.game)
      this.renderer.buildWorld(this.game)
      this.game.snapCamera(this.viewW, this.viewH)
      this.game.sceneChanged = false
      this.game.finishTransfer()
      this.fade = false
      this.transferring = false
      this.syncHud()
    },
    syncView() {
      const game = this.game
      if (!game) return
      const message = game.message
      const choice = game.choice
      const key = message
        ? `m|${message.styleId}|${message.speaker}|${message.lines.join('\n')}|${message.position}|${message.background}`
        : choice
          ? `c|${choice.styleId}|${choice.index}|${choice.options.join('\n')}|${choice.cancelLabel}|${choice.position}|${choice.background}`
          : ''
      if (key !== this.messageKey) {
        this.messageKey = key
        this.messageView = null
        this.choiceView = null
        this.windowStyle = null
        this.windowImageUrl = ''
        this.windowCursorUrl = ''
        if (message) {
          this.applyWindowStyle(resolveWindowStyle(game.payload.data.systemDB, message.styleId), message.background === 2)
          this.messageView = {
            speaker: message.speaker,
            lines: message.lines.slice(),
            position: message.position,
            background: message.background,
          }
        } else if (choice) {
          this.applyWindowStyle(resolveWindowStyle(game.payload.data.systemDB, choice.styleId), choice.background === 2)
          this.choiceView = {
            options: choice.options.slice(),
            index: choice.index,
            cancelLabel: choice.cancelLabel,
            position: choice.position,
            background: choice.background,
          }
        }
      }
      this.scriptErrorView = game.scriptError ? { ...game.scriptError } : null
    },
    applyWindowStyle(style, transparent) {
      this.windowStyle = transparent
        ? { ...style, type: 0, background: '#000000', opacity: 0, borderWidth: 0 }
        : style
      this.windowImageUrl =
        !transparent && style.type === 1 && style.image && this.renderer ? this.renderer.assetUrl(style.image) : ''
      this.windowCursorUrl =
        !transparent && style.cursorImage && this.renderer ? this.renderer.assetUrl(style.cursorImage) : ''
    },
    syncHud() {
      const game = this.game
      if (!game) return
      this.hud.scene = game.scene ? game.scene.name : ''
      this.hud.x = game.player.x
      this.hud.y = game.player.y
      this.hud.dir = game.directionName
      this.hud.speed = game.player.speed
    },
    onKeyDown(event) {
      if (event.key === 'Escape') {
        ipcRenderer.send('runtime:close')
        return
      }
      if (event.key === 'F3') {
        this.hud.visible = !this.hud.visible
        event.preventDefault()
        return
      }
      if (this.game && this.game.choice) {
        const key = event.key
        if (key === 'ArrowUp' || key === 'w' || key === 'W') {
          this.game.moveChoice(-1)
          event.preventDefault()
          return
        }
        if (key === 'ArrowDown' || key === 's' || key === 'S') {
          this.game.moveChoice(1)
          event.preventDefault()
          return
        }
        if (key === 'Enter' || key === ' ' || key === 'z' || key === 'Z') {
          this.game.confirmChoice()
          event.preventDefault()
          return
        }
        if (key === 'x' || key === 'X' || key === 'Backspace') {
          this.game.cancelChoice()
          event.preventDefault()
          return
        }
        if (key.startsWith('Arrow')) {
          event.preventDefault()
          return
        }
      }
      if (event.key === 'Enter' || event.key === ' ' || event.key === 'z' || event.key === 'Z') {
        if (this.game && this.game.message) {
          this.game.confirmMessage()
        } else if (this.game) {
          this.game.confirmQueued = true
        }
        event.preventDefault()
        return
      }
      const direction = KEY_DIRECTION[event.key]
      if (!direction || !this.game) return
      this.game.input[direction] = true
      event.preventDefault()
    },
    onKeyUp(event) {
      const direction = KEY_DIRECTION[event.key]
      if (!direction || !this.game) return
      this.game.input[direction] = false
      event.preventDefault()
    },
  },
}
</script>

<style scoped>
.runtime {
  position: relative;
  margin: 0 auto;
  background: #000;
  overflow: hidden;
  user-select: none;
}

.screen {
  display: block;
  image-rendering: pixelated;
}

.hud {
  position: absolute;
  top: 8px;
  left: 8px;
  display: flex;
  gap: 12px;
  padding: 4px 10px;
  border-radius: 4px;
  background: rgba(0, 0, 0, 0.55);
  color: #e6e8ec;
  font: 12px/1.6 'Segoe UI', 'Microsoft YaHei UI', sans-serif;
  pointer-events: none;
}

.hud .scene {
  color: #4f8cff;
}

.hint {
  position: absolute;
  right: 10px;
  bottom: 8px;
  color: rgba(230, 232, 236, 0.45);
  font: 12px/1.6 'Segoe UI', 'Microsoft YaHei UI', sans-serif;
  pointer-events: none;
}

.message-dim {
  position: absolute;
  inset: 0;
  z-index: 2;
  background: rgba(0, 0, 0, 0.45);
  pointer-events: none;
}

.message-layer {
  position: absolute;
  left: 16px;
  right: 16px;
  z-index: 3;
  pointer-events: none;
}

.message-layer.pos-0 {
  bottom: 14px;
}

.message-layer.pos-1 {
  top: 50%;
  transform: translateY(-50%);
}

.message-layer.pos-2 {
  top: 14px;
}

.choice-layer {
  position: absolute;
  left: 50%;
  width: 420px;
  z-index: 3;
  transform: translateX(-50%);
}

.choice-layer.pos-0 {
  bottom: 14px;
}

.choice-layer.pos-1 {
  top: 50%;
  transform: translate(-50%, -50%);
}

.choice-layer.pos-2 {
  top: 14px;
}

.fade {
  position: absolute;
  inset: 0;
  background: #000;
  opacity: 0;
  pointer-events: none;
  transition: opacity 0.2s ease;
}

.fade-on {
  opacity: 1;
}

.error {
  position: absolute;
  inset: 0;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 24px;
  color: #ff9c9c;
  background: #111;
  font: 14px/1.8 'Segoe UI', 'Microsoft YaHei UI', sans-serif;
  text-align: center;
}
</style>
