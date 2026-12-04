<script setup>
import { ref, computed, onMounted, nextTick } from "vue";
import { useRoute, useRouter } from "vue-router";
import { useCatalog } from "../../composables/useCatalog";
import { useUnsaved } from "../../composables/useUnsaved";
import { clone, uid, validateProduct } from "../../data/catalog-model";
import { prepararImagem } from "../../Imagem/imagens.js";
import AppIcon from "../../components/AppIcon.vue";
import ConfirmDialog from "../../components/ConfirmDialog.vue";
import ProductPresentation from "../../components/ProductPresentation.vue";
const route = useRoute(),
  router = useRouter(),
  catalog = useCatalog(),
  draft = ref(null),
  baseline = ref(""),
  form = ref(null),
  nameInput = ref(null),
  error = ref(""),
  busy = ref(false),
  uploading = ref(false),
  preview = ref(null),
  notFound = ref(false);
const editing = computed(() => route.name === "admin-product-edit");
const dirty = computed(
    () => draft.value && JSON.stringify(draft.value) !== baseline.value,
  ),
  unsaved = useUnsaved(dirty);
onMounted(async () => {
  await catalog.ready();
  const found = editing.value
    ? catalog.products.value.find(
        (p) => String(p.id) === route.params.id && !p.excluido,
      )
    : null;
  if (editing.value && !found) {
    notFound.value = true;
    return;
  }
  draft.value = found
    ? {
        ...clone(found),
        variacoes: found.variacoes.map((v) => ({
          nome: v.nome,
          texto: v.opcoes.join(", "),
        })),
      }
    : {
        nome: "",
        descricao: "",
        categoriaId: catalog.categories.value[0]?.id || "",
        preco: "",
        variacoes: [],
        imagens: [],
        status: "rascunho",
        disponibilidade: "disponivel",
        destaque: false,
      };
  baseline.value = JSON.stringify(draft.value);
  setTimeout(() => nameInput.value?.focus(), 0);
});
function normalized() {
  return {
    ...clone(draft.value),
    preco: Number(draft.value.preco),
    variacoes: draft.value.variacoes.map((v) => ({
      nome: v.nome.trim(),
      opcoes: v.texto
        .split(",")
        .map((s) => s.trim())
        .filter(Boolean),
    })),
  };
}
async function save() {
  if (busy.value || uploading.value) return;
  error.value = "";
  if (!form.value.reportValidity()) return;
  busy.value = true;
  try {
    const product = normalized();
    validateProduct(product, catalog.categories.value);
    await catalog.save(product);
    baseline.value = JSON.stringify(draft.value);
    await router.push("/admin/produtos");
  } catch (e) {
    error.value = e.message;
    await nextTick();
    document.querySelector(".editor-error")?.focus();
  } finally {
    busy.value = false;
  }
}
async function upload(event) {
  error.value = "";
  const files = [...event.target.files];
  event.target.value = "";
  if (!files.length) return;
  if (draft.value.imagens.length + files.length > 6) {
    error.value =
      "Você pode adicionar até seis imagens. Remova uma para escolher outra.";
    return;
  }
  uploading.value = true;
  try {
    const images = await Promise.all(
      files.map(async (file) => ({
        id: uid("imagem"),
        src: await prepararImagem(file),
        alt: draft.value.nome || file.name.replace(/\.[^.]+$/, ""),
      })),
    );
    draft.value.imagens.push(...images);
  } catch (e) {
    error.value = e.message;
  } finally {
    uploading.value = false;
  }
}
function moveImage(index, direction) {
  const target = index + direction;
  if (target >= 0 && target < draft.value.imagens.length)
    [draft.value.imagens[index], draft.value.imagens[target]] = [
      draft.value.imagens[target],
      draft.value.imagens[index],
    ];
}
function generic() {
  if (draft.value.imagens.length >= 6) return;
  draft.value.imagens.push({
    id: uid("imagem"),
    src: "imagens/editorial-produto.svg",
    alt: draft.value.nome || "Ilustração de produto",
  });
}
function showPreview() {
  error.value = "";
  try {
    const p = normalized();
    validateProduct(
      { ...p, status: "rascunho" },
      catalog.categories.value,
      false,
    );
    preview.value.showModal();
  } catch (e) {
    error.value = e.message;
  }
}
</script>
<template>
  <main id="conteudo" class="container admin-page editor-page">
    <section v-if="notFound" class="empty-state">
      <h1>Produto não encontrado.</h1>
      <RouterLink to="/admin/produtos" class="btn"
        >Voltar aos produtos</RouterLink
      >
    </section>
    <template v-else-if="draft"
      ><form
        ref="form"
        @submit.prevent="save"
        @keydown.ctrl.s.prevent="save"
        @keydown.meta.s.prevent="save"
      >
        <header class="admin-title editor-title">
          <div>
            <p class="eyebrow">
              GESTÃO / {{ editing ? "EDITAR PRODUTO" : "NOVO PRODUTO" }}
            </p>
            <h1>
              {{ editing ? "Cuidar dos detalhes." : "Uma nova escolha." }}
            </h1>
            <p class="save-state mono">
              {{
                dirty ? "● ALTERAÇÕES NÃO SALVAS" : "✓ SEM ALTERAÇÕES PENDENTES"
              }}
            </p>
          </div>
          <div class="form-actions">
            <RouterLink to="/admin/produtos" class="btn">Voltar</RouterLink
            ><button class="btn" type="button" @click="showPreview">
              Ver como cliente ↗</button
            ><button class="btn primary" :disabled="busy || uploading">
              {{ busy ? "Salvando…" : "Salvar produto" }} <kbd>Ctrl S</kbd>
            </button>
          </div>
        </header>
        <p
          v-if="error"
          class="form-error editor-error"
          role="alert"
          tabindex="-1"
        >
          {{ error }}
        </p>
        <div class="editor-layout">
          <div>
            <section class="editor-section">
              <header>
                <span class="mono">01</span>
                <div>
                  <h2>Identidade do produto</h2>
                  <p>Informações claras ajudam a escolher.</p>
                </div>
              </header>
              <label class="field"
                >Nome do produto<input
                  ref="nameInput"
                  v-model="draft.nome"
                  maxlength="120"
                  required
                  placeholder="Ex.: Luminária Arco" /></label
              ><label class="field"
                >Descrição<textarea
                  v-model="draft.descricao"
                  rows="6"
                  maxlength="5000"
                  :required="draft.status === 'publicado'"
                  placeholder="Materiais, medidas, usos e o que torna este produto especial."
                ></textarea
                ><small
                  >Obrigatória para publicar. Até 5.000 caracteres.</small
                ></label
              >
              <div class="field-pair">
                <label class="field"
                  >Categoria<select v-model="draft.categoriaId" required>
                    <option
                      v-for="c in catalog.categories.value"
                      :key="c.id"
                      :value="c.id"
                    >
                      {{ c.nome }}
                    </option>
                  </select></label
                ><label class="field"
                  >Preço (R$)<input
                    v-model="draft.preco"
                    type="number"
                    min="0"
                    max="100000000"
                    step="0.01"
                    required
                    placeholder="0,00"
                /></label>
              </div>
            </section>
            <section class="editor-section">
              <header>
                <span class="mono">02</span>
                <div>
                  <h2>Imagens da seleção</h2>
                  <p>A primeira imagem é a principal na vitrine.</p>
                </div>
              </header>
              <div class="upload-controls">
                <label
                  class="btn"
                  :class="{ disabled: uploading || draft.imagens.length >= 6 }"
                  for="product-images"
                  ><AppIcon nome="mais" />{{
                    uploading ? "Preparando imagens…" : "Escolher imagens"
                  }}</label
                ><input
                  id="product-images"
                  class="sr-only"
                  type="file"
                  multiple
                  accept="image/jpeg,image/png,image/webp"
                  :disabled="uploading || draft.imagens.length >= 6"
                  @change="upload"
                /><button
                  class="text-button"
                  type="button"
                  :disabled="draft.imagens.length >= 6"
                  @click="generic"
                >
                  Usar imagem padrão
                </button>
              </div>
              <p class="fine-print">
                Até 6 imagens · JPG, PNG ou WebP · até 20 MB por arquivo. As
                fotos são otimizadas antes de salvar.
              </p>
              <ol class="image-editor-list">
                <li v-for="(img, i) in draft.imagens" :key="img.id">
                  <img
                    :src="img.src.startsWith('data:') ? img.src : '/' + img.src"
                    :alt="img.alt || draft.nome"
                    width="100"
                    height="100"
                  />
                  <div>
                    <span class="mono small">{{
                      i === 0 ? "★ PRINCIPAL" : "IMAGEM " + (i + 1)
                    }}</span><label class="field"
                      >Descrição da imagem<input
                        v-model="img.alt"
                        maxlength="240"
                        :placeholder="draft.nome"
                    /></label>
                  </div>
                  <div class="row-actions">
                    <button
                      class="icon-button"
                      type="button"
                      :disabled="i === 0"
                      @click="moveImage(i, -1)"
                      :aria-label="'Mover imagem ' + (i + 1) + ' para cima'"
                    >
                      ↑</button
                    ><button
                      class="icon-button"
                      type="button"
                      :disabled="i === draft.imagens.length - 1"
                      @click="moveImage(i, 1)"
                      :aria-label="'Mover imagem ' + (i + 1) + ' para baixo'"
                    >
                      ↓</button
                    ><button
                      class="icon-button danger-text"
                      type="button"
                      @click="draft.imagens.splice(i, 1)"
                      :aria-label="'Remover imagem ' + (i + 1)"
                    >
                      <AppIcon nome="lixo" />
                    </button>
                  </div>
                </li>
              </ol>
              <p v-if="!draft.imagens.length" class="image-empty">
                Uma boa imagem é o começo da escolha.<br /><span
                  >Envie suas fotos ou escolha a ilustração padrão.</span
                >
              </p>
            </section>
            <section class="editor-section">
              <header>
                <span class="mono">03</span>
                <div>
                  <h2>Variações</h2>
                  <p>Cor, tamanho ou outro atributo. Até quatro tipos.</p>
                </div>
              </header>
              <div
                v-for="(variation, i) in draft.variacoes"
                :key="i"
                class="variation-editor"
              >
                <label class="field"
                  >Nome<input
                    v-model="variation.nome"
                    maxlength="40"
                    required
                    placeholder="Cor" /></label
                ><label class="field"
                  >Opções separadas por vírgula<input
                    v-model="variation.texto"
                    required
                    placeholder="Areia, Grafite, Oliva" /></label
                ><button
                  class="icon-button"
                  type="button"
                  @click="draft.variacoes.splice(i, 1)"
                  :aria-label="'Remover variação ' + (i + 1)"
                >
                  <AppIcon nome="fechar" />
                </button>
              </div>
              <button
                class="btn"
                type="button"
                :disabled="draft.variacoes.length >= 4"
                @click="draft.variacoes.push({ nome: '', texto: '' })"
              >
                <AppIcon nome="mais" />Adicionar variação
              </button>
            </section>
          </div>
          <aside class="editor-sidebar">
            <section class="editor-section">
              <p class="eyebrow">NA VITRINE</p>
              <h2>Publicação</h2>
              <label class="field"
                >Status<select v-model="draft.status">
                  <option value="rascunho">◌ Rascunho</option>
                  <option value="publicado">● Publicado</option></select
                ><small
                  >Rascunhos aparecem apenas na administração.</small
                ></label
              ><label class="field"
                >Disponibilidade<select v-model="draft.disponibilidade">
                  <option value="disponivel">✓ Disponível</option>
                  <option value="sob-encomenda">◷ Sob encomenda</option>
                  <option value="esgotado">× Esgotado</option>
                </select></label
              ><label class="checkbox-field"
                ><input v-model="draft.destaque" type="checkbox" /><span
                  >Destaque na página inicial<small
                    >Os cinco primeiros destaques publicados compõem a seleção
                    da home.</small
                  ></span
                ></label
              >
            </section>
            <p class="editor-note mono">
              BOAS FOTOS.<br />BONS DETALHES.<br />BOAS ESCOLHAS.
            </p>
            <p class="fine-print">
              As alterações são salvas neste navegador. A vitrine local é
              atualizada ao salvar.
            </p>
          </aside>
        </div>
        <footer class="editor-bottom">
          <RouterLink to="/admin/produtos" class="text-link"
            >Cancelar e voltar</RouterLink
          ><button class="btn primary" :disabled="busy || uploading">
            {{ busy ? "Salvando…" : "Salvar produto" }}
          </button>
        </footer>
      </form>
      <dialog
        ref="preview"
        class="preview-dialog"
        aria-label="Prévia do produto"
      >
        <form method="dialog" class="preview-top">
          <span class="eyebrow">PRÉVIA / SEM SALVAR</span
          ><button class="btn">Fechar prévia <AppIcon nome="fechar" /></button>
        </form>
        <ProductPresentation
          :product="normalized()"
          :category="
            catalog.categories.value.find((c) => c.id === draft.categoriaId)
              ?.nome
          "
          preview
        /></dialog></template
    ><ConfirmDialog
      :acao="unsaved.prompt.value"
      @cancelar="unsaved.cancel"
      @confirmar="unsaved.discard"
    />
  </main>
</template>
