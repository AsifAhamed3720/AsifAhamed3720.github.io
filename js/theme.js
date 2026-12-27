// Dark or light. The choice is made in index.html before the first paint, kept
// under the same key as the live portfolio, and read here by everything drawn
// on a canvas, which can't use CSS colours by itself.
const root = document.documentElement;
const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
let seen = {};

export const isLight = () => root.dataset.theme === "light";

/** A CSS colour variable's value now, e.g. css("--route"). */
export function css(name) {
  return (seen[name] ??= getComputedStyle(root).getPropertyValue(name).trim());
}
new MutationObserver(() => { seen = {}; label(); }).observe(root, { attributes: true, attributeFilter: ["data-theme"] });

const button = document.getElementById("theme");
const label = () => button.setAttribute("aria-label", isLight() ? "Switch to dark theme" : "Switch to light theme");
label();

button.addEventListener("click", () => {
  const next = isLight() ? "dark" : "light";
  const apply = () => { root.dataset.theme = next; seen = {}; try { localStorage.setItem("theme", next); } catch { /* not kept */ } };
  if (!document.startViewTransition || still) return apply();
  // As on the live site: the new theme spreads from the button as a circle.
  const r = button.getBoundingClientRect(), x = r.left + r.width / 2, y = r.top + r.height / 2;
  const far = Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y));
  root.classList.add("switching");
  const change = document.startViewTransition(apply);
  change.ready.then(() => root.animate({ clipPath: [`circle(0 at ${x}px ${y}px)`, `circle(${far}px at ${x}px ${y}px)`] },
    { duration: 700, easing: "cubic-bezier(.7,0,.2,1)", pseudoElement: "::view-transition-new(root)" })).catch(() => {});
  change.finished.finally(() => root.classList.remove("switching"));
});
