import test from 'node:test'
import assert from 'node:assert/strict'
import {
  CHAVE_PRODUTOS, carregarProdutos, salvarProdutos, atualizarProduto,
  montarCatalogo, produtosIniciais
} from '../src/catalogo.js'
import { prepararImagem } from '../src/Imagem/imagens.js'

function memoria() {
  const dados = new Map()
  return {
    getItem: chave => dados.get(chave) ?? null,
    setItem: (chave, valor) => dados.set(chave, valor),
    removeItem: chave => dados.delete(chave)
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

test('editar produto original persiste os dados sem duplicá-lo nem alterar a lista inicial', () => {
  const armazenamento = memoria()
  const original = produtosIniciais[0]
  const editado = { ...original, nome: 'Mouse atualizado', preco: 99.99, descricao: 'Descrição atualizada.' }
  atualizarProduto(editado, armazenamento)
  const catalogo = montarCatalogo(carregarProdutos(armazenamento))
  assert.equal(catalogo.length, produtosIniciais.length)
  assert.equal(catalogo.filter(produto => produto.id === original.id).length, 1)
  assert.deepEqual(catalogo.find(produto => produto.id === original.id), editado)
  assert.equal(produtosIniciais[0].nome, 'Mouse Gamer')
})

test('editar produto cadastrado mantém seu id e preserva os demais cadastros', () => {
  const armazenamento = memoria()
  const outro = { ...exemplo, id: 'produto-outro', nome: 'Outro produto' }
  salvarProdutos([exemplo, outro], armazenamento)
  const editado = { ...exemplo, nome: 'Caixa atualizada', preco: 150, descricao: 'Nova descrição.' }
  atualizarProduto(editado, armazenamento)
  const salvos = carregarProdutos(armazenamento)
  assert.deepEqual(salvos, [editado, outro])
  assert.equal(montarCatalogo(salvos).length, produtosIniciais.length + 2)
})

test('imagem atual do card pode ser preservada na edição e substituída depois por uma ilustração', () => {
  const armazenamento = memoria()
  salvarProdutos([exemplo], armazenamento)
  const foto = 'data:image/jpeg;base64,Zm90bw=='
  armazenamento.setItem(`catalogo-imagem-${exemplo.id}`, foto)
  atualizarProduto({ ...exemplo, nome: 'Mesmo produto com foto', imagemPersonalizada: foto }, armazenamento)
  assert.equal(armazenamento.getItem(`catalogo-imagem-${exemplo.id}`), null)
  assert.equal(carregarProdutos(armazenamento)[0].imagemPersonalizada, foto)
  atualizarProduto({ ...exemplo, imagem: 'headset.svg', imagemPersonalizada: '' }, armazenamento)
  assert.equal(carregarProdutos(armazenamento)[0].imagem, 'headset.svg')
  assert.equal(carregarProdutos(armazenamento)[0].imagemPersonalizada, '')
})

test('falha ao salvar a edição mantém os dados e a imagem anteriores', () => {
  const armazenamento = memoria()
  salvarProdutos([exemplo], armazenamento)
  armazenamento.setItem(`catalogo-imagem-${exemplo.id}`, 'foto-anterior')
  const bloqueado = { ...armazenamento, setItem() { throw new Error('QuotaExceededError') } }
  assert.throws(() => atualizarProduto({ ...exemplo, nome: 'Nome novo' }, bloqueado), /QuotaExceededError/)
  assert.deepEqual(carregarProdutos(armazenamento), [exemplo])
  assert.equal(armazenamento.getItem(`catalogo-imagem-${exemplo.id}`), 'foto-anterior')
})

test('falha ao limpar a imagem antiga desfaz a edição dos dados', () => {
  const armazenamento = memoria()
  salvarProdutos([exemplo], armazenamento)
  armazenamento.setItem(`catalogo-imagem-${exemplo.id}`, 'foto-anterior')
  const bloqueado = {
    ...armazenamento,
    removeItem(chave) {
      if (chave === `catalogo-imagem-${exemplo.id}`) throw new Error('SecurityError')
      armazenamento.removeItem(chave)
    }
  }
  assert.throws(() => atualizarProduto({ ...exemplo, nome: 'Nome novo' }, bloqueado), /SecurityError/)
  assert.deepEqual(carregarProdutos(armazenamento), [exemplo])
  assert.equal(armazenamento.getItem(`catalogo-imagem-${exemplo.id}`), 'foto-anterior')
})

test('edição rejeita produto inexistente e valores inválidos sem alterar o catálogo', () => {
  const armazenamento = memoria()
  salvarProdutos([exemplo], armazenamento)
  for (const alteracao of [{ id: 99 }, { id: 'produto-inexistente' }, { preco: -1 }, { nome: ' ' }]) {
    assert.throws(() => atualizarProduto({ ...exemplo, ...alteracao }, armazenamento))
    assert.deepEqual(carregarProdutos(armazenamento), [exemplo])
  }
})

test('cadastros com ids duplicados são recusados antes de sobrescrever os dados', () => {
  const armazenamento = memoria()
  salvarProdutos([exemplo], armazenamento)
  assert.throws(() => salvarProdutos([exemplo, exemplo], armazenamento))
  assert.deepEqual(carregarProdutos(armazenamento), [exemplo])
})
