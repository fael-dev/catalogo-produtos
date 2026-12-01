<script setup>
import { computed, ref, watch } from "vue";
import { useRoute, useRouter } from "vue-router";
import { useCatalog } from "../../composables/useCatalog";
import ProductTile from "../../components/ProductTile.vue";
import AppIcon from "../../components/AppIcon.vue";
const catalog = useCatalog(),
  route = useRoute(),
  router = useRouter(),
  drawer = ref(null),
  search = ref(""),
  category = ref(""),
  minimum = ref(""),
  maximum = ref(""),
  availability = ref(""),
  color = ref(""),
  size = ref(""),
  order = ref("selection");
watch(
  () => route.query.categoria,
  (value) => {
    category.value = typeof value === "string" ? value : "";
  },
  { immediate: true },
);
const attributes = (name) =>
  [
    ...new Set(
      catalog.visible.value.flatMap((p) =>
        p.variacoes
          .filter((v) => v.nome.toLowerCase() === name)
          .flatMap((v) => v.opcoes),
      ),
    ),
  ].sort();
const colors = computed(() => attributes("cor")),
  sizes = computed(() => attributes("tamanho"));
const filtered = computed(() => {
  const result = catalog.visible.value.filter(
    (p) =>
      (!search.value ||
        [p.nome, p.descricao]
          .join(" ")
          .toLocaleLowerCase()
          .includes(search.value.trim().toLocaleLowerCase())) &&
      (!category.value || p.categoriaId === category.value) &&
      (minimum.value === "" || p.preco >= Number(minimum.value)) &&
      (maximum.value === "" || p.preco <= Number(maximum.value)) &&
      (!availability.value || p.disponibilidade === availability.value) &&
      (!color.value ||
        p.variacoes.some(
          (v) =>
            v.nome.toLowerCase() === "cor" && v.opcoes.includes(color.value),
        )) &&
      (!size.value ||
        p.variacoes.some(
          (v) =>
            v.nome.toLowerCase() === "tamanho" && v.opcoes.includes(size.value),
        )),
  );
  return result.sort((a, b) =>
    order.value === "price-up"
      ? a.preco - b.preco
      : order.value === "price-down"
        ? b.preco - a.preco
        : order.value === "name"
          ? a.nome.localeCompare(b.nome, "pt-BR")
          : Number(b.destaque) - Number(a.destaque),
  );
});
const active = computed(
  () =>
    [
      category.value,
      minimum.value,
      maximum.value,
      availability.value,
      color.value,
      size.value,
    ].filter((v) => v !== "").length,
);
function clear() {
  search.value = "";
  category.value = "";
  minimum.value = "";
  maximum.value = "";
  availability.value = "";
  color.value = "";
  size.value = "";
  router.replace({ query: {} });
}
function openFilters() {
  drawer.value.showModal();
}
function closeFilters() {
  drawer.value.close();
}
</script>
<template>
  <main id="conteudo" class="container catalog-page">
    <header class="page-intro">
      <p class="eyebrow">A SELEÇÃO COMPLETA</p>
      <h1>Encontre o que faz sentido.</h1>
      <p>Explore por categoria, descubra os detalhes e faça sua lista.</p>
    </header>
    <div class="catalog-toolbar">
      <label class="search-field"
        ><AppIcon nome="busca" /><span class="sr-only">Buscar produtos</span
        ><input
          v-model="search"
          type="search"
          placeholder="O que você procura?"
          data-search /></label
      ><button class="btn mobile-filter" @click="openFilters">
        <AppIcon nome="filtro" />Filtros
        {{ active ? `(${active})` : "" }}</button
      ><label class="sort-field"
        >Ordenar<select v-model="order">
          <option value="selection">Nossa seleção</option>
          <option value="price-up">Menor preço</option>
          <option value="price-down">Maior preço</option>
          <option value="name">Nome: A–Z</option>
        </select></label
      >
    </div>
    <div class="catalog-layout">
      <aside class="desktop-filters" aria-label="Filtros do catálogo">
        <div class="filter-title">
          <strong>Refinar a seleção</strong
          ><button class="text-button" @click="clear">Limpar</button>
        </div>
        <label class="field"
          >Categoria<select v-model="category">
            <option value="">Todas as categorias</option>
            <option
              v-for="c in catalog.categories.value"
              :key="c.id"
              :value="c.id"
            >
              {{ c.nome }}
            </option>
          </select></label
        >
        <fieldset class="price-range">
          <legend>Faixa de preço (R$)</legend>
          <input
            v-model="minimum"
            aria-label="Preço mínimo"
            type="number"
            min="0"
            placeholder="De"
          /><span>—</span
          ><input
            v-model="maximum"
            aria-label="Preço máximo"
            type="number"
            min="0"
            placeholder="Até"
          />
        </fieldset>
        <label class="field"
          >Disponibilidade<select v-model="availability">
            <option value="">Todas</option>
            <option value="disponivel">Disponível</option>
            <option value="sob-encomenda">Sob encomenda</option>
            <option value="esgotado">Esgotado</option>
          </select></label
        ><label class="field"
          >Cor<select v-model="color">
            <option value="">Todas as cores</option>
            <option v-for="c in colors" :key="c">{{ c }}</option>
          </select></label
        ><label class="field"
          >Tamanho<select v-model="size">
            <option value="">Todos os tamanhos</option>
            <option v-for="s in sizes" :key="s">{{ s }}</option>
          </select></label
        >
        <p class="filter-note mono">
          PEQUENHAS ESCOLHAS.<br />NOVAS POSSIBILIDADES.
        </p>
      </aside>
      <section aria-label="Resultados">
        <div class="results-line">
          <output class="mono"
            >{{ filtered.length }}
            {{ filtered.length === 1 ? "PRODUTO" : "PRODUTOS" }}</output
          ><button v-if="active || search" class="text-button" @click="clear">
            Limpar seleção ×
          </button>
        </div>
        <div v-if="filtered.length" class="catalog-grid">
          <ProductTile
            v-for="p in filtered"
            :key="p.id"
            :product="p"
            :category="
              catalog.categories.value.find((c) => c.id === p.categoriaId)?.nome
            "
          />
        </div>
        <div v-else class="empty-state">
          <span class="empty-symbol" aria-hidden="true">∅</span>
          <h2>Nenhum encontro por aqui.</h2>
          <p>Tente outro termo ou abra um pouco os filtros.</p>
          <button class="btn" @click="clear">Recomeçar a busca</button>
        </div>
      </section>
    </div>
    <dialog ref="drawer" class="filter-drawer" aria-labelledby="filters-title">
      <form method="dialog">
        <div class="filter-title">
          <h2 id="filters-title">Sua seleção</h2>
          <button class="icon-button" aria-label="Fechar filtros">
            <AppIcon nome="fechar" />
          </button>
        </div>
      </form>
      <label class="field"
        >Categoria<select v-model="category">
          <option value="">Todas</option>
          <option
            v-for="c in catalog.categories.value"
            :key="c.id"
            :value="c.id"
          >
            {{ c.nome }}
          </option>
        </select></label
      >
      <fieldset class="price-range">
        <legend>Faixa de preço (R$)</legend>
        <input
          v-model="minimum"
          aria-label="Preço mínimo"
          type="number"
          min="0"
          placeholder="De"
        /><span>—</span
        ><input
          v-model="maximum"
          aria-label="Preço máximo"
          type="number"
          min="0"
          placeholder="Até"
        />
      </fieldset>
      <label class="field"
        >Disponibilidade<select v-model="availability">
          <option value="">Todas</option>
          <option value="disponivel">Disponível</option>
          <option value="sob-encomenda">Sob encomenda</option>
          <option value="esgotado">Esgotado</option>
        </select></label
      ><label class="field"
        >Cor<select v-model="color">
          <option value="">Todas</option>
          <option v-for="c in colors" :key="c">{{ c }}</option>
        </select></label
      ><label class="field"
        >Tamanho<select v-model="size">
          <option value="">Todos</option>
          <option v-for="s in sizes" :key="s">{{ s }}</option>
        </select></label
      >
      <div class="form-actions">
        <button class="text-button" @click="clear">Limpar</button
        ><button class="btn primary" @click="closeFilters">
          Ver {{ filtered.length }} produtos
        </button>
      </div>
    </dialog>
  </main>
</template>
