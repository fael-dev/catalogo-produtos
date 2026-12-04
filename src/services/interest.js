import { ref, readonly, computed } from "vue";
import { uid, validateInterest, clone } from "../data/catalog-model.js";
const KEY = "catalogo-interesses-v1";
const items = ref([]),
  storageError = ref("");
let loaded = false;
function load() {
  if (loaded) return;
  loaded = true;
  try {
    const saved = JSON.parse(globalThis.localStorage.getItem(KEY) || "[]");
    if (
      !Array.isArray(saved) ||
      saved.some(
        (i) =>
          typeof i.key !== "string" ||
          !["string", "number"].includes(typeof i.produtoId) ||
          !Number.isInteger(i.quantidade) ||
          i.quantidade < 1 ||
          i.quantidade > 99 ||
          typeof i.escolhas !== "object" ||
          !i.escolhas,
      )
    )
      throw new Error();
    items.value = saved;
  } catch {
    storageError.value =
      "Não foi possível ler sua lista de interesse. Os dados foram preservados. Verifique o armazenamento do navegador.";
  }
}
function save(next) {
  if (storageError.value) throw new Error(storageError.value);
  try {
    globalThis.localStorage.setItem(KEY, JSON.stringify(next));
  } catch {
    throw new Error(
      "Não foi possível salvar a lista. Verifique o espaço e as permissões de armazenamento do navegador.",
    );
  }
  items.value = next;
}
export function useInterest() {
  load();
  return {
    items: readonly(items),
    error: readonly(storageError),
    count: computed(() => items.value.reduce((s, i) => s + i.quantidade, 0)),
    add(product, choices, quantity = 1) {
      validateInterest(product, choices, quantity);
      const key =
        String(product.id) +
        "|" +
        JSON.stringify(Object.entries(choices).sort());
      const next = clone(items.value);
      const found = next.find((i) => i.key === key);
      if (found) {
        validateInterest(product, choices, found.quantidade + quantity);
        found.quantidade += quantity;
      } else
        next.push({
          key,
          produtoId: product.id,
          escolhas: clone(choices),
          quantidade: quantity,
        });
      save(next);
    },
    quantity(key, quantity) {
      if (!Number.isInteger(quantity) || quantity < 1 || quantity > 99)
        throw new Error("Use uma quantidade entre 1 e 99.");
      save(
        items.value.map((i) =>
          i.key === key ? { ...i, quantidade: quantity } : i,
        ),
      );
    },
    remove: (key) => save(items.value.filter((i) => i.key !== key)),
    quote(products) {
      const lines = items.value.map((item) => {
        const p = products.find((p) => p.id === item.produtoId);
        if (!p)
          throw new Error(
            "Um produto foi removido. Retire-o da lista antes de gerar o orçamento.",
          );
        validateInterest(p, item.escolhas, item.quantidade);
        return { ...clone(item), nome: p.nome, preco: p.preco };
      });
      if (!lines.length)
        throw new Error("Adicione ao menos um produto à lista.");
      return {
        id: uid("ORC").slice(0, 12).toUpperCase(),
        data: new Date().toISOString(),
        itens: lines,
        total:
          lines.reduce(
            (s, i) => s + Math.round(i.preco * 100) * i.quantidade,
            0,
          ) / 100,
      };
    },
  };
}
