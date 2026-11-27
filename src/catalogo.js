export const CHAVE_PRODUTOS = 'catalogo-produtos-cadastrados-v1'

export const imagensPadrao = [
  { arquivo: 'produto.svg', nome: 'Genérica' },
  { arquivo: 'mouse.svg', nome: 'Mouse' },
  { arquivo: 'teclado.svg', nome: 'Teclado' },
  { arquivo: 'headset.svg', nome: 'Headset' },
  { arquivo: 'monitor.svg', nome: 'Monitor' },
  { arquivo: 'mouse-sem-fio.svg', nome: 'Mouse sem fio' },
  { arquivo: 'webcam.svg', nome: 'Webcam' }
]

export const produtosIniciais = [
  { id: 1, nome: 'Mouse Gamer', preco: 89.90, imagem: 'mouse.svg', descricao: 'Precisão e conforto para suas partidas e tarefas do dia a dia.' },
  { id: 2, nome: 'Teclado Mecânico', preco: 199.90, imagem: 'teclado.svg', descricao: 'Digitação confortável com teclas mecânicas e resposta rápida.' },
  { id: 3, nome: 'Headset Gamer', preco: 149.90, imagem: 'headset.svg', descricao: 'Áudio envolvente e microfone para conversar durante os jogos.' },
  { id: 4, nome: 'Monitor Full HD', preco: 699.90, imagem: 'monitor.svg', descricao: 'Mais espaço e nitidez para trabalhar, estudar e se divertir.' },
  { id: 5, nome: 'Mouse Sem Fio', preco: 59.90, imagem: 'mouse-sem-fio.svg', descricao: 'Praticidade e liberdade de movimento para sua mesa.' },
  { id: 6, nome: 'Webcam HD', preco: 119.90, imagem: 'webcam.svg', descricao: 'Imagem em alta definição para reuniões e chamadas de vídeo.' }
]

export function validarProduto(produto) {
  return produto && typeof produto.id === 'string' && produto.id.startsWith('produto-') &&
    typeof produto.nome === 'string' && produto.nome.trim().length > 0 && produto.nome.length <= 120 &&
    typeof produto.descricao === 'string' && produto.descricao.length <= 1000 &&
    Number.isFinite(produto.preco) && produto.preco > 0 &&
    imagensPadrao.some(imagem => imagem.arquivo === produto.imagem) &&
    (produto.imagemPersonalizada === undefined || produto.imagemPersonalizada === '' ||
      (typeof produto.imagemPersonalizada === 'string' && produto.imagemPersonalizada.startsWith('data:image/jpeg;base64,')))
}

export function carregarProdutos(armazenamento) {
  const dados = armazenamento.getItem(CHAVE_PRODUTOS)
  if (dados === null) return []
  const produtos = JSON.parse(dados)
  if (!Array.isArray(produtos) || !produtos.every(validarProduto) ||
    new Set(produtos.map(produto => produto.id)).size !== produtos.length) {
    throw new Error('Cadastro salvo inválido.')
  }
  return produtos
}

export function salvarProdutos(produtos, armazenamento) {
  if (!produtos.every(validarProduto)) throw new Error('Confira os dados do produto.')
  armazenamento.setItem(CHAVE_PRODUTOS, JSON.stringify(produtos))
}
