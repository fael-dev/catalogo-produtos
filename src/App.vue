<script setup>
import { watch, onMounted, onBeforeUnmount, nextTick } from "vue";
import { useRoute, useRouter } from "vue-router";
import SiteHeader from "./components/SiteHeader.vue";
import BrandMark from "./components/BrandMark.vue";
import AppIcon from "./components/AppIcon.vue";
import { useCatalog } from "./composables/useCatalog";
const route = useRoute(),
  router = useRouter(),
  catalog = useCatalog();
let timer;
watch(catalog.noticeKey, () => {
  clearTimeout(timer);
  if (catalog.notice.value) timer = setTimeout(catalog.clearNotice, 7000);
});
watch(
  () => route.fullPath,
  async () => {
    if (route.name === "login") catalog.clearNotice();
    document.title =
      (route.meta.title ? route.meta.title + " · " : "") +
      "Catálogo de Produtos";
    await nextTick();
    document.querySelector("main")?.setAttribute("tabindex", "-1");
  },
);
function shortcut(event) {
  const editing = event.target.closest(
    'input,textarea,select,[contenteditable="true"]',
  );
  if (
    event.key === "/" &&
    !editing &&
    !document.querySelector("dialog[open]")
  ) {
    const input = document.querySelector("[data-search]");
    if (input) {
      event.preventDefault();
      input.focus();
    }
  }
  if (
    event.altKey &&
    event.key.toLowerCase() === "n" &&
    route.meta.area === "admin" &&
    !document.querySelector("dialog[open]")
  ) {
    event.preventDefault();
    router.push("/admin/produtos/novo");
  }
}
onMounted(() => window.addEventListener("keydown", shortcut));
onBeforeUnmount(() => {
  clearTimeout(timer);
  window.removeEventListener("keydown", shortcut);
});
</script>
<template>
  <a class="skip-link" href="#conteudo">Pular para o conteúdo</a
  ><SiteHeader v-if="route.name && route.name !== 'login'" />
  <RouterView v-if="route.name === 'login'" />
  <main
    v-else-if="route.name && catalog.loading.value"
    id="conteudo"
    class="container loading-state"
    aria-busy="true"
    aria-label="Carregando catálogo"
  >
    <p class="eyebrow">PREPARANDO AS PRÓXIMAS ESCOLHAS</p>
    <div class="skeleton skeleton-title"></div>
    <div class="skeleton-grid">
      <div v-for="i in 3" :key="i" class="skeleton"></div>
    </div>
    <p role="status">Carregando catálogo…</p>
  </main>
  <main
    v-else-if="route.name && catalog.error.value"
    id="conteudo"
    class="container empty-state"
  >
    <h1>Vamos retomar a seleção.</h1>
    <p class="form-error" role="alert">{{ catalog.error.value }}</p>
    <button class="btn primary" @click="catalog.reload">
      Tentar novamente
    </button>
  </main>
  <RouterView
    v-else
    :key="
      route.name === 'admin-product-edit' || route.name === 'produto'
        ? route.fullPath
        : route.name
    "
  />
  <footer
    v-if="route.name && route.meta.area !== 'admin' && route.name !== 'login'"
    class="site-footer container"
  >
    <RouterLink to="/inicio" class="brand"
      ><BrandMark /><span
        >Catálogo<span class="brand-sub">de Produtos</span></span
      ></RouterLink
    >
    <p>Escolhas que fazem parte da rotina.</p>
    <span class="mono">FEITO DE DETALHES.</span>
  </footer>
  <Transition name="feedback"
    ><output
      v-if="catalog.notice.value"
      :key="catalog.noticeKey.value"
      class="toast"
      ><AppIcon nome="check" /><span>{{ catalog.notice.value }}</span
      ><RouterLink
        v-if="catalog.noticeLink.value"
        :to="catalog.noticeLink.value.to"
        class="toast-link"
        @click="catalog.clearNotice"
        >{{ catalog.noticeLink.value.label }}</RouterLink
      ><button
        class="icon-button"
        aria-label="Fechar mensagem"
        @click="catalog.clearNotice"
      >
        <AppIcon nome="fechar" /></button></output
  ></Transition>
</template>
