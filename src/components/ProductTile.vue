<script setup>
import { money } from "../data/catalog-model";
const source = (image) =>
  image?.startsWith("data:")
    ? image
    : "/" + (image || "imagens/editorial-produto.svg");
defineProps({
  product: { type: Object, required: true },
  category: { type: String, default: "" },
  large: Boolean,
});
</script>
<template>
  <article class="product-tile" :class="{ large }">
    <RouterLink
      :to="{ name: 'produto', params: { id: product.id } }"
      class="product-image"
      ><img
        :src="source(product.imagens[0]?.src)"
        :alt="product.imagens[0]?.alt || product.nome"
        loading="lazy"
        width="600"
        height="700"
      /><span v-if="product.disponibilidade === 'esgotado'" class="image-tag"
        >Esgotado</span
      ><span
        v-else-if="product.disponibilidade === 'sob-encomenda'"
        class="image-tag"
        >Sob encomenda</span
      ><span class="image-arrow" aria-hidden="true">↗</span></RouterLink
    >
    <div class="tile-caption">
      <div>
        <span class="eyebrow">{{ category }}</span>
        <h3>
          <RouterLink :to="{ name: 'produto', params: { id: product.id } }">{{
            product.nome
          }}</RouterLink>
        </h3>
      </div>
      <span class="price">{{ money(product.preco) }}</span>
    </div>
  </article>
</template>
