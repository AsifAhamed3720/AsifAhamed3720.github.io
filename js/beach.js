// SEATRU's beach. It comes in from the right edge of the page above the map and
// leaves the same way below it, so it has no straight end. The sand is painted
// once per size and theme; each frame only washes a thin sheet of water over it.
import { css, isLight } from "./theme.js";

const smooth = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
const rgb = (name) => { const h = css(name).slice(1), s = h.length === 3 ? [...h].map((c) => c + c).join("") : h; return [0, 2, 4].map((i) => parseInt(s.slice(i, i + 2), 16)); };

// The same sand every time: a fixed list of numbers instead of Math.random.
let seed = 7;
const rand = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
const LATTICE = Float32Array.from({ length: 4096 }, rand);
function noise(x, y) {
  const i = Math.floor(x), j = Math.floor(y), u = x - i, v = y - j, a = u * u * (3 - 2 * u), b = v * v * (3 - 2 * v);
  const at = (p, q) => LATTICE[((q & 63) << 6) | (p & 63)];
  return (at(i, j) * (1 - a) + at(i + 1, j) * a) * (1 - b) + (at(i, j + 1) * (1 - a) + at(i + 1, j + 1) * a) * b;
}
const rough = (x, y) => noise(x, y) * 0.6 + noise(x * 2.1 + 9, y * 2.1) * 0.27 + noise(x * 4.3, y * 4.3 + 5) * 0.13;

export function createBeach(stage, canvas) {
  const LEFT = 0.7;                    // the canvas covers the page right of here
  const small = () => stage.clientWidth <= 900;
  const head = () => -canvas.offsetTop;   // how far it runs on above and below the map

  /** Where the water meets the sand, y in the map's own pixels. */
  function shore(y) {
    const w = stage.clientWidth, h = stage.clientHeight, over = head(), s = y / h, bend = h * 0.12;
    const x = w * 0.8 + Math.sin(s * 5.2 + 0.6) * w * 0.022 + Math.sin(s * 13) * 5 + (noise(y * 0.035 + 20, 3) - 0.5) * 9;
    const away = over ? Math.max(0, bend - y, y - h + bend) / (over + bend) : 0;
    return x + (w + 40 - x) * away ** 1.75;
  }

  const sand = document.createElement("canvas");
  let key = "";
  function paintSand(w, tall, over, dpr) {
    const now = [w, tall, over, dpr, isLight()].join();
    if (now === key) return;
    key = now;
    const x0 = w * LEFT, wide = w - x0, HALF = 2, cols = Math.ceil(wide / HALF), rows = Math.ceil(tall / HALF);
    const wet = rgb("--sand-wet"), near = rgb("--sand"), far = rgb("--sand-far"), band = small() ? 0.55 : 1;
    // Colour and shape at half size: how wet, wind ripples, low dunes lit from the top left.
    const soft = document.createElement("canvas"); soft.width = cols; soft.height = rows;
    const sg = soft.getContext("2d"), image = sg.createImageData(cols, rows), out = image.data;
    for (let r = 0, k = 0; r < rows; r++) {
      const y = r * HALF - over, edge = shore(y), slope = (shore(y + 4) - shore(y - 4)) / 8, lean = 1 / Math.hypot(1, slope);
      for (let c = 0; c < cols; c++, k += 4) {
        const x = x0 + c * HALF, d = (x - edge) * lean;
        if (d < -16) continue;
        const patch = rough(x * 0.011, y * 0.011), damp = 1 - smooth(16 * band, 74 * band, d + (patch - 0.5) * 60 * band);
        const ripple = Math.sin(d * 0.42 + patch * 26 + noise(x * 0.03, y * 0.03) * 3) * smooth(0.38, 0.62, noise(x * 0.008 + 40, y * 0.008)) * (1 - damp);
        const dune = (rough((x - 7) * 0.02, (y - 7) * 0.02) - rough((x + 7) * 0.02, (y + 7) * 0.02)) * (1 - damp * 0.7);
        const light = 1 + ripple * 0.045 + dune * 0.62 + (patch - 0.5) * 0.12, t = smooth(0, w * 0.17, d);
        for (let i = 0; i < 3; i++) out[k + i] = (near[i] + (far[i] - near[i]) * t) * (1 - damp) * light + wet[i] * damp * light;
        out[k + 3] = 255 * smooth(-14, 10, d);      // under the water it fades into the sea
      }
    }
    sg.putImageData(image, 0, 0);

    sand.width = Math.round(wide * dpr); sand.height = Math.round(tall * dpr);
    const g = sand.getContext("2d");
    g.imageSmoothingQuality = "high"; g.drawImage(soft, 0, 0, sand.width, sand.height);
    // Grains, at the screen's own sharpness, and a few bits of shell and stone.
    const SIZE = 256, tile = document.createElement("canvas"); tile.width = tile.height = SIZE;
    const tg = tile.getContext("2d"), grain = tg.createImageData(SIZE, SIZE);
    for (let i = 0; i < SIZE * SIZE; i++) { const n = rand(), bright = rand() > 0.5; grain.data.fill(bright ? 255 : 0, i * 4, i * 4 + 3); grain.data[i * 4 + 3] = n > 0.985 ? 80 : n * (bright ? 24 : 34); }
    tg.putImageData(grain, 0, 0);
    g.globalCompositeOperation = "source-atop"; g.fillStyle = g.createPattern(tile, "repeat"); g.fillRect(0, 0, sand.width, sand.height);
    g.scale(dpr, dpr);
    for (let i = 0, n = (wide * tall) / 2600; i < n; i++) {
      const x = rand() * wide, y = rand() * tall, r = 0.6 + rand() ** 3 * 1.7, pale = rand() > 0.55;
      g.fillStyle = "rgba(50,32,12,.28)"; g.beginPath(); g.ellipse(x + r * 0.6, y + r * 0.6, r, r * 0.7, 0.6, 0, 7); g.fill();
      g.fillStyle = pale ? "rgba(255,246,226,.75)" : "rgba(92,66,38,.55)"; g.beginPath(); g.ellipse(x, y, r, r * 0.7, rand() * 3, 0, 7); g.fill();
    }
  }

  function size() {
    const w = stage.clientWidth, over = head(), tall = stage.clientHeight + over * 2, dpr = Math.min(devicePixelRatio || 1, small() ? 1.5 : 2);
    return [w, tall, over, dpr];
  }

  return {
    shore,
    get head() { return head(); },
    prepare() { paintSand(...size()); },
    /** One frame, t in seconds. */
    paint(t) {
      const [w, tall, over, dpr] = size(), x0 = w * LEFT, W = Math.round((w - x0) * dpr), H = Math.round(tall * dpr);
      paintSand(w, tall, over, dpr);
      if (canvas.width !== W || canvas.height !== H) { canvas.width = W; canvas.height = H; }
      const g = canvas.getContext("2d"), reach = small() ? 0.55 : 1;
      g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, W, H); g.drawImage(sand, 0, 0);
      g.setTransform(dpr, 0, 0, dpr, -x0 * dpr, over * dpr);
      // How far up the sand the water is, and how thick its foam.
      const line = [];
      for (let y = -over; y <= tall - over + 8; y += 8) {
        const wash = 13 + 10 * Math.sin(t * 0.55 + y * 0.0045) + 4 * Math.sin(t * 0.83 - y * 0.016) + (noise(y * 0.05, t * 0.12) - 0.5) * 12;
        line.push([shore(y) + wash * reach, y, noise(y * 0.09 + 7, t * 0.35)]);
      }
      const ribbon = (left, right) => { g.beginPath(); for (const p of line) g.lineTo(p[0] + right(p), p[1]); for (let i = line.length - 1; i >= 0; i--) g.lineTo(line[i][0] + left(line[i]), line[i][1]); g.closePath(); g.fill(); };
      // Thin water: the sand under it lets the sea show through.
      g.globalCompositeOperation = "destination-out"; g.fillStyle = "rgba(0,0,0,.34)"; ribbon(() => -90, () => 0); g.fillStyle = "rgba(0,0,0,.3)"; ribbon(() => -90, () => -9 * reach);
      g.globalCompositeOperation = "source-over";
      g.fillStyle = isLight() ? "rgba(255,255,255,.95)" : "rgba(226,243,248,.82)"; ribbon((p) => (-1.2 - 5 * p[2] ** 2) * reach, () => 0.6);
      g.fillStyle = isLight() ? "rgba(255,255,255,.5)" : "rgba(200,232,242,.28)"; ribbon((p) => (-13 - 9 * p[2]) * reach, (p) => (-11 - 4 * p[2]) * reach);
    },
  };
}
