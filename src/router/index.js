import { createRouter, createWebHashHistory } from "vue-router"
import routes from "./routes"
import setting from "@/settings"
const router = createRouter({
  history: createWebHashHistory(),
  routes,
})

router.beforeEach(async to => {
  document.title = setting.title
})

export default router
