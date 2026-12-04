export async function prepararImagem(arquivo) {
  if (!['image/jpeg', 'image/png', 'image/webp'].includes(arquivo.type)) {
    throw new Error('Escolha uma imagem JPG, PNG ou WebP.')
  }
  if (arquivo.size > 20 * 1024 * 1024) {
    throw new Error('Escolha uma imagem de até 20 MB.')
  }

  const url = URL.createObjectURL(arquivo)
  try {
    const imagem = new Image()
    imagem.src = url
    await imagem.decode()
    const escala = Math.min(1, 700 / Math.max(imagem.naturalWidth, imagem.naturalHeight))
    const canvas = document.createElement('canvas')
    canvas.width = Math.max(1, Math.round(imagem.naturalWidth * escala))
    canvas.height = Math.max(1, Math.round(imagem.naturalHeight * escala))
    const contexto = canvas.getContext('2d')
    if (!contexto) throw new Error('Canvas indisponível.')
    contexto.fillStyle = '#ffffff'
    contexto.fillRect(0, 0, canvas.width, canvas.height)
    contexto.drawImage(imagem, 0, 0, canvas.width, canvas.height)
    return canvas.toDataURL('image/jpeg', 0.8)
  } catch {
    throw new Error('Não foi possível abrir a imagem selecionada. Tente outro arquivo.')
  } finally {
    URL.revokeObjectURL(url)
  }
}
