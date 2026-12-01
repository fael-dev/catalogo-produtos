<script setup>
import { computed } from "vue";
import { useCatalog } from "../../composables/useCatalog";
import { dateLabel, money } from "../../data/catalog-model";
import AppIcon from "../../components/AppIcon.vue";
const catalog = useCatalog(),
  products = computed(() => catalog.products.value.filter((p) => !p.excluido)),
  recent = computed(() =>
    [...products.value]
      .sort((a, b) => b.atualizadoEm.localeCompare(a.atualizadoEm))
      .slice(0, 6),
  );
const stats = computed(() => [
  { label: "Produtos no catálogo", value: products.value.length, query: {} },
  {
    label: "Publicados na vitrine",
    value: products.value.filter((p) => p.status === "publicado").length,
    query: { status: "publicado" },
  },
  {
    label: "Em rascunho",
    value: products.value.filter((p) => p.status === "rascunho").length,
    query: { status: "rascunho" },
  },
  {
    label: "Produtos esgotados",
    value: products.value.filter((p) => p.disponibilidade === "esgotado")
      .length,
    query: { disponibilidade: "esgotado" },
  },
]);
</script>
<template>
  <main id="conteudo" class="container admin-page">
    <header class="admin-title">
      <div>
        <p class="eyebrow">CATÁLOGO DE PRODUTOS / GESTÃO</p>
        <h1>Uma visão de tudo.</h1>
        <p>O que está na vitrine e o que vem a seguir.</p>
      </div>
      <RouterLink to="/admin/produtos/novo" class="btn primary"
        ><AppIcon nome="mais" />Novo produto <kbd>Alt N</kbd></RouterLink
      >
    </header>
    <section class="stats-ledger" aria-label="Resumo do catálogo">
      <RouterLink
        v-for="(stat, i) in stats"
        :key="stat.label"
        :to="{ path: '/admin/produtos', query: stat.query }"
        ><span class="mono stat-index">0{{ i + 1 }}</span
        ><strong class="stat-value">{{ stat.value }}</strong
        ><span>{{ stat.label }}</span
        ><span class="stat-arrow" aria-hidden="true">↗</span></RouterLink
      >
    </section>
    <div class="dashboard-grid">
      <section>
        <div class="section-heading horizontal">
          <div>
            <p class="eyebrow">O CATÁLOGO EM MOVIMENTO</p>
            <h2>Últimos editados</h2>
          </div>
          <RouterLink to="/admin/produtos" class="text-link"
            >Ver todos →</RouterLink
          >
        </div>
        <div class="table-scroll">
          <table class="data-table">
            <thead>
              <tr>
                <th>Produto</th>
                <th>Status</th>
                <th class="number">Preço</th>
                <th>Atualização</th>
                <th><span class="sr-only">Editar</span></th>
              </tr>
            </thead>
            <tbody>
              <tr v-for="p in recent" :key="p.id">
                <td>
                  <RouterLink
                    class="table-product"
                    :to="{ name: 'admin-product-edit', params: { id: p.id } }"
                    ><img
                      :src="
                        p.imagens[0]?.src.startsWith('data:')
                          ? p.imagens[0].src
                          : '/' +
                            (p.imagens[0]?.src ||
                              'imagens/editorial-produto.svg')
                      "
                      alt=""
                      width="46"
                      height="52"
                    /><strong>{{ p.nome }}</strong></RouterLink
                  >
                </td>
                <td>
                  <span class="status" :class="p.status">{{
                    p.status === "publicado" ? "● Publicado" : "◌ Rascunho"
                  }}</span>
                </td>
                <td class="number price">{{ money(p.preco) }}</td>
                <td class="mono small">{{ dateLabel(p.atualizadoEm) }}</td>
                <td>
                  <RouterLink
                    class="icon-button"
                    :to="{ name: 'admin-product-edit', params: { id: p.id } }"
                    :aria-label="'Editar ' + p.nome"
                    ><AppIcon nome="editar"
                  /></RouterLink>
                </td>
              </tr>
            </tbody>
          </table>
          <p v-if="!recent.length" class="empty-state">
            Seu catálogo começa com a primeira escolha. Cadastre um produto.
          </p>
        </div>
      </section>
      <aside class="admin-note">
        <span class="mono">LEMBRETE DE CURADORIA / 01</span>
        <h2>A vitrine começa<br />nos detalhes.</h2>
        <p>
          Revise as fotos, escreva boas descrições e escolha os produtos em
          destaque.
        </p>
        <RouterLink to="/admin/produtos" class="text-link"
          >Cuidar da seleção <AppIcon nome="seta"
        /></RouterLink>
        <div class="note-line"></div>
        <p class="fine-print">
          Este ambiente usa dados locais. As alterações ficam neste navegador.
        </p>
      </aside>
    </div>
  </main>
</template>
