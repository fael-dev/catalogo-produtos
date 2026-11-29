import { createRouter, createWebHistory } from 'vue-router'
import LoginView from '../views/LoginView.vue'
import CatalogoView from '../views/CatalogoView.vue'
import CarrinhoView from '../views/CarrinhoView.vue'
import { obterUsuario } from '../auth'

const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes: [
    { path: '/', redirect: '/login' },
    { path: '/login', name: 'login', component: LoginView },
    {
      path: '/catalogo', name: 'catalogo', component: CatalogoView,
      meta: { requerLogin: true }
    },
    {
      path: '/carrinho', name: 'carrinho', component: CarrinhoView,
      meta: { requerLogin: true }
    },
    { path: '/:pathMatch(.*)*', redirect: '/login' }
  ]
})

router.beforeEach((to) => {
  if (to.meta.requerLogin && !obterUsuario()) {
    return { name: 'login' }
  }
  return true
})

export default router
