# Asif Ahamed Siddique, portfolio

AI and full-stack engineer. Live at [asifahamed3720.github.io](https://asifahamed3720.github.io).

One cloud of 30,002 points runs through the whole page. It spells my name, then becomes each project as you scroll, and every project is something you can use instead of a screenshot.

| Section | Project | What you can do there |
|---|---|---|
| Desk | [Smart Student Blueprint](https://smartstudentbp.com), an edtech platform | Open the things on a student's desk, answer exam questions, cut the power |
| Scan | [From Normals to Mesh](https://github.com/AsifAhamed3720/3d-reconstruction-of-blood-vessels-of--liver), my dissertation | Watch CT outlines become a 3D vessel, turn it, compare any layer with the scan |
| Crawler | Budgeted web crawler | Race it against breadth-first on recorded pages, or steer one yourself |
| Turtle | SEATRU, a site for Malaysia's Sea Turtle Research Unit | Bring a tagged turtle to its beach and import her tag file |
| Budget | Balance Buddy, an Android app | Drop expenses into a budget and see the renewal warning |
| Skills | | Pick a skill and see where I used it |
| Timeline | | My work, degree and projects by date, linked to their sections |

## Run it

There's nothing to install or build: it's HTML, CSS and JavaScript modules, with the 3D written straight in WebGL2. Modules need a server, so opening `index.html` as a file won't work.

```bash
python -m http.server 8000
```

Then open <http://localhost:8000>.

## How it's laid out

```
index.html        All the words, the short version and the stories
css/style.css     Both themes, every layout
js/app.js         Ties the scroll position to the scenes and runs each frame
js/scene.js       The WebGL2 drawing: points, arrows, vessel surface
js/shapes.js      Turns pictures and words into places for the points
js/worlds.js      Each section's own colours
js/nav.js, skills.js, end.js, sheets.js, theme.js
                  The menus, the skills, the ending, the dialogs, dark and light
js/desk.js, room.js, exam.js                  Smart Student Blueprint
js/mesh.js, layers.js, vessel-*.js, ct-layers.js   From Normals to Mesh
js/race.js, web.js, web-data.js               Web crawler
js/sea.js, beach.js, turtle.js, swim.js       SEATRU
js/budget.js                                  Balance Buddy
fonts/, images/   Cormorant Garamond, the desk, the stills and the share picture
Files/            My CV
```

## When things aren't ideal

- **No WebGL2, or no graphics chip to run it:** the page switches to still pictures and 2D drawings, and everything stays readable.
- **Reduced motion:** things change in place instead of moving.
- **Slow devices:** the words come first and the 3D loads after them. Phones get fewer points, and any device that struggles drops to fewer still.

## Where the data comes from

- The student's desk is a 3D scene rendered in Blender, once with the lamp on and once with the power out. The lamp, plant, books, tea set, stationery and wood come from [Poly Haven](https://polyhaven.com), free to use (CC0).
- The vessel comes from my dissertation code, in a corrected run from 2026, on a scan from the public 3D-IRCADb-01 set (IRCAD, France).
- The crawl race was recorded on [fisheries.noaa.gov](https://www.fisheries.noaa.gov) in December 2026: 40 visits for each crawler, one run per topic. It's a demonstration, not a benchmark.
- The turtle, her route, the nests and the budget amounts are made up, and the page says so.
- Headings are set in [Cormorant Garamond](https://github.com/CatharsisFonts/Cormorant), under the SIL Open Font License.

## Contact

[LinkedIn](https://www.linkedin.com/in/asif-ahamed-709279379) · [GitHub](https://github.com/AsifAhamed3720) · asif.ahamed3720@gmail.com
