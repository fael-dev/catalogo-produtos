// Simulação da Prática II: uma aplicação real valida a sessão no servidor.
export const CHAVE_USUARIO = 'usuarioLogado'
const usuarioTeste = { nome: 'Administrador', email: 'admin@teste.com' }

export function iniciarSessao(email, senha, armazenamento) {
  if (typeof email !== 'string' || email.trim().toLowerCase() !== usuarioTeste.email || senha !== '123456') {
    return null
  }
  const usuario = { ...usuarioTeste }
  const destino = armazenamento ?? globalThis.localStorage
  destino.setItem(CHAVE_USUARIO, JSON.stringify(usuario))
  return usuario
}

export function obterUsuario(armazenamento) {
  try {
    const origem = armazenamento ?? globalThis.localStorage
    const usuario = JSON.parse(origem.getItem(CHAVE_USUARIO) || 'null')
    if (usuario?.email !== usuarioTeste.email || typeof usuario.nome !== 'string' || !usuario.nome.trim()) {
      return null
    }
    return { nome: usuario.nome, email: usuario.email }
  } catch {
    return null
  }
}

export function encerrarSessao(armazenamento) {
  const origem = armazenamento ?? globalThis.localStorage
  origem.removeItem(CHAVE_USUARIO)
}
