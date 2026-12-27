// Scroll position in, picture out. `plan` says which forms the points are in
// and how far between them; each project's own module runs what's inside it.
import { createRace } from "./race.js";
import { createDesk } from "./desk.js";
import { roomPoints, roomReady } from "./room.js";
import { createSea } from "./sea.js";
import { createBudget } from "./budget.js";
import { createLayers } from "./layers.js";
import { covered } from "./sheets.js";
import { SHAPES, fromLayout, fromWords, outline, PART } from "./shapes.js";
import { PAGES } from "./web.js";
import { isLight } from "./theme.js";
import { createSkills } from "./skills.js";
import { world } from "./worlds.js";
import "./end.js";
import { follow as followMenu } from "./nav.js";

const $ = (s) => document.querySelector(s);
const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
// By the screen alone: some browsers (Brave) make up how many processor cores there are, so that
// says nothing about the computer. One that turns out slow gets fewer points as it runs (frame).
const small = Math.min(innerWidth, innerHeight) < 600;
const story = $("#story"), canvas = $("#stage"), panelsEl = $(".panels");
const steps = [...document.querySelectorAll(".step")], bridge = $(".bridge"), rail = [...document.querySelectorAll(".rail i")];
const now = () => performance.now() / 1000;
const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const ramp = (x, a, b) => { const t = clamp((x - a) / (b - a)); return t * t * (3 - 2 * t); };
const mix = (a, b, t) => a + (b - a) * t;
const top = (el) => el.getBoundingClientRect().top;

const desk = createDesk({ still });
const sea = createSea({ now, still }), layers = createLayers(), farewell = $("#me-name"), title = $("#my-name"), showing = $("#showing");
const budget = createBudget({ still });
let scene = null, race = null, KIND = {};

// The skill the points spell, and the one they spelled before it.
const spelled = ["skill-a", "skill-b"]; let swappedAt = -99;
const skills = createSkills(() => { spelled.reverse(); measured.delete("skill"); swappedAt = now(); });

// ── The vessel's own stages ──────────────────────────────────────────────────
/** 1 slices, 2 points, 3 directions, 4 surface, 5 to 7 on the way to the web. */
function vesselStage() {
  const line = innerHeight * 0.5, start = top($("#race")), over = bridge.getBoundingClientRect();
  return 1 + clamp((line - top(story)) / stepLength(), 0, steps.length) + clamp((line - over.top) / over.height) + clamp((line - start) / (top(panelsEl) - start));
}
/** How far you scroll for one step. */
const stepLength = () => (top(bridge) - top(story)) / steps.length;

// The words of all four steps share one place. The old ones are gone before
// the next arrive, and they always finish, wherever the scroll stops.
let step = -1, held = 0;              // which step's words are up, and where they hold
function tell(stage) {
  const next = top(story) > holds() || stage >= 4.95 ? 0 : Math.floor(stage);
  if (next !== step) {
    step = next;
    steps.forEach((el, i) => { el.classList.toggle("on", i + 1 === next); el.classList.toggle("past", i + 1 < (next || Math.floor(stage))); });
    story.classList.toggle("telling", next > 0);
  }
  rail.forEach((el, i) => { const p = clamp(stage - 1 - i).toFixed(3); if (el.dataset.p !== p) { el.dataset.p = p; el.style.setProperty("--p", p); } });
}
// Tabbing to a control in words that aren't up goes to its step.
steps.forEach((el, i) => el.addEventListener("focusin", () => {
  if (step !== i + 1) scrollTo({ top: scrollY + top(story) + stepLength() * (i + 0.6) - innerHeight * 0.5, behavior: "instant" });
}));

// With a finger, one flick is one step, and the picture plays through to where
// that step ends; it is never left half way through a change.
const touch = matchMedia("(pointer: coarse)").matches, ENDS = [1.8, 2.72, 3.92, 4.62];
const settled = (raw) => (raw >= 5 ? raw : top(story) > holds() ? 1 : ENDS[Math.floor(raw) - 1]);
/** Where the first words hold still, and so when they may show. */
const holds = () => (held ||= Math.max(parseFloat(getComputedStyle(steps[0].firstElementChild).top), 66, touch ? innerHeight * 0.12 : 0) + 1);

let yaw = 0, pitch = 0;               // what the visitor has turned it by
const beside = matchMedia("(min-width:600px) and (min-aspect-ratio:6/5)");   // as in style.css
/** What the vessel looks like at a stage; 0 is the first screen. */
function pose(t, time) {
  // Beside the words where there is width for both, above them where there isn't.
  const aspect = innerWidth / innerHeight, slim = innerWidth <= 900, narrow = slim && !(t && beside.matches);
  const inSlices = ramp(t, 0.55, 1.0) * (1 - ramp(t, 1.95, 2.3));
  // On the first screen it keeps turning. In the story only the scroll turns it,
  // with a small sway: a running turn would have to be unwound at the slices.
  const heading = t ? 0.95 + ramp(t, 2, 5) * 0.85 + (still ? 0 : Math.sin(time * 0.35) * 0.2 * (1 - inSlices)) : 0.5 + (still ? 0 : time * 0.07);
  // On a narrow screen the layer viewer needs the room: the vessel moves up.
  const short = narrow && innerHeight < 760 ? 1 : 0, tight = t ? 0 : short;   // a short phone: the words need the room
  const up = narrow ? ramp(t, 3.85, 4.2) * (1 - ramp(t, 4.9, 5.2)) : 0;
  return {
    turn: [heading + yaw, mix(0.18, 0.36, inSlices) + pitch],
    zoom: (narrow ? Math.min(5.2 * aspect, t ? 3.1 : 2.4) : (!t ? 4.0 : slim ? 3.7 : 4.5) * Math.min(1, aspect / 1.6)) * mix(1, 0.72, inSlices) * (1 - up * 0.22 - tight * 0.24),
    // On the first screen the name has the left half, so the picture keeps right.
    shift: narrow ? [0, 0.34 + up * (0.15 - short * 0.06) + (t ? 0.06 : 0.17) * short - inSlices * 0.16] : [!t ? 0.46 : slim ? 0.42 : 0.34, inSlices * -0.14]   // the slices leave the top to the name
    ,
    gather: mix(0.86, 1, ramp(t, 0.1, 0.8)),
    flat: ramp(t, 0.6, 0.95) * (1 - ramp(t, 2.1, 2.45)),
    sweep: mix(0.33, mix(-0.3, 0.33, clamp((t - 1) / 0.75)), ramp(t, 0.55, 0.95)),
    spread: inSlices * 0.75,
    frames: inSlices,
    grow: ramp(t, 3.0, 3.2) * (1 - ramp(t, 4.75, 4.95)),
    front: mix(-0.1, 1.15, clamp((t - 3.38) / 0.5)),
    dim: mix(1, 0.22, ramp(t, 3.0, 3.2) * (1 - ramp(t, 4.85, 5.2))),
    cover: t < 4.02 ? 0 : t < 4.85 ? mix(0, 1.1, ramp(t, 4.05, 4.5)) : mix(1.1, -0.05, ramp(t, 4.9, 5.35)),
    light: isLight() ? 1 : 0, lit: 1, finale: eased.name, water: eased.sea * (1 - eased.coins),
    cut: layers.cut,
  };
}

// At rest on a step, the next flick goes to the next one and no further, however
// hard it is (style.css). Only from rest: switched on in passing, it would tug.
if (touch) {
  const marks = [...document.querySelectorAll(".mark:not(.edge)")], html = document.documentElement; let quiet = 0;
  addEventListener("scroll", () => { clearTimeout(quiet); quiet = setTimeout(() => html.classList.toggle("stepping", marks.some((m) => Math.abs(top(m)) < 30)), 140); }, { passive: true });
  // A link or a focused control elsewhere on the page has to be able to leave.
  const free = () => { clearTimeout(quiet); html.classList.remove("stepping"); };
  document.addEventListener("click", (e) => { if (e.target.closest("a[href^='#']")) free(); }, true);
  document.addEventListener("focusin", (e) => { if (!story.contains(e.target)) free(); });
}

// ── From one project to the next ─────────────────────────────────────────────
/** How far you scroll while the first screen becomes the desk. */
const pouring = () => Math.max(1, top(desk.el) + scrollY - innerHeight * 0.45);
// How far each change has gone, from where things are on screen (0 to 1).
const CHANGES = {
  paper: () => (scrollY - innerHeight * 0.05) / pouring(),
  vessel: () => (innerHeight * 0.95 - $("#ssb").getBoundingClientRect().bottom) / (innerHeight * 0.55),
  // The beach reaches up into the end of the crawler's section, so the sea starts that much sooner.
  sea: () => (innerHeight + sea.head - $("#race").getBoundingClientRect().bottom) / innerHeight,
  // Whole by the time the menu link has brought the section up, on a short laptop screen too.
  coins: () => (innerHeight - $("#seatru").getBoundingClientRect().bottom) / Math.max(1, top(budget.phone) - $("#seatru").getBoundingClientRect().bottom + innerHeight * 0.42),
  skill: () => { const r = $("#balance").getBoundingClientRect(); return (innerHeight - r.bottom) / Math.max(1, top(skills.word) - r.bottom + innerHeight * 0.75); },
  // Done when the name stands on the bottom edge, which is as far as the page goes.
  name: () => { const rest = innerHeight - farewell.getBoundingClientRect().height - 24; return (rest + innerHeight * 0.75 - top(farewell)) / (innerHeight * 0.68); },
};
const goals = { stage: vesselStage, ...CHANGES }, eased = {};
let raw = 1;                          // the stage the scroll asks for
// The pour follows the scroll like a weight on a spring that doesn't swing: a wheel
// moves the page in steps, and this has no sudden starts to pass on to the points.
// It runs a little past both ends, so that it is still moving when it gets there.
const pour = { at: null, speed: 0, trail: 0 };
function glide(dt) {
  const goal = clamp(CHANGES.paper(), -0.05, 1.05);
  if (pour.at === null || still) { pour.at = goal; pour.speed = 0; }
  // A finger's scroll is smooth already, so there it follows more closely.
  const k = touch ? 20 : 11, off = pour.at - goal, push = pour.speed + k * off, fade = Math.exp(-k * dt);
  pour.at = goal + (off + push * dt) * fade; pour.speed = (pour.speed - k * push * dt) * fade;
  if (Math.abs(pour.at - goal) < 0.0002 && Math.abs(pour.speed) < 0.002) { pour.at = goal; pour.speed = 0; }
  // How far the page has run ahead of it, in half screens. All of it counts, or the wheel's steps
  // would show through; only in a rush does it stop growing, short of half a screen.
  const ahead = (goal - pour.at) * pouring() / (innerHeight / 2);
  pour.trail = ahead / (1 + (ahead / 0.9) ** 4) ** 0.25;
  return clamp(pour.at);
}
function follow(dt) {
  for (const [k, f] of Object.entries(goals)) {
    if (k === "paper") { eased.paper = glide(dt); continue; }
    let goal = k === "stage" ? f() : clamp(f());
    if (k === "stage") {
      raw = goal;
      if (touch && !still && raw < 5) {
        const from = eased.stage ?? goal, left = settled(raw) - from;
        eased.stage = from + Math.sign(left) * Math.min(Math.abs(left), dt * Math.max(0.62, Math.abs(left) * 1.8));
        continue;
      }
    }
    eased[k] = eased[k] === undefined || still ? goal : eased[k] + (goal - eased[k]) * (1 - Math.exp(-dt * 7));
    if (Math.abs(goal - eased[k]) < 0.0005) eased[k] = goal;
  }
}

// The first screen shows each project's shape in turn.
const PARADE = ["vessel", "paper", "web", "turtle", "coins"], HOLD = 2.6, MORPH = 1.7;
const FREE = { paper: [0.78, 0.78], web: [0.98, 0.735], coins: [0.8, 0.73], turtle: [1, 1] };
const ABOUT = { vessel: ["#scan", "From Normals to Mesh"], paper: ["#ssb", "Smart Student Blueprint"], web: ["#race", "Budgeted web crawler"], turtle: ["#seatru", "SEATRU"], coins: ["#balance", "Balance Buddy"] };
/** The link under the picture says which project it is. */
function say(name) {
  const [to, words] = ABOUT[name];
  if (showing.getAttribute("href") === to) return;
  showing.classList.add("changing");
  setTimeout(() => { showing.href = to; showing.textContent = words; showing.classList.remove("changing"); }, still ? 0 : 220);
}
// The words the points pass on their way down, and the gap between them that
// the stream aims for on a wide screen.
const quietly = [$("#hero-words"), $("#ssb-name"), $("#ssb .open")];
function gap() {
  const a = $("#ssb .say").getBoundingClientRect().right, b = $("#ssb .facts").getBoundingClientRect().left;
  return b - a > 90 ? (a + b) / 2 : innerWidth / 2;
}
let paraded = -1.2, opened = null, openedAt = null;   // seconds into the parade, and how far the opening is
const INTRO = 2.6;                    // seconds for the stars to become the name
/** Two shapes and how far between them. Once the points are leaving for the desk the
 *  shape stays as it is, or finishes its change: a new one would scatter them on their way. */
function parade(dt) {
  if (still) return ["vessel", "vessel", 0];
  const turn = HOLD + MORPH, into = Math.max(0, paraded) % turn;
  if (!eased.paper || into > HOLD) paraded += dt;
  const i = Math.floor(Math.max(0, paraded) / turn);
  return [PARADE[i % 5], PARADE[(i + 1) % 5], ramp(Math.max(0, paraded) - i * turn, HOLD, turn)];
}

const measured = new Set();          // pictures whose points match the page now
function ready(name) {
  if (measured.has(name)) return;
  measured.add(name);
  if (name === "hero") scene.setForm("hero-name", fromWords(scene.points, title).data);
  else if (name === "paper") {
    scene.setForm("page-room", roomPoints(scene.points));
  } else if (name === "skill") {
    scene.setForm(spelled[1], fromWords(scene.points, skills.word).data);
  } else if (name === "name") {
    scene.setForm("page-name", fromWords(scene.points, farewell).data);
  } else {
    const { box, rings } = budget.layout();
    scene.setForm("page-coins", fromLayout(scene.points, box, outline(box.width, box.height, PART.PLUM, 6, 46), rings));
  }
}
const boxOf = (el) => { const r = el.getBoundingClientRect(); return [r.left, r.top, r.width, r.height]; };

/** The forms in play: two that blend first, then a third over both. */
function plan(time, dt) {
  const vessel = { kind: KIND.VESSEL }, web = { kind: KIND.WEB }, e = eased;
  const page = (name, box) => ({ kind: KIND.FLAT, name, box });
  const between = (a, b, m) => ({ forms: [a, a, b], first: 0, second: m });
  if (e.skill > 0) {
    ready("coins"); ready("skill"); ready("name");
    const [before, word] = spelled.map((n) => page(n, boxOf(skills.word)));
    if (e.name > 0) return between(word, page("page-name", boxOf(farewell)), e.name);
    if (e.skill < 1) return between(page("page-coins", boxOf(budget.phone)), word, e.skill);
    return between(before, word, still ? 1 : ramp(time - swappedAt, 0, 1.1));
  }
  if (e.coins > 0) { ready("coins"); return between(page("sea", sea.box), page("page-coins", boxOf(budget.phone)), e.coins); }
  if (e.sea > 0) return between(web, page("sea", sea.box), e.sea);
  if (e.stage > 4.9) return between(vessel, web, ramp(e.stage, 4.95, 6.9));
  ready("paper");
  const paper = page("page-room", boxOf(desk.el));
  if (e.vessel > 0) return between(paper, vessel, e.vessel);
  ready("hero");
  openedAt ??= time;
  // Scrolled already, the opening hurries, but still plays to its end.
  opened = opened === null ? (still || scrollY > innerHeight * 0.5 ? 1 : clamp((time - openedAt) / INTRO)) : Math.min(1, opened + dt / INTRO * (e.paper ? 2.5 : 1));
  const [a, b, m] = parade(dt);
  const now = m > 0.5 ? b : a;
  if (now !== say.last) { say.last = now; say(now); }
  const free = (n) => (n === "vessel" ? vessel : { kind: KIND.FLAT, name: n, free: true, box: [0, 0, ...FREE[n]] });
  return { forms: [free(a), free(b), paper], first: m, second: e.paper, name: boxOf(title), intro: opened, quiet: quietly.flatMap(boxOf), stream: gap() };
}

// ── Drag to turn ─────────────────────────────────────────────────────────────
// Only while there is a vessel to turn. Vertical swipes stay with the page.
let drag = null, vx = 0;
story.addEventListener("pointerdown", (e) => {
  if (e.button || e.target.closest("a,button,input,label,canvas,summary") || !story.classList.contains("can-turn")) return;
  drag = [e.clientX, e.clientY]; story.setPointerCapture(e.pointerId); story.classList.add("turning");
});
story.addEventListener("pointermove", (e) => {
  if (!drag) return;
  vx = (e.clientX - drag[0]) * 0.008; yaw += vx;
  if (e.pointerType === "mouse") pitch = clamp(pitch + (e.clientY - drag[1]) * 0.006, -0.9, 0.9);
  drag = [e.clientX, e.clientY];
});
for (const end of ["pointerup", "pointercancel"]) story.addEventListener(end, () => { drag = null; story.classList.remove("turning"); });

// ── Every frame ──────────────────────────────────────────────────────────────
const onScreen = (el) => { const r = el.getBoundingClientRect(); return r.top < innerHeight && r.bottom > 0; };
const show = (el, x) => { const v = el.contains(document.activeElement) ? 1 : x; if (el.dataset.seen !== v.toFixed(3)) { el.dataset.seen = v.toFixed(3); el.style.opacity = v; el.style.pointerEvents = v < 0.2 ? "none" : ""; } };

// A phone scrolls the page by itself, between the frames drawn here: at 30 a second
// (an iPhone saving power) the points would lag behind the words they belong to on
// every other one, and look doubled. So where they belong to the page, the canvas is
// laid on the page and scrolls with it, by whole pixels so the grains keep their
// shape; it reaches a little past the screen for what comes in meanwhile. The vessel
// belongs to the screen, as the words beside it do, and so does the turtle's sea
// while it is held there: for those the canvas stays put.
const PAD = touch ? 120 : 0;
let drift = 0, from = null;           // how far the stars and the sea have gone along, in half screens
canvas.style.height = `calc(100lvh + ${2 * PAD}px)`; canvas.style.transform = `translate3d(0,${-PAD}px,0)`;
const seaStage = $("#sea-stage"), heldSea = () => Math.abs(top(seaStage)) < 0.5 && $("#seatru").getBoundingClientRect().bottom > seaStage.offsetHeight + 0.5;
const onPage = (e) => touch && (e.vessel < 0.5 || (e.stage > 5.9 && !heldSea()));
function pin(paged) {
  const y = Math.round(scrollY), half = scene.height / 2;
  if (paged && from !== null) drift = drift + (scrollY - from) / half || 1e-6;
  from = scrollY;
  canvas.classList.toggle("paged", paged);
  canvas.style.transform = `translate3d(0,${(paged ? y : 0) - PAD}px,0)`;
  return { slip: paged ? (scrollY - y) / half : 0, drift: touch ? drift : 0 };
}

let last = 0, slow = 0, idleKey = "";
function frame() {
  requestAnimationFrame(frame);
  const time = now(), dt = Math.min(0.1, time - last), gap = time - last;
  last = time;
  if (covered()) return;               // a dialog is over the page: save the battery
  follow(dt);
  if (!drag && Math.abs(vx) > 1e-4) { yaw += vx; vx *= Math.exp(-dt * 4); } else if (!drag) vx = 0;
  const e = eased, inRace = onScreen($("#race")), inSea = sea.visible, inBudget = onScreen($("#balance"));
  story.classList.toggle("can-turn", e.stage < 5.05);
  tell(touch ? raw : e.stage);

  const panels = panelsEl.getBoundingClientRect();
  const seen = (Math.min(panels.bottom, innerHeight) - Math.max(panels.top, 0)) / Math.min(panels.height, innerHeight);
  if (!race.started && e.stage > 6.6 && seen > 0.75) race.start();
  if (inRace) race.tick(time, scene ? ramp(e.stage, 6.3, 6.85) : 1);
  if (inSea) sea.tick(dt, !scene); else sea.hover(dt);
  if (inBudget) budget.tick(dt);
  if (e.stage > 3.4 && e.stage < 5.2) layers.tick();
  desk.tick(dt);
  const ground = world(desk.lamp); followMenu();
  document.documentElement.classList.toggle("at-top", e.paper < 0.4 && !document.body.classList.contains("flat"));
  if (!scene) return;
  const arrived = openedAt === null ? 0 : ramp(time - openedAt, INTRO * 0.6, INTRO);
  showing.style.opacity = (still ? 1 : arrived) * (1 - ramp(e.paper, 0, 0.18));

  // The points arrive first; then the real thing takes their place.
  // The desk is there a little earlier, too faint to see, so that the browser has drawn it by then.
  for (const el of desk.parts) show(el, Math.max(e.paper > 0.3 && !e.vessel ? 0.004 : 0, ramp(e.paper, 0.86, 1) * (1 - ramp(e.vessel, 0.1, 0.5))));
  const phone = ramp(e.coins, 0.86, 1);
  show(budget.phone, phone); show(budget.canvas, phone);

  // Settled and not scrolling: nothing on the canvas is changing.
  const moving = race.moving || inSea || drag || vx || (e.vessel < 1 ? e.paper < 1 || e.vessel > 0 : e.stage < 6.98) || (e.coins > 0 && e.coins < 1) || (e.skill > 0 && !still);
  const key = [scrollY, innerWidth, innerHeight, e.stage, e.paper, e.coins, e.sea, e.skill, e.name, desk.el.offsetWidth, desk.lamp, measured.size, isLight()].join();
  if (!moving && key === idleKey) return;
  idleKey = key;

  // The first screen has its own pose; the slices wait for the paper to go.
  const look = pose(e.vessel > 0 ? Math.max(1, e.stage) : 0, time), forms = plan(time, dt);
  // With a finger the picture on the first screen goes up with its name, less and less as its points leave it.
  const half = scene.height / 2, up = Math.max(0, scrollY) / half, lift = touch && !(e.vessel > 0) ? 0.7 * (1 - Math.exp(-up / 0.7)) : 0;
  scene.draw({ ...look, ...ground }, time, race.boxes(), forms, sea.state, { ...pin(onPage(e)), lift, gone: up, trail: pour.trail, paged: touch ? 1 : 0 });
  // Ignore the gaps from a tab that was asleep.
  if (gap < 0.25) slow = slow * 0.95 + gap * 0.05;
  // 30 frames a second is what a phone saving power allows, and not a sign of struggling.
  if (slow > 0.042) { scene.ease(); slow = 0.016; }
}

/** No 3D here, or the browser took it back: stills, and the rest drawn in 2D. */
function goFlat() {
  scene = null; race.drawPages = true;
  document.documentElement.classList.remove("points", "at-top");
  document.body.classList.add("flat");
  for (const el of [...desk.parts, budget.phone, budget.canvas]) el.style.opacity = el.style.pointerEvents = "";
}

let resized = 0, wide = innerWidth;
addEventListener("resize", () => {
  if (touch && innerWidth === wide) return;   // only the browser's own bar, coming or going with the scroll
  wide = innerWidth; clearTimeout(resized); resized = setTimeout(() => { held = 0; skills.fit(); measured.clear(); budget.measure(); }, 150);
});
roomReady.then(() => measured.delete("paper"));
document.fonts?.ready.then(() => { skills.fit(); measured.clear(); budget.measure(); });

// The words, the menu, the colours and the demos don't wait for the 3D scene:
// its shapes are most of the page's weight, and on a slow line they come much later.
const root = document.documentElement, pages = new Float32Array(PAGES * 2 * 4);
race = createRace({ pages, still, now });
race.drawPages = true;
window.stepsReady = true;
root.classList.add("staged");          // in case the page had given up waiting (index.html)
requestAnimationFrame(frame);
// The first time a browser draws the desk takes it up to a quarter of a second, and it only
// does so once the desk is on the screen: the points would freeze just as they land. So a
// copy is drawn now, too faint to see, while the page is still opening, and then thrown away.
// The copy comes last on the page, so whoever looks for a part of the desk finds the real one.
if (top(desk.el) > innerHeight) {
  const twin = $("#ssb").cloneNode(true), pic = twin.querySelector(".lit"); let drawn = 0, then = now();
  twin.inert = true; twin.setAttribute("aria-hidden", "true");
  twin.style.cssText = `position:fixed;inset:${top($("#ssb")) - top(desk.el) + innerHeight * 0.15}px 0 auto;opacity:.004;pointer-events:none`;
  document.body.append(twin);
  // Only time with frames in it counts: while the 3D scene is being made there are none.
  const wait = () => { const t = now(); if (pic.complete) drawn += Math.min(0.03, t - then); then = t; if (drawn < 0.3 && scrollY < 1) requestAnimationFrame(wait); else twin.remove(); };
  requestAnimationFrame(wait);
}
try {
  const { createScene, KIND: kinds } = await import("./scene.js");
  // The name is copied from the real heading, so its typeface has to be there.
  await Promise.race([document.fonts?.load("700 100px 'Cormorant Garamond'"), new Promise((r) => setTimeout(r, 1500))]).catch(() => {});
  KIND = kinds;
  const made = createScene(canvas, { pages, pageCount: PAGES, small, still, pad: PAD });
  if (made) for (const [name, make] of Object.entries(SHAPES)) made.setForm(name, make(made.points, small));
  scene = made;
} catch (err) { console.warn("3D scene unavailable:", err); }
if (!scene) goFlat();
else {
  race.drawPages = false; window.pointsReady = true;
  // Too late for the opening? Then the points take the heading's place at once.
  if (!root.classList.contains("points")) { root.classList.add("points"); openedAt = now() - INTRO; }
}
canvas.addEventListener("webglcontextlost", goFlat);
