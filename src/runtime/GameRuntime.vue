<template>
  <div class="runtime" :style="{ width: viewW + 'px', height: viewH + 'px' }">
    <canvas ref="canvas" class="screen" :width="viewW" :height="viewH"></canvas>
    <div v-if="error" class="error">{{ error }}</div>
    <div v-else-if="hud.visible" class="hud">
      <span class="scene">{{ hud.scene }}</span>
      <span>{{ hud.x }}, {{ hud.y }}</span>
      <span>{{ hud.dir }}</span>
      <span>{{ hud.speed }} 格/秒</span>
      <span>{{ hud.fps }} FPS</span>
    </div>
    <div v-if="!error" class="hint">Esc 退出 · F3 调试</div>
  </div>
</template>

<script>
import { readProject } from '@/project/reader'
import { Game } from './game'
import { RuntimeRenderer } from './renderer'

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
        window.__game = this.game
        window.__runtime = { game: this.game, renderer: this.renderer }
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
