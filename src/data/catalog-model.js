import { montarCatalogo } from "../catalogo.js";

export const CATALOG_KEY = "catalogo-editorial-v1";
export const clone = (value) => JSON.parse(JSON.stringify(value));
export const money = (value) =>
  new Intl.NumberFormat("pt-BR", { style: "currency", currency: "BRL" }).format(
    value,
  );
export const dateLabel = (value) =>
  new Intl.DateTimeFormat("pt-BR", {
    timeZone: "America/Sao_Paulo",
    dateStyle: "short",
    timeStyle: "short",
  }).format(new Date(value));
export const uid = (prefix) => prefix + "-" + globalThis.crypto.randomUUID();
export const published = (product) =>
  product.status === "publicado" && !product.excluido;
export const available = (product) => product.disponibilidade !== "esgotado";
export const slug = (text) =>
  text
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
export function createInitialCatalog(
  legacy = [],
  now = new Date().toISOString(),
) {
  const categorias = [
    {
      id: "tecnologia",
      nome: "Tecnologia",
      descricao: "Conexões para o dia a dia.",
    },
    {
      id: "mesa-e-escritorio",
      nome: "Mesa e escritório",
      descricao: "Seu espaço, do seu jeito.",
    },
    {
      id: "casa-e-cotidiano",
      nome: "Casa e cotidiano",
      descricao: "Pequenas escolhas que ficam.",
    },
    {
      id: "acessorios",
      nome: "Acessórios",
      descricao: "Detalhes que acompanham.",
    },
  ];
  const produtos = montarCatalogo(legacy).map((p, index) => ({
    id: p.id,
    nome: p.nome,
    descricao:
      p.descricao ||
      "Um produto para fazer parte da sua rotina. Consulte os detalhes e solicite seu orçamento.",
    categoriaId: "tecnologia",
    preco: p.preco,
    variacoes:
      index === 2 ? [{ nome: "Cor", opcoes: ["Preto", "Marfim"] }] : [],
    disponibilidade: index === 3 ? "esgotado" : "disponivel",
    destaque: [0, 2].includes(index),
    status: "publicado",
    excluido: false,
    imagens: [
      {
        id: "img-legado-" + p.id,
        src:
          p.imagemPersonalizada ||
          "imagens/editorial-" + (p.imagem || "produto.svg"),
        alt: p.nome,
      },
    ],
    criadoEm: now,
    atualizadoEm: now,
  }));
  const extras = [
    {
      id: "produto-editorial-luminaria",
      nome: "Luminária Arco",
      categoriaId: "mesa-e-escritorio",
      preco: 189.9,
      descricao:
        "Luz direcionada para as ideias que merecem atenção. A Luminária Arco combina estrutura metálica, base estável e um desenho limpo para acompanhar a mesa de trabalho ou a leitura.\n\nAcabamento fosco. Lâmpada não inclusa. Consulte as opções disponíveis no orçamento.",
      variacoes: [{ nome: "Cor", opcoes: ["Terracota", "Grafite", "Areia"] }],
      destaque: true,
      imagem: "luminaria.svg",
    },
    {
      id: "produto-editorial-caderno",
      nome: "Caderno Essencial",
      categoriaId: "mesa-e-escritorio",
      preco: 48,
      descricao:
        "Um lugar para rascunhos, planos e boas ideias. Capa de toque natural e miolo pautado de 160 páginas, com abertura confortável para escrever.\n\nPapel de 90 g/m². Acabamento com elástico e marcador de página.",
      variacoes: [
        { nome: "Cor", opcoes: ["Oliva", "Areia"] },
        { nome: "Tamanho", opcoes: ["A5", "A6"] },
      ],
      destaque: true,
      imagem: "caderno.svg",
    },
    {
      id: "produto-editorial-garrafa",
      nome: "Garrafa Horizonte",
      categoriaId: "casa-e-cotidiano",
      preco: 79.9,
      descricao:
        "Para levar água e desacelerar entre uma tarefa e outra. Corpo em aço inoxidável e tampa com vedação, em uma forma fácil de carregar.\n\nCapacidade de 500 ml. Lavar à mão para preservar o acabamento.",
      variacoes: [{ nome: "Cor", opcoes: ["Areia", "Oliva", "Grafite"] }],
      destaque: true,
      imagem: "garrafa.svg",
    },
    {
      id: "produto-editorial-bolsa",
      nome: "Bolsa Cotidiana",
      categoriaId: "acessorios",
      preco: 96,
      descricao:
        "Leve o que importa. Uma bolsa de lona encorpada, com alças confortáveis e bolso interno para pequenos objetos.\n\nMedidas aproximadas: 38 × 40 cm. Produção sob encomenda; o prazo será confirmado no orçamento.",
      variacoes: [{ nome: "Cor", opcoes: ["Natural", "Grafite"] }],
      disponibilidade: "sob-encomenda",
      destaque: false,
      imagem: "bolsa.svg",
    },
  ];
  for (const p of extras)
    if (!produtos.some((other) => other.id === p.id))
      produtos.push({
        ...p,
        imagens: [
          { id: "img-" + p.id, src: "imagens/" + p.imagem, alt: p.nome },
        ],
        status: "publicado",
        disponibilidade: p.disponibilidade || "disponivel",
        excluido: false,
        criadoEm: now,
        atualizadoEm: now,
      });
  return { versao: 1, categorias, produtos };
}

export function validateProduct(
  product,
  categories,
  forPublish = product.status === "publicado",
) {
  if (!product.nome?.trim() || product.nome.length > 120)
    throw new Error("Informe um nome com até 120 caracteres.");
  if (!categories.some((c) => c.id === product.categoriaId))
    throw new Error("Escolha uma categoria existente.");
  if (
    !Number.isFinite(product.preco) ||
    product.preco < 0 ||
    product.preco > 1e8
  )
    throw new Error("Informe um preço válido entre R$ 0,00 e R$ 100 milhões.");
  if (typeof product.descricao !== "string" || product.descricao.length > 5000)
    throw new Error("A descrição pode ter até 5.000 caracteres.");
  if (
    !["publicado", "rascunho"].includes(product.status) ||
    !["disponivel", "esgotado", "sob-encomenda"].includes(
      product.disponibilidade,
    )
  )
    throw new Error("Confira o status e a disponibilidade.");
  if (!Array.isArray(product.imagens) || product.imagens.length > 6)
    throw new Error("Use até seis imagens por produto.");
  if (forPublish && !product.imagens.length)
    throw new Error("Adicione pelo menos uma imagem antes de publicar.");
  if (forPublish && !product.descricao.trim())
    throw new Error("Escreva uma descrição antes de publicar.");
  if (
    product.imagens.some(
      (i) =>
        typeof i.id !== "string" ||
        typeof i.alt !== "string" ||
        i.alt.length > 240 ||
        typeof i.src !== "string" ||
        !/^(imagens\/[\w.-]+\.svg|data:image\/(jpeg|png|webp);base64,)/.test(
          i.src,
        ),
    )
  )
    throw new Error(
      "Uma das imagens não é válida. Envie uma foto JPG, PNG ou WebP.",
    );
  if (new Set(product.imagens.map((i) => i.id)).size !== product.imagens.length)
    throw new Error("Há imagens repetidas no formulário.");
  if (!Array.isArray(product.variacoes) || product.variacoes.length > 4)
    throw new Error("Use até quatro tipos de variação.");
  const names = new Set();
  for (const variation of product.variacoes) {
    if (
      !variation.nome?.trim() ||
      variation.nome.length > 40 ||
      names.has(variation.nome.trim().toLowerCase())
    )
      throw new Error(
        "Cada variação precisa de um nome diferente, com até 40 caracteres.",
      );
    names.add(variation.nome.trim().toLowerCase());
    if (
      !Array.isArray(variation.opcoes) ||
      !variation.opcoes.length ||
      variation.opcoes.length > 20 ||
      variation.opcoes.some(
        (o) => typeof o !== "string" || !o.trim() || o.length > 60,
      ) ||
      new Set(variation.opcoes.map((o) => o.trim().toLowerCase())).size !==
        variation.opcoes.length
    )
      throw new Error(
        "Informe opções únicas para cada variação, separadas por vírgula, com até 60 caracteres por opção.",
      );
  }
}

export function validateCatalog(data) {
  if (
    data?.versao !== 1 ||
    !Array.isArray(data.produtos) ||
    !Array.isArray(data.categorias) ||
    !data.categorias.length
  )
    throw new Error("Os dados salvos do catálogo não são válidos.");
  const ids = new Set(),
    names = new Set();
  for (const c of data.categorias) {
    if (
      typeof c.id !== "string" ||
      !c.nome?.trim() ||
      c.nome.length > 60 ||
      ids.has(c.id) ||
      names.has(c.nome.trim().toLowerCase())
    )
      throw new Error("Há uma categoria inválida ou duplicada.");
    ids.add(c.id);
    names.add(c.nome.trim().toLowerCase());
  }
  const productIds = new Set();
  for (const p of data.produtos) {
    if (
      !["string", "number"].includes(typeof p.id) ||
      productIds.has(p.id) ||
      typeof p.excluido !== "boolean" ||
      typeof p.destaque !== "boolean" ||
      !Number.isFinite(Date.parse(p.atualizadoEm))
    )
      throw new Error("Há um produto salvo inválido.");
    productIds.add(p.id);
    validateProduct(p, data.categorias);
  }
  return data;
}

export function saveProduct(data, product, now = new Date().toISOString()) {
  const next = clone(data),
    index = next.produtos.findIndex((p) => p.id === product.id);
  if (product.id != null && index < 0)
    throw new Error(
      "Este produto não foi encontrado. Volte à lista para tentar novamente.",
    );
  const saved = {
    ...product,
    id: product.id ?? uid("produto"),
    nome: product.nome.trim(),
    preco: Math.round(Number(product.preco) * 100) / 100,
    criadoEm: index >= 0 ? next.produtos[index].criadoEm : now,
    atualizadoEm: now,
    excluido: index >= 0 ? next.produtos[index].excluido : false,
  };
  validateProduct(saved, next.categorias);
  if (index >= 0) next.produtos[index] = saved;
  else next.produtos.unshift(saved);
  return validateCatalog(next);
}

export function changeProduct(
  data,
  id,
  action,
  now = new Date().toISOString(),
) {
  const next = clone(data),
    p = next.produtos.find((p) => p.id === id);
  if (!p) throw new Error("Produto não encontrado.");
  if (action === "duplicate") {
    next.produtos.unshift({
      ...clone(p),
      id: uid("produto"),
      nome: p.nome.slice(0, 111) + " — cópia",
      status: "rascunho",
      destaque: false,
      excluido: false,
      criadoEm: now,
      atualizadoEm: now,
    });
  } else if (action === "visibility") {
    p.status = p.status === "publicado" ? "rascunho" : "publicado";
    p.atualizadoEm = now;
  } else if (action === "delete") {
    p.excluido = true;
    p.atualizadoEm = now;
  } else if (action === "restore") {
    p.excluido = false;
    p.status = "rascunho";
    p.atualizadoEm = now;
  } else throw new Error("Ação desconhecida.");
  return validateCatalog(next);
}

export function changeCategory(data, action, category) {
  const next = clone(data),
    index = next.categorias.findIndex((c) => c.id === category.id);
  if (action === "save") {
    const nome = category.nome?.trim();
    if (!nome || nome.length > 60)
      throw new Error("Informe um nome de categoria com até 60 caracteres.");
    if (
      next.categorias.some(
        (c) =>
          c.id !== category.id && c.nome.toLowerCase() === nome.toLowerCase(),
      )
    )
      throw new Error("Já existe uma categoria com esse nome.");
    const saved = {
      id: index >= 0 ? category.id : uid("categoria"),
      nome,
      descricao: category.descricao?.trim().slice(0, 160) || "",
    };
    if (index >= 0) next.categorias[index] = saved;
    else next.categorias.push(saved);
  } else {
    if (index < 0) throw new Error("Categoria não encontrada.");
    const target = index + (action === "up" ? -1 : 1);
    if (target >= 0 && target < next.categorias.length)
      [next.categorias[index], next.categorias[target]] = [
        next.categorias[target],
        next.categorias[index],
      ];
  }
  return validateCatalog(next);
}

export function validateInterest(product, choices, quantity) {
  if (!published(product))
    throw new Error("Este produto não está mais disponível na vitrine.");
  if (!available(product))
    throw new Error("Este produto está esgotado no momento.");
  if (!Number.isInteger(quantity) || quantity < 1 || quantity > 99)
    throw new Error("Escolha uma quantidade inteira entre 1 e 99.");
  for (const variation of product.variacoes)
    if (!variation.opcoes.includes(choices[variation.nome]))
      throw new Error(
        "Escolha uma opção de " + variation.nome.toLowerCase() + ".",
      );
}
