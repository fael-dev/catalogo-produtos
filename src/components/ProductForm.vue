<script setup>
import { computed, ref } from 'vue'
import { imagensPadrao } from '../catalogo'
import { prepararImagem } from '../Imagem/imagensimagens.js'

const props = defineProps({
  erro: { type: String, default: '' },
  produto: { type: Object, default: null }
})
const emit = defineEmits(['salvar', 'cancelar'])
const editando = computed(() => props.produto !== null)
const nome = ref(props.produto?.nome || '')
const preco = ref(props.produto?.preco ?? '')
const descricao = ref(props.produto?.descricao || '')
const imagem = ref(props.produto?.imagem || 'produto.svg')
const foto = ref(props.produto?.imagemPersonalizada || '')
const nomeArquivo = ref(foto.value ? 'Imagem atual do produto' : '')
const aviso = ref('')
const carregando = ref(false)
const campoNome = ref(null)
const base = import.meta.env.BASE_URL
const previa = computed(() => foto.value || `${base}imagens/${imagem.value}`)

function focarNome() {
  campoNome.value?.focus({ preventScroll: true })
  campoNome.value?.scrollIntoView({ block: 'center' })
}

defineExpose({ focarNome })

function escolherPadrao(arquivo) {
  imagem.value = arquivo
  foto.value = ''
  nomeArquivo.value = ''
  aviso.value = ''
}

async function escolherFoto(evento) {
  const arquivo = evento.target.files?.[0]
  evento.target.value = ''
  if (!arquivo) return
  carregando.value = true
  aviso.value = ''
  try {
    foto.value = await prepararImagem(arquivo)
    nomeArquivo.value = arquivo.name
  } catch (error) {
    aviso.value = error.message
  } finally {
    carregando.value = false
  }
}

function salvar() {
  aviso.value = ''
  if (!nome.value.trim()) {
    aviso.value = 'Informe o nome do produto.'
    return
  }
  const valor = Number(preco.value)
  if (!Number.isFinite(valor) || valor <= 0) {
    aviso.value = 'Informe um preço maior que zero.'
    return
  }
  emit('salvar', {
    id: props.produto?.id ?? `produto-${crypto.randomUUID()}`,
    nome: nome.value.trim(),
    preco: Math.round(valor * 100) / 100,
    descricao: descricao.value.trim(),
    imagem: imagem.value,
    imagemPersonalizada: foto.value
  })
}
</script>

<template>
  <section class="cadastro" aria-labelledby="titulo-cadastro">
    <h2 id="titulo-cadastro">{{ editando ? 'Editar produto' : 'Cadastrar produto' }}</h2>
    <p class="ajuda">{{ editando ? 'Atualize os dados e a imagem do produto. As mudanças serão aplicadas ao salvar.' : 'Preencha os dados e escolha como o produto vai aparecer no catálogo.' }}</p>
    <form class="formulario" @submit.prevent="salvar">
      <div class="dados">
        <label for="produto-nome">Nome do produto</label>
        <input id="produto-nome" ref="campoNome" v-model="nome" required maxlength="120" placeholder="Ex.: Caixa de som Bluetooth" />
        <label for="produto-preco">Preço (R$)</label>
        <input id="produto-preco" v-model="preco" required type="number" min="0.01" max="999999999.99" step="0.01" placeholder="0,00" />
        <label for="produto-descricao">Descrição <span class="opcional">(opcional)</span></label>
        <textarea id="produto-descricao" v-model="descricao" maxlength="1000" rows="4" placeholder="Conte os detalhes e as características do produto." />
        <p class="ajuda">Os produtos e as fotos ficam salvos neste navegador.</p>
      </div>
      <div class="visual">
        <img class="previa" :src="previa" :alt="nome.trim() || 'Prévia da imagem do produto'" />
        <fieldset :disabled="carregando">
          <legend>Imagem do produto</legend>
          <p class="ajuda">Use uma imagem do catálogo ou envie sua própria foto.</p>
          <div class="opcoes">
            <label v-for="opcao in imagensPadrao" :key="opcao.arquivo" class="opcao" :class="{ selecionada: !foto && imagem === opcao.arquivo }">
              <input type="radio" name="imagem-padrao" :value="opcao.arquivo" :checked="!foto && imagem === opcao.arquivo" @change="escolherPadrao(opcao.arquivo)" />
              <img :src="`${base}imagens/${opcao.arquivo}`" alt="" />
              <span>{{ opcao.nome }}</span>
            </label>
          </div>
          <label class="arquivo" for="produto-foto">Escolher foto do computador</label>
          <input id="produto-foto" type="file" accept="image/jpeg,image/png,image/webp" @change="escolherFoto" />
          <p class="ajuda">{{ carregando ? 'Preparando imagem...' : nomeArquivo || 'JPG, PNG ou WebP de até 20 MB. Sem foto, será usada a ilustração selecionada.' }}</p>
        </fieldset>
      </div>
      <p v-if="aviso || erro" class="erro" role="alert">{{ aviso || erro }}</p>
      <div class="acoes">
        <button type="submit" :disabled="carregando">{{ carregando ? 'Preparando imagem...' : editando ? 'Salvar alterações' : 'Salvar produto' }}</button>
        <button type="button" class="secundario" :disabled="carregando" @click="emit('cancelar')">Cancelar</button>
      </div>
    </form>
  </section>
</template>

<style scoped>
.cadastro { background: white; border: 1px solid #dce3ef; border-radius: 12px; padding: 26px; margin-bottom: 28px; }
h2 { color: #202a3b; margin-bottom: 8px; font-size: 23px; }
.ajuda { color: #626b7c; font-size: 13px; line-height: 1.6; margin: 8px 0; overflow-wrap: anywhere; }
.formulario { display: grid; grid-template-columns: 1fr 1fr; gap: 24px; margin-top: 20px; }
.dados { display: flex; flex-direction: column; gap: 10px; min-width: 0; }
.dados label, legend, .arquivo { font-weight: 600; font-size: 14px; }
.dados label:not(:first-child) { margin-top: 8px; }
.opcional { color: #626b7c; font-weight: 400; }
input:not([type=radio]), textarea { width: 100%; padding: 12px; border: 1px solid #cdd3dd; border-radius: 7px; background: white; color: #333; }
textarea { resize: vertical; }
.visual { min-width: 0; }
.previa { width: 100%; height: 170px; object-fit: contain; background: #eaf0f7; border-radius: 8px; margin-bottom: 16px; }
fieldset { border: 0; min-width: 0; }
.opcoes { display: grid; grid-template-columns: repeat(4, minmax(0, 1fr)); gap: 8px; margin: 12px 0 18px; }
.opcao { display: flex; flex-direction: column; align-items: center; gap: 4px; border: 2px solid #e1e4eb; border-radius: 7px; padding: 6px 3px; cursor: pointer; font-size: 11px; text-align: center; }
.opcao.selecionada { border-color: #2456b8; background: #edf3ff; }
.opcao img { width: 100%; height: 40px; object-fit: contain; }
.opcao input { accent-color: #2456b8; }
.arquivo { display: block; margin-bottom: 8px; }
input[type=file] { font-size: 12px; }
.acoes, .erro { grid-column: 1 / -1; }
.acoes { display: flex; flex-wrap: wrap; gap: 12px; }
button { border: 1px solid #2456b8; background: #2456b8; color: white; padding: 12px 20px; border-radius: 7px; cursor: pointer; font-weight: 600; }
button:hover { background: #194495; }
.secundario { background: white; color: #2456b8; }
.secundario:hover { background: #edf3ff; }
button:disabled { opacity: .6; cursor: wait; }
.erro { color: #a12626; font-size: 14px; }
@media (max-width: 700px) { .formulario { grid-template-columns: 1fr; } .cadastro { padding: 18px; } }
</style>
