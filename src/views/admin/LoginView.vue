<script setup>
import { ref, onMounted } from "vue";
import { useRoute, useRouter } from "vue-router";
import { authService } from "../../services/auth";
import { loginDestination } from "../../services/navigation";
import BrandMark from "../../components/BrandMark.vue";
import AppIcon from "../../components/AppIcon.vue";
const email = ref(""),
  password = ref(""),
  show = ref(false),
  error = ref(""),
  busy = ref(false),
  emailInput = ref(null),
  router = useRouter(),
  route = useRoute();
onMounted(() => emailInput.value?.focus());
async function submit() {
  busy.value = true;
  error.value = "";
  try {
    const user = await authService.login(email.value, password.value);
    await router.replace(loginDestination(route.query.redirect, user));
  } catch (e) {
    error.value = e.message;
  } finally {
    busy.value = false;
  }
}
</script>
<template>
  <main id="conteudo" class="login-page">
    <section class="login-art">
      <p class="eyebrow">POR TRÁS DE CADA ESCOLHA</p>
      <h1>Um bom catálogo<br />começa com<br /><em>bons detalhes.</em></h1>
      <div class="login-objects">
        <img
          src="/imagens/luminaria.svg"
          alt=""
          width="460"
          height="480"
        /><span class="login-stamp mono"
          >SELECIONAR<br />ORGANIZAR<br />PUBLICAR ↗</span
        >
      </div>
      <p>O espaço de quem cuida da seleção.</p>
    </section>
    <section class="login-form-section">
      <p class="mono login-brand-name">CATÁLOGO DE PRODUTOS</p>
      <div class="login-form-wrap">
        <BrandMark />
        <p class="eyebrow">ACESSE SEU CATÁLOGO</p>
        <h2>Bom ter você por aqui.</h2>
        <p>Informe seu e-mail e senha para continuar.</p>
        <form @submit.prevent="submit">
          <label class="field"
            >E-mail<input
              ref="emailInput"
              v-model="email"
              type="email"
              autocomplete="username"
              placeholder="seu@email.com"
              required
              autofocus /></label
          ><label class="field"
            >Senha
            <div class="password-field">
              <input
                v-model="password"
                :type="show ? 'text' : 'password'"
                autocomplete="current-password"
                required
                placeholder="Sua senha"
              /><button
                type="button"
                class="text-button"
                :aria-pressed="show"
                @click="show = !show"
              >
                {{ show ? "Ocultar" : "Mostrar" }}
              </button>
            </div></label
          >
          <p v-if="error" class="form-error" role="alert">{{ error }}</p>
          <button class="btn primary" :disabled="busy">
            {{ busy ? "Entrando…" : "Entrar" }}<AppIcon nome="seta" />
          </button>
        </form>
        <details class="demo-access" open>
          <summary>Acesso de demonstração</summary>
          <p>
            <strong>Administrador</strong><br />
            E-mail: <strong>admin@teste.com</strong><br />Senha:
            <strong class="mono">123456</strong>
          </p>
          <p>
            <strong>Cliente</strong><br />
            E-mail: <strong>cliente@teste.com</strong><br />Senha:
            <strong class="mono">123456</strong>
          </p>
          <small
            >Administrador gerencia produtos. Cliente navega e monta seu
            orçamento. Ao atualizar ou reabrir a aplicação, faça login
            novamente.</small
          >
        </details>
      </div>
      <span class="mono login-footer">CATÁLOGO DE PRODUTOS / GESTÃO</span>
    </section>
  </main>
</template>
