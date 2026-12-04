<script setup>
import { ref, computed, watch } from 'vue'
import { prepararImagem } from '../Imagem/imagensimagens.js'

const props = defineProps({
  produto: {
    type: Object,
    required: true
  }
})

const emit = defineEmits(['adicionar', 'editar'])
const base = import.meta.env.BASE_URL
const chave = `catalogo-imagem-${props.produto.id}`
const idSeletor = `imagem-produto-${props.produto.id}`
const imagemPersonalizada = ref('')
const aviso = ref('')
const carregando = ref(false)
const seletor = ref(null)

function carregarImagemSalva() {
  try {
    imagemPersonalizada.value = localStorage.getItem(chave) || ''
  } catch {
    aviso.value = 'Não foi possível acessar as imagens salvas neste navegador.'
  }
}

watch(() => props.produto, carregarImagemSalva, { immediate: true })

function editar() {
  emit('editar', {
    ...props.produto,
    imagemPersonalizada: imagemPersonalizada.value || props.produto.imagemPersonalizada || ''
  })
}

const imagemAtual = computed(() =>
  imagemPersonalizada.value || props.produto.imagemPersonalizada || `${base}imagens/${props.produto.imagem}`
)

function formatarPreco(preco) {
  return preco.toLocaleString('pt-BR', {
    style: 'currency',
    currency: 'BRL'
  })
}

async function trocarImagem(evento) {
  const arquivo = evento.target.files?.[0]
  evento.target.value = ''
  if (!arquivo) return
  aviso.value = ''

  carregando.value = true

  try {
    const dados = await prepararImagem(arquivo)

    try {
      localStorage.setItem(chave, dados)
      imagemPersonalizada.value = dados
    } catch {
      aviso.value = 'Não foi possível salvar a foto. Verifique o espaço ou as permissões do navegador.'
    }
  } catch (error) {
    aviso.value = error.message
  } finally {
    carregando.value = false
  }
}

function restaurarImagem() {
  try {
    localStorage.removeItem(chave)
    imagemPersonalizada.value = ''
    aviso.value = ''
  } catch {
    aviso.value = 'Não foi possível remover a imagem salva.'
  }
}
</script>

<template>
  <article class="card">
    <img :src="imagemAtual" :alt="produto.nome" />
    <div class="conteudo">
      <h2>{{ produto.nome }}</h2>
      <p v-if="produto.descricao" class="descricao">{{ produto.descricao }}</p>
      <p class="preco">{{ formatarPreco(produto.preco) }}</p>
      <button type="button" @click="emit('adicionar')">Adicionar ao Carrinho</button>
      <button class="editar" type="button" :disabled="carregando" :aria-label="`Editar ${produto.nome}`" @click="editar">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
          <path d="m15 5 4 4M4 20l5-1L20 8a2.8 2.8 0 0 0-4-4L5 15z" />
        </svg>
        Editar produto
      </button>
      <label :for="idSeletor" hidden>Imagem de {{ produto.nome }}</label>
      <input
        :id="idSeletor"
        ref="seletor"
        type="file"
        accept="image/jpeg,image/png,image/webp"
        hidden
        @change="trocarImagem"
      />
      <button type="button" class="trocar" :disabled="carregando" @click="seletor.click()">
        {{ carregando ? 'Carregando...' : 'Escolher minha imagem' }}
      </button>
      <button v-if="imagemPersonalizada" type="button" class="restaurar" :disabled="carregando" @click="restaurarImagem">
        Restaurar imagem original
      </button>
      <output v-if="aviso" class="aviso">{{ aviso }}</output>
    </div>
  </article>
</template>

<style scoped>
.card {
  background: white;
  border: 1px solid #e1e4eb;
  border-radius: 12px;
  overflow: hidden;
  box-shadow: 0 3px 10px #202a3b0a;
  display: flex;
  flex-direction: column;
}

img {
  display: block;
  width: 100%;
  height: 175px;
  object-fit: contain;
  background: #eaf0f7;
}

.conteudo {
  padding: 18px;
  flex: 1;
  display: flex;
  flex-direction: column;
}

h2 {
  overflow-wrap: anywhere;
  font-size: 18px;
  color: #202a3b;
  margin-bottom: 8px;
}

.descricao { color: #626b7c; font-size: 14px; line-height: 1.6; margin-bottom: 14px; white-space: pre-line; overflow-wrap: anywhere; }

.preco {
  font-size: 21px;
  font-weight: 700;
  color: #2456b8;
  margin-bottom: 18px;
}

button {
  margin-top: auto;
  width: 100%;
  border: none;
  border-radius: 7px;
  padding: 11px;
  background: #2456b8;
  color: white;
  cursor: pointer;
  font-weight: 600;
}

button:hover {
  background: #194495;
}

button.editar { display: flex; align-items: center; justify-content: center; gap: 8px; margin-top: 9px; background: #edf3ff; color: #2456b8; border: 1px solid #d8e5fc; }
button.editar:hover { background: #dfeaff; }
.editar svg { width: 17px; height: 17px; }

button.trocar {
  margin-top: 9px;
  background: white;
  border: 1px solid #2456b8;
  color: #2456b8;
}

button.trocar:hover {
  background: #edf3ff;
}

button.restaurar {
  margin-top: 5px;
  background: transparent;
  color: #626b7c;
  font-size: 12px;
}

button.restaurar:hover {
  color: #202a3b;
  background: #f4f4f9;
}

button:disabled {
  opacity: .6;
  cursor: wait;
}

.aviso {
  display: block;
  margin-top: 8px;
  color: #a12626;
  font-size: 12px;
}
</style>
