// Smart Student Blueprint: a student's desk at home, in the evening. The desk is
// a 3D scene rendered once in Blender, with the lamp on and with the power out
// (the two pictures in index.html). The points gather into it: the brighter a
// place, the more of them it gets, each in its own colour. They read that from
// a third, tiny copy with the contrast raised.
export const ROOM = 13;                // the points' part number (scene.js)
/** Where things lie, as shares of the picture: left, top, right, bottom. */
export const THINGS = {
  join: [0.148, 0.626, 0.215, 0.79], lessons: [0.267, 0.435, 0.502, 0.732], listening: [0.228, 0.71, 0.394, 0.854], exam: [0.384, 0.726, 0.571, 0.936],
  writing: [0.582, 0.739, 0.851, 0.903], speaking: [0.53, 0.427, 0.639, 0.627], results: [0.487, 0.039, 0.589, 0.221],
};

let map = null;
/** Settles once the points know the picture; if it can't be had, they stay a plain warm sheet. */
export const roomReady = (async () => {
  const pic = new Image();
  pic.src = document.getElementById("room").dataset.points;
  await pic.decode();
  const c = document.createElement("canvas"), g = c.getContext("2d", { willReadFrequently: true });
  c.width = pic.naturalWidth; c.height = pic.naturalHeight; g.drawImage(pic, 0, 0);
  map = g.getImageData(0, 0, c.width, c.height);
})().catch(() => {});

/** n points of (x, y, ROOM, colour in 64 steps each of red, green and blue). */
export function roomPoints(n) {
  const out = new Float32Array(n * 4);
  for (let k = 0, step = 0; k < n * 4; step++) {
    const x = (step * 0.7548776662) % 1, y = (step * 0.569840291) % 1, i = map ? (Math.floor(y * map.height) * map.width + Math.floor(x * map.width)) * 4 : 0;
    const colour = map ? [map.data[i], map.data[i + 1], map.data[i + 2]] : [96, 58, 34], light = Math.max(...colour) / 255;
    if (((step * 0.3819660113) % 1) > light * light * 1.1) continue;
    const [r, g, b] = colour.map((c) => Math.round((c / 255) * 63));
    out.set([x, y, ROOM, r + 64 * (g + 64 * b)], k); k += 4;
  }
  return out;
}
