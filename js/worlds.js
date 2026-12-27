// Every project has its own colours. The backdrop moves from one to the next as
// their sections pass, and --bg follows it, for the header and the text's halo.
import { isLight } from "./theme.js";

const $ = (s) => document.querySelector(s);
// Section, then for dark and for light: the ground, and the glow added to it (0 to 1).
const NIGHT = [[0.043, 0.039, 0.063], [0.105, 0.070, 0.200]], DAY = [[0.965, 0.961, 0.976], [-0.055, -0.080, -0.005]];
const WORLDS = [
  ["#top", NIGHT, DAY],
  ["#ssb", [[0.035, 0.070, 0.140], [0.040, 0.110, 0.230]], [[0.905, 0.935, 0.985], [-0.090, -0.050, 0.010]]],      // the platform's slate and blue
  ["#story", [[0.024, 0.024, 0.036], [0.075, 0.055, 0.150]], DAY],                                              // a dark reading room
  ["#race", [[0.090, 0.055, 0.028], [0.150, 0.085, 0.020]], [[0.985, 0.955, 0.890], [-0.030, -0.075, -0.160]]],     // lamplight, for what is worth reading
  ["#seatru", [[0.020, 0.075, 0.130], [0, 0, 0]], [[0.89, 0.96, 0.97], [0, 0, 0]]],                              // the water is drawn over this
  ["#balance", [[0.125, 0.040, 0.145], [0.150, 0.030, 0.160]], [[0.945, 0.925, 0.850], [-0.050, -0.070, -0.120]]],  // the app's own plum and khaki
  ["#path", NIGHT, DAY],
  ["#me", [[0.027, 0.024, 0.046], [0, 0, 0]], [[0.975, 0.970, 0.985], [0, 0, 0]]],                                // plain: the last light is the name's own (scene.js)
].map(([s, ...themes]) => [$(s), ...themes]);
const ramp = (x) => { const t = Math.min(1, Math.max(0, x)); return t * t * (3 - 2 * t); };

let said = "";
/** The colours where the page is now: { ground, glow }. */
export function world(lamp = 1) {
  const k = isLight() ? 2 : 1, now = [...WORLDS[0][k][0], ...WORLDS[0][k][1]];
  for (const [el, ...themes] of WORLDS.slice(1)) {
    const t = ramp((innerHeight * 0.8 - el.getBoundingClientRect().top) / (innerHeight * 0.6));
    if (!t) break;
    themes[k - 1].flat().forEach((v, i) => { now[i] += (v - now[i]) * t; });
  }
  // With the power out, the blue around the room goes too.
  const room = WORLDS[1][0].getBoundingClientRect(), near = (1 - lamp) * ramp((innerHeight * 0.8 - room.top) / (innerHeight * 0.6)) * ramp((room.bottom - innerHeight * 0.2) / (innerHeight * 0.6));
  if (near && !isLight()) now.forEach((v, i) => { now[i] = v * (1 - near * (i < 3 ? 0.62 : 0.9)); });
  const css = now.slice(0, 3).map((v) => Math.round(v * 255)).join(" ");
  if (css !== said) { said = css; const s = document.documentElement.style; s.setProperty("--bg", `rgb(${css})`); s.setProperty("--clear", `rgb(${css} / 0)`); }
  return { ground: now.slice(0, 3), glow: now.slice(3) };
}
// At once with the theme, so the change of theme never shows the old ground.
new MutationObserver(() => world()).observe(document.documentElement, { attributes: true, attributeFilter: ["data-theme"] });
