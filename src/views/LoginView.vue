<script setup>
import { ref } from 'vue'
import { useRouter } from 'vue-router'
import { iniciarSessao } from '../auth'

const router = useRouter()
const email = ref('')
const senha = ref('')
const erro = ref('')
const carregando = ref(false)
const mostrarSenha = ref(false)
const campoEmail = ref(null)
const base = import.meta.env.BASE_URL

function limparErro() {
  erro.value = ''
}

async function entrar() {
  if (carregando.value) return
  erro.value = ''
  carregando.value = true
  try {
    const usuario = iniciarSessao(email.value, senha.value)
    if (!usuario) {
      erro.value = 'E-mail ou senha incorretos. Confira os dados e tente novamente.'
      campoEmail.value?.focus()
      return
    }
    senha.value = ''
    await router.replace({ name: 'catalogo' })
  } catch {
    erro.value = 'Não foi possível entrar. Verifique o armazenamento do navegador e tente novamente.'
  } finally {
    carregando.value = false
  }
}
</script>

<template>
  <main class="pagina-login">
    <section class="login" aria-labelledby="titulo-login">
      <img class="marca" :src="`${base}imagens/produto.svg`" alt="" />
      <p class="subtitulo">Catálogo de Produtos</p>
      <h1 id="titulo-login">Bem-vindo de volta</h1>
      <p class="introducao">Entre para acessar os produtos e gerenciar seu catálogo.</p>
      <form class="formulario" @submit.prevent="entrar">
        <div class="campo">
          <label for="login-email">E-mail</label>
          <input
            id="login-email" ref="campoEmail" v-model="email" type="email"
            name="email" autocomplete="username" placeholder="seu@email.com" maxlength="254"
            :aria-invalid="erro ? 'true' : undefined"
            :aria-describedby="erro ? 'erro-login' : undefined"
            required @input="limparErro"
          />
        </div>
        <div class="campo">
          <label for="login-senha">Senha</label>
          <div class="campo-senha">
            <input
              id="login-senha" v-model="senha" :type="mostrarSenha ? 'text' : 'password'"
              name="senha" autocomplete="current-password" placeholder="Digite sua senha"
              :aria-invalid="erro ? 'true' : undefined"
              :aria-describedby="erro ? 'erro-login' : undefined"
              required @input="limparErro"
            />
            <button
              class="mostrar-senha" type="button" :aria-pressed="mostrarSenha"
              aria-controls="login-senha" @click="mostrarSenha = !mostrarSenha"
            >{{ mostrarSenha ? 'Ocultar' : 'Mostrar' }} senha</button>
          </div>
        </div>
        <p v-if="erro" id="erro-login" class="erro" role="alert">{{ erro }}</p>
        <button class="entrar" type="submit" :disabled="carregando">
          {{ carregando ? 'Entrando...' : 'Entrar no catálogo' }}
        </button>
      </form>
      <aside class="demonstracao" aria-labelledby="titulo-demonstracao">
        <h2 id="titulo-demonstracao">Acesso de demonstração</h2>
        <p>E-mail: <strong>admin@teste.com</strong></p>
        <p>Senha: <strong>123456</strong></p>
        <p class="nota">Use esses dados para testar a atividade. A senha não é salva no navegador.</p>
      </aside>
    </section>
  </main>
</template>

<style scoped>
.pagina-login { min-height: calc(100dvh - 40px); display: grid; place-items: center; padding: 24px 0; }
.login { width: 100%; max-width: 460px; padding: 32px; background: white; border: 1px solid #e1e4eb; border-radius: 16px; box-shadow: 0 8px 30px #202a3b0a; }
.marca { width: 64px; height: 52px; object-fit: contain; border-radius: 10px; margin-bottom: 16px; }
.subtitulo { color: #2456b8; font-weight: 600; font-size: 14px; margin-bottom: 8px; }
h1 { font-size: clamp(24px, 5vw, 29px); color: #202a3b; margin-bottom: 10px; }
.introducao { color: #626b7c; font-size: 14px; line-height: 1.6; margin-bottom: 26px; }
.formulario, .campo { display: flex; flex-direction: column; }
.formulario { gap: 18px; }
.campo { gap: 8px; }
label { font-weight: 600; font-size: 14px; color: #202a3b; }
input { width: 100%; min-width: 0; padding: 13px 14px; border: 1px solid #cdd3dd; border-radius: 8px; color: #333; background: white; }
input[aria-invalid=true] { border-color: #a12626; }
.campo-senha { display: flex; flex-direction: column; align-items: stretch; gap: 6px; }
.mostrar-senha { align-self: flex-end; border: none; background: transparent; color: #2456b8; font-size: 13px; cursor: pointer; padding: 5px 2px; }
.entrar { padding: 14px; border: none; border-radius: 8px; background: #2456b8; color: white; font-weight: 600; cursor: pointer; }
.entrar:hover { background: #194495; }
.entrar:disabled { opacity: .6; cursor: wait; }
.erro { color: #a12626; background: #fff0ef; border-radius: 7px; padding: 12px; font-size: 14px; line-height: 1.5; }
.demonstracao { margin-top: 26px; padding: 16px; background: #edf3ff; border: 1px solid #dbe7fa; border-radius: 9px; font-size: 13px; color: #3d5275; overflow-wrap: anywhere; }
.demonstracao h2 { font-size: 14px; margin-bottom: 10px; color: #202a3b; }
.demonstracao p { line-height: 1.7; }
.demonstracao .nota { margin-top: 10px; color: #626b7c; font-size: 12px; }
@media (max-width: 480px) { .login { padding: 24px 20px; } .pagina-login { padding: 8px 0; } }
</style>
