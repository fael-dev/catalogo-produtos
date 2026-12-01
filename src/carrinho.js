import { ref, readonly, computed } from 'vue'

// Estado compartilhado pelas views durante a navegação. F5 inicia um carrinho vazio.
const itens = ref([])
export const itensCarrinho = readonly(itens)

function subtotalEmCentavos(item) {
  return Math.round(item.preco * 100) * item.quantidade
}

export function calcularSubtotal(item) {
  return subtotalEmCentavos(item) / 100
}

export const quantidadeTotal = computed(() =>
  itens.value.reduce((total, item) => total + item.quantidade, 0)
)

export const valorTotal = computed(() =>
  itens.value.reduce((total, item) => total + subtotalEmCentavos(item), 0) / 100
)

export function adicionarProduto(produto) {
  const existente = itens.value.find(item => item.id === produto.id)
  if (existente) {
    existente.quantidade++
  } else {
    itens.value.push({ ...produto, quantidade: 1 })
  }
}

export function removerProduto(id) {
  itens.value = itens.value.filter(item => item.id !== id)
}

export function atualizarProdutoNoCarrinho(produto) {
  itens.value = itens.value.map(item => item.id === produto.id
    ? { ...produto, quantidade: item.quantidade }
    : item
  )
}

export function alterarQuantidade(id, variacao) {
  if (!Number.isSafeInteger(variacao)) return
  const item = itens.value.find(produto => produto.id === id)
  if (!item) return
  const novaQuantidade = item.quantidade + variacao
  if (novaQuantidade <= 0) {
    removerProduto(id)
  } else if (Number.isSafeInteger(novaQuantidade)) {
    item.quantidade = novaQuantidade
  }
}

export function limparCarrinho() {
  itens.value = []
}
