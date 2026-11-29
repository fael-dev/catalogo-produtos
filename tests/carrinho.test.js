import test, { beforeEach } from 'node:test'
import assert from 'node:assert/strict'
import {
  itensCarrinho, quantidadeTotal, valorTotal, calcularSubtotal,
  adicionarProduto, alterarQuantidade, removerProduto, limparCarrinho
} from '../src/carrinho.js'

const mouse = { id: 1, nome: 'Mouse Gamer', preco: 89.90, imagem: 'mouse.svg' }
const teclado = { id: 2, nome: 'Teclado Mecânico', preco: 199.90, imagem: 'teclado.svg' }

beforeEach(limparCarrinho)

test('carrinho começa vazio, com quantidade e valor iguais a zero', () => {
  assert.deepEqual(itensCarrinho.value, [])
  assert.equal(quantidadeTotal.value, 0)
  assert.equal(valorTotal.value, 0)
})

test('adicionar o mesmo produto agrupa a quantidade sem alterar o cadastro original', () => {
  adicionarProduto(mouse)
  adicionarProduto(mouse)
  assert.equal(itensCarrinho.value.length, 1)
  assert.equal(itensCarrinho.value[0].quantidade, 2)
  assert.equal(quantidadeTotal.value, 2)
  assert.equal(valorTotal.value, 179.80)
  assert.equal(mouse.quantidade, undefined)
})

test('produtos diferentes e fotos personalizadas permanecem separados', () => {
  adicionarProduto(mouse)
  adicionarProduto(mouse)
  const personalizado = { ...teclado, id: 'produto-novo', imagemPersonalizada: 'data:image/jpeg;base64,Zm90bw==' }
  adicionarProduto(personalizado)
  assert.equal(itensCarrinho.value.length, 2)
  assert.equal(quantidadeTotal.value, 3)
  assert.equal(valorTotal.value, 379.70)
  assert.equal(itensCarrinho.value[1].imagemPersonalizada, personalizado.imagemPersonalizada)
})

test('aumentar e diminuir a quantidade recalcula subtotal e total', () => {
  adicionarProduto(mouse)
  alterarQuantidade(mouse.id, 2)
  assert.equal(quantidadeTotal.value, 3)
  assert.equal(calcularSubtotal(itensCarrinho.value[0]), 269.70)
  alterarQuantidade(mouse.id, -1)
  assert.equal(quantidadeTotal.value, 2)
  assert.equal(valorTotal.value, 179.80)
  alterarQuantidade('inexistente', 1)
  alterarQuantidade(mouse.id, 0.5)
  assert.equal(quantidadeTotal.value, 2)
})

test('remover um produto preserva os demais e atualiza os valores', () => {
  adicionarProduto(mouse)
  adicionarProduto(teclado)
  removerProduto(mouse.id)
  assert.deepEqual(itensCarrinho.value.map(item => item.id), [teclado.id])
  assert.equal(quantidadeTotal.value, 1)
  assert.equal(valorTotal.value, 199.90)
  removerProduto(teclado.id)
  assert.equal(itensCarrinho.value.length, 0)
  assert.equal(valorTotal.value, 0)
})

test('quantidade reduzida a zero remove o item em vez de deixá-lo negativo', () => {
  adicionarProduto(mouse)
  alterarQuantidade(mouse.id, -1)
  assert.equal(itensCarrinho.value.length, 0)
  assert.equal(quantidadeTotal.value, 0)
})

test('valores são calculados em centavos, evitando erros de ponto flutuante', () => {
  adicionarProduto({ ...mouse, preco: 0.10 })
  alterarQuantidade(mouse.id, 2)
  adicionarProduto({ ...teclado, preco: 0.20 })
  assert.equal(calcularSubtotal(itensCarrinho.value[0]), 0.30)
  assert.equal(valorTotal.value, 0.50)
})

test('limpar o carrinho zera os itens e os totais compartilhados', () => {
  adicionarProduto(mouse)
  adicionarProduto(teclado)
  limparCarrinho()
  assert.equal(itensCarrinho.value.length, 0)
  assert.equal(quantidadeTotal.value, 0)
  assert.equal(valorTotal.value, 0)
})
