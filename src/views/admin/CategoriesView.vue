<script setup>
import { ref, computed } from "vue";
import { useCatalog } from "../../composables/useCatalog";
import { clone } from "../../data/catalog-model";
import { useUnsaved } from "../../composables/useUnsaved";
import ConfirmDialog from "../../components/ConfirmDialog.vue";
import AppIcon from "../../components/AppIcon.vue";
const catalog = useCatalog(),
  draft = ref({ nome: "", descricao: "" }),
  baseline = ref(JSON.stringify(draft.value)),
  error = ref(""),
  busy = ref(false),
  nameInput = ref(null);
const dirty = computed(() => JSON.stringify(draft.value) !== baseline.value),
  unsaved = useUnsaved(dirty);
function edit(c) {
  if (dirty.value) {
    error.value =
      "Salve ou cancele a edição atual antes de escolher outra categoria.";
    return;
  }
  draft.value = clone(c);
  baseline.value = JSON.stringify(draft.value);
  error.value = "";
  nameInput.value.focus();
}
function reset() {
  draft.value = { nome: "", descricao: "" };
  baseline.value = JSON.stringify(draft.value);
  error.value = "";
}
async function save() {
  busy.value = true;
  error.value = "";
  try {
    await catalog.category("save", draft.value);
    reset();
  } catch (e) {
    error.value = e.message;
  } finally {
    busy.value = false;
  }
}
async function move(c, direction) {
  try {
    await catalog.category(direction, c);
  } catch (e) {
    error.value = e.message;
  }
}
</script>
<template>
  <main id="conteudo" class="container admin-page">
    <header class="admin-title">
      <div>
        <p class="eyebrow">GESTÃO / CATEGORIAS</p>
        <h1>Cada coisa no seu lugar.</h1>
        <p>A ordem abaixo também organiza as categorias na vitrine.</p>
      </div>
    </header>
    <div class="categories-manager">
      <section aria-label="Categorias cadastradas">
        <article
          v-for="(c, i) in catalog.categories.value"
          :key="c.id"
          class="category-admin-row"
        >
          <span class="mono category-number">{{
            String(i + 1).padStart(2, "0")
          }}</span>
          <div>
            <h2>{{ c.nome }}</h2>
            <p>{{ c.descricao }}</p>
            <small class="mono"
              >{{
                catalog.products.value.filter(
                  (p) => !p.excluido && p.categoriaId === c.id,
                ).length
              }}
              PRODUTOS</small
            >
          </div>
          <div class="row-actions">
            <button
              class="icon-button"
              :disabled="i === 0"
              @click="move(c, 'up')"
              :aria-label="'Mover ' + c.nome + ' para cima'"
            >
              ↑</button
            ><button
              class="icon-button"
              :disabled="i === catalog.categories.value.length - 1"
              @click="move(c, 'down')"
              :aria-label="'Mover ' + c.nome + ' para baixo'"
            >
              ↓</button
            ><button
              class="icon-button"
              @click="edit(c)"
              :aria-label="'Editar categoria ' + c.nome"
            >
              <AppIcon nome="editar" />
            </button>
          </div>
        </article>
      </section>
      <form
        class="category-editor"
        @submit.prevent="save"
        @keydown.ctrl.s.prevent="save"
        @keydown.meta.s.prevent="save"
      >
        <p class="eyebrow">
          {{ draft.id ? "EDITAR CATEGORIA" : "NOVA CATEGORIA" }}
        </p>
        <h2>
          {{ draft.id ? "Ajuste os detalhes." : "Abra um novo universo." }}
        </h2>
        <label class="field"
          >Nome da categoria<input
            ref="nameInput"
            v-model="draft.nome"
            maxlength="60"
            required
            placeholder="Ex.: Organização" /></label
        ><label class="field"
          >Descrição curta<textarea
            v-model="draft.descricao"
            rows="3"
            maxlength="160"
            placeholder="O que o cliente encontra aqui?"
          ></textarea>
        </label>
        <p v-if="error" class="form-error" role="alert">{{ error }}</p>
        <div class="form-actions">
          <button
            v-if="draft.id || dirty"
            class="btn"
            type="button"
            @click="reset"
          >
            Cancelar</button
          ><button class="btn primary" :disabled="busy">
            {{ busy ? "Salvando…" : "Salvar categoria" }}
          </button>
        </div>
      </form>
    </div>
    <ConfirmDialog
      :acao="unsaved.prompt.value"
      @cancelar="unsaved.cancel"
      @confirmar="unsaved.discard"
    />
  </main>
</template>
