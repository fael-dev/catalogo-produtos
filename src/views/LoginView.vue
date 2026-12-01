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
    <div class="layout-login">
      <aside class="painel-visual" aria-labelledby="titulo-painel">
        <div class="identidade">
          <span class="simbolo" aria-hidden="true"><i></i><i></i><i></i><i></i></span>
          <span>Catálogo de Produtos</span>
        </div>
        <div class="mensagem-painel">
          <span class="etiqueta">Organização que faz a diferença</span>
          <h2 id="titulo-painel">Seu catálogo,<br />com tudo no lugar.</h2>
          <p>Produtos organizados e uma rotina mais simples, do estoque à sua próxima escolha.</p>
        </div>
        <div class="ilustracao" aria-hidden="true">
          <img :src="`${base}imagens/login-estoque.svg`" alt="" width="600" height="420" />
        </div>
        <div class="temas" aria-hidden="true">
          <span>Produtos</span><span>Estoque</span><span>Organização</span>
        </div>
      </aside>
      <section class="login" aria-labelledby="titulo-login">
        <p class="subtitulo">Acesse sua conta</p>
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
    </div>
  </main>
</template>

<style scoped>
.pagina-login { min-height: calc(100dvh - 40px); display: grid; place-items: center; padding: 20px 0; }
.layout-login { width: 100%; max-width: 1120px; display: grid; grid-template-columns: 1.05fr 1fr; overflow: hidden; border: 1px solid #e1e6f0; border-radius: 24px; background: white; box-shadow: 0 18px 60px #18315c0c; }
.painel-visual { position: relative; isolation: isolate; display: flex; flex-direction: column; min-width: 0; padding: 38px 38px 30px; color: #fff; background: linear-gradient(145deg, #173b88 0%, #2456b8 55%, #3970ce 100%); }
.painel-visual::before { content: ''; position: absolute; z-index: -1; width: 360px; height: 360px; border: 1px solid #ffffff10; border-radius: 50%; top: -195px; right: -170px; box-shadow: 0 0 0 48px #ffffff04, 0 0 0 96px #ffffff03; pointer-events: none; }
.identidade { display: flex; align-items: center; gap: 11px; font-size: 14px; font-weight: 600; letter-spacing: .1px; }
.simbolo { display: grid; grid-template-columns: repeat(2, 7px); gap: 3px; }
.simbolo i { width: 7px; height: 7px; border-radius: 2px; background: #d3e3ff; }
.simbolo i:last-child { background: #91b9ff; }
.mensagem-painel { margin-top: 40px; }
.etiqueta { font-size: 11px; font-weight: 600; letter-spacing: .8px; text-transform: uppercase; color: #c3d8ff; }
.mensagem-painel h2 { margin-top: 14px; font-size: clamp(30px, 3.2vw, 40px); line-height: 1.18; font-weight: 650; letter-spacing: -1.2px; }
.mensagem-painel p { max-width: 370px; margin-top: 18px; color: #d3e2ff; font-size: 14px; line-height: 1.75; }
.ilustracao { display: grid; align-items: center; flex: 1; margin: 18px -16px 10px; }
.ilustracao img { display: block; width: 100%; height: auto; max-height: 290px; object-fit: contain; }
.temas { display: flex; justify-content: center; flex-wrap: wrap; gap: 9px; }
.temas span { padding: 6px 11px; border: 1px solid #ffffff26; border-radius: 20px; color: #dce8ff; font-size: 11px; }
.login { min-width: 0; display: flex; flex-direction: column; justify-content: center; padding: 48px; }
.subtitulo { color: #2456b8; font-weight: 700; font-size: 11px; letter-spacing: 1.4px; text-transform: uppercase; margin-bottom: 12px; }
h1 { font-size: clamp(24px, 3vw, 29px); color: #202a3b; margin-bottom: 10px; letter-spacing: -.6px; }
.introducao { color: #626b7c; font-size: 14px; line-height: 1.6; margin-bottom: 28px; }
.formulario, .campo { display: flex; flex-direction: column; }
.formulario { gap: 18px; }
.campo { gap: 8px; }
label { font-weight: 600; font-size: 14px; color: #202a3b; }
input { width: 100%; min-width: 0; padding: 13px 14px; border: 1px solid #cdd3dd; border-radius: 8px; color: #333; background: white; }
input[aria-invalid=true] { border-color: #a12626; }
.campo-senha { display: flex; flex-direction: column; align-items: stretch; gap: 6px; }
.mostrar-senha { align-self: flex-end; border: none; background: transparent; color: #2456b8; font-size: 13px; cursor: pointer; padding: 5px 2px; }
.entrar { padding: 14px; border: none; border-radius: 8px; background: #2456b8; color: white; font-weight: 600; cursor: pointer; box-shadow: 0 4px 10px #2456b81a; }
.entrar:hover { background: #194495; }
.entrar:disabled { opacity: .6; cursor: wait; }
.erro { color: #a12626; background: #fff0ef; border-radius: 7px; padding: 12px; font-size: 14px; line-height: 1.5; }
.demonstracao { margin-top: 26px; padding: 16px; background: #f5f7fc; border: 1px solid #e7ecf5; border-radius: 9px; font-size: 13px; color: #3d5275; overflow-wrap: anywhere; }
.demonstracao h2 { font-size: 14px; margin-bottom: 10px; color: #202a3b; }
.demonstracao p { line-height: 1.7; }
.demonstracao .nota { margin-top: 10px; color: #626b7c; font-size: 12px; }
@media (max-width: 960px) { .painel-visual { padding: 32px 28px 26px; } .mensagem-painel { margin-top: 32px; } .mensagem-painel h2 { font-size: 31px; } .login { padding: 38px 30px; } }
@media (max-width: 760px) { .pagina-login { padding: 4px 0; } .layout-login { max-width: 520px; grid-template-columns: 1fr; border-radius: 18px; } .painel-visual { padding: 28px; } .mensagem-painel { margin-top: 26px; } .mensagem-painel h2 { font-size: 32px; } .mensagem-painel p { max-width: none; } .ilustracao { margin: 10px 0 0; } .ilustracao img { max-height: 210px; } .temas { margin-top: 8px; } .login { padding: 32px 28px; } }
@media (max-width: 380px) { .painel-visual, .login { padding: 24px 20px; } .mensagem-painel h2 { font-size: 28px; } .identidade { font-size: 13px; } }
</style>
