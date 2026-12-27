// The menu, the short version and the stories behind each project: dialogs that
// open over the page, so nothing in the scenes has to move. All but the menu
// have their own address (#short, #case-exam …), so one can be sent to somebody.
const sheets = [...document.querySelectorAll("dialog")];
const clean = () => history.replaceState(null, "", location.pathname + location.search);

function open(id) {
  const sheet = sheets.find((d) => d.id === id);
  if (!sheet || sheet.open) return;
  sheets.forEach((d) => d.open && d.close());
  sheet.showModal();
  sheet.scrollTop = 0;
  if (id !== "menu") history.replaceState(null, "", `#${id}`);
}

document.addEventListener("click", (e) => {
  const opener = e.target.closest("[data-open]");
  if (opener) { e.preventDefault(); open(opener.dataset.open); return; }
  const sheet = e.target.closest("dialog");
  // A link to a scene closes the sheet on its way; a click outside does too.
  if (sheet && (e.target === sheet || e.target.closest("[data-close]"))) sheet.close();
});
sheets.forEach((d) => d.addEventListener("close", () => { if (location.hash === `#${d.id}`) clean(); }));
addEventListener("hashchange", () => open(location.hash.slice(1)));
open(location.hash.slice(1));

export const covered = () => sheets.some((d) => d.open);
