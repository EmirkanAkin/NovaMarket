/** Giriş sonrası yalnız site içi bir adrese dönülür. */
export function nextPath(params) {
  const next = params.get("next") ?? "/";
  return /^\/(?![/\\])/.test(next) ? next : "/";
}
