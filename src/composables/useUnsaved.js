import { ref, onMounted, onBeforeUnmount } from "vue";
import { onBeforeRouteLeave } from "vue-router";
export function useUnsaved(dirty) {
  const prompt = ref(null);
  let resolve;
  onBeforeRouteLeave(
    () =>
      !dirty.value ||
      new Promise((done) => {
        resolve = done;
        prompt.value = {
          titulo: "Descartar alterações não salvas?",
          descricao:
            "As alterações desta edição ainda não foram salvas. Você pode continuar editando ou sair e descartá-las.",
          botao: "Descartar e sair",
        };
      }),
  );
  function answer(leave) {
    prompt.value = null;
    resolve?.(leave);
    resolve = null;
  }
  const unload = (event) => {
    if (dirty.value) {
      event.preventDefault();
      event.returnValue = "";
    }
  };
  onMounted(() => window.addEventListener("beforeunload", unload));
  onBeforeUnmount(() => {
    window.removeEventListener("beforeunload", unload);
    resolve?.(true);
  });
  return { prompt, cancel: () => answer(false), discard: () => answer(true) };
}
