import test from "node:test";
import assert from "node:assert/strict";
import {
  accessRedirect,
  loginDestination,
} from "../src/services/navigation.js";

test("sem sessão todas as páginas exigem login e preservam a URL solicitada", () => {
  for (const [name, fullPath] of [
    ["home", "/inicio"],
    ["catalogo", "/catalogo?categoria=tecnologia"],
    ["produto", "/produtos/1"],
    ["interesses", "/interesses"],
    ["admin-dashboard", "/admin"],
    ["admin-product-edit", "/admin/produtos/1/editar"],
    ["admin-categories", "/admin/categorias"],
  ]) {
    assert.deepEqual(accessRedirect({ name, fullPath }, null), {
      name: "login",
      query: { redirect: fullPath },
    });
  }
  assert.equal(
    accessRedirect({ name: "login", fullPath: "/login" }, null),
    true,
  );
});
test("sessão permite navegação e saída volta a bloquear os mesmos destinos", () => {
  const route = { name: "catalogo", fullPath: "/catalogo" };
  assert.equal(accessRedirect(route, { nome: "Administrador" }), true);
  assert.notEqual(accessRedirect(route, null), true);
});
test("login retorna à vitrine, detalhes ou admin e rejeita redirecionamento externo e ciclo de login", () => {
  const admin = { perfil: "admin" };
  for (const path of [
    "/inicio",
    "/catalogo?categoria=tecnologia",
    "/produtos/1",
    "/interesses",
    "/admin/produtos",
  ])
    assert.equal(loginDestination(path, admin), path);
  for (const path of [
    undefined,
    "https://outro.site",
    "//outro.site",
    "/\\outro.site",
    "/login",
    "/login?redirect=/",
    "/admin/login",
  ])
    assert.equal(loginDestination(path, admin), "/admin");
});

test("cliente acessa a vitrine mas não abre nenhuma página administrativa", () => {
  const cliente = { perfil: "cliente" };
  assert.equal(
    accessRedirect({ name: "home", fullPath: "/inicio" }, cliente),
    true,
  );
  assert.equal(
    accessRedirect({ name: "interesses", fullPath: "/interesses" }, cliente),
    true,
  );
  for (const name of [
    "admin-dashboard",
    "admin-products",
    "admin-product-new",
    "admin-product-edit",
    "admin-categories",
  ]) {
    const route = { name, fullPath: "/admin", meta: { area: "admin" } };
    assert.deepEqual(accessRedirect(route, cliente), { name: "home" });
    assert.equal(accessRedirect(route, { perfil: "admin" }), true);
  }
});

test("cada perfil tem seu destino inicial e um cliente não herda destino de gestão", () => {
  assert.equal(loginDestination(undefined, { perfil: "admin" }), "/admin");
  assert.equal(loginDestination(undefined, { perfil: "cliente" }), "/inicio");
  for (const path of [
    "/admin",
    "/admin/produtos/novo",
    "/produtos/1/editar",
    "/visao-geral",
    "/produtos/novo",
  ])
    assert.equal(loginDestination(path, { perfil: "cliente" }), "/inicio");
  assert.equal(
    loginDestination("/produtos/1", { perfil: "cliente" }),
    "/produtos/1",
  );
});
