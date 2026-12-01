import { createRouter, createWebHistory } from "vue-router";
import { authService } from "../services/auth";
import { accessRedirect } from "../services/navigation";
const admin = { area: "admin", requiresAuth: true };
const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  scrollBehavior(to, from, saved) {
    return saved || (to.hash ? { el: to.hash, top: 30 } : { top: 0 });
  },
  routes: [
    { path: "/", redirect: "/login" },
    {
      path: "/inicio",
      name: "home",
      component: () => import("../views/storefront/HomeView.vue"),
      meta: { title: "Início" },
    },
    {
      path: "/catalogo",
      name: "catalogo",
      component: () => import("../views/storefront/CatalogView.vue"),
      meta: { title: "Explorar" },
    },
    {
      path: "/produtos/:id",
      name: "produto",
      component: () => import("../views/storefront/ProductView.vue"),
      meta: { title: "Produto" },
    },
    {
      path: "/interesses",
      name: "interesses",
      component: () => import("../views/storefront/InterestView.vue"),
      meta: { title: "Minha lista" },
    },
    {
      path: "/login",
      name: "login",
      component: () => import("../views/admin/LoginView.vue"),
      meta: { title: "Entrar" },
    },
    {
      path: "/admin",
      name: "admin-dashboard",
      component: () => import("../views/admin/DashboardView.vue"),
      meta: { ...admin, title: "Visão geral" },
    },
    {
      path: "/admin/produtos",
      name: "admin-products",
      component: () => import("../views/admin/ProductsView.vue"),
      meta: { ...admin, title: "Produtos" },
    },
    {
      path: "/admin/produtos/novo",
      name: "admin-product-new",
      component: () => import("../views/admin/ProductEditorView.vue"),
      meta: { ...admin, title: "Novo produto" },
    },
    {
      path: "/admin/produtos/:id/editar",
      name: "admin-product-edit",
      component: () => import("../views/admin/ProductEditorView.vue"),
      meta: { ...admin, title: "Editar produto" },
    },
    {
      path: "/admin/categorias",
      name: "admin-categories",
      component: () => import("../views/admin/CategoriesView.vue"),
      meta: { ...admin, title: "Categorias" },
    },
    { path: "/admin/login", redirect: "/login" },
    { path: "/carrinho", redirect: "/interesses" },
    { path: "/visao-geral", redirect: "/admin" },
    { path: "/produtos/novo", redirect: "/admin/produtos/novo" },
    {
      path: "/produtos/:id/editar",
      redirect: (to) => "/admin/produtos/" + to.params.id + "/editar",
    },
    { path: "/:pathMatch(.*)*", redirect: "/" },
  ],
});
router.beforeEach((to) => accessRedirect(to, authService.current()));
export default router;
