// The race's web: 150 real pages of fisheries.noaa.gov, and the order in which
// each crawler visited them (web-data.js, recorded). Nothing here is simulated
// except where each page is drawn. No drawing, so it can be checked on its own.
import { TITLES, PLACES, ON_TOPIC, LINKS, START, BREADTH, BEST } from "./web-data.js";

export { TOPICS } from "./web-data.js";
export const PAGES = TITLES.length;

let web;
/** Pages with a title, a place on the map and the pages they link to. */
export const makeWeb = () => (web ??= {
  start: START,
  pages: TITLES.map((title, i) => ({ title, x: PLACES[i * 2] / 1000, y: PLACES[i * 2 + 1] / 1000, links: new Set(LINKS[i]) })),
});

export const onTopic = (_, page, topic) => ON_TOPIC[page][topic] === "1";

/** The visits a crawler made, in order: [{ page, from }]. */
export const crawl = (_, topic, budget, smart) => (smart ? BEST[topic] : BREADTH).slice(0, budget).map(([page, from]) => ({ page, from }));
