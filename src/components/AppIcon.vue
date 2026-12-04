<script setup>
defineProps({ nome: { type: String, default: "caixa" } });
const desenhos = {
  caixa: "M3 7l9-4 9 4-9 4-9-4zm0 0v10l9 4 9-4V7M12 11v10M7 5l10 5",
  painel: "M3 3h7v7H3zM14 3h7v4h-7zM14 11h7v10h-7zM3 14h7v7H3z",
  lista: "M8 5h13M8 12h13M8 19h13M3 5h.1M3 12h.1M3 19h.1",
  fluxo: "M4 7h15m-4-4 4 4-4 4M20 17H5m4-4-4 4 4 4",
  mais: "M12 5v14M5 12h14",
  menos: "M5 12h14",
  busca: "M21 21l-5-5M18 10a8 8 0 1 1-16 0 8 8 0 0 1 16 0",
  seta: "M5 12h14m-5-5 5 5-5 5",
  voltar: "M19 12H5m5-5-5 5 5 5",
  editar: "M4 20l5-1L20 8a2.8 2.8 0 0 0-4-4L5 15zM14 6l4 4",
  sair: "M9 4H4v16h5M10 12h11m-4-4 4 4-4 4",
  usuario: "M20 21v-2a8 8 0 0 0-16 0v2M16 7a4 4 0 1 1-8 0 4 4 0 0 1 8 0",
  baixo: "M12 3 2 21h20L12 3zM12 9v5M12 17h.01",
  fechar: "M6 6l12 12M18 6 6 18",
  lixo: "M3 6h18M9 6V3h6v3M5 6l1 15h12l1-15M10 10v7M14 10v7",
  carrinho: "M2 3h3l3 13h11l3-10H6M9 21h.01M18 21h.01",
  filtro: "M3 5h18M7 12h10M10 19h4",
  relogio: "M12 7v5l4 2M22 12a10 10 0 1 1-20 0 10 10 0 0 1 20 0",
  check: "M5 12l4 4L20 5",
  entrada: "M12 3v18m-6-6 6 6 6-6",
  saida: "M12 21V3m-6 6 6-6 6 6",
};
</script>
<template>
  <svg
    class="icone"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    stroke-width="1.65"
    stroke-linecap="round"
    stroke-linejoin="round"
    aria-hidden="true"
  >
    <path :d="desenhos[nome] || desenhos.caixa" />
  </svg>
</template>
