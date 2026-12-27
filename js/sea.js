// SEATRU: scroll swims a tagged turtle to its nesting beach, and a tag file can
// be read in, as in the admin pages I wrote: a position that is already there
// is not stored twice. The sea and the turtle are the page's points (scene.js),
// the sand is beach.js, and the route and nests are drawn here. Everything on this map is made up, and the page says so.
import { css } from "./theme.js";
import { drawTurtle, NOSE } from "./turtle.js";
import { createSwimmer } from "./swim.js";
import { createBeach } from "./beach.js";

const $ = (s) => document.querySelector(s);
// Turtle, date, latitude, longitude, and how far along the route it is.
const FILE = [["T-07", "2 May", "5.61", "103.22", 0.14], ["T-07", "5 May", "5.66", "103.18", 0.28], ["T-07", "9 May", "5.69", "103.15", 0.42], ["T-07", "12 May", "5.74", "103.13", 0.56], ["T-07", "16 May", "5.77", "103.09", 0.7], ["T-07", "18 May", "5.79", "103.05", 0.84]];
const NESTS = [["31.2 °C", "78% humidity"], ["29.4 °C", "81% humidity"], ["27.9 °C", "84% humidity"]];

export function createSea({ now, still }) {
  const section = $("#seatru"), stage = $("#sea-stage"), canvas = $("#sea-map"), labels = $("#nests"), words = $(".sea-words");
  labels.innerHTML = NESTS.map(([t, h]) => `<li><b>${t}</b><span>${h}</span></li>`).join("");

  $("#tags").innerHTML = `<tr>${["Turtle", "Date", "Lat", "Long"].map((t) => `<th scope="col">${t}</th>`).join("")}</tr>` + FILE.map((r) => `<tr>${r.slice(0, 4).map((c) => `<td>${c}</td>`).join("")}</tr>`).join("");
  let importedAt = null, pulseAt = -99;
  const stored = new Set();
  $("#import").addEventListener("click", () => {
    let added = 0;
    for (const [id, , lat, long] of FILE) { const key = [id, lat, long].join(); if (!stored.has(key)) { stored.add(key); added++; } }
    pulseAt = now(); importedAt ??= pulseAt;
    $("#import").textContent = "Import it again";
    $("#import-line").textContent = added ? `${added} positions added to the map.` : `0 added. All ${FILE.length} were already there, so the route isn't doubled.`;
  });

  // The route, as a smooth line through a few places on the stage (0 to 1).
  const narrow = () => stage.clientWidth <= 900;
  const beach = createBeach(stage, $("#beach"));
  // Painting the sand takes a moment, so it is done before anyone scrolls there.
  (window.requestIdleCallback || setTimeout)(() => beach.prepare());
  const size = () => (narrow() ? Math.min(50, stage.clientWidth * 0.12) : 92);
  function places() {
    const w = stage.clientWidth, h = stage.clientHeight, y = narrow() ? 0.6 : 0.62;
    const end = [(beach.shore(y * h) - size() * (NOSE - 0.05)) / w, y];      // nose at the waterline
    return narrow() ? [[-0.25, 0.62], [0.1, 0.5], [0.34, 0.6], end] : [[0.3, 1.2], [0.42, 0.78], [0.52, 0.9], [0.56, 0.56], end];
  }
  function route(p) {
    const pts = places(), n = pts.length - 1, s = Math.min(n - 1e-6, Math.max(0, p * n)), i = Math.floor(s), f = s - i;
    const at = (k) => pts[Math.min(n, Math.max(0, k))], [a, b, c, d] = [at(i - 1), at(i), at(i + 1), at(i + 2)];
    return [0, 1].map((k) => 0.5 * (2 * b[k] + (c[k] - a[k]) * f + (2 * a[k] - 5 * b[k] + 4 * c[k] - d[k]) * f * f + (3 * b[k] - a[k] - 3 * c[k] + d[k]) * f ** 3));
  }
  const nestY = (i) => (narrow() ? 0.435 + i * 0.09 : 0.3 + i * 0.2);
  const nestX = () => (narrow() ? 0.893 : 0.865);
  const cursor = [-999, -999];
  // Anywhere on the page: the sea and the name both move aside for it.
  addEventListener("pointermove", (e) => { if (e.pointerType !== "touch") { cursor[0] = e.clientX; cursor[1] = e.clientY; } });
  document.documentElement.addEventListener("pointerleave", () => cursor.fill(-999));

  const swimmer = createSwimmer(still), state = { turtle: [0, 0, 0, 60], pose: swimmer.state, cursor, pulse: 9 };
  let swum = 0, facing = 1, speed = 0, seenAt = -9;   // facing -1: back along the route

  function paint(p, flat) {
    const w = stage.clientWidth, h = stage.clientHeight, dpr = Math.min(devicePixelRatio || 1, narrow() ? 1.5 : 2);
    if (canvas.width !== Math.round(w * dpr) || canvas.height !== Math.round(h * dpr)) { canvas.width = Math.round(w * dpr); canvas.height = Math.round(h * dpr); }
    const g = canvas.getContext("2d");
    g.setTransform(dpr, 0, 0, dpr, 0, 0); g.clearRect(0, 0, w, h);
    const t = still ? 0 : now();
    beach.paint(t);
    // Where it has been, and the positions from the tag file once it is read in.
    const at = (q) => { const [x, y] = route(q); return [x * w, y * h]; };
    g.setLineDash([2, 9]); g.lineCap = "round"; g.lineWidth = 2.5; g.strokeStyle = `rgba(${css("--route")},.75)`; g.beginPath();
    // It runs on beneath her, so it is not drawn across her shell.
    for (let q = 0, [hx, hy] = at(p); q <= p; q += 0.005) { const [x, y] = at(q); g[Math.hypot(x - hx, y - hy) < size() * 0.62 ? "moveTo" : "lineTo"](x, y); }
    g.stroke(); g.setLineDash([]);
    for (const [k, [, , , , q]] of FILE.entries()) {
      if (importedAt === null || (!still && t < importedAt + k * 0.14)) break;
      const [x, y] = at(q), age = still ? 0 : (t * 0.5 + q * 3) % 1;
      g.fillStyle = `rgb(${css("--route")})`; g.beginPath(); g.arc(x, y, 4, 0, 7); g.fill();
      g.strokeStyle = `rgba(${css("--route")},${0.6 * (1 - age)})`; g.lineWidth = 1.5; g.beginPath(); g.arc(x, y, 5 + age * 16, 0, 7); g.stroke();
    }
    // Nests warm up as the turtle comes in.
    NESTS.forEach((_, i) => {
      const lit = Math.min(1, Math.max(0, (p - 0.55 - i * 0.12) * 6)), x = nestX() * w, y = nestY(i) * h, r = narrow() ? 9 : 15;
      const glow = g.createRadialGradient(x, y, 0, x, y, r * 3.4);
      glow.addColorStop(0, `rgba(255,200,90,${0.75 * lit})`); glow.addColorStop(1, "rgba(255,160,40,0)");
      // A dug hollow: dark at the top left where its rim shades it, sand thrown up around it.
      const pit = g.createRadialGradient(x - r * 0.25, y - r * 0.3, r * 0.2, x, y, r * 1.75);
      pit.addColorStop(0, "#5c4426"); pit.addColorStop(0.62, "#7d6240"); pit.addColorStop(0.74, "rgba(255,240,208,.5)"); pit.addColorStop(1, "rgba(255,240,208,0)");
      g.fillStyle = pit; g.beginPath(); g.ellipse(x, y, r * 2, r * 1.55, 0, 0, 7); g.fill();
      g.fillStyle = glow; g.beginPath(); g.arc(x, y, r * 3.4, 0, 7); g.fill();
      g.fillStyle = lit > 0.5 ? "#fff6df" : "#cdbb98";
      for (const [dx, dy] of [[-0.5, 0.1], [0, -0.3], [0.5, 0.1], [0, 0.4]]) { g.beginPath(); g.arc(x + dx * r, y + dy * r, r * 0.27, 0, 7); g.fill(); }
      const li = labels.children[i];
      li.style.top = `${y}px`; li.style.left = `${narrow() ? x : x + r * 1.7}px`; li.classList.toggle("lit", lit > 0.5);
    });
    if (flat) {
      const [x, y] = state.turtle, box = stage.getBoundingClientRect();
      g.save(); g.translate(x - box.left, y - box.top); drawTurtle(g, state.pose); g.restore();
    }
  }

  /** The way the route runs at p, and how many pixels a step of p is there. */
  function course(p) {
    const a = route(Math.max(0, p - 0.02)), b = route(Math.min(1, p + 0.02)), x = (b[0] - a[0]) * stage.clientWidth, y = (b[1] - a[1]) * stage.clientHeight;
    return { way: Math.atan2(y, x), far: Math.hypot(x, y) / (Math.min(1, p + 0.02) - Math.max(0, p - 0.02)) };
  }
  /** Take her along the route towards `goal`, as far as she can swim in dt. */
  function swim(dt, goal) {
    // Come into view just now: she is there already, with no way left to swim.
    if (now() - seenAt > 0.5) { swum = goal; facing = 1; swimmer.face(course(swum).way); }
    seenAt = now();
    const shell = size() * 1.7, { way, far } = course(swum), left = (goal - swum) * far, back = Math.PI * (facing < 0);
    // Scrolled back further than a small step, she turns round and swims home; she doesn't slide tail first.
    if (left * facing < -0.3 * shell) facing = -facing;
    if (still) swum = goal;
    else {
      // She only gets going once she points the right way, gains with every stroke, and has a top speed.
      const along = Math.max(0.01, Math.cos(swimmer.heading - way) * (left < 0 ? -1 : 1));
      const step = Math.min(3.8 * shell * dt, Math.abs(left) * (1 - Math.exp(-dt * (2.6 + 5 * swimmer.push) * along)));
      // Never past either end: there's no way to point there, and one bad number would stop the whole page.
      swum = Math.min(1, Math.max(0, swum + (Math.sign(left) * step) / far)); speed += (step / Math.max(dt, 0.001) / shell - speed) * (1 - Math.exp(-dt * 8));
    }
    swimmer.swim(dt, now(), { speed, want: way + back, ahead: course(Math.min(1, Math.max(0, swum + facing * 0.05))).way + back, size: size() });
  }

  return {
    state,
    /** The same turtle on the first screen, cruising on the spot. */
    hover(dt) { const t = now(), want = -0.62 + 0.1 * Math.sin(t * 0.31); swimmer.swim(dt, t, { speed: 0.6, want, ahead: want + 0.25 * Math.sin(t * 0.31 + 0.9), size: 0.3 }); },
    // The water fills the screen, not the map, so it has no edge while the map scrolls in.
    get box() { return [0, 0, stage.clientWidth, innerHeight]; },
    get visible() { const r = section.getBoundingClientRect(); return r.top - beach.head < innerHeight && r.bottom + beach.head > 0; },
    get head() { return beach.head; },
    tick(dt, flat) {
      const r = section.getBoundingClientRect(), w = stage.clientWidth, h = stage.clientHeight;
      if (!w || !h) return;              // shown in a pane that is closed
      // On a phone she waits until the words have been read: they are in her way.
      const wait = narrow() ? -0.25 : 0.45, goal = Math.min(1, Math.max(0, (innerHeight * wait - r.top) / (r.height - innerHeight * (1.2 - wait))));
      swim(dt, goal);
      const here = route(swum), box = stage.getBoundingClientRect();
      // The water carries her a little, less the faster she swims.
      const loose = still ? 0 : (size() * 0.03) / (1 + speed * 3), t = now();
      state.turtle = [box.left + here[0] * w + loose * Math.sin(t * 0.52), box.top + here[1] * h + loose * Math.sin(t * 0.71 + 1), swimmer.heading, size()];
      // On a phone the words can reach down to where she swims; then they step aside.
      words.style.opacity = narrow() && words.offsetTop + words.offsetHeight > h * 0.5 - size() ? 1 - Math.min(1, Math.max(0, (swum - 0.1) * 8)) : "";
      state.pulse = now() - pulseAt;
      paint(swum, flat);
    },
  };
}
