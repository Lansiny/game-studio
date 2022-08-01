
const routes = [
  {
    path: '/',
    redirect: '/Project',
  },
  {
    path: '/Project',
    name: 'Project',
    component: () => import('@/views/Project.vue'),
  },
  {
    path: '/Scene',
    name: 'Scene',
    component: () => import('@/views/Scene.vue'),
  },
  {
    path: '/Database',
    name: 'Database',
    component: () => import('@/views/Database.vue'),
  },
  {
    path: '/CommonEvent',
    name: 'CommonEvent',
    component: () => import('@/views/CommonEvent.vue'),
  },
  {
    path: '/Tileset',
    name: 'Tileset',
    component: () => import('@/views/Tileset.vue'),
  },
  {
    path: '/SystemConfig',
    name: 'SystemConfig',
    component: () => import('@/views/SystemConfig.vue'),
  },
  {
    path: '/DispalyConfig',
    name: 'DispalyConfig',
    component: () => import('@/views/DisplayConfig.vue'),
  },
  {
    path: '/Generation',
    name: 'Generation',
    component: () => import('@/views/Generation.vue'),
  },
  {
    path: '/EditorConfig',
    name: 'EditorConfig',
    component: () => import('@/views/EditorConfig.vue'),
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
