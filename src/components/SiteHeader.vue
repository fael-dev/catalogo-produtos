<script setup>
import { computed, ref } from "vue";
import { useRoute, useRouter } from "vue-router";
import BrandMark from "./BrandMark.vue";
import AppIcon from "./AppIcon.vue";
import { useInterest } from "../services/interest";
import { authService } from "../services/auth";
const route = useRoute(),
  router = useRouter(),
  interest = useInterest(),
  error = ref("");
const admin = computed(() => route.meta.area === "admin");
const canManage = authService.current()?.perfil === "admin";
async function logout() {
  try {
    // A guarda de alterações deve resolver a navegação antes de encerrar a sessão.
    const cancelled = await router.push({ name: "login" });
    if (!cancelled) await authService.logout();
  } catch {
    error.value = "Não foi possível encerrar a sessão. Tente novamente.";
  }
}
</script>
<template>
  <header class="site-header" :class="{ 'admin-header': admin }">
    <RouterLink
      to="/inicio"
      class="brand"
      aria-label="Catálogo de Produtos — início"
      ><BrandMark /><span
        >Catálogo<span class="brand-sub">de Produtos</span></span
      ></RouterLink
    >
    <span v-if="admin" class="admin-label mono">ÁREA DE GESTÃO</span>
    <nav v-if="admin" aria-label="Administração">
      <RouterLink
        to="/admin"
        exact-active-class="selected"
        :class="{ selected: route.name === 'admin-dashboard' }"
        >Visão geral</RouterLink
      ><RouterLink to="/admin/produtos">Produtos</RouterLink
      ><RouterLink to="/admin/categorias">Categorias</RouterLink>
    </nav>
    <nav v-else aria-label="Navegação principal">
      <RouterLink to="/catalogo">Explorar catálogo</RouterLink
      ><RouterLink to="/inicio#categorias" active-class="" exact-active-class=""
        >Categorias</RouterLink
      >
    </nav>
    <div class="header-end" v-if="admin">
      <RouterLink to="/catalogo" class="text-link"
        >Ver vitrine <AppIcon nome="seta" /></RouterLink
      ><button
        class="icon-button"
        @click="logout"
        aria-label="Sair da administração"
        title="Sair"
      >
        <AppIcon nome="sair" />
      </button>
    </div>
    <div class="header-end" v-else>
      <RouterLink
        v-if="canManage"
        to="/admin"
        class="admin-entry"
        aria-label="Acessar administração"
        ><AppIcon nome="usuario" /><span>Admin</span></RouterLink
      ><RouterLink to="/interesses" class="interest-link"
        ><AppIcon nome="carrinho" /><span>Minha lista</span
        ><b class="count mono">{{ interest.count.value }}</b></RouterLink
      >
      <button
        class="icon-button"
        @click="logout"
        aria-label="Sair do catálogo"
        title="Sair"
      >
        <AppIcon nome="sair" />
      </button>
    </div>
  </header>
  <p v-if="error" class="form-error container" role="alert">{{ error }}</p>
</template>
