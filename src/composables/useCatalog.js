import { ref, computed, readonly } from "vue";
import { catalogService } from "../services/catalog";
import { published } from "../data/catalog-model";
const data = ref({ versao: 1, categorias: [], produtos: [] }),
  loading = ref(true),
  error = ref(""),
  notice = ref(""),
  noticeLink = ref(null),
  noticeKey = ref(0);
// Aviso flutuante: a chave muda a cada aviso para reiniciar o tempo e a animação, mesmo com o texto repetido.
function notify(message, link = null) {
  notice.value = message;
  noticeLink.value = link;
  noticeKey.value++;
}
let pending;
async function load() {
  loading.value = true;
  error.value = "";
  try {
    data.value = await catalogService.load();
  } catch {
    error.value =
      "Não foi possível ler o catálogo salvo. Os dados anteriores foram preservados. Verifique o armazenamento do navegador e tente novamente.";
  } finally {
    loading.value = false;
  }
}
async function commit(task, message) {
  let result;
  try {
    result = await task();
  } catch (error) {
    if (["QuotaExceededError", "SecurityError"].includes(error.name)) {
      throw new Error(
        "Não foi possível salvar neste navegador. Verifique o espaço disponível e as permissões de armazenamento. Tente usar menos fotos ou imagens menores; seus dados anteriores foram mantidos.",
      );
    }
    throw error;
  }
  data.value = result;
  notify(message);
  return result;
}
export function useCatalog() {
  if (!pending) pending = load();
  return {
    ready: () => pending,
    loading: readonly(loading),
    error: readonly(error),
    notice: readonly(notice),
    noticeLink: readonly(noticeLink),
    noticeKey: readonly(noticeKey),
    notify,
    clearNotice: () => {
      notice.value = "";
      noticeLink.value = null;
    },
    reload: load,
    products: computed(() => data.value.produtos),
    categories: computed(() => data.value.categorias),
    visible: computed(() => data.value.produtos.filter(published)),
    save: (product) =>
      commit(
        () => catalogService.save(product),
        "Produto salvo. O catálogo foi atualizado.",
      ),
    action: (id, action) =>
      commit(
        () => catalogService.action(id, action),
        {
          duplicate: "Cópia criada como rascunho.",
          visibility: "Visibilidade atualizada.",
          delete: "Produto movido para Excluídos. Você pode restaurá-lo.",
          restore: "Produto restaurado como rascunho.",
        }[action],
      ),
    category: (action, category) =>
      commit(
        () => catalogService.category(action, category),
        action === "save"
          ? "Categoria salva."
          : "Ordem das categorias atualizada.",
      ),
  };
}
