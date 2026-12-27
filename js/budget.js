// Balance Buddy: spending as coins that land in jars. Tapping an expense throws
// its coins into the phone; each jar then settles them with a small physics
// step (circles, gravity, walls). Sample amounts; the look is the app's own.
const $ = (s, el = document) => el.querySelector(s);
const COIN = 10, BUDGET = 600, FLIGHT = 0.7;
const JARS = ["Food", "Bills", "Travel", "Fun"];
const EXPENSES = [["Groceries", 60, 0], ["Dinner out", 40, 0], ["Electricity", 80, 1], ["Phone plan", 40, 1], ["Fuel", 60, 2], ["Train", 20, 2], ["Cinema", 40, 3], ["Streaming", 20, 3]];
const ALREADY = [["Groceries", 60, 0], ["Electricity", 80, 1], ["Fuel", 60, 2], ["Streaming", 40, 3]];

export function createBudget({ still }) {
  const stage = $("#bb-stage"), phone = $("#bb-phone"), canvas = $("#bb-coins"), list = $("#expenses"), undo = $("#bb-undo");
  $("#jars").innerHTML = JARS.map((j) => `<li><i></i><span>${j}</span><b></b></li>`).join("");
  const glass = [...document.querySelectorAll("#jars i")], sums = [...document.querySelectorAll("#jars b")];
  list.innerHTML = EXPENSES.map(([n, a], i) => `<button type="button" value="${i}"><span>${n}</span><b>$${a}</b></button>`).join("");

  let spent = [], flying = [], jars = JARS.map(() => []), sizes = [], asleep = JARS.map(() => 0), radius = 8, room = 30;

  function measure() {
    const box = stage.getBoundingClientRect();
    const next = glass.map((el) => { const r = el.getBoundingClientRect(); return { x: r.left - box.left, y: r.top - box.top, w: r.width, h: r.height }; });
    // Keep settled coins in place when the phone changes size.
    if (sizes.length) jars.forEach((coins, j) => coins.forEach((c) => { c.x *= next[j].w / sizes[j].w; c.px = c.x; }));
    sizes = next; radius = Math.min(sizes[0].w * 0.165, sizes[0].h * 0.06);
    room = Math.floor((sizes[0].w * sizes[0].h * 0.7) / (Math.PI * radius * radius));
    asleep = asleep.map(() => 0);
  }

  /** One small step for one jar. y counts up from the jar's floor. */
  function settle(j, dt) {
    const coins = jars[j], { w } = sizes[j];
    let fastest = 0;
    for (const c of coins) {
      const vx = (c.x - c.px) * 0.985, vy = (c.y - c.py) * 0.985;
      c.px = c.x; c.py = c.y;
      c.x += vx; c.y += vy - 1500 * dt * dt;
      c.spin += vx * 0.08;
    }
    for (let k = 0; k < 6; k++) {
      for (let a = 0; a < coins.length; a++) for (let b = a + 1; b < coins.length; b++) {
        const p = coins[a], q = coins[b], dx = q.x - p.x, dy = q.y - p.y, d = Math.hypot(dx, dy) || 0.01, over = radius * 2 - d;
        if (over > 0) { const ux = (dx / d) * over * 0.5, uy = (dy / d) * over * 0.5; p.x -= ux; p.y -= uy; q.x += ux; q.y += uy; }
      }
      for (const c of coins) { c.x = Math.min(w - radius - 3, Math.max(radius + 3, c.x)); c.y = Math.max(radius + 3, c.y); }
    }
    for (const c of coins) fastest = Math.max(fastest, Math.hypot(c.x - c.px, c.y - c.py));
    asleep[j] = fastest < 0.06 ? asleep[j] + 1 : 0;
  }

  const drop = (j, x, y, vx, vy, dt = 1 / 120) => { jars[j].push({ x, y, px: x - vx * dt, py: y - vy * dt, spin: Math.random() * 6 }); asleep[j] = 0; };

  function put(j, count) {                                   // straight in, no show
    for (let i = 0; i < count; i++) { drop(j, sizes[j].w * (0.3 + 0.4 * Math.random()), sizes[j].h * 0.7 + i * radius * 2, 0, 0); for (let k = 0; k < 40; k++) settle(j, 1 / 120); }
    for (let k = 0; k < 200; k++) settle(j, 1 / 120);
  }

  function totals() {
    const by = JARS.map((_, j) => spent.filter((s) => s[2] === j).reduce((t, s) => t + s[1], 0)), total = by.reduce((a, b) => a + b, 0), left = BUDGET - total;
    sums.forEach((b, j) => { b.textContent = `$${by[j]}`; });
    $("#bb-total").textContent = `$${total}`;
    $("#bb-left").textContent = left >= 0 ? `You are within your budget by $${left}` : `You are over your budget by $${-left}`;
    phone.classList.toggle("over", left < 0);
    $("#bb-bar i").style.width = `${Math.min(100, (total / BUDGET) * 100)}%`;
    undo.disabled = !spent.length;
  }

  function spend(i, from) {
    const item = EXPENSES[i], [name, amount, j] = item, coins = amount / COIN;
    const inside = jars[j].length + flying.filter((f) => f.j === j).length;
    if (inside + coins > room) { $("#bb-said").textContent = `The ${JARS[j]} jar is full. Take something out first.`; return; }
    spent.push(item); totals();
    $("#bb-said").textContent = `${name}: $${amount} into ${JARS[j]}.`;
    if (still) { put(j, coins); return; }
    const box = stage.getBoundingClientRect(), x0 = from.x - box.left, y0 = from.y - box.top;
    for (let k = 0; k < coins; k++) flying.push({ j, x0, y0, t: -k * 0.05, aim: 0.3 + 0.4 * Math.random(), spin: Math.random() * 6 });
  }

  // Tap, press Enter, or drag one over with a mouse. Touch keeps its swipes for
  // scrolling, so on a phone it is a tap.
  let held = null;
  list.addEventListener("pointerdown", (e) => {
    const b = e.target.closest("button");
    if (!b || e.pointerType === "touch" || e.button) return;
    held = { b, x: e.clientX, y: e.clientY, moved: false }; b.setPointerCapture(e.pointerId);
  });
  list.addEventListener("pointermove", (e) => {
    if (!held) return;
    const dx = e.clientX - held.x, dy = e.clientY - held.y;
    if (Math.hypot(dx, dy) > 6) held.moved = true;
    if (held.moved) { held.b.classList.add("held"); held.b.style.transform = `translate(${dx}px,${dy}px) rotate(${Math.max(-8, Math.min(8, dx * 0.03))}deg)`; }
  });
  const release = (e) => {
    if (!held) return;
    const { b, moved } = held, r = phone.getBoundingClientRect();
    held = null; b.classList.remove("held"); b.style.transform = "";
    if (moved && e.type === "pointerup" && e.clientX > r.left - 40 && e.clientX < r.right + 40 && e.clientY > r.top - 40 && e.clientY < r.bottom + 40) spend(+b.value, { x: e.clientX, y: e.clientY });
    list.dragged = moved;
  };
  list.addEventListener("pointerup", release); list.addEventListener("pointercancel", release);
  list.addEventListener("click", (e) => {
    const b = e.target.closest("button");
    if (list.dragged) { list.dragged = false; return; }
    if (b) { const r = b.getBoundingClientRect(); spend(+b.value, { x: r.left + r.width / 2, y: r.top + r.height / 2 }); }
  });
  undo.addEventListener("click", () => {
    const last = spent.pop();
    if (!last) return;
    const [name, amount, j] = last;
    let n = amount / COIN;
    flying = flying.filter((f) => !(f.j === j && n > 0 && n--));
    jars[j].splice(jars[j].length - n, n); asleep[j] = 0;
    $("#bb-said").textContent = `Took out ${name}, $${amount}.`;
    totals();
  });

  function face(g, x, y, r, spin) {
    g.save(); g.translate(x, y);
    g.fillStyle = "#b9791b"; g.beginPath(); g.arc(0, 0, r, 0, 7); g.fill();
    g.fillStyle = "#f0b93a"; g.beginPath(); g.arc(-r * 0.05, -r * 0.09, r * 0.88, 0, 7); g.fill();
    g.strokeStyle = "#c98f26"; g.lineWidth = Math.max(1, r * 0.12); g.beginPath(); g.arc(-r * 0.05, -r * 0.09, r * 0.62, 0, 7); g.stroke();
    g.rotate(spin); g.fillStyle = "#8a5a10"; g.font = `700 ${r}px Georgia,serif`; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText("$", 0, 0);
    g.restore();
  }

  let due = 0;
  function tick(dt) {
    due = Math.min(0.05, due + dt);
    while (due > 1 / 120) { due -= 1 / 120; jars.forEach((c, j) => { if (c.length && asleep[j] < 60) settle(j, 1 / 120); }); }
    const w = stage.clientWidth, h = stage.clientHeight, dpr = Math.min(devicePixelRatio || 1, 2);
    if (canvas.width !== Math.round(w * dpr) || canvas.height !== Math.round(h * dpr)) { canvas.width = Math.round(w * dpr); canvas.height = Math.round(h * dpr); measure(); }
    const g = canvas.getContext("2d");
    g.setTransform(dpr, 0, 0, dpr, 0, 0); g.clearRect(0, 0, w, h);
    jars.forEach((coins, j) => coins.forEach((c) => face(g, sizes[j].x + c.x, sizes[j].y + sizes[j].h - c.y, radius, c.spin)));
    flying = flying.filter((f) => {
      f.t += dt;
      if (f.t < 0) return true;
      const s = sizes[f.j], x1 = s.x + s.w * f.aim, y1 = s.y + 6, p = f.t / FLIGHT, rise = Math.max(70, Math.min(f.y0, y1) * 0.5);
      if (p >= 1) { drop(f.j, s.w * f.aim, s.h - 6, (x1 - f.x0) * 0.12, -260); return false; }
      face(g, f.x0 + (x1 - f.x0) * p, f.y0 + (y1 - f.y0) * p - 4 * rise * p * (1 - p), radius, f.spin + p * 9);
      return true;
    });
  }

  // One day at a time. The app looks at every subscription once a day and says
  // so when one is a day from renewing; the words are the app's own.
  const RENEWS = 11, FIRST = 9, LAST = 12, next = $("#bb-next"), toast = $("#bb-toast"), date = $("#bb-date");
  let day = FIRST;
  next.addEventListener("click", () => {
    const again = day === LAST;
    day = again ? FIRST : day + 1;
    date.textContent = `${day} December`;
    toast.hidden = day !== RENEWS - 1;
    next.textContent = day === LAST ? "Back to 9 December" : "Next day";
    if (day === RENEWS) { const r = next.getBoundingClientRect(); spend(EXPENSES.length - 1, { x: r.left + r.width / 2, y: r.top }); }
    $("#bb-said").textContent = again || day === LAST ? "Nothing renews today." : day === RENEWS ? "Streaming renewed, as the app said it would: $20 into Fun." : "The daily check found one subscription that renews tomorrow.";
  });

  measure();
  for (const s of ALREADY) { spent.push(s); put(s[2], s[1] / COIN); }
  totals();

  return {
    phone, canvas, measure, tick,
    /** The phone's outline and its coins, for the points to become. */
    layout() {
      const box = phone.getBoundingClientRect(), at = stage.getBoundingClientRect(), ox = box.left - at.left, oy = box.top - at.top;
      return { box, rings: jars.flatMap((coins, j) => coins.map((c) => ({ x: sizes[j].x + c.x - ox, y: sizes[j].y + sizes[j].h - c.y - oy, r: radius, part: 1 }))) };
    },
  };
}
