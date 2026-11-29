<script setup>
import { ref, computed } from 'vue'
import { useRouter } from 'vue-router'
import ProductCard from '../components/ProductCard.vue'
import ProductForm from '../components/ProductForm.vue'
import { carregarProdutos, salvarProdutos, produtosIniciais } from '../catalogo'
import { obterUsuario, encerrarSessao } from '../auth'
import { adicionarProduto, quantidadeTotal, limparCarrinho } from '../carrinho'

const router = useRouter()
const usuario = obterUsuario()
const erroSessao = ref('')
const saindo = ref(false)

async function sair() {
  if (saindo.value) return
  saindo.value = true
  erroSessao.value = ''
  try {
    encerrarSessao()
    limparCarrinho()
    await router.replace({ name: 'login' })
  } catch {
    erroSessao.value = 'Não foi possível sair. Verifique o armazenamento do navegador e tente novamente.'
  } finally {
    saindo.value = false
  }
}

const busca = ref('')

const cadastrados = ref([])
const mostrarCadastro = ref(false)
const erroCadastro = ref('')
const aviso = ref('')
const erroLeitura = ref(false)

try {
  cadastrados.value = carregarProdutos(localStorage)
} catch {
  erroLeitura.value = true
  aviso.value = 'Não foi possível ler os produtos salvos. Verifique o armazenamento do navegador e atualize a página.'
}

const produtos = computed(() => [...cadastrados.value, ...produtosIniciais])

function cadastrarProduto(produto) {
  erroCadastro.value = ''
  if (erroLeitura.value) {
    erroCadastro.value = 'Não foi possível acessar os cadastros existentes. Atualize a página antes de cadastrar.'
    return
  }
  try {
    // Releia antes de salvar para preservar cadastros feitos em outra aba.
    const atualizados = [produto, ...carregarProdutos(localStorage)]
    salvarProdutos(atualizados, localStorage)
    cadastrados.value = atualizados
    busca.value = ''
    mostrarCadastro.value = false
    aviso.value = `Produto “${produto.nome}” cadastrado com sucesso!`
  } catch {
    erroCadastro.value = 'Não foi possível salvar o produto. O armazenamento pode estar cheio ou bloqueado. Tente uma imagem menor ou uma imagem padrão.'
  }
}

function alternarCadastro() {
  mostrarCadastro.value = !mostrarCadastro.value
  erroCadastro.value = ''
  if (!erroLeitura.value) aviso.value = ''
}

const produtosFiltrados = computed(() => {
  return produtos.value.filter(produto =>
    `${produto.nome} ${produto.descricao}`.toLocaleLowerCase('pt-BR').includes(busca.value.trim().toLocaleLowerCase('pt-BR'))
  )
})

function adicionarAoCarrinho(produto) {
  adicionarProduto(produto)
  if (!erroLeitura.value) {
    aviso.value = `Produto “${produto.nome}” adicionado ao carrinho.`
  }
}
</script>

<template>
  <main class="catalogo">
    <div class="usuario">
      <p>Olá, <strong>{{ usuario?.nome }}</strong>!</p>
      <button class="botao-sair" type="button" :disabled="saindo" @click="sair">
        {{ saindo ? 'Saindo...' : 'Sair' }}
      </button>
    </div>
    <p v-if="erroSessao" class="aviso erro" role="alert">{{ erroSessao }}</p>
    <header class="cabecalho">
      <div>
        <p class="subtitulo">Tecnologia e acessórios</p>
        <h1>Catálogo de Produtos</h1>
      </div>
      <div class="acoes-cabecalho">
        <button class="novo-produto" type="button" :aria-expanded="mostrarCadastro" aria-controls="formulario-cadastro" @click="alternarCadastro">
          {{ mostrarCadastro ? 'Fechar cadastro' : '+ Cadastrar produto' }}
        </button>
        <RouterLink class="carrinho" :to="{ name: 'carrinho' }" aria-live="polite">
          🛒 Carrinho: {{ quantidadeTotal }}
        </RouterLink>
      </div>
    </header>

    <output v-if="aviso" class="aviso" :class="{ erro: erroLeitura }">{{ aviso }}</output>
    <div id="formulario-cadastro">
      <ProductForm v-if="mostrarCadastro" :erro="erroCadastro" @cadastrar="cadastrarProduto" @cancelar="alternarCadastro" />
    </div>

    <label class="rotulo" for="busca">Buscar produtos</label>
    <input id="busca" v-model="busca" type="search" placeholder="Busque por nome ou descrição..." />

    <p class="resultado" aria-live="polite">{{ produtosFiltrados.length }} produto(s) encontrado(s)</p>

    <section v-if="produtosFiltrados.length" class="produtos" aria-label="Produtos">
      <ProductCard
        v-for="produto in produtosFiltrados"
        :key="produto.id"
        :produto="produto"
        @adicionar="adicionarAoCarrinho(produto)"
      />
    </section>
    <p v-else class="vazio">Nenhum produto encontrado.</p>
  </main>
</template>

<style scoped>
.catalogo {
  max-width: 1100px;
  margin: 24px auto;
}

.usuario { display: flex; align-items: center; justify-content: space-between; gap: 16px; margin-bottom: 24px; padding-bottom: 18px; border-bottom: 1px solid #dce3ef; color: #626b7c; }
.usuario strong { color: #202a3b; }
.botao-sair { padding: 8px 18px; border: 1px solid #cdd3dd; border-radius: 7px; background: white; color: #2456b8; font-weight: 600; cursor: pointer; }
.botao-sair:hover { background: #edf3ff; }
.botao-sair:disabled { opacity: .6; cursor: wait; }

.cabecalho {
  display: flex;
  justify-content: space-between;
  align-items: center;
  flex-wrap: wrap;
  gap: 18px;
  margin-bottom: 32px;
}

.subtitulo {
  color: #626b7c;
  font-size: 14px;
  margin-bottom: 5px;
}

h1 {
  font-size: clamp(25px, 4vw, 34px);
  color: #202a3b;
}

.carrinho {
  text-decoration: none;
  background: #2456b8;
  color: white;
  padding: 12px 18px;
  border-radius: 8px;
  font-weight: 600;
}

.carrinho:hover { background: #194495; }

.acoes-cabecalho { display: flex; gap: 12px; align-items: center; flex-wrap: wrap; }
.novo-produto { padding: 12px 18px; border: 1px solid #2456b8; border-radius: 8px; color: #2456b8; background: white; font-weight: 600; cursor: pointer; }
.novo-produto:hover { background: #edf3ff; }
.aviso { display: block; background: #e8f5ec; border: 1px solid #b8ddc3; color: #24633a; padding: 14px 18px; border-radius: 8px; margin-bottom: 20px; overflow-wrap: anywhere; }
.aviso.erro { background: #fff0ef; color: #a12626; border-color: #edc0bd; }

.rotulo {
  display: block;
  margin-bottom: 8px;
  font-weight: 600;
}

input {
  width: 100%;
  padding: 14px 16px;
  border: 1px solid #cdd3dd;
  border-radius: 8px;
  background: white;
  color: #333;
}

.resultado {
  margin: 18px 0;
  color: #626b7c;
  font-size: 14px;
}

.produtos {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(min(100%, 240px), 1fr));
  gap: 20px;
}

.vazio {
  padding: 35px;
  text-align: center;
  background: white;
  border-radius: 8px;
}
</style>
