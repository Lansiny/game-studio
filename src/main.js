import { createApp } from 'vue'

import App from '@/App.vue'

import store from '@/store'
import router from '@/router'

import ElementPlus from 'element-plus'
import locale from 'element-plus/lib/locale/lang/zh-cn'
import * as ElementPlusIconsVue from '@element-plus/icons-vue'
// import "element-plus/dist/index.css";
import '@/assets/public.css'
import '@/assets/theme.css'

const app = createApp(App)
app.use(ElementPlus, { locale })

for (const [key, component] of Object.entries(ElementPlusIconsVue)) {
  app.component(key, component)
}

app.use(store).use(router).mount('#app')

Array.prototype.remove = function (val) {
  var index = this.indexOf(val)
  if (index > -1) {
    this.splice(index, 1)
  }
}
