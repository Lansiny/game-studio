import { createApp } from "vue";

import App from "@/App.vue";
import store from "@/store";
import router from "@/router";

import "normalize.css/normalize.css";

import { getPageTitle } from "@/utils/page_title";

import installElementPlus from "@/plugins/element";
import installSvg from "@/plugins/svg";

router.beforeEach(async (to) => {
  document.title = getPageTitle(to.meta.title);
});

const app = createApp(App);
installElementPlus(app);
installSvg(app);
app.use(store).use(router).mount("#app");
