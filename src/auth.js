// Demonstração local. Uma API real deve validar credenciais e permissões no servidor.
export const CHAVE_USUARIO = "usuarioLogado";
const usuarios = [
  { nome: "Administrador", email: "admin@teste.com", perfil: "admin" },
  { nome: "Cliente", email: "cliente@teste.com", perfil: "cliente" },
];
let sessaoAtual = null;

export function iniciarSessao(email, senha, armazenamento) {
  const usuario =
    typeof email === "string"
      ? usuarios.find((item) => item.email === email.trim().toLowerCase())
      : null;
  if (!usuario || senha !== "123456") return null;
  // Sem persistência automática: uma nova abertura ou atualização começa no login.
  if (armazenamento)
    armazenamento.setItem(CHAVE_USUARIO, JSON.stringify(usuario));
  else sessaoAtual = { ...usuario };
  return { ...usuario };
}

export function obterUsuario(armazenamento) {
  try {
    const usuario = armazenamento
      ? JSON.parse(armazenamento.getItem(CHAVE_USUARIO) || "null")
      : sessaoAtual;
    const conhecido = usuarios.find(
      (item) =>
        item.email === usuario?.email && item.perfil === usuario?.perfil,
    );
    return conhecido && typeof usuario.nome === "string" && usuario.nome.trim()
      ? { ...conhecido }
      : null;
  } catch {
    return null;
  }
}

export function encerrarSessao(armazenamento) {
  if (armazenamento) armazenamento.removeItem(CHAVE_USUARIO);
  else sessaoAtual = null;
}
