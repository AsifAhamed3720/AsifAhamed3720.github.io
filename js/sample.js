// Turning a drawing into points: what each point belongs to, and where it goes.
export const PART = { INK: 0, GOLD: 1, SEA: 2, SHELL: 3, SKIN: 4, FRONT_L: 5, FRONT_R: 6, BACK_L: 7, BACK_R: 8, BLUE: 9, PLUM: 10, KHAKI: 11, NAME: 12 };
/** A part as a colour. `plate` numbers a piece of it, for a drawing that needs that. */
export const code = (part, plate = 0) => `rgb(${part * 20 + 10},${plate},0)`;

/** Draw something with fills from code(part); get points spread over it. The 4th
 *  number is what the drawing put in green and blue. `even` spaces the points
 *  out, so that fine detail survives with few of them. */
export function sample(n, w, h, draw, even) {
  const c = document.createElement("canvas");
  c.width = w; c.height = h;
  const g = c.getContext("2d", { willReadFrequently: true });
  draw(g);
  const px = g.getImageData(0, 0, w, h).data, on = [];
  const drawn = (i) => px[i * 4 + 3] > 250 && px[i * 4] % 20 === 10;   // blended edges are skipped
  if (!even) for (let i = 0; i < w * h; i++) if (drawn(i)) on.push(i);
  let step = 0;
  const next = () => { for (;;) { step++; const i = Math.floor(((step * 0.7548776662) % 1) * w) + Math.floor(((step * 0.569840291) % 1) * h) * w; if (drawn(i)) return i; } };
  const out = new Float32Array(n * 4);
  for (let k = 0; k < n; k++) {
    const i = even ? next() : on[Math.floor(Math.random() * on.length)];
    out.set([((i % w) + Math.random()) / w, (Math.floor(i / w) + Math.random()) / h, (px[i * 4] - 10) / 20, px[i * 4 + 1] * 256 + px[i * 4 + 2]], k * 4);
  }
  return out;
}
