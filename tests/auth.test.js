import test from 'node:test'
import assert from 'node:assert/strict'
import { CHAVE_USUARIO, iniciarSessao, obterUsuario, encerrarSessao } from '../src/auth.js'

function memoria() {
  const dados = new Map()
  return {
    getItem: chave => dados.get(chave) ?? null,
    setItem: (chave, valor) => dados.set(chave, valor),
    removeItem: chave => dados.delete(chave)
  }
}

test('credenciais corretas criam uma sessão que pode ser recuperada após recarregar', () => {
  const armazenamento = memoria()
  const usuario = iniciarSessao(' ADMIN@TESTE.COM ', '123456', armazenamento)
  assert.deepEqual(usuario, { nome: 'Administrador', email: 'admin@teste.com' })
  assert.deepEqual(obterUsuario(armazenamento), usuario)
  assert.deepEqual(Object.keys(JSON.parse(armazenamento.getItem(CHAVE_USUARIO))).sort(), ['email', 'nome'])
  assert.equal(armazenamento.getItem(CHAVE_USUARIO).includes('123456'), false)
})

test('credenciais incorretas não criam uma sessão', () => {
  const armazenamento = memoria()
  for (const [email, senha] of [['outro@teste.com', '123456'], ['admin@teste.com', 'errada'], ['', ''], [null, '123456']]) {
    assert.equal(iniciarSessao(email, senha, armazenamento), null)
    assert.equal(obterUsuario(armazenamento), null)
  }
})

test('sessão ausente, corrompida ou de outro usuário não é aceita', () => {
  const armazenamento = memoria()
  assert.equal(obterUsuario(armazenamento), null)
  for (const dados of ['{', 'null', '[]', '{}', '{"email":"outro@teste.com","nome":"Outro"}', '{"email":"admin@teste.com","nome":" "}']) {
    armazenamento.setItem(CHAVE_USUARIO, dados)
    assert.equal(obterUsuario(armazenamento), null)
  }
})

test('leitura bloqueada pelo navegador é tratada como ausência de sessão', () => {
  assert.equal(obterUsuario({ getItem() { throw new Error('SecurityError') } }), null)
})

test('falha ao salvar a sessão é propagada para o login mostrar uma mensagem', () => {
  const bloqueado = { setItem() { throw new Error('QuotaExceededError') } }
  assert.throws(() => iniciarSessao('admin@teste.com', '123456', bloqueado), /QuotaExceededError/)
})

test('sair remove somente a sessão e preserva os produtos e as imagens', () => {
  const armazenamento = memoria()
  armazenamento.setItem('catalogo-produtos-cadastrados-v1', '[{"nome":"Produto salvo"}]')
  armazenamento.setItem('catalogo-imagem-1', 'foto-salva')
  iniciarSessao('admin@teste.com', '123456', armazenamento)
  encerrarSessao(armazenamento)
  assert.equal(obterUsuario(armazenamento), null)
  assert.equal(armazenamento.getItem('catalogo-produtos-cadastrados-v1'), '[{"nome":"Produto salvo"}]')
  assert.equal(armazenamento.getItem('catalogo-imagem-1'), 'foto-salva')
})
