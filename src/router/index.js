import { createRouter, createWebHashHistory } from "vue-router"
import routes from "./routes"
import project from '@/project'
const router = createRouter({
  history: createWebHashHistory(),
  routes,
})

router.beforeEach(async to => {
  document.title = project.title
})

export default router
