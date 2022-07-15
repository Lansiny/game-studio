const routes = [
  {
    path: "/",
    name: "home",
    component: () => import("@/views/HomeView"),
    meta: { title: "home" },
  },
];

export default routes;
