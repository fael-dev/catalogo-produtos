import { iniciarSessao, obterUsuario, encerrarSessao } from "../auth.js";
// Substitua por autenticação API/JWT no servidor. As telas dependem somente desta interface.
export const authService = {
  current: () => obterUsuario(),
  async login(email, password) {
    const user = iniciarSessao(email, password);
    if (!user)
      throw new Error(
        "E-mail ou senha incorretos. Confira os dados e tente novamente.",
      );
    return user;
  },
  async logout() {
    encerrarSessao();
  },
};
