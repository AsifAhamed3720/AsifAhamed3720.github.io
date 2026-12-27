// A sentence with one word to change: "I've built things with … in …". The points
// spell the word (app.js); this keeps the rest of the sentence true.
const $ = (s) => document.querySelector(s);
const SSB = ["Smart Student Blueprint", "#ssb"], MESH = ["From Normals to Mesh", "#scan"], CRAWLER = ["the crawler", "#race"], SEATRU = ["SEATRU", "#seatru"], BUDDY = ["Balance Buddy", "#balance"], BRICK = ["a brick game for a Java course"], SMALLER = ["smaller projects"];
const SKILLS = [
  ["Python", MESH, CRAWLER, SSB], ["TypeScript", SSB], ["JavaScript", SEATRU], ["Kotlin", BUDDY], ["Java", BRICK], ["PHP", SEATRU], ["C++", SMALLER],
  ["PyTorch", CRAWLER], ["Sentence-BERT", CRAWLER], ["TensorFlow", SMALLER], ["Open3D", MESH], ["SimpleITK", MESH], ["SciPy", MESH],
  ["React", SEATRU, SSB], ["Next.js", SSB], ["Laravel", SEATRU], ["FastAPI", SSB], ["PostgreSQL", SSB], ["MySQL", SEATRU], ["Firebase", BUDDY], ["Android", BUDDY], ["Docker", SMALLER], ["Klaviyo", ["Artic Maze&#44; for clients' online stores"]],
];

/** `onWord` hears that the word has changed. */
export function createSkills(onWord) {
  const word = $("#skill-word"), where = $("#skill-where"), list = $("#skill-list");
  list.innerHTML = SKILLS.map(([s]) => `<button type="button" aria-pressed="false">${s}</button>`).join(" ");
  /** As large as the line and the screen allow. */
  function fit() {
    word.style.fontSize = "100px";
    const r = document.createRange(); r.selectNodeContents(word);
    word.style.fontSize = `${Math.min(word.clientWidth / (r.getBoundingClientRect().width / 100) * 0.97, word.clientHeight * 0.98)}px`;
  }
  function pick(skill, quiet) {
    const [, ...used] = SKILLS.find(([s]) => s === skill), names = used.map(([n, to]) => (to ? `<a href="${to}">${n}</a>` : n));
    for (const b of list.children) b.setAttribute("aria-pressed", b.textContent === skill);
    word.textContent = skill; fit();
    where.innerHTML = `${skill === "Klaviyo" ? "at" : "in"} ${names.join(", ").replace(/, ([^,]*)$/, " and $1")}.`;
    if (!quiet) onWord();
  }
  list.addEventListener("click", (e) => { const b = e.target.closest("button"); if (b && b.textContent !== word.textContent) pick(b.textContent); });
  pick("Python", true);
  return { word, fit };
}
