// One layer of the scan at a time: the outline points my code took from the CT,
// and the finished surface cut at the same height. The points are loaded only
// when this comes near, since most of the page doesn't need them.
import { css } from "./theme.js";

const $ = (s) => document.querySelector(s);
const WINDOW = 26;                                    // mm across the close-up

export function createLayers() {
  const canvas = $("#layer-view"), slider = $("#layer"), out = $("#layer-out"), box = $("#layers");
  let data = null, mesh = null, loading = null, drawn = "", close = null, touched = false;

  async function load() {
    const [{ CELL, LAYER, ORIGIN, COUNTS, POINTS }, heavy] = await Promise.all([import("./ct-layers.js"), import("./mesh.js")]);
    mesh = heavy;
    const b = Uint8Array.from(atob(POINTS), (c) => c.charCodeAt(0)), starts = [0];
    COUNTS.forEach((n) => starts.push(starts.at(-1) + n));
    data = {
      layers: COUNTS.length, cell: LAYER,
      height: (k) => ORIGIN[2] + LAYER * k + CELL / 2,  // mm above the vessel's lowest point
      points(k) {
        const list = [];
        for (let i = starts[k] * 3; i < starts[k + 1] * 3; i += 3) list.push([ORIGIN[0] + (b[i] | (b[i + 2] & 1) << 8) * CELL, ORIGIN[1] + (b[i + 1] | (b[i + 2] >> 1 & 1) << 8) * CELL]);
        return list;
      },
    };
    slider.max = COUNTS.length - 1;
  }

  /** Where the surface crosses a height: line pieces, in mm. */
  function cut(height) {
    const { pos, index } = mesh.loadMesh(), z = (height - mesh.SIZE[2] / 2) / mesh.LONG, lines = [];
    for (let i = 0; i < index.length; i += 3) {
      const t = [index[i] * 3, index[i + 1] * 3, index[i + 2] * 3], up = t.map((v) => pos[v + 2] > z);
      if (up[0] === up[1] && up[1] === up[2]) continue;
      for (let k = 0; k < 3; k++) {
        const a = t[k], c = t[(k + 1) % 3];
        if (up[k] === up[(k + 1) % 3]) continue;
        const f = (z - pos[a + 2]) / (pos[c + 2] - pos[a + 2]);
        lines.push([0, 1].map((d) => (pos[a + d] + (pos[c + d] - pos[a + d]) * f) * mesh.LONG + mesh.SIZE[d] / 2));
      }
    }
    return lines;                                     // two ends after two ends
  }

  /** The close-up follows the part of the layer with the most in it. */
  function busiest(points) {
    let best = null, most = 0;
    for (const at of [close, ...points.filter((_, i) => i % 9 === 0)]) {
      if (!at) continue;
      let n = 0;
      for (const p of points) if (Math.abs(p[0] - at[0]) < WINDOW / 2 && Math.abs(p[1] - at[1]) < WINDOW / 2) n++;
      if (at === close) n *= 1.35;                    // and doesn't jump about for a few more
      if (n > most) { most = n; best = at; }
    }
    if (!best) return [mesh.SIZE[0] / 2, mesh.SIZE[1] / 2];
    const near = points.filter((p) => Math.abs(p[0] - best[0]) < WINDOW / 2 && Math.abs(p[1] - best[1]) < WINDOW / 2);
    return [0, 1].map((d) => near.reduce((t, p) => t + p[d], 0) / near.length);
  }

  function draw() {
    const w = canvas.clientWidth, h = canvas.clientHeight, dpr = Math.min(devicePixelRatio || 1, 2), k = +slider.value;
    const key = [k, w, h, css("--gold"), !!data].join();
    if (!data || !w || key === drawn) return;
    drawn = key;
    canvas.width = Math.round(w * dpr); canvas.height = Math.round(h * dpr);
    const g = canvas.getContext("2d"), points = data.points(k), lines = cut(data.height(k));
    close = busiest(points);
    out.textContent = `Layer ${k + 1} of ${data.layers}`;
    const panel = (x0, size, scale, cx, cy, line) => {
      g.save(); g.setTransform(dpr, 0, 0, dpr, 0, 0);
      g.beginPath(); g.rect(x0, 0, size, h); g.clip();
      g.fillStyle = css("--layer"); g.fillRect(x0, 0, size, h);
      const X = (x) => x0 + size / 2 + (x - cx) * scale, Y = (y) => h / 2 - (y - cy) * scale, s = Math.max(1.4, data.cell * scale * 0.72);
      g.fillStyle = css("--layer-dot");
      for (const [x, y] of points) g.fillRect(X(x) - s / 2, Y(y) - s / 2, s, s);
      g.strokeStyle = css("--gold"); g.lineWidth = line; g.lineCap = "round"; g.beginPath();
      for (let i = 0; i < lines.length; i += 2) { g.moveTo(X(lines[i][0]), Y(lines[i][1])); g.lineTo(X(lines[i + 1][0]), Y(lines[i + 1][1])); }
      g.stroke();
      if (scale < 5) { g.strokeStyle = css("--soft"); g.lineWidth = 1; g.strokeRect(X(close[0] - WINDOW / 2), Y(close[1] + WINDOW / 2), WINDOW * scale, WINDOW * scale); }
      g.restore();
    };
    const wide = w - h - 8;
    panel(0, wide, Math.min(wide / (mesh.SIZE[0] + 6), h / (mesh.SIZE[1] + 6)), mesh.SIZE[0] / 2, mesh.SIZE[1] / 2, 1);
    panel(wide + 8, h, h / WINDOW, ...close, 2);
  }

  slider.addEventListener("input", () => { touched = true; draw(); });

  return {
    box,
    /** The chosen height in the scene's units; far away while nobody has chosen. */
    get cut() { return touched && data ? (data.height(+slider.value) - mesh.SIZE[2] / 2) / mesh.LONG : 9; },
    tick() {
      if (!data) { loading ??= load().catch(() => { box.hidden = true; }); return; }
      draw();
    },
  };
}
