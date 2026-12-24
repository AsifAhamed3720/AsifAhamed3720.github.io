// The race: the controls, the score, and the links drawn between the pages.
// The left side is a breadth-first crawler or the visitor, who picks each link.
// The pages themselves are the page's own cloud of points (scene.js), which is
// told where each page is and what has happened to it; without WebGL they are
// drawn here instead.
import { css } from "./theme.js";
import { TOPICS, PAGES, makeWeb, crawl, onTopic } from "./web.js";

const VISIT_SECONDS = 0.26;
const PAD = 0.035;                      // keeps a page's glow inside its panel
const UNSEEN = 0, SEEN = 1, HIT = 2, MISS = 3;
const $ = (s, el = document) => el.querySelector(s);

export function createRace({ pages, still, now }) {
  const web = makeWeb(), links = [];
  // Every page links to dozens of others; a few each are enough to show a web.
  web.pages.forEach((p, a) => [...p.links].slice(0, 4).forEach((b) => links.push([a, b])));
  const place = (p) => [PAD + p.x * (1 - 2 * PAD), PAD + p.y * (1 - 2 * PAD)];

  const YOURS = 12;                     // visits when the visitor is the crawler
  let topic = 0, budget = 30, startedAt = null, done = 0, moving = false, mine = false, pointed = -1;
  const sides = [...document.querySelectorAll("figure[data-side]")].map((el, side) => ({
    el, side, smart: side === 1, canvas: $("canvas", el), score: $(".score", el), cells: $(".cells", el), visits: [], hits: [],
  }));

  $("#topics").innerHTML = TOPICS.map((t, i) => `<button type="button" id="topic-${i}" aria-pressed="${i === topic}">${t}</button>`).join("");
  $("#topics").addEventListener("click", (e) => {
    const i = [...e.currentTarget.children].indexOf(e.target.closest("button"));
    if (i < 0) return;
    topic = i;
    [...e.currentTarget.children].forEach((b, k) => b.setAttribute("aria-pressed", k === i));
    restart();
  });
  $("#budget").addEventListener("input", (e) => { budget = +e.target.value; $("#budget-out").textContent = `${budget} pages`; restart(); });
  $("#run").addEventListener("click", restart);
  $("#steer").addEventListener("click", () => {
    mine = !mine;
    $("#steer").textContent = mine ? "Watch the race instead" : "Crawl it yourself";
    $("#picks").hidden = !mine; $("#budget").disabled = mine; $("#run").textContent = mine ? "Start over" : "Run it again";
    $("#budget-out").textContent = `${mine ? YOURS : budget} pages`;
    $("figcaption b", sides[0].el).textContent = mine ? "You" : "Breadth-first";
    restart();
    if (mine) $(".controls").scrollIntoView({ behavior: still ? "auto" : "smooth", block: "start" });
  });

  const setPage = (side, i, state, when) => {
    const at = (side * PAGES + i) * 4, [x, y] = place(web.pages[i]);
    pages.set([x, y, state, when], at);
  };

  const length = () => (mine ? YOURS : budget);

  function plan() {
    done = 0; pointed = -1;
    for (const s of sides) {
      s.visits = mine && !s.smart ? [{ page: web.start, from: -1 }] : crawl(web, topic, length(), s.smart);
      s.hits = s.visits.map((v) => onTopic(web, v.page, topic));
      web.pages.forEach((_, i) => setPage(s.side, i, UNSEEN, -99));
      s.cells.innerHTML = "<i></i>".repeat(length());
    }
    $("#verdict").textContent = "";
    showScore();
  }

  /** Everything that happens on visit number `k`, on both sides. */
  function visit(k, when) {
    for (const s of sides) {
      const v = s.visits[k];
      if (!v) continue;
      setPage(s.side, v.page, s.hits[k] ? HIT : MISS, when);
      for (const next of web.pages[v.page].links) {
        const at = (s.side * PAGES + next) * 4 + 2;
        if (pages[at] === UNSEEN) pages[at] = SEEN;
      }
      s.cells.children[k].className = s.hits[k] ? "hit" : "miss";
    }
    done = k + 1;
  }

  function showScore() {
    for (const s of sides) {
      const n = s.hits.slice(0, done).filter(Boolean).length;
      s.score.innerHTML = `<strong>${n}</strong> of ${done} on topic`;
    }
    if (done !== length()) return;
    const [a, b] = sides.map((s) => s.hits.filter(Boolean).length), about = TOPICS[topic].toLowerCase(), pages = `${a} page${a === 1 ? "" : "s"}`;
    $("#verdict").textContent = mine
      ? `You found ${pages} about ${about} in ${YOURS} visits. My crawler found ${b}. ${a > b ? "You win." : a === b ? "A draw." : "It read every link on every page to do that."}`
      : `With ${budget} visits each, breadth-first found ${pages} about ${about}. My crawler found ${b}.`;
  }

  // ── The visitor as the crawler ─────────────────────────────────────────────
  /** Pages the visitor has seen a link to and not opened, newest first. */
  function waiting() {
    const [s] = sides, been = new Set(s.visits.map((v) => v.page)), list = new Map();
    for (const v of [...s.visits].reverse()) for (const next of web.pages[v.page].links) if (!been.has(next) && !list.has(next)) list.set(next, v.page);
    return list;
  }
  function offer() {
    if (!mine) return;
    const left = YOURS - done, open = left > 0 ? [...waiting().keys()].slice(0, 60) : [];
    $("#picks-say").textContent = left > 0 ? `Find pages about ${TOPICS[topic].toLowerCase()}. Pick a link, or a lit dot on the map. ${left} visit${left === 1 ? "" : "s"} left.` : "That was your last visit.";
    $("#pick-list").innerHTML = open.map((i) => `<button type="button" value="${i}"></button>`).join("");
    $("#pick-list").hidden = !open.length; $("#pick-list").scrollTop = 0;
    // Titles come from another site: text, never markup.
    [...$("#pick-list").children].forEach((b, k) => { const t = web.pages[open[k]].title; b.textContent = t.length > 64 ? `${t.slice(0, 62).trimEnd()}…` : t; if (t.length > 64) b.title = t; });
  }
  function pick(page) {
    const from = waiting().get(page), [s] = sides;
    if (!mine || from === undefined || done >= YOURS) return;
    s.visits.push({ page, from }); s.hits.push(onTopic(web, page, topic));
    visit(done, now()); startedAt = now() - done * VISIT_SECONDS; moving = true; pointed = -1;
    showScore(); offer();
  }
  $("#pick-list").addEventListener("click", (e) => { const b = e.target.closest("button"); if (!b) return; const focus = document.activeElement === b; pick(+b.value); if (focus) $("#pick-list button")?.focus({ preventScroll: true }); });
  const point = (page) => { if (page !== pointed) { pointed = page; moving = true; startedAt = Math.min(startedAt ?? now(), now() - done * VISIT_SECONDS); } };
  for (const [type, on] of [["pointerover", true], ["focusin", true], ["pointerout", false], ["focusout", false]]) $("#pick-list").addEventListener(type, (e) => { const b = e.target.closest("button"); if (b) point(on ? +b.value : -1); });
  /** The unopened page nearest the pointer, if it is close. */
  function under(e) {
    const r = sides[0].canvas.getBoundingClientRect(); let best = -1, near = e.pointerType === "mouse" ? 14 : 26;
    for (const i of waiting().keys()) { const [x, y] = place(web.pages[i]), d = Math.hypot(r.left + x * r.width - e.clientX, r.top + y * r.height - e.clientY); if (d < near) { near = d; best = i; } }
    return best;
  }
  sides[0].canvas.addEventListener("pointermove", (e) => { if (mine && done < YOURS) { const i = under(e); point(i); sides[0].canvas.style.cursor = i < 0 ? "" : "pointer"; } });
  sides[0].canvas.addEventListener("click", (e) => { if (mine) { const i = under(e); if (i >= 0) pick(i); } });

  function restart() {
    plan();
    if (mine) { visit(0, now()); showScore(); offer(); }
    else if (still) { while (done < budget) visit(done, -99); showScore(); }
    startedAt = now();
    moving = true;
  }

  /** The web itself changes only with the size, the topic and the theme. */
  function backdrop(s, w, h, dpr, at, hidden) {
    const key = [w, h, dpr, topic, hidden, css("--web-line")].join();
    s.back ??= document.createElement("canvas");
    if (s.backKey === key) return s.back;
    s.backKey = key; s.back.width = Math.round(w * dpr); s.back.height = Math.round(h * dpr);
    const g = s.back.getContext("2d");
    g.setTransform(dpr, 0, 0, dpr, 0, 0);
    g.lineWidth = 1; g.strokeStyle = css("--web-line"); g.beginPath();
    for (const [a, b] of links) { g.moveTo(...at(a)); g.lineTo(...at(b)); }
    g.stroke();
    g.strokeStyle = css("--web-ring"); g.lineWidth = 1.2;
    if (!hidden) web.pages.forEach((p, i) => { if (onTopic(web, i, topic)) { g.beginPath(); g.arc(...at(i), 8, 0, 7); g.stroke(); } });
    return s.back;
  }

  function drawLinks(s, t) {
    const c = s.canvas, w = c.clientWidth, h = c.clientHeight, dpr = Math.min(devicePixelRatio || 1, 2);
    if (c.width !== Math.round(w * dpr) || c.height !== Math.round(h * dpr)) { c.width = Math.round(w * dpr); c.height = Math.round(h * dpr); }
    const g = c.getContext("2d");
    g.setTransform(dpr, 0, 0, dpr, 0, 0);
    g.clearRect(0, 0, w, h);
    const at = (i) => { const [x, y] = place(web.pages[i]); return [x * w, y * h]; };
    // On-topic pages are ringed, so both routes can be judged against them. While
    // the visitor is choosing, the rings would give the answers away.
    const hidden = mine && done < YOURS;
    if (w) g.drawImage(backdrop(s, w, h, dpr, at, hidden), 0, 0, w, h);
    // The route so far; the newest link is still being travelled.
    g.lineCap = "round";
    s.visits.slice(0, done + 1).forEach((v, k) => {
      if (v.from < 0) return;
      if (mine && k >= done) return;
      const f = mine ? 1 : Math.min(1, Math.max(0, t / VISIT_SECONDS - k));
      if (f <= 0) return;
      const [x0, y0] = at(v.from), [x1, y1] = at(v.page), x = x0 + (x1 - x0) * f, y = y0 + (y1 - y0) * f;
      g.strokeStyle = s.hits[k] ? css("--web-hit") : css("--web-miss"); g.lineWidth = 2;
      g.beginPath(); g.moveTo(x0, y0); g.lineTo(x, y); g.stroke();
      if (f < 1) { g.fillStyle = css("--web-start"); g.beginPath(); g.arc(x, y, 3.5, 0, 7); g.fill(); }
    });
    const [sx, sy] = at(web.start);
    g.strokeStyle = css("--web-start"); g.lineWidth = 1.5; g.beginPath(); g.arc(sx, sy, 11, 0, 7); g.stroke();
    if (mine && s.side === 0 && pointed >= 0) {       // the page about to be picked, by name
      const [x, y] = at(pointed), title = web.pages[pointed].title, words = title.length > 44 ? `${title.slice(0, 42)}…` : title;
      g.strokeStyle = css("--web-start"); g.lineWidth = 2; g.beginPath(); g.arc(x, y, 9, 0, 7); g.stroke();
      g.font = "600 14px system-ui,sans-serif"; const wide = g.measureText(words).width + 16, left = Math.min(w - wide - 2, Math.max(2, x - wide / 2)), up = y > 44 ? y - 40 : y + 16;
      g.fillStyle = css("--ink"); g.beginPath(); g.roundRect(left, up, wide, 26, 5); g.fill(); g.fillStyle = css("--on-ink"); g.textBaseline = "middle"; g.fillText(words, left + 8, up + 13.5);
    }
    if (api.drawPages) web.pages.forEach((_, i) => {
      g.fillStyle = [css("--web-new"), css("--web-seen"), css("--web-hit"), css("--web-miss")][pages[(s.side * PAGES + i) * 4 + 2]];
      g.beginPath(); g.arc(...at(i), pages[(s.side * PAGES + i) * 4 + 2] > 1 ? 5.5 : 3.2, 0, 7); g.fill();
    });
  }

  const boxes = new Float32Array(8);
  const api = {
    drawPages: false,
    get started() { return startedAt !== null; },
    get moving() { return moving; },
    start: restart,
    get mine() { return mine; },
    /** Where the two panels are on screen, for the points to fly to. */
    boxes() {
      sides.forEach((s, i) => { const r = s.canvas.getBoundingClientRect(); boxes.set([r.left, r.top, r.width, r.height], i * 4); });
      return boxes;
    },
    /** `links`: how visible the lines are while the points are still arriving. */
    tick(time, links) {
      const t = startedAt === null ? 0 : still ? 1e6 : time - startedAt;
      if (startedAt !== null && !mine && done < budget && !still) {
        const due = Math.min(budget, Math.floor(t / VISIT_SECONDS));
        if (due > done) { while (done < due) visit(done, time); showScore(); }
      }
      for (const s of sides) { s.canvas.style.opacity = links; drawLinks(s, t); }
      if (mine ? pointed < 0 && t > (done + 6) * VISIT_SECONDS : done >= budget && t > (budget + 6) * VISIT_SECONDS) moving = false;
    },
  };
  plan();
  return api;
}
