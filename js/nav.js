// The menu's underline is made of the page's own points. They lie as dust along
// the whole menu on the first screen, gather under the project you are in, and
// stream across to the next one, or to the word you point at.
import { isLight } from "./theme.js";

const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
const nav = document.querySelector("header nav"), canvas = nav.querySelector("canvas"), links = [...nav.querySelectorAll("a")], inMenu = [...document.querySelectorAll("#menu li li a")];
const places = links.map((a) => document.querySelector(a.hash).closest("section, #story"));
const TALL = 22, GRAINS = Array.from({ length: 110 }, (_, i) => ({ u: (i + Math.random()) / 110, v: Math.random() ** 3 * (Math.random() < 0.5 ? -1 : 1), pace: 4 + Math.random() * 9, r: 0.6 + Math.random() * 0.65, x: null, y: 0 }));

let here = -2, hover = -1, wide = 0, spots = [], colours = [], running = false, last = 0, theme = "";
function measure() {
  const box = nav.getBoundingClientRect(), dpr = Math.min(devicePixelRatio || 1, 2);
  wide = nav.clientWidth;
  // Widths from the layout, so the menu's own slide doesn't come into it.
  spots = links.map((a) => { const r = a.getBoundingClientRect(); return [r.left - box.left, r.width]; });
  colours = places.map((p) => getComputedStyle(p).getPropertyValue("--accent").trim() || getComputedStyle(p).getPropertyValue("--violet").trim());
  document.documentElement.style.setProperty("--slide", `${nav.previousElementSibling.offsetWidth ? nav.offsetLeft - nav.previousElementSibling.offsetLeft : 0}px`);
  canvas.width = Math.round(wide * dpr); canvas.height = Math.round(TALL * dpr);
  canvas.getContext("2d").setTransform(dpr, 0, 0, dpr, 0, 0);
  theme = isLight();
}

function draw(time) {
  const dt = Math.min(0.05, (time - last) / 1000 || 0.016), g = canvas.getContext("2d"), at = hover >= 0 ? hover : here;
  last = time;
  const [left, width] = at < 0 ? [0, wide] : spots[at];
  let moving = false;
  g.clearRect(0, 0, wide, TALL);
  g.fillStyle = at < 0 ? getComputedStyle(nav).color : colours[at];
  for (const p of GRAINS) {
    const x = left + p.u * width, y = TALL / 2 + p.v * (at < 0 ? 1.6 : 2.2), far = Math.abs(x - (p.x ?? x));
    if (p.x === null || still) { p.x = x; p.y = y; }
    p.x += (x - p.x) * (1 - Math.exp(-dt * p.pace));
    // On the way it leaves the line a little, each to its own side.
    p.y += (y + p.v * Math.min(8, far * 0.12) - p.y) * (1 - Math.exp(-dt * 9));
    if (far > 0.3 || Math.abs(y - p.y) > 0.3) moving = true;
    g.globalAlpha = at < 0 ? 0.6 : 1;
    g.beginPath(); g.arc(p.x, p.y, p.r, 0, 6.3); g.fill();
  }
  running = moving;
  if (moving) requestAnimationFrame(draw);
}
const wake = () => { if (!running && spots.length) { running = true; last = performance.now(); requestAnimationFrame(draw); } };

/** Which project the middle of the screen is in; none on the first screen, nor past the skills. */
export function follow() {
  const line = innerHeight * 0.55, end = document.querySelector("#timeline").getBoundingClientRect().top < line;
  const now = end ? -1 : places.findLastIndex((p) => p.getBoundingClientRect().top < line);
  if (theme !== isLight()) { measure(); wake(); }
  if (now === here) return;
  here = now;
  for (const a of [...links, ...inMenu]) a.hash === links[here]?.hash ? a.setAttribute("aria-current", "true") : a.removeAttribute("aria-current");
  wake();
}

for (const [i, a] of links.entries()) {
  for (const on of ["pointerenter", "focus"]) a.addEventListener(on, (e) => { if (e.pointerType !== "touch") { hover = i; wake(); } });
  for (const off of ["pointerleave", "blur"]) a.addEventListener(off, () => { hover = -1; wake(); });
}
new ResizeObserver(() => { measure(); wake(); }).observe(nav);
document.fonts?.ready.then(() => { measure(); wake(); });
measure();
