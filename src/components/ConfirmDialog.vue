<script setup>
import { ref, watch, nextTick, onBeforeUnmount } from "vue";
import AppIcon from "./AppIcon.vue";
const props = defineProps({
  acao: { type: Object, default: null },
  erro: { type: String, default: "" },
});
const emit = defineEmits(["cancelar", "confirmar"]);
const dialogo = ref(null);
const cancelar = ref(null);
const motivo = ref("");
let focoAnterior;
watch(
  () => props.acao,
  async (acao) => {
    if (acao) {
      motivo.value = "";
      focoAnterior = document.activeElement;
      await nextTick();
      if (!dialogo.value.open) dialogo.value.showModal();
      cancelar.value?.focus();
    } else if (dialogo.value?.open) {
      dialogo.value.close();
      focoAnterior?.focus({ preventScroll: true });
    }
  },
);
onBeforeUnmount(() => dialogo.value?.close());
</script>
<template>
  <dialog
    ref="dialogo"
    class="confirm-dialog"
    aria-labelledby="confirmacao-titulo"
    @cancel.prevent="emit('cancelar')"
  >
    <form v-if="acao" @submit.prevent="emit('confirmar', motivo)">
      <span class="eyebrow">CONFIRMAÇÃO DE OPERAÇÃO</span>
      <h2 id="confirmacao-titulo">{{ acao.titulo }}</h2>
      <p>{{ acao.descricao }}</p>
      <label v-if="acao.motivo" class="field"
        >Motivo do ajuste<textarea
          v-model="motivo"
          rows="3"
          required
          minlength="4"
          maxlength="240"
          placeholder="Ex.: inventário físico, perdas ou avarias"
        ></textarea>
      </label>
      <p v-if="erro" class="form-error" role="alert">{{ erro }}</p>
      <div class="form-actions">
        <button
          ref="cancelar"
          type="button"
          class="btn"
          @click="emit('cancelar')"
        >
          Cancelar</button
        ><button class="btn danger" type="submit">
          <AppIcon nome="baixo" />{{ acao.botao }}
        </button>
      </div>
    </form>
  </dialog>
</template>
