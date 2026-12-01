<script setup>
import { computed } from "vue";
import { useRoute } from "vue-router";
import { useCatalog } from "../../composables/useCatalog";
import ProductPresentation from "../../components/ProductPresentation.vue";
import ProductTile from "../../components/ProductTile.vue";
const route = useRoute(),
  catalog = useCatalog();
const product = computed(() =>
  catalog.visible.value.find((p) => String(p.id) === route.params.id),
);
const category = computed(() =>
  catalog.categories.value.find((c) => c.id === product.value?.categoriaId),
);
const related = computed(() =>
  catalog.visible.value
    .filter(
      (p) =>
        p.id !== product.value?.id &&
        p.categoriaId === product.value?.categoriaId,
    )
    .slice(0, 3),
);
</script>
<template>
  <main id="conteudo" class="container product-page">
    <nav class="breadcrumbs" aria-label="Caminho">
      <RouterLink to="/catalogo">Catálogo</RouterLink><span>/</span
      ><span>{{ product?.nome || "Produto indisponível" }}</span>
    </nav>
    <template v-if="product"
      ><ProductPresentation
        :key="product.id"
        :product="product"
        :category="category?.nome" />
      <section v-if="related.length" class="related-section">
        <div class="section-heading">
          <p class="eyebrow">NO MESMO UNIVERSO</p>
          <h2>Boas companhias.</h2>
        </div>
        <div class="catalog-grid">
          <ProductTile
            v-for="p in related"
            :key="p.id"
            :product="p"
            :category="category?.nome"
          />
        </div></section
    ></template>
    <section v-else class="empty-state">
      <h1>Esta escolha saiu da vitrine.</h1>
      <p>O produto foi removido ou ainda está sendo preparado.</p>
      <RouterLink to="/catalogo" class="btn primary"
        >Explorar o catálogo</RouterLink
      >
    </section>
  </main>
</template>
