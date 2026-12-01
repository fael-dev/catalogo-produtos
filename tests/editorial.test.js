import test from "node:test";
import assert from "node:assert/strict";
import {
  createInitialCatalog,
  saveProduct,
  changeProduct,
  changeCategory,
  validateInterest,
  published,
  CATALOG_KEY,
} from "../src/data/catalog-model.js";
import { createCatalogRepository } from "../src/services/catalog.js";
import { CHAVE_PRODUTOS } from "../src/catalogo.js";
const memory = () => {
  const values = new Map();
  return {
    getItem: (key) => values.get(key) ?? null,
    setItem: (key, value) => values.set(key, value),
    removeItem: (key) => values.delete(key),
  };
};

test("migração preserva edição, cadastro e foto antigos sem apagar o armazenamento anterior", () => {
  const storage = memory(),
    legacy = [
      {
        id: 1,
        nome: "Mouse personalizado",
        descricao: "Edição existente",
        preco: 55,
        imagem: "mouse.svg",
      },
      {
        id: "produto-antigo",
        nome: "Caixa de som",
        descricao: "Cadastro existente",
        preco: 350,
        imagem: "produto.svg",
      },
    ];
  storage.setItem(CHAVE_PRODUTOS, JSON.stringify(legacy));
  storage.setItem("catalogo-imagem-1", "data:image/jpeg;base64,YQ==");
  const data = createCatalogRepository(storage).load();
  assert.equal(
    data.produtos.find((p) => p.id === 1).nome,
    "Mouse personalizado",
  );
  assert.equal(
    data.produtos.find((p) => p.id === 1).imagens[0].src,
    "data:image/jpeg;base64,YQ==",
  );
  assert.equal(data.produtos.filter((p) => p.id === 1).length, 1);
  assert.ok(data.produtos.some((p) => p.id === "produto-antigo"));
  assert.equal(storage.getItem(CHAVE_PRODUTOS), JSON.stringify(legacy));
});
test("rascunho sem imagem pode ser salvo mas não publicado", () => {
  const data = createInitialCatalog();
  const draft = {
    ...data.produtos[0],
    id: undefined,
    nome: "Novo objeto",
    status: "rascunho",
    descricao: "",
    imagens: [],
  };
  const next = saveProduct(data, draft),
    saved = next.produtos[0];
  assert.equal(saved.status, "rascunho");
  assert.equal(published(saved), false);
  assert.throws(() => changeProduct(next, saved.id, "visibility"), /imagem/);
  assert.equal(next.produtos[0].status, "rascunho");
});
test("duplicação fica em rascunho e exclusão pode ser restaurada sem perder imagens ou variações", () => {
  const data = createInitialCatalog(),
    source = data.produtos.find((p) => p.variacoes.length);
  const next = changeProduct(data, source.id, "duplicate"),
    copy = next.produtos[0];
  assert.notEqual(copy.id, source.id);
  assert.equal(copy.status, "rascunho");
  assert.equal(copy.destaque, false);
  assert.deepEqual(copy.imagens, source.imagens);
  assert.deepEqual(copy.variacoes, source.variacoes);
  const deleted = changeProduct(next, source.id, "delete");
  assert.equal(
    published(deleted.produtos.find((p) => p.id === source.id)),
    false,
  );
  const restored = changeProduct(deleted, source.id, "restore").produtos.find(
    (p) => p.id === source.id,
  );
  assert.equal(restored.status, "rascunho");
  assert.equal(restored.excluido, false);
  assert.deepEqual(restored.imagens, source.imagens);
  assert.equal(source.excluido, false);
});
test("ordem das imagens define a principal e persiste após leitura do repositório", () => {
  const storage = memory(),
    repo = createCatalogRepository(storage),
    data = repo.load(),
    p = data.produtos[0];
  const extra = {
    id: "foto-extra",
    src: "data:image/jpeg;base64,YQ==",
    alt: "Outro ângulo",
  };
  repo.mutate((current) =>
    saveProduct(current, { ...p, imagens: [extra, ...p.imagens] }),
  );
  assert.equal(
    createCatalogRepository(storage)
      .load()
      .produtos.find((item) => item.id === p.id).imagens[0].id,
    "foto-extra",
  );
});
test("renomear e reordenar categorias mantém vínculos dos produtos", () => {
  const data = createInitialCatalog(),
    category = data.categorias[0];
  const renamed = changeCategory(data, "save", {
    ...category,
    nome: "Conexões",
  });
  const reordered = changeCategory(renamed, "down", category);
  assert.equal(reordered.categorias[1].id, category.id);
  assert.equal(reordered.categorias[1].nome, "Conexões");
  assert.equal(reordered.produtos[0].categoriaId, category.id);
  assert.throws(
    () => changeCategory(reordered, "save", { nome: "conexões" }),
    /Já existe/,
  );
});
test("orçamento bloqueia produto oculto, esgotado e variações que mudaram", () => {
  const p = createInitialCatalog().produtos.find(
      (p) => p.id === "produto-editorial-caderno",
    ),
    choices = { Cor: "Oliva", Tamanho: "A5" };
  assert.doesNotThrow(() => validateInterest(p, choices, 2));
  assert.throws(
    () => validateInterest({ ...p, status: "rascunho" }, choices, 2),
    /vitrine/,
  );
  assert.throws(
    () => validateInterest({ ...p, disponibilidade: "esgotado" }, choices, 2),
    /esgotado/,
  );
  assert.throws(
    () => validateInterest(p, { ...choices, Cor: "Azul" }, 2),
    /cor/,
  );
  assert.throws(() => validateInterest(p, choices, 100), /quantidade/);
});
test("falha de quota ou dados corrompidos não apagam o catálogo anterior", () => {
  const storage = memory(),
    repo = createCatalogRepository(storage),
    data = repo.load(),
    before = storage.getItem(CATALOG_KEY);
  storage.setItem = () => {
    throw new Error("QuotaExceededError");
  };
  assert.throws(
    () =>
      repo.mutate((current) =>
        saveProduct(current, { ...data.produtos[0], nome: "Alterado" }),
      ),
    /Quota/,
  );
  assert.equal(storage.getItem(CATALOG_KEY), before);
  const corrupt = memory();
  corrupt.setItem(CATALOG_KEY, "{inválido");
  assert.throws(() => createCatalogRepository(corrupt).load());
  assert.equal(corrupt.getItem(CATALOG_KEY), "{inválido");
});
