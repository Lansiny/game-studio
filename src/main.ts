import { createApp } from 'vue'
import App from '@/App.vue'
import store from '@/store'
import '@/style/reset.css'
import '@/style/style.css'

const app = createApp(App)

app.use(store).mount('#app')
