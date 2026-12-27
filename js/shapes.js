// The flat pictures the points can form. Each is a list of (x, y, part, -) for
// every point; `part` picks its colour and how it moves (scene.js § palette).
// The turtle has a file of her own, and uses the 4th number (turtle.js).
import { makeWeb, onTopic } from "./web.js";
import { PART, code, sample } from "./sample.js";
import { turtlePoints } from "./turtle.js";

export { PART };
const heroPaper = (n) => sample(n, 420, 420, (g) => {
  const bar = (part, x, y, w, h) => { g.fillStyle = code(part); g.fillRect(x, y, w, h); };
  g.strokeStyle = code(PART.INK); g.lineWidth = 4; g.strokeRect(50, 12, 320, 396);
  bar(PART.BLUE, 74, 38, 150, 12); bar(PART.INK, 300, 38, 46, 12);
  for (let i = 0; i < 7; i++) bar(PART.INK, 74, 78 + i * 15, i === 6 ? 150 : 272, 5);
  for (let q = 0; q < 4; q++) {
    const y = 214 + q * 46;
    g.lineWidth = 3; g.strokeStyle = code(q === 1 ? PART.GOLD : PART.INK);
    g.beginPath(); g.arc(88, y, 11, 0, 7); g.stroke();
    if (q === 1) { g.fillStyle = code(PART.GOLD); g.beginPath(); g.arc(88, y, 6, 0, 7); g.fill(); }
    bar(q === 1 ? PART.GOLD : PART.INK, 114, y - 3, [170, 212, 140, 190][q], 6);
  }
});

const heroWeb = (n) => sample(n, 560, 420, (g) => {
  const web = makeWeb(), at = (p) => [20 + p.x * 520, 20 + p.y * 380];
  g.strokeStyle = code(PART.INK); g.lineWidth = 1.6; g.beginPath();
  web.pages.forEach((p) => [...p.links].slice(0, 3).forEach((j) => { g.moveTo(...at(p)); g.lineTo(...at(web.pages[j])); }));
  g.stroke();
  web.pages.forEach((p, i) => { g.fillStyle = code(onTopic(web, i, 0) ? PART.GOLD : PART.INK); g.beginPath(); g.arc(...at(p), 6, 0, 7); g.fill(); });
});

const heroCoins = (n) => sample(n, 460, 420, (g) => {
  const coin = (x, y) => {
    g.fillStyle = code(PART.GOLD); g.beginPath(); g.arc(x, y, 34, 0, 7); g.fill();
    g.globalCompositeOperation = "destination-out"; g.lineWidth = 3; g.beginPath(); g.arc(x, y, 27, 0, 7); g.stroke();
    g.font = "700 38px Georgia,serif"; g.textAlign = "center"; g.textBaseline = "middle"; g.fillStyle = "#000"; g.fillText("$", x, y + 2);
    g.globalCompositeOperation = "source-over";
  };
  for (let row = 0; row < 5; row++) for (let i = 0; i < 5 - row; i++) coin(230 + (i - (4 - row) / 2) * 73, 374 - row * 64);
});

/** The whole sea, evenly spread, with the turtle in it. */
const seaPoints = (n, small) => {
  const share = small ? 0.36 : 0.24, hers = Uint8Array.from({ length: n }, () => Math.random() < share), turtle = turtlePoints(hers.reduce((a, b) => a + b, 0));
  const out = new Float32Array(n * 4);
  // Hers are dealt in order: however many points are drawn, they stay evenly spaced.
  for (let i = 0, k = 0; i < n; i++) out.set(hers[i] ? turtle.subarray(k, (k += 4)) : [(i * 0.7548776662) % 1, (i * 0.569840291) % 1, PART.SEA, 0], i * 4);
  return out;
};

/** Points over rectangles and rings measured from the page itself, so that
 *  they land on the real thing. Coordinates are 0 to 1 within `box`. */
export function fromLayout(n, box, bars, rings = []) {
  const items = [
    ...bars.map((b) => ({ ...b, size: b.w * b.h })),
    ...rings.map((r) => ({ ...r, size: Math.PI * r.r * r.r * 7 })),
  ];
  let total = 0;
  const ends = items.map((it) => (total += it.size)), out = new Float32Array(n * 4);
  for (let k = 0; k < n && total; k++) {
    const pick = Math.random() * total, it = items[ends.findIndex((e) => e >= pick)];
    let x, y;
    if (it.r) { const a = Math.random() * 6.2832, d = it.r * Math.sqrt(Math.random()); x = it.x + Math.cos(a) * d; y = it.y + Math.sin(a) * d; }
    else { x = it.x + Math.random() * it.w; y = it.y + Math.random() * it.h; }
    out.set([x / box.width, y / box.height, it.part, 0], k * 4);
  }
  return out;
}

/** A heading as it is set on the page, line for line, for the points to spell. */
export function fromWords(n, el) {
  const box = el.getBoundingClientRect(), css = getComputedStyle(el), k = Math.min(2, 1800 / box.width), range = document.createRange(), node = el.firstChild, lines = [];
  for (let i = 0; i < node.length; i++) {
    range.setStart(node, i); range.setEnd(node, i + 1);
    const r = range.getBoundingClientRect();
    if (!r.width) continue;
    if (!lines.length || r.top > lines.at(-1).top + r.height / 2) lines.push({ top: r.top, mid: r.top + r.height / 2, left: r.left, text: "" });
    lines.at(-1).text += node.data[i];
  }
  return { box, data: sample(n, Math.round(box.width * k), Math.round(box.height * k), (g) => {
    g.scale(k, k); g.fillStyle = code(PART.NAME); g.textBaseline = "alphabetic"; g.font = `${css.fontWeight} ${css.fontSize} ${css.fontFamily}`; g.letterSpacing = css.letterSpacing;
    const m = g.measureText("x"), drop = (m.fontBoundingBoxAscent - m.fontBoundingBoxDescent) / 2;
    for (const l of lines) g.fillText(l.text, l.left - box.left, l.mid - box.top + drop);
  }) };
}

/** The outline of a box as four thin bars, stopping short of its round corners. */
export const outline = (w, h, part, t, round) => [
  { x: round, y: 2, w: w - round * 2, h: t, part }, { x: round, y: h - t - 2, w: w - round * 2, h: t, part },
  { x: 2, y: round, w: t, h: h - round * 2, part }, { x: w - t - 2, y: round, w: t, h: h - round * 2, part },
];

export const SHAPES = { paper: heroPaper, web: heroWeb, coins: heroCoins, turtle: turtlePoints, sea: seaPoints };
