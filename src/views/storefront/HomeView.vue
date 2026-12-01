<script setup>
import { computed } from "vue";
import { useCatalog } from "../../composables/useCatalog";
import ProductTile from "../../components/ProductTile.vue";
import AppIcon from "../../components/AppIcon.vue";
const catalog = useCatalog(),
  featured = computed(() =>
    catalog.visible.value.filter((p) => p.destaque).slice(0, 5),
  );
const hero = computed(
  () =>
    featured.value.find((p) => p.id === "produto-editorial-luminaria") ||
    featured.value[0],
);
const categoryName = (p) =>
  catalog.categories.value.find((c) => c.id === p.categoriaId)?.nome;
</script>
<template>
  <main id="conteudo">
    <div class="edition-strip container">
      <span class="mono">OBJETOS · CONEXÕES · COTIDIANO</span
      ><span>Uma boa escolha começa nos detalhes.</span>
    </div>
    <section class="hero container">
      <div class="hero-copy">
        <p class="eyebrow">
          <span class="tiny-rule"></span> UM CATÁLOGO DE POSSIBILIDADES
        </p>
        <h1>Feito para<br />o seu <em>dia a dia.</em></h1>
        <p>
          Tecnologia, objetos e pequenos essenciais.<br />Uma seleção para
          trabalhar, criar e viver melhor.
        </p>
        <RouterLink to="/catalogo" class="btn primary"
          >Encontre sua próxima escolha <AppIcon nome="seta"
        /></RouterLink>
        <div class="hero-foot">
          <span class="mono">ESCOLHA. COMBINE. SOLICITE.</span>
          <p>Seu orçamento começa com uma lista.</p>
        </div>
      </div>
      <RouterLink
        v-if="hero"
        :to="{ name: 'produto', params: { id: hero.id } }"
        class="hero-art"
        ><span class="hero-art-label mono"
          >EM FOCO / {{ categoryName(hero) }}</span
        ><img
          :src="
            hero.imagens[0]?.src.startsWith('data:')
              ? hero.imagens[0].src
              : '/' + hero.imagens[0]?.src
          "
          :alt="hero.imagens[0]?.alt || hero.nome"
          width="600"
          height="600"
          fetchpriority="high"
        />
        <div class="hero-art-caption">
          <span
            ><small>O essencial tem presença.</small
            ><strong>{{ hero.nome }}</strong></span
          ><span class="circle-arrow" aria-hidden="true">↗</span>
        </div></RouterLink
      >
      <div v-else class="hero-art blank-art">
        <span class="serif">Espaço para<br />novas escolhas.</span
        ><span class="mono">A SELEÇÃO ESTÁ SENDO PREPARADA</span>
      </div>
    </section>
    <section id="categorias" class="categories-band">
      <div class="container">
        <div class="section-heading">
          <p class="eyebrow">ENCONTRE O SEU UNIVERSO</p>
          <h2>Por onde começamos?</h2>
        </div>
        <div class="category-grid">
          <RouterLink
            v-for="(category, i) in catalog.categories.value"
            :key="category.id"
            :to="{ path: '/catalogo', query: { categoria: category.id } }"
            ><span class="mono category-number">{{
              String(i + 1).padStart(2, "0")
            }}</span
            ><span
              ><strong>{{ category.nome }}</strong
              ><small>{{ category.descricao }}</small></span
            ><span aria-hidden="true">↗</span></RouterLink
          >
        </div>
      </div>
    </section>
    <section class="container featured-section">
      <div class="section-heading horizontal">
        <div>
          <p class="eyebrow">ESCOLHIDOS PARA ESTAR AQUI</p>
          <h2>Uma seleção, muitas rotinas.</h2>
        </div>
        <RouterLink to="/catalogo" class="text-link"
          >Ver todos os produtos <AppIcon nome="seta"
        /></RouterLink>
      </div>
      <div v-if="featured.length" class="featured-grid">
        <ProductTile
          v-for="(p, i) in featured"
          :key="p.id"
          :product="p"
          :category="categoryName(p)"
          :large="i === 0"
        />
      </div>
      <p v-else class="empty-state">
        Os próximos destaques estão a caminho. Explore as categorias enquanto
        isso.
      </p>
    </section>
    <section class="quote-banner container">
      <span class="mono">SEM PRESSA. SEM COMPLICAÇÃO.</span>
      <h2>Uma lista. Seu próximo passo.</h2>
      <p>
        Adicione seus favoritos e gere um resumo do orçamento para guardar.<br />Tudo
        acontece aqui, no seu navegador.
      </p>
      <RouterLink to="/interesses" class="text-link"
        >Abrir minha lista <AppIcon nome="seta"
      /></RouterLink>
    </section>
  </main>
</template>
