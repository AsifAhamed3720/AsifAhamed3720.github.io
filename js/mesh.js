// The vessel, unpacked once: the finished surface, and the scan points and
// directions the dissertation code measured, axes put right (vessel-scan.js).
import { SIZE, POSITIONS, INDICES } from "./vessel-data.js";
import { STEP, TO_SCAN, DIRECTIONS, BACKWARDS } from "./vessel-scan.js";

const bytes = (b64) => Uint8Array.from(atob(b64), (c) => c.charCodeAt(0));
const u16 = (b64) => new Uint16Array(bytes(b64).buffer), i8 = (b64) => new Int8Array(bytes(b64).buffer);

export const LONG = Math.hypot(...SIZE);          // mm to one unit of the scene
export { SIZE };

let ready;
export const loadMesh = () => (ready ??= unpack());

function unpack() {
  const q = u16(POSITIONS), index = u16(INDICES), n = q.length / 3;
  const pos = new Float32Array(n * 3), nor = new Float32Array(n * 3);
  for (let i = 0; i < pos.length; i++) pos[i] = ((q[i] / 65535 - 0.5) * SIZE[i % 3]) / LONG;
  for (let i = 0; i < index.length; i += 3) {
    const [a, b, c] = [index[i] * 3, index[i + 1] * 3, index[i + 2] * 3];
    const e = [0, 1, 2].map((k) => pos[b + k] - pos[a + k]), f = [0, 1, 2].map((k) => pos[c + k] - pos[a + k]);
    const x = [e[1] * f[2] - e[2] * f[1], e[2] * f[0] - e[0] * f[2], e[0] * f[1] - e[1] * f[0]];
    for (const v of [a, b, c]) for (let k = 0; k < 3; k++) nor[v + k] += x[k];
  }
  for (let i = 0; i < nor.length; i += 3) {
    const l = Math.hypot(nor[i], nor[i + 1], nor[i + 2]) || 1;
    for (let k = 0; k < 3; k++) nor[i + k] /= l;
  }
  // Where the scan's own outline is, for each vertex; and, for every fifth one,
  // the settled direction and whether plane fitting alone had it backwards.
  const step = i8(TO_SCAN), scan = pos.map((p, i) => p + (step[i] * STEP) / LONG);
  const direction = Float32Array.from(i8(DIRECTIONS), (v) => v / 127), bits = bytes(BACKWARDS);
  const backwards = (k) => (bits[k >> 3] >> (7 - (k & 7))) & 1;
  return { pos, nor, index, n, along: distanceAlong(pos, index, n), scan, direction, backwards };
}

/** How far each vertex is from the trunk, walking on the surface: 0 to 1. The
 *  right-way-out answer and the surface both spread in this order. */
function distanceAlong(pos, index, n) {
  const next = Array.from({ length: n }, () => []);
  for (let i = 0; i < index.length; i += 3)
    for (const [a, b] of [[0, 1], [1, 2], [2, 0]]) next[index[i + a]].push(index[i + b]);
  let seed = 0, best = Infinity;
  for (let i = 0; i < n; i++) {
    const d = Math.hypot(pos[i * 3], pos[i * 3 + 1], pos[i * 3 + 2]);
    if (d < best) { best = d; seed = i; }
  }
  const hops = new Float32Array(n).fill(-1), queue = [seed];
  hops[seed] = 0;
  for (let h = 0; h < queue.length; h++)
    for (const v of next[queue[h]]) if (hops[v] < 0) { hops[v] = hops[queue[h]] + 1; queue.push(v); }
  const far = hops[queue[queue.length - 1]] || 1;
  return hops.map((h) => Math.max(0, h) / far);
}
