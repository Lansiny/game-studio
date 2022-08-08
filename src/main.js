import { createApp } from 'vue'
// import VueI18n from 'vue-i18n'
import App from '@/App.vue'
import store from '@/store'
import ElementPlus from 'element-plus'
import '@/assets/reset.css'
import '@/assets/style.scss'
import '@/assets/theme.css'

const app = createApp(App)
app.use(ElementPlus)
app.use(store).mount('#app')
