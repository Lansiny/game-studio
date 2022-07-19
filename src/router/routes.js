const routes = [
  {
    path: '/',
    redirect: '/Loading',
  },
  {
    path: '/Loading',
    name: 'Loading',
    component: () => import('@/views/Loading.vue'),
  },
  {
    path: '/Scene',
    name: 'Scene',
    component: () => import('@/views/Scene.vue'),
  },
  {
    path: '/DB',
    name: 'DB',
    component: () => import('@/views/DB.vue'),
  },
  {
    path: '/CommonEvent',
    name: 'CommonEvent',
    component: () => import('@/views/CommonEvent.vue'),
  },
  {
    path: '/tile',
    name: 'Tile',
    component: () => import('@/views/Tile.vue'),
  },
  {
    path: '/System',
    name: 'System',
    component: () => import('@/views/System.vue'),
  },
  {
    path: '/Display',
    name: 'Display',
    component: () => import('@/views/Display.vue'),
  },
  {
    path: '/Generation',
    name: 'Generation',
    component: () => import('@/views/Generation.vue'),
  },
  {
    path: '/Settings',
    name: 'Settings',
    component: () => import('@/views/Settings.vue'),
  },
  {
    path: '/Manual',
    name: 'Manual',
    component: () => import('@/views/Manual.vue'),
  },
  {
    path: '/About',
    name: 'About',
    component: () => import('@/views/About.vue'),
  },
]

export default routes
