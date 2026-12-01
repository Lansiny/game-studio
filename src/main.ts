import { createApp } from 'vue'
import App from '@/App.vue'
import GameRuntime from '@/runtime/GameRuntime.vue'
import store from '@/store'
import '@/style/reset.css'
import '@/style/style.css'

// 同一个 bundle：带 ?mode=game 的窗口只挂游戏运行时，不加载编辑器
const isGame = new URLSearchParams(window.location.search).get('mode') === 'game'

if (isGame) {
  createApp(GameRuntime).mount('#app')
} else {
  createApp(App).use(store).mount('#app')
}
