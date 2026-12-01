<script setup>
import { ref, watch, onMounted, onBeforeUnmount } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { obterUsuario, encerrarSessao } from '../auth'
import { quantidadeTotal, limparCarrinho } from '../carrinho'

const route = useRoute()
const router = useRouter()
const usuario = obterUsuario()
const menuAberto = ref(false)
const conta = ref(null)
const botaoConta = ref(null)
const saindo = ref(false)
const erro = ref('')

function fecharAoClicarFora(event) {
  if (conta.value && !conta.value.contains(event.target)) {
    menuAberto.value = false
  }
}

function fecharComEscape() {
  menuAberto.value = false
  botaoConta.value?.focus()
}

async function sair() {
  if (saindo.value) return
  saindo.value = true
  erro.value = ''
  try {
    encerrarSessao()
    limparCarrinho()
    await router.replace({ name: 'login' })
  } catch {
    erro.value = 'Não foi possível sair. Verifique o armazenamento do navegador e tente novamente.'
  } finally {
    saindo.value = false
  }
}

watch(() => route.fullPath, () => { menuAberto.value = false })
onMounted(() => document.addEventListener('pointerdown', fecharAoClicarFora))
onBeforeUnmount(() => document.removeEventListener('pointerdown', fecharAoClicarFora))
</script>

<template>
  <header class="barra-topo">
    <div class="barra-conteudo">
      <RouterLink class="marca" :to="{ name: 'catalogo' }" aria-label="Catálogo, página de produtos">
        Catálogo<span class="ponto-marca" aria-hidden="true"></span>
      </RouterLink>

      <nav class="navegacao" aria-label="Navegação principal">
        <RouterLink
          id="nav-cadastrar-produto" class="acao"
          :to="{ name: 'catalogo', query: { cadastro: 'novo' } }"
        >
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" aria-hidden="true">
            <circle cx="12" cy="12" r="8.5" /><path d="M12 8v8M8 12h8" />
          </svg>
          <span>Cadastrar<span class="complemento"> produto</span></span>
        </RouterLink>

        <RouterLink class="acao" :class="{ ativa: route.name === 'catalogo' }" :to="{ name: 'catalogo' }">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" aria-hidden="true">
            <rect x="4" y="4" width="6" height="6" rx="1.2" /><rect x="14" y="4" width="6" height="6" rx="1.2" />
            <rect x="4" y="14" width="6" height="6" rx="1.2" /><rect x="14" y="14" width="6" height="6" rx="1.2" />
          </svg>
          <span>Produtos</span>
        </RouterLink>

        <RouterLink class="acao" :class="{ ativa: route.name === 'carrinho' }" :to="{ name: 'carrinho' }">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
            <path d="M3 4h2l2 11h12l2-8H6M8 10h11" /><circle cx="9" cy="19" r="1" /><circle cx="18" cy="19" r="1" />
          </svg>
          <span>Carrinho</span>
          <span class="contador" aria-live="polite">{{ quantidadeTotal }}</span>
        </RouterLink>
      </nav>

      <div ref="conta" class="conta" @keydown.esc.stop.prevent="fecharComEscape">
        <button
          ref="botaoConta" class="botao-conta" type="button"
          aria-label="Opções da conta" :aria-expanded="menuAberto" aria-controls="painel-conta"
          @click="menuAberto = !menuAberto"
        >
          <svg class="icone-menu" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" aria-hidden="true">
            <path d="M5 6h14M5 12h14M5 18h14" />
          </svg>
          <span class="avatar" aria-hidden="true">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" aria-hidden="true">
              <circle cx="12" cy="8" r="3.2" /><path d="M5.5 20v-2a6.5 6.5 0 0 1 13 0v2" />
            </svg>
          </span>
        </button>

        <div v-show="menuAberto" id="painel-conta" class="painel-conta">
          <div class="dados-conta">
            <p>Olá, <strong>{{ usuario?.nome }}</strong>!</p>
            <span>{{ usuario?.email }}</span>
          </div>
          <button class="sair" type="button" :disabled="saindo" @click="sair">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
              <path d="M10 4H5v16h5M10 12h11m-4-4 4 4-4 4" />
            </svg>
            {{ saindo ? 'Saindo...' : 'Sair' }}
          </button>
        </div>
      </div>
    </div>
    <p v-if="erro" class="erro" role="alert">{{ erro }}</p>
  </header>
</template>

<style scoped>
.barra-topo { position: sticky; top: 0; z-index: 30; margin: -20px -20px 0; background: white; border-bottom: 1px solid #e9edf3; box-shadow: 0 2px 12px #202a3b03; }
.barra-conteudo { max-width: 1480px; min-height: 78px; margin: 0 auto; padding: 0 36px; display: flex; align-items: center; gap: 28px; }
.marca { display: inline-flex; align-items: baseline; flex-shrink: 0; color: #2456b8; font-size: 31px; line-height: 1; font-weight: 800; letter-spacing: -1.6px; text-decoration: none; }
.ponto-marca { width: 7px; height: 7px; margin-left: 3px; border-radius: 50%; background: #6399f4; }
.navegacao { display: flex; align-items: center; gap: 30px; margin-left: auto; }
.acao { display: inline-flex; align-items: center; gap: 9px; padding: 12px 0; color: #6b7483; font-size: 14px; font-weight: 600; text-decoration: none; white-space: nowrap; transition: color .15s; }
.acao:hover, .acao.ativa { color: #2456b8; }
svg { width: 21px; height: 21px; flex-shrink: 0; }
.contador { display: inline-grid; place-items: center; min-width: 22px; height: 22px; padding: 0 6px; border-radius: 7px; background: #edf3ff; color: #2456b8; font-size: 12px; }
.conta { position: relative; flex-shrink: 0; }
.botao-conta { display: flex; align-items: center; justify-content: center; gap: 12px; padding: 6px 8px 6px 14px; border: 1px solid #e3e7ee; border-radius: 30px; background: white; color: #737e8e; cursor: pointer; }
.botao-conta:hover, .botao-conta[aria-expanded=true] { border-color: #b8c8e4; box-shadow: 0 2px 8px #202a3b08; }
.icone-menu { width: 18px; height: 18px; }
.avatar { display: grid; place-items: center; width: 30px; height: 30px; border: 1px solid #e5e9ef; border-radius: 50%; background: #f6f8fb; }
.avatar svg { width: 22px; height: 22px; }
.painel-conta { position: absolute; top: calc(100% + 12px); right: 0; width: 260px; max-width: calc(100vw - 40px); padding: 8px; border: 1px solid #e3e7ee; border-radius: 14px; background: white; box-shadow: 0 12px 34px #202a3b1a; }
.dados-conta { padding: 12px 12px 16px; margin-bottom: 6px; border-bottom: 1px solid #eef0f5; }
.dados-conta p { color: #626b7c; font-size: 14px; line-height: 1.5; }
.dados-conta strong { color: #202a3b; }
.dados-conta span { display: block; margin-top: 4px; color: #626b7c; font-size: 12px; overflow-wrap: anywhere; }
.sair { display: flex; align-items: center; gap: 12px; width: 100%; padding: 11px 12px; border: none; border-radius: 8px; background: white; color: #a12626; font-size: 14px; text-align: left; cursor: pointer; }
.sair:hover { background: #fff0ef; }
.sair:disabled { opacity: .6; cursor: wait; }
.erro { max-width: 1100px; margin: 0 auto; padding: 12px 20px; color: #a12626; font-size: 14px; }
a:focus-visible, button:focus-visible { outline: 3px solid #78a6fc; outline-offset: 4px; border-radius: 6px; }
@media (max-width: 850px) { .barra-conteudo { gap: 20px; padding: 0 24px; } .navegacao { gap: 18px; } }
@media (max-width: 700px) { .barra-conteudo { display: grid; grid-template-columns: 1fr auto; gap: 10px 16px; padding: 14px 20px 6px; } .marca { font-size: 28px; } .conta { grid-column: 2; grid-row: 1; } .navegacao { grid-column: 1 / -1; grid-row: 2; justify-content: space-between; width: 100%; margin-left: 0; gap: 12px; } .acao { font-size: 13px; } }
@media (max-width: 420px) { .acao { font-size: 12px; gap: 5px; } .acao svg { width: 17px; height: 17px; } .complemento { display: none; } .contador { min-width: 20px; height: 20px; padding: 0 5px; } }
@media (prefers-reduced-motion: reduce) { .acao { transition: none; } }
</style>
