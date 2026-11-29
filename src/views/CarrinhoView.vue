<script setup>
import {
  itensCarrinho,
  quantidadeTotal,
  valorTotal,
  calcularSubtotal,
  alterarQuantidade,
  removerProduto
} from '../carrinho'

const base = import.meta.env.BASE_URL

function formatarPreco(valor) {
  return valor.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })
}

function imagemDoItem(item) {
  const original = item.imagemPersonalizada || `${base}imagens/${item.imagem || 'produto.svg'}`
  try {
    return localStorage.getItem(`catalogo-imagem-${item.id}`) || original
  } catch {
    return original
  }
}
</script>

<template>
  <main class="pagina-carrinho">
    <header class="cabecalho">
      <div>
        <p class="subtitulo">Sua seleção de produtos</p>
        <h1>Meu carrinho</h1>
      </div>
      <RouterLink class="voltar" :to="{ name: 'catalogo' }">Continuar comprando</RouterLink>
    </header>

    <section v-if="!itensCarrinho.length" class="vazio" aria-labelledby="titulo-vazio">
      <img :src="`${base}imagens/produto.svg`" alt="" />
      <h2 id="titulo-vazio">Seu carrinho está vazio</h2>
      <p>Volte ao catálogo e escolha os produtos que deseja adicionar.</p>
    </section>

    <div v-else class="conteudo">
      <section aria-labelledby="titulo-itens">
        <h2 id="titulo-itens" class="titulo-itens">Produtos selecionados</h2>
        <p class="contagem" aria-live="polite">{{ quantidadeTotal }} item(ns) no carrinho</p>

        <ul class="lista">
          <li v-for="item in itensCarrinho" :key="item.id" class="item">
            <img class="foto" :src="imagemDoItem(item)" :alt="item.nome" />
            <div class="detalhes">
              <h3>{{ item.nome }}</h3>
              <p class="preco-unitario">{{ formatarPreco(item.preco) }} por unidade</p>
              <div class="acoes">
                <div class="quantidade">
                  <button
                    type="button"
                    :aria-label="`Diminuir quantidade de ${item.nome}`"
                    :disabled="item.quantidade === 1"
                    @click="alterarQuantidade(item.id, -1)"
                  >−</button>
                  <output :aria-label="`Quantidade de ${item.nome}`">{{ item.quantidade }}</output>
                  <button
                    type="button"
                    :aria-label="`Aumentar quantidade de ${item.nome}`"
                    @click="alterarQuantidade(item.id, 1)"
                  >+</button>
                </div>
                <button
                  class="remover" type="button"
                  :aria-label="`Remover ${item.nome} do carrinho`"
                  @click="removerProduto(item.id)"
                >Remover</button>
              </div>
            </div>
            <div class="subtotal">
              <span>Subtotal</span>
              <strong>{{ formatarPreco(calcularSubtotal(item)) }}</strong>
            </div>
          </li>
        </ul>
      </section>

      <aside class="resumo" aria-labelledby="titulo-resumo">
        <h2 id="titulo-resumo">Resumo do carrinho</h2>
        <p class="linha-resumo"><span>Quantidade de itens</span><strong>{{ quantidadeTotal }}</strong></p>
        <div class="total">
          <span>Total dos produtos</span>
          <output>{{ formatarPreco(valorTotal) }}</output>
        </div>
        <RouterLink class="continuar" :to="{ name: 'catalogo' }">Adicionar mais produtos</RouterLink>
      </aside>
    </div>
  </main>
</template>

<style scoped>
.pagina-carrinho { max-width: 1100px; margin: 24px auto; }
.cabecalho { display: flex; align-items: center; justify-content: space-between; flex-wrap: wrap; gap: 18px; margin-bottom: 30px; }
.subtitulo { color: #626b7c; font-size: 14px; margin-bottom: 5px; }
h1 { color: #202a3b; font-size: clamp(26px, 4vw, 34px); }
.voltar { color: #2456b8; background: white; border: 1px solid #2456b8; border-radius: 8px; padding: 12px 18px; text-decoration: none; font-weight: 600; }
.voltar:hover, .continuar:hover { background: #edf3ff; }
.conteudo { display: grid; grid-template-columns: minmax(0, 1fr) 300px; align-items: start; gap: 24px; }
.titulo-itens { color: #202a3b; font-size: 20px; margin-bottom: 6px; }
.contagem { color: #626b7c; font-size: 14px; margin-bottom: 18px; }
.lista { list-style: none; display: grid; gap: 16px; }
.item { display: grid; grid-template-columns: 80px minmax(0, 1fr) auto; align-items: center; gap: 18px; padding: 20px; background: white; border: 1px solid #e1e4eb; border-radius: 12px; }
.foto { width: 80px; height: 80px; object-fit: contain; background: #eaf0f7; border-radius: 8px; }
h3 { color: #202a3b; font-size: 17px; overflow-wrap: anywhere; }
.preco-unitario { color: #626b7c; font-size: 13px; margin-top: 8px; }
.acoes { display: flex; align-items: center; flex-wrap: wrap; gap: 12px; margin-top: 14px; }
.quantidade { display: flex; align-items: center; border: 1px solid #cdd3dd; border-radius: 7px; }
.quantidade output { min-width: 34px; padding: 8px 4px; text-align: center; font-weight: 600; }
button { padding: 8px 12px; border: none; border-radius: 6px; background: white; color: #2456b8; cursor: pointer; }
button:hover { background: #edf3ff; }
button:disabled { opacity: .4; cursor: default; }
.remover { color: #a12626; font-size: 13px; }
.remover:hover { background: #fff0ef; }
.subtotal { display: grid; gap: 6px; text-align: right; }
.subtotal span { color: #626b7c; font-size: 12px; }
.subtotal strong { color: #202a3b; white-space: nowrap; }
.resumo { background: white; border: 1px solid #e1e4eb; border-radius: 12px; padding: 24px; }
.resumo h2 { color: #202a3b; font-size: 19px; margin-bottom: 24px; }
.linha-resumo { display: flex; align-items: center; justify-content: space-between; gap: 12px; color: #626b7c; font-size: 14px; }
.linha-resumo strong { color: #202a3b; }
.total { margin-top: 22px; border-top: 1px solid #e1e4eb; padding-top: 22px; display: grid; gap: 10px; }
.total span { color: #626b7c; font-size: 14px; }
.total output { color: #2456b8; font-size: 28px; font-weight: 700; overflow-wrap: anywhere; }
.continuar { display: block; text-align: center; margin-top: 24px; padding: 12px; border: 1px solid #2456b8; border-radius: 7px; color: #2456b8; text-decoration: none; font-size: 14px; font-weight: 600; }
.vazio { padding: 44px 24px; text-align: center; background: white; border: 1px solid #e1e4eb; border-radius: 12px; }
.vazio img { width: 130px; height: 100px; object-fit: contain; margin-bottom: 16px; border-radius: 10px; }
.vazio h2 { color: #202a3b; font-size: 22px; margin-bottom: 12px; }
.vazio p { color: #626b7c; line-height: 1.6; }
@media (max-width: 900px) { .conteudo { grid-template-columns: 1fr; } }
@media (max-width: 600px) { .item { grid-template-columns: 64px minmax(0, 1fr); gap: 12px; padding: 16px; } .foto { width: 64px; height: 64px; } .subtotal { grid-column: 1 / -1; grid-template-columns: 1fr auto; align-items: center; text-align: left; } }
</style>
