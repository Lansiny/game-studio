const routes = [
  {
    path: '/',
    redirect: '/scene',
  },
  {
    path: '/scene',
    name: 'Scene',
    component: () => import('@/views/Scene'),
  },
]

export default routes
