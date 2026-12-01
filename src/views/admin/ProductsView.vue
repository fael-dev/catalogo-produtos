<script setup>
import { computed, ref } from "vue";
import { useRoute } from "vue-router";
import { useCatalog } from "../../composables/useCatalog";
import { money, dateLabel } from "../../data/catalog-model";
import AppIcon from "../../components/AppIcon.vue";
import ConfirmDialog from "../../components/ConfirmDialog.vue";
const catalog = useCatalog(),
  route = useRoute(),
  search = ref(""),
  category = ref(""),
  status = ref(route.query.status || ""),
  availability = ref(route.query.disponibilidade || ""),
  order = ref("updated"),
  deleted = ref(false),
  error = ref(""),
  confirm = ref(null),
  busy = ref(false);
const filtered = computed(() =>
  catalog.products.value
    .filter(
      (p) =>
        p.excluido === deleted.value &&
        (!search.value ||
          [p.nome, p.descricao, String(p.id)]
            .join(" ")
            .toLocaleLowerCase()
            .includes(search.value.trim().toLocaleLowerCase())) &&
        (!category.value || p.categoriaId === category.value) &&
        (!status.value || p.status === status.value) &&
        (!availability.value || p.disponibilidade === availability.value),
    )
    .sort((a, b) =>
      order.value === "name"
        ? a.nome.localeCompare(b.nome, "pt-BR")
        : order.value === "price"
          ? a.preco - b.preco
          : b.atualizadoEm.localeCompare(a.atualizadoEm),
    ),
);
async function action(p, type) {
  busy.value = true;
  error.value = "";
  try {
    await catalog.action(p.id, type);
    confirm.value = null;
  } catch (e) {
    error.value = e.message;
  } finally {
    busy.value = false;
  }
}
function askDelete(p) {
  confirm.value = {
    id: p.id,
    titulo: "Retirar “" + p.nome + "” do catálogo?",
    descricao:
      "O produto sairá da vitrine e da lista de gestão. Ele ficará em Excluídos e poderá ser restaurado como rascunho.",
    botao: "Excluir produto",
  };
}
</script>
<template>
  <main id="conteudo" class="container admin-page">
    <header class="admin-title">
      <div>
        <p class="eyebrow">GESTÃO / PRODUTOS</p>
        <h1>Sua seleção, em ordem.</h1>
        <p>Organize os detalhes que aparecem para o cliente.</p>
      </div>
      <RouterLink to="/admin/produtos/novo" class="btn primary"
        ><AppIcon nome="mais" />Novo produto <kbd>Alt N</kbd></RouterLink
      >
    </header>
    <div class="admin-tabs">
      <button :aria-pressed="!deleted" @click="deleted = false">
        Catálogo
        <span class="mono">{{
          catalog.products.value.filter((p) => !p.excluido).length
        }}</span></button
      ><button :aria-pressed="deleted" @click="deleted = true">
        Excluídos
        <span class="mono">{{
          catalog.products.value.filter((p) => p.excluido).length
        }}</span></button
      ><span class="fine-print">Busque com <kbd>/</kbd></span>
    </div>
    <div class="admin-filters">
      <label class="search-field"
        ><AppIcon nome="busca" /><span class="sr-only"
          >Buscar produtos na gestão</span
        ><input
          v-model="search"
          type="search"
          placeholder="Nome, descrição ou código…"
          data-search /></label
      ><label class="field"
        ><span class="sr-only">Categoria</span
        ><select v-model="category">
          <option value="">Todas as categorias</option>
          <option
            v-for="c in catalog.categories.value"
            :key="c.id"
            :value="c.id"
          >
            {{ c.nome }}
          </option>
        </select></label
      ><label class="field"
        ><span class="sr-only">Status</span
        ><select v-model="status">
          <option value="">Todos os status</option>
          <option value="publicado">Publicado</option>
          <option value="rascunho">Rascunho</option>
        </select></label
      ><label class="field"
        ><span class="sr-only">Disponibilidade</span
        ><select v-model="availability">
          <option value="">Toda disponibilidade</option>
          <option value="disponivel">Disponível</option>
          <option value="esgotado">Esgotado</option>
          <option value="sob-encomenda">Sob encomenda</option>
        </select></label
      ><label class="field"
        ><span class="sr-only">Ordenação</span
        ><select v-model="order">
          <option value="updated">Última edição</option>
          <option value="name">Nome A–Z</option>
          <option value="price">Menor preço</option>
        </select></label
      >
    </div>
    <p v-if="error && !confirm" class="form-error" role="alert">{{ error }}</p>
    <div class="table-heading mono">
      <span>{{ filtered.length }} REGISTROS</span
      ><span>PREÇOS EM BRL / R$</span>
    </div>
    <div class="table-scroll">
      <table class="data-table products-table">
        <thead>
          <tr>
            <th>Produto / código</th>
            <th>Categoria</th>
            <th class="number">Preço</th>
            <th>Publicação</th>
            <th>Disponibilidade</th>
            <th>Atualizado</th>
            <th>Ações</th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="p in filtered" :key="p.id">
            <td>
              <div class="table-product">
                <img
                  :src="
                    p.imagens[0]?.src.startsWith('data:')
                      ? p.imagens[0].src
                      : '/' +
                        (p.imagens[0]?.src || 'imagens/editorial-produto.svg')
                  "
                  alt=""
                  width="48"
                  height="56"
                  loading="lazy"
                />
                <div>
                  <RouterLink
                    v-if="!deleted"
                    class="product-name-link"
                    :to="{ name: 'admin-product-edit', params: { id: p.id } }"
                    >{{ p.nome }}</RouterLink
                  ><strong v-else>{{ p.nome }}</strong
                  ><small class="mono product-code" :title="String(p.id)"
                    >{{ String(p.id).slice(-18) }}
                    <span v-if="p.destaque" title="Destaque na home">
                      / ★</span
                    ></small
                  >
                </div>
              </div>
            </td>
            <td>
              {{
                catalog.categories.value.find((c) => c.id === p.categoriaId)
                  ?.nome
              }}
            </td>
            <td class="number price">{{ money(p.preco) }}</td>
            <td>
              <span class="status" :class="p.status">{{
                p.status === "publicado" ? "● Publicado" : "◌ Rascunho"
              }}</span>
            </td>
            <td>
              <span class="status" :class="p.disponibilidade">{{
                p.disponibilidade === "esgotado"
                  ? "× Esgotado"
                  : p.disponibilidade === "sob-encomenda"
                    ? "◷ Encomenda"
                    : "✓ Disponível"
              }}</span>
            </td>
            <td class="mono small">{{ dateLabel(p.atualizadoEm) }}</td>
            <td>
              <div class="row-actions">
                <template v-if="!deleted"
                  ><RouterLink
                    class="icon-button"
                    :to="{ name: 'admin-product-edit', params: { id: p.id } }"
                    :aria-label="'Editar ' + p.nome"
                    title="Editar"
                    ><AppIcon nome="editar" /></RouterLink
                  ><button
                    :disabled="busy"
                    class="icon-button"
                    @click="action(p, 'duplicate')"
                    :aria-label="'Duplicar ' + p.nome"
                    title="Duplicar"
                  >
                    <span aria-hidden="true">⧉</span></button
                  ><button
                    :disabled="busy"
                    class="icon-button"
                    @click="action(p, 'visibility')"
                    :aria-label="
                      (p.status === 'publicado' ? 'Ocultar ' : 'Publicar ') +
                      p.nome
                    "
                    :title="p.status === 'publicado' ? 'Ocultar' : 'Publicar'"
                  >
                    <span aria-hidden="true">{{
                      p.status === "publicado" ? "◉" : "◌"
                    }}</span></button
                  ><button
                    class="icon-button danger-text"
                    :disabled="busy"
                    @click="askDelete(p)"
                    :aria-label="'Excluir ' + p.nome"
                    title="Excluir"
                  >
                    <AppIcon nome="lixo" /></button></template
                ><button
                  v-else
                  class="text-button"
                  :disabled="busy"
                  @click="action(p, 'restore')"
                >
                  Restaurar
                </button>
              </div>
            </td>
          </tr>
        </tbody>
      </table>
      <div v-if="!filtered.length" class="empty-state">
        <h2>
          {{
            deleted ? "Nada ficou para trás." : "Nenhum produto nesta seleção."
          }}
        </h2>
        <p>
          {{
            deleted
              ? "Os produtos excluídos aparecerão aqui."
              : "Ajuste os filtros ou cadastre um novo produto."
          }}
        </p>
      </div>
    </div>
    <ConfirmDialog
      :acao="confirm"
      :erro="error"
      @cancelar="
        confirm = null;
        error = '';
      "
      @confirmar="action({ id: confirm.id }, 'delete')"
    />
  </main>
</template>
