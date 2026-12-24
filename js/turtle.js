// The sea turtle: how she is built. In her own axes x is ahead, y is to her
// right and z is up, and she is about 2 units long. The shell is stiff. Each
// flipper is a chain of joints, and its points are kept as (how far along, how
// far across), so that it can bend and twist. What she does with it is swim.js.
import { PART, code, sample } from "./sample.js";

const clamp = (x, a, b) => Math.min(b, Math.max(a, x)), RAD = Math.PI / 180;
/** A smooth line through rows of [at, ...values]. */
const through = (rows) => {
  const keys = [rows[0], ...rows, rows.at(-1)];
  return (x) => {
    let i = 1; while (i < keys.length - 3 && keys[i + 1][0] <= x) i++;
    const [a, b, c, d] = keys.slice(i - 1, i + 3), wide = c[0] - b[0], f = clamp((x - b[0]) / wide, 0, 1);
    return b.slice(1).map((v, j) => {
      const to = c[j + 1], s = ((to - a[j + 1]) / (c[0] - a[0])) * wide, e = ((d[j + 1] - v) / (d[0] - b[0])) * wide;
      return v + f * (s + f * (3 * (to - v) - 2 * s - e + f * (2 * (v - to) + s + e)));
    });
  };
};
/** An outline from its two edges, there along one and back along the other. */
const between = (from, to, near, far, n = 26) => {
  const at = Array.from({ length: n + 1 }, (_, i) => from + (to - from) * (1 - (1 - i / n) ** 1.6));   // finer at the tip
  return [...at.map((x) => [x, near(x)]), ...at.reverse().map((x) => [x, far(x)])];
};

// ── The shell ────────────────────────────────────────────────────────────────
// Blunt in front, widest ahead of the middle, drawn out to a soft point behind.
const MID = -0.12, LONG = 0.86, WIDE = 0.6;
const halfAt = (x) => { const t = clamp((x - MID) / LONG, -1, 1); return (WIDE / 1.0275) * (1 - t) ** 0.42 * (1 + t) ** 0.66; };
const EDGE = Array.from({ length: 241 }, (_, i) => {   // the right edge, front to back, and the line inside its border
  const x = MID + LONG * Math.cos((i / 240) * Math.PI), y = halfAt(x);
  return [x - 0.05 * Math.exp(-((y / 0.17) ** 2)) * (x > 0), y];   // a shallow notch for the neck
});
const lengths = EDGE.reduce((sum, p, i) => [...sum, i ? sum[i - 1] + Math.hypot(p[0] - EDGE[i - 1][0], p[1] - EDGE[i - 1][1]) : 0], []);
const RING = EDGE.map((p, i) => {
  const a = EDGE[Math.max(0, i - 3)], b = EDGE[Math.min(240, i + 3)], long = Math.hypot(b[0] - a[0], b[1] - a[1]), deep = 0.07 + 0.035 * (i / 240);
  return i === 240 ? [p[0] + deep * 1.3, 0] : [p[0] + ((b[1] - a[1]) / long) * -deep, Math.max(0, p[1] + ((b[0] - a[0]) / long) * deep)];
});
/** The dome: how high it stands (0 to 1), and which way it leans. */
const over = (x, y) => [(x - MID) / LONG, clamp(y / Math.max(0.05, halfAt(x)), -1, 1)];
const rise = (x, y) => { const [t, v] = over(x, y); return (1 - v * v) * (1 - 0.7 * t * t); };
const leanAt = (x, y) => { const [t, v] = over(x, y); return [0.42 * t, 0.72 * v]; };
const edgeAt = (share) => { const i = lengths.findIndex((l) => l >= share * lengths[240]); return i < 0 ? 240 : i; };
const ringAt = (x) => RING.findIndex((p, i) => i > 8 && p[0] <= x);

// Five plates down the back and four pairs beside them, staggered like bricks,
// with a border of small ones. The sides are not quite each other's mirror.
const spine = (side) => [[0.635, 0.185], [0.39, 0.12], [0.225, 0.215], [0.055, 0.12], [-0.115, 0.205], [-0.28, 0.105], [-0.435, 0.17], [-0.575, 0.08], [-0.7, 0.125]]
  .map(([x, y], i) => [x + 0.011 * Math.sin(i * 7.3 + side * 2), side * y * (1 + 0.05 * Math.sin(i * 3.1 + side))]);
const RIBS = [0.62, 0.26, -0.13, -0.485, -0.76], NAPE = 0.06;
export const PLATES = (() => {
  const list = [], add = (row, line) => {
    const mid = [0, 1].map((k) => line.reduce((s, p) => s + p[k], 0) / line.length);
    list.push({ row, line, mid, far: Math.max(...line.map((p) => Math.hypot(p[0] - mid[0], p[1] - mid[1]))), odd: (Math.sin(list.length * 12.9898) * 43758.5453) % 1 });
  };
  const [l, r] = [spine(-1), spine(1)], flip = (side) => ([x, y]) => [x, y * side];
  const inside = (from, to) => RING.slice(from, to + 1).filter((_, k, all) => k % 6 === 0 || k === all.length - 1), last = inside(ringAt(RIBS[4]), 240);
  for (let i = 0; i < 4; i++) add("back", [...r.slice(i * 2 - (i > 0), i * 2 + 2), ...l.slice(i * 2 - (i > 0), i * 2 + 2).reverse()]);
  add("back", [...r.slice(7), ...last, ...last.map(flip(-1)).reverse(), ...l.slice(7).reverse()]);
  for (const [side, s] of [[-1, l], [1, r]]) {
    for (let i = 0; i < 4; i++) add("side", [s[i * 2], s[i * 2 + 1], s[i * 2 + 2], ...inside(ringAt(RIBS[i]), ringAt(RIBS[i + 1])).reverse().map(flip(side))]);
    for (let i = 0; i < 12; i++) {
      const a = edgeAt(NAPE + ((1 - NAPE) * i) / 12), b = edgeAt(NAPE + ((1 - NAPE) * (i + 1)) / 12), out = 0.005 + 0.013 * (i > 7);
      const swell = EDGE.slice(a, b + 1).map((p, k, all) => { const up = out * Math.sin((k / (all.length - 1)) * Math.PI), d = Math.hypot(p[0] - MID, p[1]); return [p[0] + ((p[0] - MID) / d) * up, p[1] * (1 + up / d)]; });
      add("border", [...swell, ...RING.slice(a, b + 1).reverse()].filter((_, k, all) => k % 4 === 0 || k === all.length - 1 || k === b - a).map(flip(side)));
    }
  }
  const a = edgeAt(NAPE);
  add("border", [...EDGE.slice(0, a + 1), ...RING.slice(0, a + 1).reverse(), ...RING.slice(1, a + 1).map(flip(-1)), ...EDGE.slice(1, a + 1).reverse().map(flip(-1))]);
  return list;
})();

// ── Head, neck, tail and flippers ────────────────────────────────────────────
export const NOSE = 1.14;
const NECK = 0.68;                     // where the neck leaves the shell
const headHalf = through([[0.5, 0.24], [0.66, 0.2], [0.73, 0.135], [0.78, 0.104], [0.825, 0.117], [0.875, 0.148], [0.94, 0.165], [1, 0.158], [1.05, 0.128], [1.095, 0.084], [1.125, 0.042], [NOSE, 0]]);
const tailHalf = through([[-1.09, 0], [-1.05, 0.022], [-0.9, 0.055], [-0.8, 0.07]]);
const HEAD = between(0.5, NOSE, (x) => -headHalf(x)[0], (x) => headHalf(x)[0]), TAIL = between(-0.8, -1.09, (x) => -tailHalf(x)[0], (x) => tailHalf(x)[0]);
const BROW = [[1.11, 0, 1.01, 0, 0.985, 0.042, 0.93, 0.05, 0.915, 0], [1.01, 0, 0.985, -0.042, 0.93, -0.05, 0.915, 0, 0.83, 0], [0.985, 0.042, 1.02, 0.09], [0.985, -0.042, 1.02, -0.09], [0.93, 0.05, 0.94, 0.14], [0.93, -0.05, 0.94, -0.14], [0.93, 0.05, 0.86, 0.065, 0.83, 0, 0.86, -0.065, 0.93, -0.05], [0.86, 0.065, 0.855, 0.13], [0.86, -0.065, 0.855, -0.13]];   // seams between the head's scales
const EYES = [[1.01, 0.108], [1.01, -0.108]];
const one = (line) => (x) => line(x)[0];
const FRONT = { long: 0.96, bones: 0.45, line: between(0, 1, one(through([[0, 0.075], [0.14, 0.1], [0.3, 0.128], [0.5, 0.108], [0.72, 0.045], [0.9, -0.04], [0.97, -0.085], [1, -0.125]])), one(through([[0, -0.085], [0.2, -0.11], [0.45, -0.132], [0.7, -0.15], [0.88, -0.16], [0.96, -0.152], [1, -0.125]]))) };
const HIND = { long: 0.6, bones: 0.45, line: between(0, 1, one(through([[0, 0.06], [0.3, 0.085], [0.65, 0.115], [0.85, 0.095], [0.95, 0.05], [1, 0]])), one(through([[0, -0.06], [0.4, -0.085], [0.72, -0.108], [0.9, -0.08], [0.97, -0.04], [1, 0]]))) };
const LIMBS = [FRONT, FRONT, HIND, HIND], SIDES = [-1, 1, -1, 1];

// ── The points ───────────────────────────────────────────────────────────────
// The drawing they are picked from: the body in the middle, the flippers laid
// out flat above and below it.
const SHEET = 720, UNIT = 260, TRAYS = [[-0.48, -1.2], [-0.48, -0.86], [-0.65, 0.9], [0.15, 0.9]];
const trace = (g, line) => { g.beginPath(); for (const p of line) g.lineTo(p[0], p[1]); g.closePath(); };
function sheet(g) {
  const mid = SHEET / 2 / UNIT;
  g.scale(UNIT, UNIT); g.translate(mid, mid); g.lineJoin = g.lineCap = "round";
  g.fillStyle = code(PART.SKIN);
  for (const line of [HEAD, TAIL]) { trace(g, line); g.fill(); }
  // Seams go in blue, on top of what is there.
  g.globalCompositeOperation = "lighter"; g.strokeStyle = "rgb(0,0,255)"; g.lineWidth = 0.02;
  for (const l of BROW) { g.beginPath(); for (let i = 0; i < l.length; i += 2) g.lineTo(l[i], l[i + 1]); g.stroke(); }
  for (const [x, y] of EYES) { g.beginPath(); g.arc(x, y, 0.036, 0, 7); g.stroke(); }
  g.globalCompositeOperation = "destination-out";
  for (const [x, y] of EYES) { g.beginPath(); g.arc(x, y, 0.027, 0, 7); g.fill(); }
  trace(g, [...EDGE, ...EDGE.map(([x, y]) => [x, -y]).reverse()]); g.fill();
  g.globalCompositeOperation = "source-over";
  PLATES.forEach((p, i) => { g.fillStyle = code(PART.SHELL, i + 1); trace(g, p.line); g.fill(); });
  g.globalCompositeOperation = "destination-out"; for (const p of PLATES) { g.lineWidth = p.row === "border" ? 0.011 : 0.017; trace(g, p.line); g.stroke(); }
  g.globalCompositeOperation = "source-over";
  LIMBS.forEach((limb, i) => { g.fillStyle = code(PART.FRONT_L + i); trace(g, limb.line.map(([u, v]) => [TRAYS[i][0] + u * limb.long, TRAYS[i][1] + v])); g.fill(); });
}

/** How light a scale of a flipper is there: rows of plates with pale seams. */
function scales(u, v, long) {
  const row = Math.floor(v / 0.075 + 0.5), cell = (u * long) / (0.1 + 0.02 * Math.abs(row + 1)) + (row & 1) * 0.5, seam = Math.min(Math.abs(cell - Math.round(cell)) * 1.3, 0.5 - Math.abs(v / 0.075 - row));
  return seam < 0.14 ? 1 : 0.12 + 0.36 * Math.abs(Math.sin(Math.floor(cell + 0.5) * 7.7 + row * 3.1));
}
/** Streaks that fan out over a plate of the shell from near its back edge. */
function streaks({ mid, far, odd, row }, x, y) {
  const dx = x - mid[0] + far * 0.35, dy = y - mid[1] * (row === "side" ? 0.86 : 1), a = Math.atan2(dy, dx), d = Math.hypot(dx, dy) / far;
  return clamp(0.5 + 0.2 * odd + (row === "border" ? 0.16 * Math.sin(x * 60 + y * 60) : 0.46 * Math.sin(a * 11 + odd * 9 + 1.3 * Math.sin(a * 4 + odd * 5)) * Math.min(1, d * 1.3)) - 0.16 * Math.max(0, 0.5 - d), 0, 1);
}

/** Her points: x and y in her own axes, or along and across a flipper; the part;
 *  and packed in one number how light the drawing is there, which way the
 *  surface leans (two numbers) and how high it stands (64 steps each). */
export function turtlePoints(n) {
  const out = sample(n, SHEET, SHEET, sheet, true), mid = SHEET / 2 / UNIT;
  for (let i = 0; i < n * 4; i += 4) {
    let x = (out[i] * SHEET) / UNIT - mid, y = (out[i + 1] * SHEET) / UNIT - mid, tone, lean = [0, 0], high = 0;
    const part = out[i + 2], limb = part - PART.FRONT_L, plate = PLATES[(out[i + 3] >> 8) - 1], seam = (out[i + 3] & 255) / 255;
    if (limb >= 0) { x = (x - TRAYS[limb][0]) / LIMBS[limb].long; y -= TRAYS[limb][1]; tone = scales(x, y, LIMBS[limb].long); }
    else if (plate) {
      // The dome, and a slight swell of its own to every plate.
      const swell = plate.row === "border" ? 0.2 : 0.42;
      tone = streaks(plate, x, y); high = rise(x, y);
      lean = leanAt(x, y).map((v, k) => v + (swell * ([x, y][k] - plate.mid[k])) / plate.far);
    } else {
      const v = y / Math.max(0.03, (x > 0 ? headHalf(x) : tailHalf(x))[0]);
      tone = 0.2 + 0.1 * Math.sin(x * 40 + y * 31) + seam * 0.8; lean = [x > 1 ? (x - 1) * 4 : 0, 0.75 * v]; high = 0.12 + 0.3 * Math.max(0, 1 - v * v);
    }
    const pack = [tone, lean[0] * 0.5 + 0.5, lean[1] * 0.5 + 0.5, high].reduceRight((sum, c) => sum * 64 + Math.round(clamp(c, 0, 1) * 63), 0);
    out[i] = x; out[i + 1] = y; out[i + 3] = pack;
  }
  return out;
}

// ── The stroke ───────────────────────────────────────────────────────────────
// Joint angles through one beat, in degrees, worked out from the flipper paths
// of wild green turtles (van der Geest et al. 2022): when, upper arm back and
// up, blade back and up, blade twist. Down and back is quick and edge on; the
// long way home is slow and shows the flat of the blade.
const BEAT = [[0, -55, 43, -43, 59, -72], [0.05, -49, 28, -38, 45, -72], [0.1, -43, 13, -22, 19, -72], [0.14, -38, -5, -12, -13, -72], [0.19, -31, -27, -2, -44, -72], [0.24, -29, -30, 34, -59, -70], [0.29, -27, -32, 72, -48, -63], [0.33, -27, -28, 86, -29, -37], [0.38, -28, -23, 82, -21, -5], [0.43, -28, -16, 72, -25, 16], [0.48, -27, -9, 62, -31, 24], [0.57, -25, 4, 36, -31, 28], [0.67, -30, 24, 19, -17, 28], [0.76, -35, 40, 1, 18, 28], [0.86, -45, 57, -11, 46, 28], [0.9, -51, 54, -21, 54, 11], [0.95, -57, 50, -30, 60, -52]];
const shift = (row, by) => [row[0] + by, ...row.slice(1)];
const beat = through([shift(BEAT.at(-1), -1), ...BEAT, shift(BEAT[0], 1), shift(BEAT[1], 1)]);
const GLIDE = [-32, 8, 34, -9, 16];     // the same joints held out, for coasting
const STIR = [3, 6, -11, 8, -17];       // and how they give while she treads water

const toward = (back, up, side) => [-Math.sin(back * RAD) * Math.cos(up * RAD), side * Math.cos(back * RAD) * Math.cos(up * RAD), Math.sin(up * RAD)];
const along = (from, way, far) => from.map((v, k) => v + way[k] * far);
const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
/** a + b·u + c·u² through three values, at u = 0, `m` and 1. */
const bow = (p, q, r, m) => { const c = (q - p - m * (r - p)) / (m * m - m); return [p, r - p - c, c]; };

/** A flipper from its joints, as a curve down its middle and the way across it.
 *  Both the shader and the 2D drawing read it: 6 rows of 4, see `at` below. */
function chain(out, i, limb, side, root, joints, sun) {
  const spot = [root], wide = [], light = [];
  joints.forEach(([back, up, twist], k) => {
    const way = toward(back, up, side), flat = Math.hypot(way[0], way[1]), ahead = [(way[1] / flat) * side, (-way[0] / flat) * side, 0];
    const top = [-way[2] * (way[0] / flat), -way[2] * (way[1] / flat), flat], c = Math.cos(twist * RAD), s = Math.sin(twist * RAD);
    if (k) spot.push(along(spot[k - 1], way, limb.long * (k > 1 ? 1 - limb.bones : limb.bones)));
    wide.push(ahead.map((v, a) => v * c + top[a] * s)); light.push(dot(ahead.map((v, a) => top[a] * c - v * s), sun));
  });
  for (let a = 0; a < 3; a++) {
    bow(spot[0][a], spot[1][a], spot[2][a], limb.bones).forEach((v, k) => { out[(i * 6 + k) * 4 + a] = v; });
    bow(wide[0][a], wide[1][a], wide[2][a], limb.bones).forEach((v, k) => { out[(i * 6 + 3 + k) * 4 + a] = v; });
  }
  bow(light[0], light[1], light[2], limb.bones).forEach((v, k) => { out[(i * 6 + 3 + k) * 4 + 3] = v; });
}

const SUN = [-0.5, -0.6, 0.625];        // from the top left, as on the beach
/** Everything the shader needs to place her. `how`: { heading, size, roll, pitch, bend,
 *  neck, tail, time, front: [phase, strength, stir] and hind: [open, twist], left then right }. */
export function pose(how, to = { limbs: new Float32Array(96) }) {
  const [ch, sh, cr, sr, cp, sp] = [how.heading, how.roll, how.pitch].flatMap((a) => [Math.cos(a), Math.sin(a)]), s = how.size;
  // Her axes as they are on the screen: right, down and towards the viewer.
  const axes = [[ch * cp, sh * cp, sp], [-sh * cr + ch * sr * sp, ch * cr + sh * sr * sp, -sr * cp], [-sh * sr - ch * cr * sp, ch * sr - sh * cr * sp, cr * cp]];
  const sun = axes.map((a) => dot(a, SUN));
  how.front.forEach(([phase, strength, stir = 0], i) => {
    // The outer half of the blade comes a little after the inner half.
    const [now, late] = [phase, phase + 0.975].map((p) => { const b = beat(p % 1); return GLIDE.map((g, k) => g + (b[k] - g) * strength + stir * STIR[k]); });
    const reach = (back) => (back > 40 ? 40 + 22 * (1 - Math.exp((40 - back) / 22)) : back);   // the tip stays in sight beside the shell
    const elbow = along([0.485, 0.13 * SIDES[i], 0], toward(now[0], now[1], SIDES[i]), 0.22);
    elbow[1] += how.bend * 0.3;
    chain(to.limbs, i, FRONT, SIDES[i], elbow, [[reach(now[2]), now[3], now[4] * 0.25], [reach(now[2]), now[3], now[4] * 0.7], [reach(late[2]), late[3], late[4]]], sun);
  });
  how.hind.forEach(([open, twist], i) => chain(to.limbs, i + 2, HIND, SIDES[i], [-0.62, 0.2 * SIDES[i] + how.bend * 0.38, -0.03], [[52 - open * 0.6, -4, twist * 0.4], [52 - open * 0.6, -4, twist * 0.7], [68 - open * 1.1, -12, twist]], sun));
  to.body = axes.flatMap((a) => a.map((v) => v * s));
  to.neck = [Math.cos(how.neck), Math.sin(how.neck), how.bend, how.tail];
  to.sun = [...sun, how.time];
  return to;
}

// ── The same pose without WebGL ──────────────────────────────────────────────
const blend = (dark, light, k) => `rgb(${dark.map((v, i) => Math.round(v + (light[i] - v) * clamp(k, 0, 1)))})`;
const SKIN = [[30, 72, 64], [140, 208, 172]], HORN = [[92, 56, 18], [226, 172, 88]];
/** Draw her as filled shapes, from a pose, with the origin at her middle. */
export function drawTurtle(g, { limbs, body, neck, sun }) {
  const put = (x, y, z) => [0, 1].map((k) => body[k] * x + body[3 + k] * (y + neck[2] * x * x) + body[6 + k] * z);
  const fill = (line, colour) => { g.fillStyle = colour; trace(g, line); g.fill(); };
  LIMBS.forEach((limb, i) => {
    const row = (r, u) => [0, 1, 2, 3].map((k) => limbs[(i * 6 + r) * 4 + k] + u * (limbs[(i * 6 + r + 1) * 4 + k] + u * limbs[(i * 6 + r + 2) * 4 + k]));
    const at = ([u, v]) => { const p = row(0, u), a = row(3, u); return [0, 1].map((k) => [0, 1, 2].reduce((sum, b) => sum + body[b * 3 + k] * (p[b] + a[b] * v), 0)); };
    fill(limb.line.map(at), blend(...SKIN, row(3, 0.6)[3]));
  });
  const turned = ([x, y]) => { const k = clamp((x - NECK) / 0.2, 0, 1), c = 1 + (neck[0] - 1) * k, s = neck[1] * k, dx = x - NECK; return put(NECK + dx * c - y * s, dx * s + y * c, 0.05); };
  fill(HEAD.map(turned), blend(...SKIN, sun[2] * 0.95));
  for (const e of EYES) { g.fillStyle = "#10241f"; g.beginPath(); g.arc(...turned(e), Math.hypot(body[0], body[1]) * 0.026, 0, 7); g.fill(); }
  fill(TAIL.map(([x, y]) => put(x, y + neck[3] * (x + 0.8) ** 2, 0)), blend(...SKIN, 0.4));
  fill([...EDGE, ...EDGE.map(([x, y]) => [x, -y]).reverse()].filter((_, i) => i % 5 === 0).map(([x, y]) => put(x, y, 0)), "#3d270d");
  g.lineJoin = "round"; g.strokeStyle = "#3d270d"; g.lineWidth = Math.hypot(body[0], body[1]) * 0.022;
  for (const p of PLATES) {
    const lean = leanAt(...p.mid), high = (x, y) => rise(x, y) * 0.34;
    fill(p.line.map(([x, y]) => put(x, y, high(x, y))), blend(...HORN, dot([...lean, 1 - 0.5 * (lean[0] ** 2 + lean[1] ** 2)], sun) * 0.9 + p.odd * 0.12)); g.stroke();
  }
}
