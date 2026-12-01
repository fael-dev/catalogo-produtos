import { carregarProdutos } from "../catalogo.js";
import {
  CATALOG_KEY,
  createInitialCatalog,
  validateCatalog,
  clone,
  saveProduct,
  changeProduct,
  changeCategory,
} from "../data/catalog-model.js";

export function createCatalogRepository(storage) {
  function load() {
    const raw = storage.getItem(CATALOG_KEY);
    if (raw) return validateCatalog(JSON.parse(raw));
    const legacy = carregarProdutos(storage).map((p) => ({
      ...p,
      imagemPersonalizada:
        storage.getItem("catalogo-imagem-" + p.id) ||
        p.imagemPersonalizada ||
        "",
    }));
    const initial = createInitialCatalog(legacy);
    // Preserve também fotos personalizadas dos produtos originais.
    for (const p of initial.produtos) {
      const image = storage.getItem("catalogo-imagem-" + p.id);
      if (image)
        p.imagens = [{ id: "img-legado-" + p.id, src: image, alt: p.nome }];
    }
    validateCatalog(initial);
    storage.setItem(CATALOG_KEY, JSON.stringify(initial));
    return initial;
  }
  return {
    load: () => clone(load()),
    mutate(transform) {
      const next = validateCatalog(transform(load()));
      storage.setItem(CATALOG_KEY, JSON.stringify(next));
      return clone(next);
    },
  };
}
let repository;
const getRepository = () =>
  repository ?? (repository = createCatalogRepository(globalThis.localStorage));
// Ponto de integração com o backend: mantenha esta interface e substitua o repositório por fetch/API.
export const catalogService = {
  async load() {
    return getRepository().load();
  },
  async save(product) {
    return getRepository().mutate((data) => saveProduct(data, product));
  },
  async action(id, action) {
    return getRepository().mutate((data) => changeProduct(data, id, action));
  },
  async category(action, category) {
    return getRepository().mutate((data) =>
      changeCategory(data, action, category),
    );
  },
};
