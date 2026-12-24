// Smart Student Blueprint, as the things on a student's desk. Tapping one opens
// that part of the platform on the phone beside it: joining and paying, lessons,
// a Listening question, the practice exam (exam.js), marked Writing, Speaking
// calls and the band. The steps, words and tables are the platform's own; the
// course, the prices and the people are made up. The lamp can go out.
import { createExam } from "./exam.js";
import { roomPictures, THINGS } from "./room.js";

const $ = (s, el = document) => el.querySelector(s);
const NAMES = { join: "Join", lessons: "Lessons", listening: "Listening", exam: "Exam", writing: "Writing", speaking: "Speaking", results: "Results" };
const SAY = {
  join: "Courses are paid for with bKash, and each payment is checked by hand within 24 hours.",
  lessons: "Video, PDF and reading lessons. Your place follows you from phone to laptop.",
  listening: "The recording plays once, just as it does in the real test.",
  exam: "A timed practice paper, marked the moment you hand it in. Try it, then cut the power.",
  writing: "Essays are marked by a person, on the four criteria IELTS uses.",
  speaking: "One-to-one practice calls with my co-founder, three mock tests in each.",
  results: "Reading and Listening marks turn into an IELTS band straight away.",
};
// Right answers out of 40 to an Academic Reading band, as the platform has it.
const BANDS = [[39, 9], [37, 8.5], [35, 8], [33, 7.5], [30, 7], [27, 6.5], [23, 6], [19, 5.5], [15, 5], [13, 4.5], [10, 4]];
const LESSONS = [["Video", "How to skim a passage", 1], ["PDF", "The question types", 1], ["Video", "True, false or not given", 0], ["Reading", "Keeping to time", 0]];
const LINE = "The library opens at half past nine on Saturdays.";
const NOTES = [
  ["Many student", "Agreement: “Many students”. Check every plural once more before you hand in."],
  ["In the other hand", "We say “On the other hand”."],
  ["it saves two hours a day", "Good. A clear, real example is what the examiner is looking for."],
];
const SCORES = [["Task response", 7], ["Coherence and cohesion", 6], ["Lexical resource", 7], ["Grammatical range and accuracy", 6]];

export function createDesk({ still }) {
  const exam = createExam(), room = $("#room"), device = $("#device"), power = $("#power"), say = $("#desk-say"), shine = $("#shine"), things = $("#things");
  let open = "", dark = false, lamp = 1, painted = 0;

  things.innerHTML = Object.entries(THINGS).map(([k, [l, t, r, b]]) => `<button type="button" value="${k}" aria-pressed="false" style="left:${l * 100}%;top:${t * 100}%;width:${(r - l) * 100}%;height:${(b - t) * 100}%"><span>${NAMES[k]}</span></button>`).join("");

  // ── The parts of the platform ─────────────────────────────────────────────
  const screens = Object.fromEntries(Object.keys(NAMES).filter((k) => k !== "exam").map((k) => {
    const el = document.createElement("div");
    el.className = "exam app"; el.hidden = true; device.append(el);
    return [k, el];
  }));
  const page = (k, title, body, side = "") => { screens[k].innerHTML = `<div class="exam-top"><b>${title}</b><span>${side}</span></div><div class="app-body">${body}</div>`; };
  const go = (words, to, more = "") => `<button type="button" class="act" data-to="${to}"${more}>${words}</button>`;

  let paid = 0;
  function join(step = 0) {
    paid = step;
    if (step === 0) return page("join", "Courses", `<div class="card"><h5>IELTS Academic, from the start</h5><p>24 lessons, 8 practice papers and a study planner</p><p class="price">৳1,500</p></div><p class="quiet">Watch a preview lesson before you pay for anything.</p>${go("Join this course", "pay")}`);
    if (step === 1) return page("join", "Pay with bKash", `<ol class="ways"><li>Send <b>৳1,500</b> to our bKash number</li><li>Use the reference <b>SSB-4K7Q</b></li><li>Tell us the transaction ID</li></ol><p class="field" id="trx">Transaction ID</p>${go("Fill in a sample ID", "fill")}`, "Step 2 of 3");
    if (step === 2) return page("join", "Pay with bKash", `<div class="card"><h5>We're checking your payment</h5><p>A person matches it with our bKash statement, within 24 hours.</p></div>${go("Skip the wait", "in")}`, "Step 3 of 3");
    page("join", "You're in", `<div class="card good"><h5>Your course is open</h5><p>It stays open for a year. What you've finished is kept, even after that.</p></div>${go("Start the first lesson", "lessons")}`);
  }
  const done = LESSONS.map((l) => l[2]);
  function lessons() {
    const n = done.filter(Boolean).length;
    page("lessons", "IELTS Academic", `<p class="bar" role="img" aria-label="${n} of 4 lessons finished"><i style="width:${n * 25}%"></i></p><ul class="list">${LESSONS.map(([kind, name], i) => `<li><button type="button" data-lesson="${i}" aria-pressed="${!!done[i]}"><i></i><span>${name}<small>${kind}</small></span></button></li>`).join("")}</ul>${n === 4 ? go("Sit the practice exam", "exam") : `<p class="quiet">Tap a lesson to finish it.</p>`}`, `${n} of 4`);
  }
  let heard = false;
  function listening(said = "") {
    page("listening", "Listening", `<button type="button" class="play" data-to="play"${heard ? " disabled" : ""}><i></i>${heard ? "Played" : "Play the recording"}</button><p class="quiet">${heard ? "It doesn't play again, so choose what you heard." : "You will hear it once. Turn your sound on."}</p><fieldset><legend>When does the library open on Saturdays?</legend>${["9:00", "9:30", "10:30"].map((t) => `<label><input type="radio" name="heard" value="${t}"><i></i>${t}</label>`).join("")}</fieldset><p class="said" role="status">${said}</p>`);
  }
  function play() {
    heard = true; listening("");
    const talk = window.speechSynthesis, button = $(".play", screens.listening), written = () => { button.classList.remove("on"); $(".said", screens.listening).textContent = `This device can't read aloud, so here it is in writing: “${LINE}”`; };
    if (!talk) return written();
    const line = new SpeechSynthesisUtterance(LINE), voices = talk.getVoices().filter((v) => /^en/i.test(v.lang)), silent = setTimeout(written, 2500);
    line.lang = "en-GB"; line.voice = voices.find((v) => v.localService) || voices[0] || null; line.rate = 0.92;
    line.onstart = () => clearTimeout(silent); line.onend = () => button.classList.remove("on"); line.onerror = () => { clearTimeout(silent); written(); };
    button.classList.add("on"); talk.cancel(); talk.speak(line);
  }
  function writing(note = -1) {
    const mark = (i) => `<button type="button" data-note="${i}" aria-pressed="${i === note}" class="${i === 2 ? "well" : ""}">${NOTES[i][0]}</button>`;
    page("writing", "Writing, Task 2", `<p class="essay">${mark(0)} in my town now study at home. ${mark(1)}, some people miss the classroom. I study at home because ${mark(2)}, which I spend on reading.</p><p class="note" role="status">${note < 0 ? "Tap what the teacher marked." : NOTES[note][1]}</p><dl class="crit">${SCORES.map(([k, v]) => `<div><dt>${k}</dt><dd>${v}</dd></div>`).join("")}</dl>`, "Band 6.5");
  }
  function speaking(when = "", after = false) {
    page("speaking", "Speaking", `<div class="chat"><p>Hello! I'm your Speaking instructor. When suits you for the first call?</p>${when ? `<p class="me">${when}, please.</p><p>Booked. We'll do three mock tests, and I'll write you feedback after.</p>` : `<div class="pick">${["Thursday, 8 pm", "Friday, 5 pm"].map((t) => `<button type="button" data-when="${t}">${t}</button>`).join("")}</div>`}${after ? `<div class="card good"><h5>After the call</h5><p>Mock tests: 6.0, 6.5, 6.5. “Your answers got longer and calmer each time. Next week, less looking at your notes.”</p></div>` : ""}</div>${when && !after ? go("See what comes after", "after", ` data-time="${when}"`) : ""}`, "on WhatsApp");
  }
  const bandOf = (n) => BANDS.find(([raw]) => n >= raw)?.[1].toFixed(1) || "Below 4";
  function results() {
    page("results", "Your result", `<p class="band"><strong id="band-now">7.5</strong>Academic Reading</p><label class="slide">Right answers <output id="right-now">33 of 40</output><input type="range" min="0" max="40" value="33" id="right-of" aria-label="Right answers out of 40"></label><p class="quiet">Slide it. Afterwards every question can be read again, your answer beside the right one.</p>`);
  }
  window.speechSynthesis?.getVoices();   // some browsers only start loading them when asked
  join(); lessons(); listening(); writing(); speaking(); results();

  device.addEventListener("click", (e) => {
    const b = e.target.closest("button"), d = b?.dataset;
    if (!d || !b.closest(".app")) return;
    const from = b.closest(".app");
    if (d.lesson) { done[d.lesson] = !done[d.lesson]; lessons(); }
    else if (d.note) writing(+d.note);
    else if (d.when) speaking(d.when);
    else if (d.to === "after") speaking(d.time, true);
    else if (d.to === "pay") join(1);
    else if (d.to === "fill") { $("#trx").textContent = "9HX2T7KLMN"; $("#trx").classList.add("filled"); b.textContent = "Send it"; d.to = "sent"; return; }
    else if (d.to === "sent") join(2);
    else if (d.to === "in") join(3);
    else if (d.to === "play") play();
    else if (d.to) return choose(d.to, true);
    // The part was drawn again: whoever is on a keyboard stays where they were.
    if (from.contains(document.activeElement) || document.activeElement === document.body) $("button:not([disabled]),input", from.querySelector(d.lesson ? `li:nth-child(${+d.lesson + 1})` : d.note ? ".essay" : ".app-body"))?.focus({ preventScroll: true });
  });
  device.addEventListener("input", (e) => {
    if (e.target.id === "right-of") { $("#right-now").textContent = `${e.target.value} of 40`; $("#band-now").textContent = bandOf(+e.target.value); }
    if (e.target.name === "heard") $(".said", screens.listening).textContent = !heard ? "Listen first. It plays once." : e.target.value === "9:30" ? "Right: half past nine." : "Not quite. It was half past nine, 9:30.";
  });

  // ── The room ───────────────────────────────────────────────────────────────
  function choose(k, focus) {
    if (k === open) return;
    open = k;
    for (const b of things.children) b.setAttribute("aria-pressed", b.value === k);
    for (const [name, el] of Object.entries(screens)) el.hidden = name !== k;
    $("#paper").hidden = k !== "exam";
    say.textContent = SAY[k];
    const [l, t, r, b] = THINGS[k];
    shine.style.cssText = `left:${((l + r) / 2) * 100}%;top:${((t + b) / 2) * 100}%;width:${(r - l) * 230}%`;
    if (focus) $("button,input", k === "exam" ? $("#paper") : screens[k])?.focus({ preventScroll: true });
  }
  things.addEventListener("click", (e) => { const b = e.target.closest("button"); if (b) choose(b.value); });

  power.addEventListener("click", () => {
    dark = !dark;
    room.classList.toggle("dark", dark); device.classList.toggle("glow", dark);
    power.textContent = dark ? "Power's back" : "Power cut";
    exam.connect(!dark);
    say.textContent = dark ? "Load-shedding: the lights and the internet are gone, but nothing on the phone is lost." : SAY[open];
  });

  function paint() {
    const size = Math.min(2, (room.clientWidth * Math.min(devicePixelRatio || 1, 2)) / 800);
    if (!room.clientWidth || Math.abs(size - painted) < 0.12) return;
    painted = size;
    roomPictures(size).forEach((c, i) => { c.className = i ? "out" : "lit"; c.setAttribute("aria-hidden", "true"); $(`.${c.className}`, room)?.remove(); room.prepend(c); });
  }
  (document.fonts?.load("700 50px 'Cormorant Garamond'", "7.5") || Promise.resolve()).then(paint, paint);
  choose("exam");

  return {
    el: room, parts: [room, $(".hand")], paint,
    /** How much of the lamp is left, 1 to 0: the page around the room dims with it. */
    get lamp() { return lamp; },
    tick(dt) { const to = dark ? 0 : 1; lamp = still || Math.abs(to - lamp) < 0.004 ? to : lamp + (to - lamp) * (1 - Math.exp(-dt * 6)); },
  };
}
