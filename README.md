# 💼 Asif Ahamed Siddique - Portfolio

> AI and full-stack engineer

[![Live Demo](https://img.shields.io/badge/demo-live-brightgreen)](https://asifahamed3720.github.io)
[![GitHub](https://img.shields.io/badge/github-AsifAhamed3720-blue)](https://github.com/AsifAhamed3720)
[![LinkedIn](https://img.shields.io/badge/linkedin-connect-0077b5)](https://www.linkedin.com/in/asif-ahamed-709279379)

![The first screen: my name spelled in points of light, beside a liver vessel made of the same points](images/readme/hero.webp)

---

## 🌟 About

A portfolio you can play with. One cloud of 30,002 points runs through the whole page: it spells my name, then turns into each project as you scroll, and every project is something you can use instead of a screenshot.

It's plain HTML, CSS and JavaScript, with the 3D written straight in WebGL2. There are no frameworks, no libraries and no build step.

**Live site:** [asifahamed3720.github.io](https://asifahamed3720.github.io)

My previous portfolio is still up at [asifahamed3720.github.io/old-portfolio](https://asifahamed3720.github.io/old-portfolio/).

---

## 🎯 Projects

| | |
|---|---|
| ![A student's desk at night, with a laptop, a tablet, papers and a sleeping cat](images/readme/desk.webp) | **[Smart Student Blueprint](https://smartstudentbp.com)**<br>An edtech platform I built and run with my co-founder.<br><br>**Try:** open the things on the desk, answer exam questions, then cut the power.<br><br>*Next.js, TypeScript, FastAPI, PostgreSQL* |
| ![Outlines from a CT scan, stacked in space](images/readme/scan.webp) | **[From Normals to Mesh](https://github.com/AsifAhamed3720/3d-reconstruction-of-blood-vessels-of--liver)**<br>My dissertation: 3D liver vessels from CT scans.<br><br>**Try:** watch the outlines become a vessel, turn it, and compare any layer with the scan.<br><br>*Python, Open3D, SimpleITK, SciPy* |
| ![Two crawlers side by side, 3 pages on topic against 28](images/readme/crawler.webp) | **Budgeted web crawler**<br>An intelligent crawler that retrieves results based on your queries.<br><br>**Try:** race it against breadth-first, or pick the links yourself.<br><br>*Python, Sentence-BERT, PyTorch, asyncio* |
| ![A sea turtle swimming towards a beach](images/readme/sea.webp) | **SEATRU**<br>A site for Malaysia's Sea Turtle Research Unit, made in a team of four.<br><br>**Try:** bring a tagged turtle to her beach, then import her tag file twice.<br><br>*Laravel, PHP, MySQL, React* |
| ![A budgeting app with coins stacked in jars](images/readme/budget.webp) | **Balance Buddy**<br>An Android app for expenses and subscriptions.<br><br>**Try:** drop expenses into the jars, then press "Next day" until the renewal warning comes.<br><br>*Kotlin, Firebase, WorkManager* |
| ![The word Python spelled in points](images/readme/skills.webp) | **Skills and timeline**<br>What I've built things with, and when.<br><br>**Try:** pick a skill. The points spell it, and the page says which project used it. |

---

## ✨ Features

### 🎨 Interactive
- **One cloud of points** - the same points become stars, a vessel, a web of pages, the sea and a heap of coins
- **A story behind each project** - what the problem was, my part, and what every tool was used for. Each has its own link, such as `#case-crawler`
- **Short version** - the whole portfolio on one screen, for anyone in a hurry
- **Full-screen menu** - About me, Projects, Timeline and Contact
- **Dark and light** - the new theme spreads from the button as a circle, and your choice is remembered

### 🚀 Performance
- **About 1 MB for everything**, and the first words show in about a second on a simulated slow phone
- **Words first** - the text and controls work before the 3D has loaded
- **Fewer points where it matters** - small devices get 13,000, and any device that struggles drops lower
- **Rests when you do** - drawing stops when nothing on screen is moving

### 📱 Made for phones too
- Every section has its own phone layout
- In the scan, one flick is one step, so a picture never stops halfway
- Phones download smaller pictures

### ♿ When things aren't ideal
- **No WebGL2, or no graphics chip:** still pictures and 2D drawings take over, and everything stays readable
- **Reduced motion:** things change in place instead of moving

---

## 🏗️ Architecture

```
├── index.html                 # All the words, the menu and the stories
├── css/
│   └── style.css              # Both themes, every layout
├── js/
│   ├── app.js                 # Ties the scroll position to the scenes, runs each frame
│   ├── scene.js               # The WebGL2 drawing: points, arrows, vessel surface
│   ├── shapes.js, sample.js   # Turn pictures and words into places for the points
│   ├── worlds.js              # Each section's own colours
│   ├── nav.js, sheets.js      # The menus and the dialogs
│   ├── skills.js, end.js      # The skills and the last screen
│   ├── theme.js               # Dark and light
│   │
│   ├── desk.js, room.js, exam.js                      # Smart Student Blueprint
│   ├── mesh.js, layers.js, vessel-*.js, ct-layers.js  # From Normals to Mesh
│   ├── race.js, web.js, web-data.js                   # Web crawler
│   ├── sea.js, beach.js, turtle.js, swim.js           # SEATRU
│   └── budget.js                                      # Balance Buddy
├── fonts/                     # Cormorant Garamond
├── images/                    # The desk, the stills and the share picture
└── Files/                     # My CV
```

**How a frame is made:** `app.js` turns the scroll position into a plan, saying which shapes the points are between and how far along. `scene.js` moves every point on the graphics card, and each project's own file runs whatever you can touch.

---

## 🛠️ Technologies

- **HTML, CSS and JavaScript modules** - nothing to install, and GitHub Pages serves the files as they are
- **WebGL2** - moves and colours the points, and draws the vessel's surface
- **Canvas 2D** - the beach, the coins, the scan layers and the links between pages
- **Blender** - the desk is a 3D scene, rendered once with the lamp on and once with the power out

---

## 🚀 Quick Start

JavaScript modules need a local server, so opening `index.html` by double-clicking won't work.

```bash
git clone https://github.com/AsifAhamed3720/AsifAhamed3720.github.io.git
cd AsifAhamed3720.github.io
```

**Python**
```bash
python -m http.server 8000
# Open http://localhost:8000
```

**Node.js**
```bash
npx serve
# Open http://localhost:3000
```

**VS Code:** install the "Live Server" extension, then right-click `index.html` and choose "Open with Live Server".

---

## 🎨 Customization

| To change | Edit |
|---|---|
| Colours of the dark and light themes | `:root` and `[data-theme=light]` at the top of `css/style.css` |
| The colours behind each section | `WORLDS` in `js/worlds.js` |
| The words, the timeline and the stories | `index.html` |
| The skills, and which project used each | `SKILLS` in `js/skills.js` |
| What can be tapped on the desk | `THINGS` in `js/room.js` |
| The order of shapes on the first screen | `PARADE` in `js/app.js` |

For example, a skill is its name and the projects that used it:

```javascript
["PostgreSQL", SSB],
["Python", MESH, CRAWLER, SSB],
```

---

## 📱 Browser Support

| Browser | Version |
|---|---|
| Chrome and Edge | 108 or newer |
| Firefox | 121 or newer |
| Safari, on Mac and iPhone | 16 or newer |

Built and tested in Chrome and Edge. The versions listed are the first with every feature the page relies on.

---

## 📚 Where the data comes from

- **The vessel** comes from my dissertation code, in a corrected run from 2026, on a scan from the public 3D-IRCADb-01 set (IRCAD, France)
- **The crawl race** was recorded on [fisheries.noaa.gov](https://www.fisheries.noaa.gov) in December 2026: 40 visits for each crawler, one run per topic. It's a demonstration, not a benchmark
- **Made up for the page:** the turtle, her route, the nests, the budget amounts, and the course and prices on the desk

---

## 🤝 Contributing

This is a personal portfolio, but suggestions are welcome. If you find a bug or have an idea, open an issue, or fork it and send a pull request.

---

## 📄 License

Feel free to use this code as inspiration for your own portfolio, but please don't copy it entirely. Make it your own! 🎨

---

## 📬 Contact

**Asif Ahamed Siddique**

- 🌐 Portfolio: [asifahamed3720.github.io](https://asifahamed3720.github.io)
- 💼 LinkedIn: [linkedin.com/in/asif-ahamed-709279379](https://www.linkedin.com/in/asif-ahamed-709279379)
- 💻 GitHub: [@AsifAhamed3720](https://github.com/AsifAhamed3720)
- 📧 Email: asif.ahamed3720@gmail.com

---

## 🙏 Acknowledgments

- **Desk models:** the lamp, plant, books, tea set, stationery and wood are from [Poly Haven](https://polyhaven.com) (CC0)
- **Font:** [Cormorant Garamond](https://github.com/CatharsisFonts/Cormorant), under the SIL Open Font License
- **Scan data:** 3D-IRCADb-01, by IRCAD
- **Web pages:** NOAA Fisheries

---

## 📊 Stats

![Code Size](https://img.shields.io/github/languages/code-size/AsifAhamed3720/AsifAhamed3720.github.io)
![Last Commit](https://img.shields.io/github/last-commit/AsifAhamed3720/AsifAhamed3720.github.io)
![Website Status](https://img.shields.io/website?url=https%3A%2F%2Fasifahamed3720.github.io)

---

<div align="center">

**Built with ❤️ by Asif Ahamed Siddique**

</div>
