// The last screen: what time it is where I am, and an address you can copy.
const clock = document.querySelector("#clock"), copy = document.querySelector("#copy"), ZONE = "Asia/Dhaka";

/** Minutes a time zone is ahead of UTC at this moment. */
const ahead = (timeZone) => { const now = new Date(), at = (tz) => new Date(now.toLocaleString("en-US", { timeZone: tz })); return Math.round((at(timeZone) - at("UTC")) / 60000); };
function tell() {
  const time = new Date().toLocaleTimeString("en-US", { timeZone: ZONE, hour: "numeric", minute: "2-digit" }).toLowerCase();
  const gap = ahead(ZONE) + new Date().getTimezoneOffset(), h = Math.abs(gap) / 60, hours = `${+h.toFixed(2)} hour${h === 1 ? "" : "s"}`;
  clock.textContent = `It's ${time} in Chattogram, Bangladesh, ${gap ? `${hours} ${gap > 0 ? "ahead of" : "behind"} you` : "the same time as where you are"}.`;
}
tell();
setInterval(tell, 15000);

copy.addEventListener("click", async () => {
  try { await navigator.clipboard.writeText(copy.value); copy.textContent = "Copied"; }
  catch {                              // not allowed here: select it, so one key press copies it
    const r = document.createRange(); r.selectNodeContents(copy.closest("li").querySelector("b")); getSelection().removeAllRanges(); getSelection().addRange(r); copy.textContent = "Selected";
  }
  setTimeout(() => { copy.textContent = "Copy"; }, 2500);
});
