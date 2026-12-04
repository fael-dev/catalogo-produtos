<script setup>
import { computed, ref, nextTick } from "vue";
import { useCatalog } from "../../composables/useCatalog";
import { useInterest } from "../../services/interest";
import { money, dateLabel, validateInterest } from "../../data/catalog-model";
import AppIcon from "../../components/AppIcon.vue";
const catalog = useCatalog(),
  interest = useInterest(),
  error = ref(""),
  receipt = ref(null),
  receiptSection = ref(null);
const rows = computed(() =>
  interest.items.value.map((item) => {
    const product = catalog.products.value.find((p) => p.id === item.produtoId);
    let problem = "";
    try {
      if (!product) throw new Error("Produto removido.");
      validateInterest(product, item.escolhas, item.quantidade);
    } catch (e) {
      problem = e.message;
    }
    return { ...item, product, problem };
  }),
);
const total = computed(
  () =>
    rows.value.reduce(
      (s, i) => s + Math.round((i.product?.preco || 0) * 100) * i.quantidade,
      0,
    ) / 100,
);
function run(fn) {
  error.value = "";
  receipt.value = null;
  try {
    fn();
  } catch (e) {
    error.value = e.message;
  }
}
function changeBy(item, step) {
  run(() => interest.quantity(item.key, item.quantidade + step));
}
function setQuantity(item, event) {
  const value = Number(event.target.value);
  run(() => interest.quantity(item.key, value));
  // Valor inválido: o campo volta para a quantidade salva.
  if (error.value) event.target.value = item.quantidade;
}
async function generate() {
  run(() => {
    receipt.value = interest.quote(catalog.products.value);
  });
  await nextTick();
  receiptSection.value?.focus();
}
function download() {
  if (!receipt.value) return;
  const q = receipt.value;
  const text = [
    "CATÁLOGO DE PRODUTOS",
    "SOLICITAÇÃO DE ORÇAMENTO · " + q.id,
    dateLabel(q.data),
    "",
    ...q.itens.map(
      (i) =>
        `${i.quantidade} × ${i.nome}${
          Object.keys(i.escolhas).length
            ? " / " +
              Object.entries(i.escolhas)
                .map(([k, v]) => k + ": " + v)
                .join(" · ")
            : ""
        }\nUnitário: ${money(i.preco)} | Subtotal: ${money(i.preco * i.quantidade)}`,
    ),
    "",
    "TOTAL ESTIMADO: " + money(q.total),
    "",
    "Documento gerado no navegador. Nenhuma solicitação foi enviada.",
    "Preços, disponibilidade, prazo e condições sujeitos a confirmação.",
  ].join("\n");
  const url = URL.createObjectURL(
    new Blob([text], { type: "text/plain;charset=utf-8" }),
  );
  const link = document.createElement("a");
  link.href = url;
  link.download = q.id + ".txt";
  link.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
</script>
<template>
  <main id="conteudo" class="container interest-page">
    <header class="page-intro">
      <p class="eyebrow">ESCOLHAS QUE SE ENCONTRAM</p>
      <h1>Sua lista de interesse.</h1>
      <p>Revise os detalhes e gere seu orçamento para guardar.</p>
    </header>
    <p v-if="interest.error.value || error" class="form-error" role="alert">
      {{ interest.error.value || error }}
    </p>
    <div v-if="rows.length" class="interest-layout">
      <section aria-label="Produtos selecionados">
        <article v-for="item in rows" :key="item.key" class="interest-item">
          <img
            :src="
              item.product?.imagens[0]?.src.startsWith('data:')
                ? item.product.imagens[0].src
                : '/' +
                  (item.product?.imagens[0]?.src ||
                    'imagens/editorial-produto.svg')
            "
            :alt="item.product?.nome || 'Produto removido'"
            width="120"
            height="140"
            loading="lazy"
          />
          <div>
            <h2>
              <RouterLink
                v-if="item.product && !item.problem"
                :to="{ name: 'produto', params: { id: item.produtoId } }"
                >{{ item.product.nome }}</RouterLink><template v-else>{{
                item.product?.nome || "Produto removido"
              }}</template>
            </h2>
            <p
              class="fine-print"
              v-for="(value, name) in item.escolhas"
              :key="name"
            >
              {{ name }}: {{ value }}
            </p>
            <span v-if="item.product" class="price">{{
              money(item.product.preco)
            }}</span>
            <p v-if="item.problem" class="form-error">
              {{ item.problem }} Remova este item para continuar.
            </p>
            <div class="item-actions">
              <div
                class="qty-stepper"
                role="group"
                :aria-label="'Quantidade de ' + (item.product?.nome || 'produto')"
              >
                <button
                  type="button"
                  :disabled="item.quantidade <= 1"
                  :aria-label="'Diminuir quantidade de ' + item.product?.nome"
                  @click="changeBy(item, -1)"
                >
                  <AppIcon nome="menos" /></button
                ><input
                  type="number"
                  inputmode="numeric"
                  :value="item.quantidade"
                  min="1"
                  max="99"
                  :aria-label="'Quantidade de ' + item.product?.nome"
                  @change="(event) => setQuantity(item, event)"
                /><button
                  type="button"
                  :disabled="item.quantidade >= 99"
                  :aria-label="'Aumentar quantidade de ' + item.product?.nome"
                  @click="changeBy(item, 1)"
                >
                  <AppIcon nome="mais" />
                </button>
              </div>
              <button
                type="button"
                class="text-button"
                @click="run(() => interest.remove(item.key))"
              >
                <AppIcon nome="lixo" />Remover
              </button>
            </div>
          </div>
          <strong class="price item-subtotal">{{
            money((item.product?.preco || 0) * item.quantidade)
          }}</strong>
        </article>
      </section>
      <aside class="quote-summary">
        <p class="eyebrow">RESUMO DA SELEÇÃO</p>
        <div class="summary-line">
          <span>Quantidade de itens</span
          ><span class="mono">{{ interest.count.value }}</span>
        </div>
        <div class="summary-total">
          <span>Total estimado</span
          ><strong class="price">{{ money(total) }}</strong>
        </div>
        <button class="btn primary" @click="generate">
          Gerar solicitação de orçamento <AppIcon nome="seta" />
        </button>
        <p class="fine-print">
          O resumo é gerado neste navegador. Nenhum dado é enviado
          automaticamente. Preços e disponibilidade sujeitos a confirmação.
        </p>
        <RouterLink to="/catalogo" class="text-link"
          >Continuar explorando</RouterLink
        >
      </aside>
    </div>
    <section v-else class="empty-state">
      <span class="empty-symbol" aria-hidden="true">＋</span>
      <h2>Sua próxima escolha começa aqui.</h2>
      <p>Explore os produtos e guarde seus favoritos nesta lista.</p>
      <RouterLink to="/catalogo" class="btn primary"
        >Encontrar produtos</RouterLink
      >
    </section>
    <section
      v-if="receipt"
      ref="receiptSection"
      class="quote-receipt"
      aria-labelledby="receipt-title"
      tabindex="-1"
    >
      <p class="eyebrow">{{ receipt.id }} · {{ dateLabel(receipt.data) }}</p>
      <h2 id="receipt-title">Seu orçamento está pronto para guardar.</h2>
      <p class="success-message" role="status">
        Resumo gerado no navegador. Nenhuma solicitação foi enviada.
      </p>
      <ul>
        <li v-for="i in receipt.itens" :key="i.key">
          <span
            >{{ i.quantidade }} × {{ i.nome }}
            <small>{{ Object.values(i.escolhas).join(" / ") }}</small></span
          ><strong class="price">{{ money(i.preco * i.quantidade) }}</strong>
        </li>
      </ul>
      <div class="summary-total">
        <span>Total estimado</span
        ><strong class="price">{{ money(receipt.total) }}</strong>
      </div>
      <button class="btn primary" @click="download">
        Baixar orçamento (.txt) <AppIcon nome="entrada" />
      </button>
    </section>
  </main>
</template>
