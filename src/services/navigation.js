// Somente a tela de login pode ser aberta sem sessão.
export function accessRedirect(to, user) {
  if (to.name === "login") return true;
  if (!user) return { name: "login", query: { redirect: to.fullPath } };
  const isAdminPage =
    to.meta?.area === "admin" || to.name?.startsWith("admin-");
  return isAdminPage && user.perfil !== "admin" ? { name: "home" } : true;
}

export function loginDestination(value, user) {
  const fallback = user?.perfil === "admin" ? "/admin" : "/inicio";
  if (
    typeof value !== "string" ||
    !value.startsWith("/") ||
    value.startsWith("//") ||
    value.includes("\\")
  )
    return fallback;
  const pathname = value.split(/[?#]/)[0];
  if (["/", "/login", "/admin/login"].includes(pathname)) return fallback;
  const adminPath =
    /^\/(admin(?:\/|$)|visao-geral(?:\/|$)|produtos\/(novo(?:\/|$)|[^/]+\/editar(?:\/|$)))/.test(
      pathname,
    );
  return adminPath && user?.perfil !== "admin" ? "/inicio" : value;
}
