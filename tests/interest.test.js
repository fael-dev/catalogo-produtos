import test from "node:test";
import assert from "node:assert/strict";
import {
  createInitialCatalog,
  published,
  available,
} from "../src/data/catalog-model.js";

const values = new Map();
globalThis.localStorage = {
  getItem: (key) => values.get(key) ?? null,
  setItem: (key, value) => values.set(key, value),
  removeItem: (key) => values.delete(key),
};
const { useInterest } = await import("../src/services/interest.js");

const product = createInitialCatalog().produtos.find(
  (p) => published(p) && available(p),
);
const choices = Object.fromEntries(
  product.variacoes.map((v) => [v.nome, v.opcoes[0]]),
);

test("quantidade do item pode ser alterada depois de adicionado à lista", () => {
  const interest = useInterest();
  interest.add(product, choices, 2);
  const [item] = interest.items.value;
  assert.equal(item.quantidade, 2);

  interest.quantity(item.key, 5);
  assert.equal(interest.items.value[0].quantidade, 5);
  assert.equal(interest.count.value, 5);
  const saved = JSON.parse(values.get("catalogo-interesses-v1"));
  assert.equal(saved[0].quantidade, 5);

  interest.quantity(item.key, 4);
  assert.equal(interest.items.value[0].quantidade, 4);
});

test("quantidade fora de 1 a 99 é recusada sem alterar o item", () => {
  const interest = useInterest();
  const [item] = interest.items.value;
  const before = item.quantidade;
  assert.throws(() => interest.quantity(item.key, 0), /entre 1 e 99/);
  assert.throws(() => interest.quantity(item.key, 100), /entre 1 e 99/);
  assert.throws(() => interest.quantity(item.key, 2.5), /entre 1 e 99/);
  assert.equal(interest.items.value[0].quantidade, before);
});
