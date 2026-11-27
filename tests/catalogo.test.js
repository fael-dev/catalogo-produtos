import test from 'node:test'
import assert from 'node:assert/strict'
import { CHAVE_PRODUTOS, carregarProdutos, salvarProdutos } from '../src/catalogo.js'
import { prepararImagem } from '../src/imagens.js'

function memoria() {
  const dados = new Map()
  return {
    getItem: chave => dados.get(chave) ?? null,
    setItem: (chave, valor) => dados.set(chave, valor)
  }
}

const exemplo = {
  id: 'produto-teste', nome: 'Caixa de som', preco: 129.90,
  descricao: 'Som portátil Bluetooth.', imagem: 'produto.svg', imagemPersonalizada: ''
}

test('catálogo novo começa sem cadastros adicionais', () => {
  assert.deepEqual(carregarProdutos(memoria()), [])
})

test('cadastro mantém preço, descrição e imagem ao recarregar', () => {
  const armazenamento = memoria()
  salvarProdutos([exemplo], armazenamento)
  assert.deepEqual(carregarProdutos(armazenamento), [exemplo])
})

test('foto enviada e ilustração selecionada persistem junto ao produto', () => {
  const armazenamento = memoria()
  const comFoto = { ...exemplo, imagemPersonalizada: 'data:image/jpeg;base64,Zm90bw==' }
  const comIlustracao = { ...exemplo, id: 'produto-outro', imagem: 'headset.svg' }
  salvarProdutos([comFoto, comIlustracao], armazenamento)
  assert.deepEqual(carregarProdutos(armazenamento), [comFoto, comIlustracao])
})

test('dados inválidos são recusados sem sobrescrever o catálogo existente', () => {
  const armazenamento = memoria()
  salvarProdutos([exemplo], armazenamento)
  for (const alteracao of [{ preco: -1 }, { preco: NaN }, { nome: '   ' }, { imagem: 'inexistente.svg' }, { descricao: 'a'.repeat(1001) }]) {
    assert.throws(() => salvarProdutos([{ ...exemplo, ...alteracao }], armazenamento))
    assert.deepEqual(carregarProdutos(armazenamento), [exemplo])
  }
})

test('erro de armazenamento é propagado para o formulário informar a falha', () => {
  const cheio = { setItem() { throw new Error('QuotaExceededError') } }
  assert.throws(() => salvarProdutos([exemplo], cheio), /QuotaExceededError/)
})

test('cadastros corrompidos ou duplicados não são silenciosamente descartados', () => {
  const armazenamento = memoria()
  for (const texto of ['{', '{}', '[null]', JSON.stringify([exemplo, exemplo])]) {
    armazenamento.setItem(CHAVE_PRODUTOS, texto)
    assert.throws(() => carregarProdutos(armazenamento))
    assert.equal(armazenamento.getItem(CHAVE_PRODUTOS), texto)
  }
})

test('upload rejeita tipo não suportado e arquivo maior que 20 MB', async () => {
  await assert.rejects(prepararImagem({ type: 'image/svg+xml', size: 100 }), /JPG, PNG ou WebP/)
  await assert.rejects(prepararImagem({ type: 'image/png', size: 21 * 1024 * 1024 }), /20 MB/)
})
