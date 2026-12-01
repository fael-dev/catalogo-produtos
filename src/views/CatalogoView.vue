<script setup>
import { ref, computed, watch, nextTick } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import ProductCard from '../components/ProductCard.vue'
import ProductForm from '../components/ProductForm.vue'
import { carregarProdutos, salvarProdutos, montarCatalogo, atualizarProduto } from '../catalogo'
import { adicionarProduto, atualizarProdutoNoCarrinho } from '../carrinho'

const route = useRoute()
const router = useRouter()

const busca = ref('')

const cadastrados = ref([])
const mostrarCadastro = ref(false)
const erroCadastro = ref('')
const aviso = ref('')
const erroLeitura = ref(false)
const formularioCadastro = ref(null)
const produtoEmEdicao = ref(null)

watch(() => route.query.cadastro, async (pedido) => {
  if (pedido !== 'novo') return
  produtoEmEdicao.value = null
  mostrarCadastro.value = true
  erroCadastro.value = ''
  if (!erroLeitura.value) aviso.value = ''
  const query = { ...route.query }
  delete query.cadastro
  await router.replace({ name: 'catalogo', query })
  await nextTick()
  formularioCadastro.value?.focarNome()
}, { immediate: true })

try {
  cadastrados.value = carregarProdutos(localStorage)
} catch {
  erroLeitura.value = true
  aviso.value = 'Não foi possível ler os produtos salvos. Verifique o armazenamento do navegador e atualize a página.'
}

const produtos = computed(() => montarCatalogo(cadastrados.value))

function salvarProduto(produto) {
  erroCadastro.value = ''
  if (erroLeitura.value) {
    erroCadastro.value = 'Não foi possível acessar os cadastros existentes. Atualize a página antes de cadastrar.'
    return
  }
  const editando = produtoEmEdicao.value !== null
  try {
    // Releia antes de salvar para preservar cadastros feitos em outra aba.
    if (editando) {
      cadastrados.value = atualizarProduto(produto, localStorage)
      atualizarProdutoNoCarrinho(produto)
    } else {
      const atualizados = [produto, ...carregarProdutos(localStorage)]
      salvarProdutos(atualizados, localStorage)
      cadastrados.value = atualizados
    }
    busca.value = ''
    mostrarCadastro.value = false
    produtoEmEdicao.value = null
    aviso.value = `Produto “${produto.nome}” ${editando ? 'atualizado' : 'cadastrado'} com sucesso!`
  } catch {
    erroCadastro.value = 'Não foi possível concluir o salvamento. O armazenamento pode estar cheio ou bloqueado. Tente uma imagem menor ou uma imagem padrão.'
  }
}

function fecharCadastro() {
  mostrarCadastro.value = false
  produtoEmEdicao.value = null
  erroCadastro.value = ''
  if (!erroLeitura.value) aviso.value = ''
}

async function editarProduto(produto) {
  produtoEmEdicao.value = { ...produto }
  mostrarCadastro.value = true
  erroCadastro.value = ''
  if (!erroLeitura.value) aviso.value = ''
  await nextTick()
  formularioCadastro.value?.focarNome()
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
    <header class="cabecalho">
      <div>
        <p class="subtitulo">Tecnologia e acessórios</p>
        <h1>Catálogo de Produtos</h1>
      </div>
    </header>

    <output v-if="aviso" class="aviso" :class="{ erro: erroLeitura }">{{ aviso }}</output>
    <div id="formulario-cadastro">
      <ProductForm
        v-if="mostrarCadastro" :key="produtoEmEdicao?.id ?? 'novo'" ref="formularioCadastro"
        :produto="produtoEmEdicao" :erro="erroCadastro"
        @salvar="salvarProduto" @cancelar="fecharCadastro"
      />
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
        @editar="editarProduto"
      />
    </section>
    <p v-else class="vazio">Nenhum produto encontrado.</p>
  </main>
</template>

<style scoped>
.catalogo {
  max-width: 1100px;
  margin: 32px auto;
}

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
