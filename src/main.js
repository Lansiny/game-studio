import { createApp } from 'vue'
import App from '@/App.vue'
import store from '@/store'
import i18n from '@/i18n'
import '@/assets/reset.css'
import '@/assets/style.css'

const app = createApp(App)

app.use(i18n).use(store).mount('#app')
