<script setup>
import { computed, ref, watch } from "vue";
import { money, available } from "../data/catalog-model";
import { useInterest } from "../services/interest";
import { useCatalog } from "../composables/useCatalog";
import AppIcon from "./AppIcon.vue";
const props = defineProps({
  product: { type: Object, required: true },
  category: String,
  preview: Boolean,
});
const interest = useInterest(),
  catalog = useCatalog(),
  selected = ref(0),
  choices = ref({}),
  quantity = ref(1),
  error = ref("");
watch(
  () => props.product,
  () => {
    selected.value = 0;
    choices.value = {};
    quantity.value = 1;
    error.value = "";
  },
  { immediate: true },
);
const image = computed(
  () => props.product.imagens[selected.value] || props.product.imagens[0],
);
function add() {
  error.value = "";
  try {
    const amount = Number(quantity.value);
    interest.add(props.product, choices.value, amount);
    catalog.notify(
      (amount > 1 ? amount + " × " : "") +
        props.product.nome +
        (amount > 1 ? " adicionados" : " adicionado") +
        " à sua lista.",
      { to: "/interesses", label: "Ver lista" },
    );
  } catch (e) {
    error.value = e.message;
  }
}
</script>
<template>
  <div class="product-detail">
    <section class="product-gallery" aria-label="Imagens do produto">
      <div class="gallery-main">
        <img
          :src="
            image?.src?.startsWith('data:')
              ? image.src
              : '/' + (image?.src || 'imagens/editorial-produto.svg')
          "
          :alt="image?.alt || product.nome"
          width="800"
          height="900"
        />
      </div>
      <div v-if="product.imagens.length > 1" class="thumbnails">
        <button
          v-for="(img, i) in product.imagens"
          :key="img.id"
          :aria-label="'Ver imagem ' + (i + 1)"
          :aria-pressed="selected === i"
          @click="selected = i"
        >
          <img
            :src="img.src.startsWith('data:') ? img.src : '/' + img.src"
            :alt="img.alt"
            width="80"
            height="80"
            loading="lazy"
          />
        </button>
      </div>
    </section>
    <section class="product-information">
      <p class="eyebrow">{{ category || "Nossa seleção" }}</p>
      <h1>{{ product.nome || "Seu novo produto" }}</h1>
      <p class="detail-price price">{{ money(Number(product.preco) || 0) }}</p>
      <p class="status" :class="product.disponibilidade">
        <span aria-hidden="true">{{ available(product) ? "●" : "×" }}</span>
        {{
          product.disponibilidade === "esgotado"
            ? "Esgotado"
            : product.disponibilidade === "sob-encomenda"
              ? "Disponível sob encomenda"
              : "Disponível para orçamento"
        }}
      </p>
      <p class="product-description">
        {{ product.descricao || "A descrição será exibida aqui na prévia." }}
      </p>
      <form @submit.prevent="add">
        <fieldset
          v-for="variation in product.variacoes"
          :key="variation.nome"
          class="variation-options"
        >
          <legend>{{ variation.nome }}</legend>
          <label v-for="option in variation.opcoes" :key="option" class="option"
            ><input
              v-model="choices[variation.nome]"
              type="radio"
              :name="variation.nome"
              :value="option"
              required
            /><span>{{ option }}</span></label
          >
        </fieldset>
        <div class="buy-row">
          <label class="field quantity"
            >Quantidade<input
              v-model="quantity"
              type="number"
              min="1"
              max="99"
              step="1"
              required
              :disabled="preview || !available(product)" /></label
          ><button
            class="btn primary"
            :disabled="preview || !available(product)"
          >
            <AppIcon nome="mais" />{{
              preview
                ? "Prévia do produto"
                : available(product)
                  ? "Adicionar à lista"
                  : "Produto esgotado"
            }}
          </button>
        </div>
      </form>
      <p v-if="error" class="form-error" role="alert">{{ error }}</p>
      <p class="fine-print">
        {{
          preview
            ? "Esta é uma prévia. Salve as alterações para atualizar a vitrine."
            : "Monte sua seleção e gere um orçamento no navegador. A disponibilidade e o valor final precisam ser confirmados."
        }}
      </p>
      <div class="detail-note">
        <span class="mono">01 / ESCOLHER COM CALMA</span>
        <p>
          Os detalhes fazem parte da escolha.<br />Encontre o que combina com a
          sua rotina.
        </p>
      </div>
    </section>
  </div>
</template>
