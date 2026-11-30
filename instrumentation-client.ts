export function onRouterTransitionStart(href: string) {
  window.dispatchEvent(new CustomEvent("trustcheck:navigate", {
    detail: new URL(href, location.href).pathname,
  }));
}
