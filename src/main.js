import { createApp } from 'vue'
import App from '@/App.vue'
import store from '@/store'
import ElementPlus from 'element-plus'
import '@/assets/public.css'
import '@/assets/theme.css'

const app = createApp(App)
// app.config.globalProperties.$i18n = language

app.use(ElementPlus)

app.use(store).mount('#app')
