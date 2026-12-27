// The practice exam on the desk's phone: three questions that look like the real
// exam screen, written for this page. When the power goes, the Wi-Fi goes: as on
// the real site, every change is kept on the device at once and sent when it can
// be, and only what arrived in time counts.
const SECONDS = 180;
const $ = (s, el = document) => el.querySelector(s);

const PASSAGE = [
  ["A", `A sea turtle egg has no sex when it is laid. <mark data-q="1">The temperature of the sand around it settles that</mark>, and it does so mainly <mark data-q="3">during the middle third of incubation</mark>, which lasts about two months in all.`],
  ["B", `Near 29 °C, a nest tends to produce males and females in similar numbers. A few degrees cooler and most hatchlings are male. A few degrees warmer and most are female, so on some warming beaches nearly every young turtle is now female.`],
  ["C", `People can help. <mark data-q="2">Some teams shade the nests with cloth. Others move the eggs to a cooler hatchery</mark>, where the temperature is checked until the turtles come out.`],
];
const QUESTIONS = [
  { ask: "What decides whether a turtle becomes male or female?", options: ["The age of its mother", "The warmth of the sand", "The size of the egg", "The depth of the water"], letters: true, right: "The warmth of the sand",
    why: "Paragraph A: the temperature of the sand settles it." },
  { ask: "“Shading a nest costs less than moving the eggs.” Is this true, false or not given?", options: ["True", "False", "Not given"], right: "Not given",
    why: "Paragraph C mentions both, but never what either one costs." },
  { ask: "Complete the sentence with one word from the passage.", before: "Temperature matters most in the middle", after: "of incubation.", right: "third",
    why: "Paragraph A: “during the middle third of incubation”." },
];
const LETTERS = "ABCD";

export function createExam() {
  const device = $("#device"), pane = $("#exam-questions"), note = $("#exam-note"), clock = $("#exam-clock"), saved = $("#exam-saved");
  const banner = $("#exam-banner");
  const answers = [null, null, null], server = [null, null, null];
  let endsAt = null, done = false, ticking = 0, online = true, locked = false;

  $("#exam-passage").innerHTML = `<h4>The sand decides</h4>` + PASSAGE.map(([l, t]) => `<p><b>${l}</b>${t}</p>`).join("");

  const answered = () => answers.filter((a) => a !== null && a !== "").length;

  function paint() {
    pane.innerHTML = QUESTIONS.map((q, i) => `
      <fieldset id="q${i + 1}"><legend><span>${i + 1}</span>${q.ask}</legend>
      ${q.options
        ? q.options.map((o, k) => `<label><input type="radio" name="q${i}" value="${o}" id="q${i}-${k}"><i></i>${q.letters ? LETTERS[k] + ". " : ""}${o}</label>`).join("")
        : `<p class="gap">${q.before} <input type="text" id="q${i}-gap" aria-label="Missing word" autocomplete="off" autocapitalize="off" spellcheck="false" maxlength="20"> ${q.after}</p>`}
      </fieldset>`).join("");
  }

  function progress() {
    document.querySelectorAll("#exam-nav a").forEach((a, i) => a.classList.toggle("has", !!answers[i]));
    $("#exam-count").textContent = `${answered()}/3`;
  }

  function begin() {
    if (endsAt || done) return;
    endsAt = Date.now() + SECONDS * 1000;
    ticking = setInterval(tick, 250);
  }
  function tick() {
    const left = Math.max(0, Math.ceil((endsAt - Date.now()) / 1000));
    clock.textContent = `${Math.floor(left / 60)}:${String(left % 60).padStart(2, "0")}`;
    clock.classList.toggle("low", left <= 30);
    if (left) return;
    if (online) return submit(true);
    // No connection at the deadline: the paper locks, and hands itself in later.
    clearInterval(ticking); locked = true; pane.inert = true;
    note.textContent = "Time is up. The answers that got through before the power went are the ones that count. The paper hands itself in when it's back.";
  }

  function save(words) {
    clearTimeout(answer.t);
    saved.textContent = "Saving…";
    answer.t = setTimeout(() => {
      if (!online || done) return;
      const late = answers.filter((a, i) => a !== server[i]).length;
      server.splice(0, 3, ...answers); saved.textContent = "Saved"; progress();
      if (words) note.textContent = late ? `Back on. ${late === 1 ? "One answer was" : `${late} answers were`} waiting here and went in by ${late === 1 ? "itself" : "themselves"}.` : "Back on. Nothing was lost.";
    }, words ? 900 : 350);
  }

  /** The Wi-Fi, which goes and comes back with the power. */
  function connect(on) {
    online = on; banner.hidden = on; device.classList.toggle("offline", !on);
    if (!on) { clearTimeout(answer.t); saved.textContent = answered() ? "Not saved, reconnecting…" : ""; note.textContent = "Keep answering. Everything is kept on the phone until the Wi-Fi is back."; return; }
    if (locked) { locked = false; pane.inert = false; submit(true); note.textContent = "Back on. The paper handed itself in with what had arrived in time."; return; }
    if (done) { note.textContent = ""; return; }
    save(true);
  }

  function answer(i, value) {
    if (done || locked) return;
    begin();
    answers[i] = value.trim() || null;
    if (online) save(); else saved.textContent = "Not saved, reconnecting…";
    progress();
  }

  function submit(timeUp) {
    if (done) return;
    if (!online) { note.textContent = "It can't be handed in without Wi-Fi. Your answers are safe on the phone, so try again when the power is back."; return; }
    if (!timeUp) { server.splice(0, 3, ...answers); progress(); }
    done = true; clearTimeout(answer.t); saved.textContent = "";
    clearInterval(ticking);
    const marks = QUESTIONS.map((q, i) => (server[i] || "").toLowerCase() === q.right.toLowerCase());
    const score = marks.filter(Boolean).length;
    pane.innerHTML = `<div class="result" tabindex="-1"><p><strong>${score}</strong> out of 3</p>
      <p>${timeUp ? "Time ran out, so the paper handed itself in with everything you had saved." : "Marked the moment you submitted, as on the real site."}</p></div>` +
      QUESTIONS.map((q, i) => `<div class="mark ${marks[i] ? "ok" : "no"}"><h5><span>${i + 1}</span>${marks[i] ? "Correct" : server[i] ? "Not quite" : "No answer"}: ${q.right}</h5><p class="yours"></p><p>${q.why}</p></div>`).join("");
    // What the visitor typed goes in as text, never as markup.
    pane.querySelectorAll(".yours").forEach((p, i) => { if (!marks[i] && server[i]) p.textContent = `You answered: ${server[i]}`; else p.remove(); });
    device.classList.add("done");
    showTab("questions");
    $("#exam-submit").textContent = "Try again";
    $(".result", pane).focus({ preventScroll: true });
    pane.scrollTop = 0;
  }

  function reset() {
    done = false; endsAt = null; answers.fill(null); server.fill(null);
    clearInterval(ticking);
    device.classList.remove("done");
    clock.textContent = "3:00"; clock.classList.remove("low"); saved.textContent = "";
    $("#exam-submit").textContent = "Submit";
    paint(); progress();
  }

  function showTab(name) {
    device.dataset.tab = name;
    document.querySelectorAll("#exam-tabs button").forEach((b) => b.setAttribute("aria-pressed", b.value === name));
  }

  pane.addEventListener("change", (e) => { const i = +e.target.id[1]; answer(i, e.target.value); });
  pane.addEventListener("input", (e) => { if (e.target.type === "text") answer(+e.target.id[1], e.target.value); });
  $("#exam-tabs").addEventListener("click", (e) => e.target.value && showTab(e.target.value));
  $("#exam-nav").addEventListener("click", (e) => {
    const a = e.target.closest("a");
    if (!a) return;
    e.preventDefault(); showTab("questions");
    const q = $(a.getAttribute("href"));
    if (q) pane.scrollTo({ top: q.offsetTop - pane.offsetTop, behavior: "smooth" });
  });
  $("#exam-submit").addEventListener("click", () => (done ? reset() : submit(false)));

  paint(); progress(); showTab("questions");

  return { connect };
}
