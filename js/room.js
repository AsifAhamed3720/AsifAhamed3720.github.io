// Smart Student Blueprint: a student's desk at home, in the evening. It is
// painted here once. The points gather into it (the brighter a place, the more
// of them it gets, each in its own colour), and then the painting takes over.
// It is painted a second time as "whose light is this", so that when the lamp
// goes out the screens and the window are what is left.
export const ROOM = 13;                // the points' part number (scene.js)
const W = 800, H = 600;
/** Where things lie, as shares of the picture: left, top, right, bottom. */
export const THINGS = {
  join: [0.085, 0.665, 0.185, 0.90], lessons: [0.265, 0.43, 0.575, 0.725], listening: [0.205, 0.765, 0.355, 0.91], exam: [0.375, 0.75, 0.565, 0.925],
  writing: [0.585, 0.745, 0.80, 0.925], speaking: [0.60, 0.515, 0.735, 0.715], results: [0.485, 0.10, 0.635, 0.345],
};

const TAU = Math.PI * 2;
/** Paint twice: once in colour, and once as whose light it is (white: its own, black: the lamp's). */
function paint(size = 1) {
  const [art, whose] = [0, 1].map(() => { const c = document.createElement("canvas"); c.width = W * size; c.height = H * size; const g = c.getContext("2d", { willReadFrequently: true }); g.scale(size, size); return g; });
  whose.fillRect(0, 0, W, H);
  const lay = (own, draw) => {
    for (const [g, ink] of [[art, (r, gr, b, a = 1) => `rgba(${r},${gr},${b},${a})`], [whose, (r, gr, b, a = 1) => `rgba(${own * 255},${own * 255},${own * 255},${a})`]]) { g.save(); g.lineCap = g.lineJoin = "round"; draw(g, ink); g.restore(); }
  };
  const path = (g, pts, close = true) => { g.beginPath(); pts.forEach(([x, y]) => g.lineTo(x, y)); if (close) g.closePath(); };
  const glow = (g, ink, x, y, r, [cr, cg, cb], a) => { const f = g.createRadialGradient(x, y, 0, x, y, r); f.addColorStop(0, ink(cr, cg, cb, a)); f.addColorStop(0.45, ink(cr, cg, cb, a * 0.36)); f.addColorStop(1, ink(cr, cg, cb, 0)); g.fillStyle = f; g.fillRect(x - r, y - r, r * 2, r * 2); };
  const lines = (g, colour, width, list) => { g.strokeStyle = colour; g.lineWidth = width; g.beginPath(); for (const [a, b, c, d] of list) { g.moveTo(a, b); g.lineTo(c, d); } g.stroke(); };

  // The wall, in the lamp's light.
  lay(0, (g, ink) => { g.fillStyle = ink(24, 22, 38); g.fillRect(0, 0, W, H); glow(g, ink, 612, 282, 430, [255, 176, 92], 0.34); });

  // The window: night, a moon, the roofs and a coconut palm behind an iron grille.
  lay(1, (g, ink) => {
    g.beginPath(); g.rect(52, 44, 244, 236); g.clip();
    const sky = g.createLinearGradient(0, 44, 0, 280); sky.addColorStop(0, ink(38, 62, 132)); sky.addColorStop(0.7, ink(52, 92, 170)); sky.addColorStop(1, ink(98, 128, 190));
    g.fillStyle = sky; g.fillRect(52, 44, 244, 236);
    glow(g, ink, 226, 98, 70, [190, 215, 255], 0.5);
    g.fillStyle = ink(250, 246, 226); g.beginPath(); g.arc(226, 98, 21, 0, TAU); g.fill();
    g.fillStyle = ink(74, 106, 178); g.beginPath(); g.arc(217, 92, 18, 0, TAU); g.fill();
    g.fillStyle = ink(255, 255, 255); for (const [x, y, r] of [[78, 70, 1.6], [112, 98, 1.2], [140, 62, 1.7], [170, 118, 1.2], [94, 138, 1.4], [270, 62, 1.3], [272, 150, 1.5], [184, 78, 1]]) { g.beginPath(); g.arc(x, y, r, 0, TAU); g.fill(); }
    g.fillStyle = ink(5, 9, 22); path(g, [[52, 280], [52, 224], [92, 224], [92, 210], [118, 210], [118, 238], [176, 238], [176, 216], [184, 216], [184, 204], [206, 204], [206, 216], [246, 216], [246, 232], [296, 232], [296, 280]]); g.fill();
    g.strokeStyle = ink(5, 9, 22); g.lineWidth = 5; g.beginPath(); g.moveTo(140, 280); g.quadraticCurveTo(148, 210, 136, 160); g.stroke();
    g.lineWidth = 4; for (const [x, y, cx, cy] of [[92, 172, 110, 144], [100, 196, 108, 160], [126, 200, 122, 172], [168, 194, 160, 156], [180, 168, 160, 142], [150, 128, 146, 138], [112, 132, 122, 138]]) { g.beginPath(); g.moveTo(136, 160); g.quadraticCurveTo(cx, cy, x, y); g.stroke(); }
    g.fillStyle = ink(255, 206, 120); for (const [x, y] of [[62, 240], [104, 250], [194, 238], [222, 246], [262, 250], [276, 250], [194, 256]]) g.fillRect(x, y, 7, 8);
  });
  lay(0, (g, ink) => {
    g.strokeStyle = ink(30, 20, 16); g.lineWidth = 5; lines(g, ink(30, 20, 16), 5, [[113, 44, 113, 280], [174, 44, 174, 280], [235, 44, 235, 280], [52, 122, 296, 122], [52, 202, 296, 202]]);
    g.lineWidth = 9; g.strokeStyle = ink(150, 100, 62); g.strokeRect(50, 42, 248, 240);
    g.fillStyle = ink(176, 120, 74); g.fillRect(40, 282, 268, 9);
    // A curtain, drawn to one side.
    for (let i = 0; i < 6; i++) { const x = 292 + i * 8; g.strokeStyle = ink(...[[186, 78, 74], [140, 50, 54]][i % 2], 0.92); g.lineWidth = 8; g.beginPath(); g.moveTo(x, 30); g.bezierCurveTo(x + 5, 120, x - 5 - i, 200, x + 3 - i * 1.5, 302); g.stroke(); }
    lines(g, ink(196, 146, 92), 5, [[24, 30, 352, 30]]);
  });

  // A plant on the sill.
  lay(0, (g, ink) => {
    g.lineWidth = 3.5; for (const [x, y, k] of [[62, 226, -8], [72, 210, 0], [84, 216, 7], [94, 232, 12], [56, 246, -12]]) { g.strokeStyle = ink(74, 150, 92); g.beginPath(); g.moveTo(76, 262); g.quadraticCurveTo(76 + k * 0.4, y + 16, x, y); g.stroke(); g.fillStyle = ink(104, 186, 108); g.beginPath(); g.ellipse(x, y, 9, 5.5, k * 0.09 - 0.8, 0, TAU); g.fill(); }
    path(g, [[61, 258], [91, 258], [87, 283], [65, 283]]); g.fillStyle = ink(206, 112, 74); g.fill(); g.fillStyle = ink(232, 140, 98); g.fillRect(58, 255, 36, 6);
  });

  // The mark sheet, pinned to the wall.
  lay(0, (g, ink) => {
    g.translate(446, 128); g.rotate(-0.035); g.fillStyle = ink(12, 8, 8); g.fillRect(-52, -62, 108, 132);
    g.fillStyle = ink(246, 226, 190, 0.86); g.fillRect(-54, -66, 106, 130);
    lines(g, ink(88, 58, 40), 3, [[-42, -50, 8, -50], [-42, 26, 40, 26], [-42, 38, 40, 38], [-42, 50, 14, 50]]);
    g.fillStyle = ink(196, 60, 44); g.font = "700 50px 'Cormorant Garamond',Georgia,serif"; g.textAlign = "center"; g.fillText("7.5", -1, 12);
    g.fillStyle = ink(255, 96, 78); g.beginPath(); g.arc(-1, -62, 6, 0, TAU); g.fill();
  });

  // The desk.
  lay(0, (g, ink) => {
    const wood = g.createLinearGradient(0, 400, 0, 600); wood.addColorStop(0, ink(120, 70, 38)); wood.addColorStop(0.72, ink(92, 50, 26)); wood.addColorStop(1, ink(44, 24, 14));
    path(g, [[34, 412], [766, 412], [800, 572], [0, 572]]); g.fillStyle = wood; g.fill();
    g.fillStyle = ink(58, 32, 18); g.fillRect(0, 572, 800, 28);
    lines(g, ink(196, 124, 70), 2.5, [[34, 412, 766, 412], [0, 572, 800, 572]]);
    g.save(); path(g, [[34, 412], [766, 412], [800, 572], [0, 572]]); g.clip();
    for (let i = 0; i < 9; i++) lines(g, ink(60, 32, 18, 0.7), 1.6, [[0, 428 + i * 17 + i * i * 0.3, 800, 426 + i * 17 + i * i * 0.3]]);
    glow(g, ink, 596, 470, 300, [255, 190, 104], 0.62); g.restore();
  });

  // Books, and a cat that has found the warm place under the lamp.
  lay(0, (g, ink) => {
    for (const [x, y, w, h, c] of [[132, 394, 98, 18, [64, 112, 150]], [138, 377, 88, 17, [196, 84, 66]], [130, 362, 94, 15, [214, 164, 74]], [142, 346, 76, 16, [92, 138, 98]]]) {
      g.fillStyle = ink(...c); g.beginPath(); g.roundRect(x, y, w, h, 3); g.fill(); g.fillStyle = ink(238, 222, 196); g.fillRect(x + w - 9, y + 3, 9, h - 6); lines(g, ink(250, 236, 206, 0.75), 2, [[x + 12, y + h / 2, x + w * 0.55, y + h / 2]]);
    }
    g.fillStyle = ink(20, 12, 10, 0.6); g.beginPath(); g.ellipse(628, 433, 46, 8, 0, 0, TAU); g.fill();
    g.fillStyle = ink(222, 134, 62); g.beginPath(); g.ellipse(630, 414, 40, 20, 0, 0, TAU); g.fill(); g.beginPath(); g.ellipse(600, 418, 17, 14, 0.2, 0, TAU); g.fill();
    path(g, [[587, 411], [588, 397], [599, 406]]); g.fill(); path(g, [[602, 405], [612, 398], [612, 412]]); g.fill();
    g.strokeStyle = ink(222, 134, 62); g.lineWidth = 9; g.beginPath(); g.moveTo(666, 420); g.quadraticCurveTo(650, 438, 612, 431); g.stroke();
    g.strokeStyle = ink(158, 82, 34); g.lineWidth = 3; for (const x of [624, 636, 648]) { g.beginPath(); g.moveTo(x, 396); g.quadraticCurveTo(x + 5, 403, x + 2, 411); g.stroke(); }
    g.lineWidth = 1.8; g.strokeStyle = ink(70, 36, 20); for (const x of [592, 603]) { g.beginPath(); g.arc(x, 417, 3, 0.2, Math.PI - 0.2); g.stroke(); }
  });

  // The laptop, with a lesson on it.
  lay(0, (g, ink) => { g.fillStyle = ink(14, 12, 14); g.beginPath(); g.ellipse(334, 430, 140, 12, 0, 0, TAU); g.fill(); path(g, [[232, 414], [436, 414], [456, 432], [212, 432]]); g.fillStyle = ink(158, 152, 160); g.fill(); g.fillStyle = ink(70, 66, 74); path(g, [[250, 417], [418, 417], [428, 425], [240, 425]]); g.fill(); g.fillStyle = ink(36, 34, 42); g.beginPath(); g.roundRect(238, 262, 192, 152, 9); g.fill(); });
  lay(1, (g, ink) => {
    const s = g.createLinearGradient(248, 270, 420, 404); s.addColorStop(0, ink(76, 138, 255)); s.addColorStop(1, ink(38, 74, 186)); g.fillStyle = s; g.fillRect(247, 271, 174, 134);
    g.fillStyle = ink(12, 24, 66); g.fillRect(256, 281, 104, 76); g.fillStyle = ink(255, 255, 255); path(g, [[297, 304], [297, 334], [324, 319]]); g.fill();
    g.fillStyle = ink(214, 230, 255); for (let i = 0; i < 4; i++) { g.fillRect(376, 284 + i * 19, 36, 4); g.beginPath(); g.arc(369, 286 + i * 19, 3.6, 0, TAU); g.fill(); }
    g.fillStyle = ink(14, 30, 84); g.fillRect(256, 380, 156, 8); g.fillStyle = ink(255, 204, 92); g.fillRect(256, 380, 92, 8);
  });

  // The tablet, in a call.
  lay(0, (g, ink) => { path(g, [[520, 426], [576, 426], [586, 420], [514, 420]]); g.fillStyle = ink(96, 88, 92); g.fill(); g.fillStyle = ink(30, 28, 36); g.beginPath(); g.roundRect(484, 312, 100, 112, 9); g.fill(); });
  lay(1, (g, ink) => {
    g.beginPath(); g.roundRect(491, 319, 86, 98, 4); g.clip(); g.fillStyle = ink(44, 126, 122); g.fillRect(491, 319, 86, 98);
    g.fillStyle = ink(24, 60, 74); g.beginPath(); g.ellipse(534, 420, 36, 32, 0, 0, TAU); g.fill();
    g.fillStyle = ink(66, 34, 24); g.beginPath(); g.arc(534, 358, 19, 0, TAU); g.fill(); g.fillStyle = ink(214, 146, 104); g.beginPath(); g.ellipse(534, 363, 14, 17, 0, 0, TAU); g.fill(); g.fillRect(528, 374, 12, 14);
    g.fillStyle = ink(66, 34, 24); g.beginPath(); g.arc(534, 351, 16, Math.PI, TAU); g.fill();
    g.fillStyle = ink(180, 230, 224); g.fillRect(551, 325, 21, 25); g.fillStyle = ink(255, 86, 76); g.beginPath(); g.arc(534, 406, 6, 0, TAU); g.fill();
  });

  // The lamp and its light.
  lay(0, (g, ink) => {
    g.save(); path(g, [[578, 266], [662, 252], [760, 440], [430, 470]]); g.clip(); glow(g, ink, 616, 268, 230, [255, 214, 130], 0.55); g.restore();
    lines(g, ink(206, 168, 118), 6, [[706, 426, 722, 312], [722, 312, 650, 224]]); g.fillStyle = ink(240, 200, 140); for (const [x, y] of [[722, 312], [652, 226]]) { g.beginPath(); g.arc(x, y, 6, 0, TAU); g.fill(); }
    g.fillStyle = ink(180, 132, 84); g.beginPath(); g.ellipse(706, 430, 38, 10, 0, 0, TAU); g.fill();
    g.save(); g.translate(630, 240); g.rotate(-0.17); path(g, [[-20, -26], [22, -26], [46, 26], [-48, 26]]); const s = g.createLinearGradient(0, -26, 0, 28); s.addColorStop(0, ink(196, 78, 48)); s.addColorStop(1, ink(255, 146, 78)); g.fillStyle = s; g.fill();
    g.fillStyle = ink(255, 248, 214); g.beginPath(); g.ellipse(-1, 27, 44, 7, 0, 0, TAU); g.fill(); g.restore();
  });

  // The phone, on its stand.
  lay(0, (g, ink) => { g.fillStyle = ink(12, 9, 9, 0.8); g.beginPath(); g.ellipse(110, 535, 48, 9, 0, 0, TAU); g.fill(); path(g, [[84, 536], [140, 536], [130, 520], [92, 520]]); g.fillStyle = ink(150, 104, 70); g.fill(); g.fillStyle = ink(30, 28, 34); g.beginPath(); g.roundRect(77, 402, 64, 126, 11); g.fill(); });
  lay(1, (g, ink) => {
    g.beginPath(); g.roundRect(82, 408, 54, 114, 7); g.fillStyle = ink(214, 40, 116); g.fill(); g.fillStyle = ink(255, 236, 246); g.fillRect(88, 432, 42, 52);
    g.fillStyle = ink(214, 40, 116); g.font = "700 30px Georgia,serif"; g.textAlign = "center"; g.fillText("৳", 109, 468); g.fillStyle = ink(255, 255, 255); g.fillRect(90, 418, 26, 5); g.beginPath(); g.roundRect(90, 494, 38, 14, 5); g.fill();
  });

  // Headphones.
  lay(0, (g, ink) => {
    g.fillStyle = ink(14, 9, 8, 0.7); g.beginPath(); g.ellipse(224, 538, 62, 9, 0, 0, TAU); g.fill();
    g.strokeStyle = ink(226, 216, 226); g.lineWidth = 8; g.beginPath(); g.arc(224, 502, 45, Math.PI * 1.02, TAU * 0.99); g.stroke(); g.strokeStyle = ink(120, 108, 126); g.lineWidth = 2.5; g.beginPath(); g.arc(224, 502, 38, Math.PI * 1.04, TAU * 0.98); g.stroke();
    for (const s of [-1, 1]) { g.fillStyle = ink(240, 126, 92); g.beginPath(); g.ellipse(224 + s * 45, 514, 13, 22, s * 0.12, 0, TAU); g.fill(); g.fillStyle = ink(92, 40, 34); g.beginPath(); g.ellipse(224 + s * 36, 514, 6, 18, s * 0.12, 0, TAU); g.fill(); }
  });

  // The exam paper and a pencil.
  lay(0, (g, ink) => {
    g.fillStyle = ink(14, 9, 8, 0.7); path(g, [[304, 550], [446, 550], [440, 462], [326, 462]]); g.fill(); g.fillStyle = ink(255, 246, 224); path(g, [[300, 544], [438, 544], [432, 456], [322, 456]]); g.fill();
    lines(g, ink(70, 56, 60), 3, [[336, 467, 392, 467], [330, 482, 420, 482], [328, 491, 408, 491]]);
    for (let r = 0; r < 3; r++) for (let c = 0; c < 4; c++) { g.lineWidth = 2; g.strokeStyle = ink(60, 70, 130); g.fillStyle = ink(38, 88, 226); g.beginPath(); g.ellipse(334 - r * 3 + c * 25, 506 + r * 13, 6.5, 4.4, 0, 0, TAU); if ([1, 3, 0][r] === c) g.fill(); else g.stroke(); }
    lines(g, ink(255, 184, 60), 6, [[414, 534, 452, 484]]); lines(g, ink(60, 40, 40), 4, [[411, 538, 413, 535]]); lines(g, ink(240, 120, 120), 6, [[453, 482, 455, 480]]);
  });

  // The notebook, with a teacher's red pen on it.
  lay(0, (g, ink) => {
    g.fillStyle = ink(14, 9, 8, 0.7); path(g, [[466, 552], [644, 552], [630, 460], [480, 460]]); g.fill();
    g.fillStyle = ink(250, 232, 200); path(g, [[466, 544], [554, 548], [556, 458], [486, 454]]); g.fill(); g.fillStyle = ink(240, 218, 182); path(g, [[554, 548], [642, 544], [626, 454], [556, 458]]); g.fill(); lines(g, ink(120, 84, 60), 3, [[555, 458, 554, 548]]);
    for (let i = 0; i < 6; i++) lines(g, ink(76, 84, 140), 2, [[488 - i * 3, 468 + i * 12, 546, 470 + i * 12], [564, 470 + i * 12, (i === 5 ? 598 : 620) + i * 3, 468 + i * 12]]);
    lines(g, ink(226, 44, 40), 3.4, [[496, 486, 530, 487], [572, 499, 606, 498]]); g.strokeStyle = ink(226, 44, 40); g.lineWidth = 3; g.beginPath(); g.ellipse(606, 532, 17, 9, -0.1, 0, TAU); g.stroke(); g.beginPath(); g.moveTo(512, 522); g.lineTo(519, 531); g.lineTo(534, 512); g.stroke();
  });

  // Tea.
  lay(0, (g, ink) => {
    g.fillStyle = ink(230, 214, 200); g.beginPath(); g.ellipse(700, 520, 42, 11, 0, 0, TAU); g.fill(); g.fillStyle = ink(150, 120, 104); g.beginPath(); g.ellipse(700, 517, 26, 6, 0, 0, TAU); g.fill();
    path(g, [[676, 470], [724, 470], [717, 515], [683, 515]]); g.fillStyle = ink(214, 108, 44); g.fill(); g.fillStyle = ink(255, 178, 96); g.beginPath(); g.ellipse(700, 471, 24, 6, 0, 0, TAU); g.fill(); g.strokeStyle = ink(255, 232, 210); g.lineWidth = 2.4; g.stroke(); g.beginPath(); g.arc(727, 490, 11, -1.5, 1.7); g.stroke();
    for (const [x, k] of [[690, 1], [702, -1], [712, 1]]) { g.strokeStyle = ink(255, 240, 224, 0.42); g.lineWidth = 5; g.beginPath(); g.moveTo(x, 460); g.bezierCurveTo(x + 11 * k, 442, x - 11 * k, 424, x + 4 * k, 402); g.stroke(); }
  });
  return [art, whose];
}
const pixels = (g) => g.getImageData(0, 0, g.canvas.width, g.canvas.height);

/** The painting for the page: with the lamp on, and with it out. */
export function roomPictures(size) {
  const [art, whose] = paint(size), dark = art.canvas.cloneNode(), d = dark.getContext("2d"), a = pixels(art), w = pixels(whose).data;
  for (let i = 0; i < w.length; i += 4) {
    const own = w[i] / 255, grey = (a.data[i] + a.data[i + 1] + a.data[i + 2]) / 3;
    // What moonlight leaves of a colour: little, and blue.
    [0.055, 0.075, 0.15].forEach((night, k) => { a.data[i + k] = a.data[i + k] * own + (grey * night + [4, 6, 14][k]) * (1 - own); });
  }
  d.putImageData(a, 0, 0);
  return [art.canvas, dark];
}

/** n points of (x, y, ROOM, colour in 64 steps each of red, green and blue). */
export function roomPoints(n) {
  const art = pixels(paint()[0]).data, out = new Float32Array(n * 4);
  for (let k = 0, step = 0; k < n * 4; step++) {
    const x = (step * 0.7548776662) % 1, y = (step * 0.569840291) % 1, i = (Math.floor(y * H) * W + Math.floor(x * W)) * 4, light = Math.max(art[i], art[i + 1], art[i + 2]) / 255;
    if (((step * 0.3819660113) % 1) > light * light * 1.1) continue;
    const [r, g, b] = [0, 1, 2].map((c) => Math.round((art[i + c] / 255) * 63));
    out.set([x, y, ROOM, r + 64 * (g + 64 * b)], k); k += 4;
  }
  return out;
}
