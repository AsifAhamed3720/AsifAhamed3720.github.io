// One cloud of points for the whole page. The same points are stars, an exam
// paper, a blood vessel, the pages of a web, the sea and a heap of coins.
// app.js decides which forms are in play and how far between them we are.
import { loadMesh } from "./mesh.js";

const SLICES = 34;
// ── Shaders ──────────────────────────────────────────────────────────────────
const HEAD = `#version 300 es
precision highp float; precision highp int;
uniform float uLight, uTall, uSlip;
// The canvas can reach past the screen above and below (app.js § pin). Everything
// is placed as if it didn't, and fitted into it here.
vec4 onto(vec4 p) { p.y = (p.y - uSlip * p.w) * uTall; return p; }
vec3 by(vec3 dark, vec3 light) { return mix(dark, light, uLight); }
// The five projects' colours, in their order, from the left of the screen to the right.
vec3 five(float x) {
  x = clamp(x, 0.0, 1.0) * 4.0;
  vec3 c = by(vec3(0.42, 0.66, 1.0), vec3(0.10, 0.31, 0.86));
  c = mix(c, by(vec3(0.68, 0.53, 1.0), vec3(0.43, 0.16, 0.85)), smoothstep(0.0, 1.0, x));
  c = mix(c, by(vec3(1.0, 0.73, 0.22), vec3(0.68, 0.39, 0.0)), smoothstep(1.0, 2.0, x));
  c = mix(c, by(vec3(0.28, 0.87, 0.83), vec3(0.03, 0.46, 0.54)), smoothstep(2.0, 3.0, x));
  return mix(c, by(vec3(0.90, 0.64, 0.95), vec3(0.50, 0.17, 0.55)), smoothstep(3.0, 4.0, x));
}`;   // a colour per theme
const VIEW = `
uniform mat3 uTurn; uniform float uAspect, uZoom; uniform vec2 uShift;
vec4 view(vec3 p) {              // p in vessel units, the longest side about 1
  p = uTurn * p; float z = 2.6 - p.z;
  return vec4((p.x / uAspect) * uZoom + uShift.x * z, p.y * uZoom + uShift.y * z, (z - 2.0) * z * 0.4, z);
}`;

// Every point can be asked how it looks in up to three forms at once (0 and 1
// blend first, then the result blends with 2). A form is one of KIND below.
export const KIND = { VESSEL: 1, WEB: 2, FLAT: 3 };
const POINT_VS = `${HEAD}${VIEW}
layout(location=0) in vec3 aPos; layout(location=1) in vec4 aRand; layout(location=2) in float aAlong;
uniform float uGather, uSweep, uFlat, uSpread, uDim, uCover, uTime, uSize, uDpr, uMix1, uMix2, uPulse;
uniform vec2 uPx, uCursor; uniform vec4 uPanel[2], uTurtle, uBox[3];
uniform vec4 uLimb[24], uNeck, uSun; uniform mat3 uBody; uniform vec2 uEye;   // the turtle's pose (turtle.js)
uniform int uKind[3]; uniform float uFree[3];
uniform mat3 uSway; uniform sampler2D uPages, uForm0, uForm1, uForm2, uName; uniform vec4 uNameBox, uQuiet[3]; uniform float uSpell, uIntro, uStream, uNarrow, uFinale, uDrift, uTrail, uPaged; uniform vec2 uGone; uniform int uPageCount;
out vec4 vCol;
vec3 inkColour() { return by(mix(vec3(0.87, 0.84, 1.0), vec3(0.66, 0.55, 0.98), aRand.x * 0.8), mix(vec3(0.22, 0.10, 0.50), vec3(0.45, 0.20, 0.88), aRand.x)); }
struct Look { vec2 at; vec3 col; float a; float s; };
vec2 ndc(vec2 px) { return vec2(px.x / uPx.x * 2.0 - 1.0, 1.0 - px.y / uPx.y * 2.0); }

Look stars() {
  vec3 star = (aRand.xyz - 0.5) * vec3(4.2, 2.6, 2.2);
  star.xy += 0.03 * sin(uTime * 0.25 + aRand.zy * 40.0);
  vec4 c = view(star);
  vec2 at = c.xy / c.w;
  if (uDrift != 0.0) at.y = mod(at.y + uDrift + 2.7, 5.4) - 2.7;   // they have gone along with the page
  float twinkle = 0.7 + 0.3 * sin(uTime * (0.6 + aRand.y) + aRand.x * 50.0);
  return Look(at, by(vec3(0.53, 0.44, 0.78), vec3(0.45, 0.33, 0.78)), (0.16 + 0.75 * pow(aRand.x, 5.0)) * twinkle, (1.3 + 1.7 * aRand.y) * 2.6 / c.w);
}

Look vessel() {
  // The vessel, or its outlines: z snapped to the nearest slice and spaced out.
  vec3 p = aPos;
  float slice = (floor((p.z + 0.29) * float(${SLICES}) / 0.58) + 0.5) * 0.58 / float(${SLICES}) - 0.29;
  p.z = mix(p.z, slice, uFlat) * (1.0 + uSpread);
  float edge = exp(-abs(slice - uSweep + 0.012) * 60.0) * uFlat;
  float g = smoothstep(0.0, 1.0, clamp(uGather * 1.6 - aRand.w * 0.6, 0.0, 1.0));
  // Until its slice is scanned, a point waits among the stars.
  g *= mix(1.0, 1.0 - smoothstep(uSweep - 0.004, uSweep + 0.004, slice), uFlat);
  Look s = stars(); vec4 c = view(p);
  vec3 col = inkColour();
  col = by(col + vec3(0.3, 0.45, 0.5) * edge, mix(col, vec3(0.10, 0.36, 0.95), min(1.0, edge)));
  float a = min(1.0, 0.62 + edge * 0.4) * uDim * (1.0 - smoothstep(-0.03, 0.03, uCover - aAlong));
  return Look(mix(s.at, c.xy / c.w, g), mix(s.col, col, g), mix(s.a, a, g), mix(s.s, 1.75 * 2.6 / c.w, g));
}

Look web() {                       // each point belongs to one page on one side
  int id = gl_VertexID % (uPageCount * 2);
  vec4 page = texelFetch(uPages, ivec2(id, 0), 0), box = uPanel[id / uPageCount];   // x, y, state, when
  float seen = step(1.5, page.z), r = 3.6 + seen * (2.6 + 7.0 * exp(-max(0.0, uTime - page.w) * 3.5));
  float ang = aRand.x * 6.2832 + uTime * (aRand.y - 0.5) * 0.8;
  vec2 spot = box.xy + page.xy * box.zw + vec2(cos(ang), sin(ang)) * sqrt(aRand.y) * r;
  vec3 col = page.z > 2.5 ? by(vec3(0.56, 0.53, 0.66), vec3(0.45, 0.42, 0.54)) : page.z > 1.5 ? by(vec3(1.0, 0.75, 0.25), vec3(0.80, 0.49, 0.0)) : page.z > 0.5 ? by(vec3(0.62, 0.52, 1.0), vec3(0.43, 0.16, 0.86)) : by(vec3(0.42, 0.37, 0.62), vec3(0.58, 0.52, 0.78));
  return Look(ndc(spot), col, page.z > 0.5 ? 0.62 : 0.4, 1.7);
}

vec3 palette(int part) {
  if (part == 1) return by(vec3(1.0, 0.75, 0.25), vec3(0.76, 0.46, 0.0));
  if (part == 9) return by(vec3(0.38, 0.62, 1.0), vec3(0.12, 0.34, 0.86));
  if (part == 10) return by(vec3(0.78, 0.45, 0.88), vec3(0.42, 0.12, 0.50));
  if (part == 11) return by(vec3(0.86, 0.83, 0.68), vec3(0.50, 0.46, 0.26));
  if (part == 12) return by(mix(vec3(0.93, 0.90, 1.0), vec3(1.0, 0.80, 0.42), step(0.86, aRand.x)), mix(vec3(0.24, 0.10, 0.54), vec3(0.72, 0.42, 0.0), step(0.86, aRand.x)));
  return inkColour();
}

/** A point of the turtle: where it is in her own axes, how much of it is seen
 *  (she covers her own flippers), how light the drawing is there, and the sun on it. */
struct Skin { vec3 at; float seen, tone, sun; };
Skin turtle(vec4 d, int part) {
  vec4 kept = vec4((ivec4(int(d.w)) >> ivec4(0, 6, 12, 18)) & 63) / 63.0;
  if (part >= 5) {                 // a flipper: along its bent middle, then across its twisted blade
    int i = (part - 5) * 6; float u = d.x;
    vec4 wide = uLimb[i + 3] + u * (uLimb[i + 4] + u * uLimb[i + 5]);
    vec3 p = uLimb[i].xyz + u * (uLimb[i + 1].xyz + u * uLimb[i + 2].xyz) + wide.xyz * d.y;
    vec2 q = p.xy + (0.05 - p.z) * uEye; float t = (q.x + 0.12) / 0.86;     // where it passes the shell's rim
    float under = smoothstep(-0.02, 0.02, sqrt(max(0.0, 1.0 - t * t)) * (0.59 + t * (0.1 + 0.13 * t * t)) - abs(q.y));
    return Skin(p, (1.0 - 0.94 * under) * (1.0 - 0.5 * wide.z * wide.z), kept.x, wide.w);   // edge on, its points crowd: each gives less
  }
  vec3 up = vec3(kept.yz * 2.0 - 1.0, 0.0); up.z = 1.0 - 0.5 * dot(up.xy, up.xy);
  vec3 p = vec3(d.xy, kept.w * 0.34);
  if (part == 4 && p.x > 0.0) {    // the neck bends, and the head goes with it
    float k = clamp((p.x - 0.68) / 0.2, 0.0, 1.0); vec2 turn = mix(vec2(1.0, 0.0), uNeck.xy, k), q = vec2(p.x - 0.68, p.y);
    p.xy = vec2(0.68 + q.x * turn.x - q.y * turn.y, q.x * turn.y + q.y * turn.x);
  } else if (part == 4) p.y += uNeck.w * (p.x + 0.8) * (p.x + 0.8);
  p.y += uNeck.z * p.x * p.x;
  return Skin(p, 1.0, kept.x, dot(up, uSun.xyz));
}
/** Her colours: the drawing, the light on it, and the net of light that ripples
 *  through the water over her; "water" is the place in it, in her own size. The
 *  4th number is how light it came out, for the size of the dot. */
vec4 painted(Skin s, bool shell, vec2 water) {
  vec2 net = sin(water.yx * 6.0 + 1.5 * sin(water * 4.1 + uSun.w * vec2(0.5, 0.8)) + uSun.w * vec2(0.9, -0.7));
  float glint = 1.0 - min(abs(net.x), abs(net.y)); glint *= glint; glint *= glint * glint;
  float sun = clamp(s.sun * 1.3 - 0.22, 0.0, 1.1), k = clamp((0.3 + 0.7 * s.tone) * (0.24 + sun) + glint * 0.4 * sun, 0.0, 1.0), low = min(1.0, k * 2.0), high = max(0.0, k * 2.0 - 1.0);
  return vec4(shell ? mix(mix(by(vec3(0.22, 0.09, 0.02), vec3(0.22, 0.11, 0.01)), by(vec3(0.86, 0.50, 0.15), vec3(0.58, 0.32, 0.03)), low), by(vec3(1.0, 0.84, 0.48), vec3(0.86, 0.60, 0.20)), high)
    : mix(mix(by(vec3(0.03, 0.18, 0.17), vec3(0.0, 0.17, 0.15)), by(vec3(0.26, 0.74, 0.60), vec3(0.02, 0.40, 0.32)), low), by(vec3(0.74, 0.98, 0.82), vec3(0.30, 0.66, 0.50)), high), k);
}

/** One grain of the name, first and last on the page: it parts around the cursor. */
Look letter(vec2 px) {
  float fine = clamp(uPx.x / 900.0, 0.62, 1.0);   // smaller letters need finer grains
  vec2 hand = px - uCursor; float touch = 1.0 - smoothstep(0.0, 90.0, length(hand));
  px += normalize(hand + 0.001) * touch * (18.0 + 30.0 * aRand.y) + 0.7 * fine * sin(uTime * (0.8 + aRand.x) + aRand.zy * 40.0);
  // At the very end every project's colour is in it, and a few grains rise like embers.
  vec3 col = mix(palette(12), five(px.x / uPx.x), uFinale * step(aRand.x, 0.88));
  float rise = step(0.955, aRand.w) * uFinale, up = fract(uTime * (0.03 + 0.05 * aRand.y) + aRand.x * 7.0);
  px += rise * vec2(sin(uTime * 0.5 + aRand.y * 30.0) * 14.0 * up, -up * uPx.y * 0.30);
  float a = (0.78 + 0.22 * sin(uTime * (0.6 + aRand.y) + aRand.x * 50.0)) * (1.0 - rise * up);
  return Look(ndc(px), col, a, (2.1 + 0.6 * uSpell) * fine * mix(1.0, clamp(uPx.x / 1300.0, 1.0, 1.7), uFinale));   // a wide screen spreads the last name thinner
}
bool spells() { return uSpell > 0.5 && gl_VertexID % 2 == 0; }   // on the first screen, half of them

Look flatForm(int k) {
  ivec2 cell = ivec2(gl_VertexID % 256, gl_VertexID / 256);
  vec4 d = k == 0 ? texelFetch(uForm0, cell, 0) : k == 1 ? texelFetch(uForm1, cell, 0) : texelFetch(uForm2, cell, 0);
  int part = int(d.z + 0.5); vec4 box = uBox[k]; vec3 col = palette(part);
  bool hers = part >= 3 && part <= 8; vec2 q = d.xy; Skin s; vec3 body = vec3(0.0);
  if (hers) { s = turtle(d, part); body = uBody * s.at; }
  if (uFree[k] > 0.5) {            // standing in space, as on the first screen
    vec3 p = hers ? body * vec3(1.0, -1.0, 1.0) : vec3((q.x - 0.5) * box.z, (0.5 - q.y) * box.w, (aRand.x - 0.5) * 0.05);
    // Loosely held: a few points drift around the picture.
    p += (aRand.yzx - 0.5) * 0.5 * pow(aRand.w, 14.0);
    p = uSway * p; float z = 2.6 - p.z;
    vec2 at = vec2(p.x / uAspect, p.y) * uZoom / z + uShift;
    if (hers) { vec4 c = painted(s, part == 3, body.xy / 0.3); return Look(at, c.rgb, 0.9 * s.seen, 1.6 + 0.8 * c.a); }
    return Look(at, col, 0.6, 1.75);
  }
  if (hers) {
    vec2 at = uTurtle.xy + body.xy * (1.0 + 0.08 * body.z / uTurtle.w);   // what is higher is nearer
    vec4 c = painted(s, part == 3, at / uTurtle.w);
    // On a phone the same points share a third of the room: finer and fainter, or they add up to white.
    float room = smoothstep(30.0, 92.0, uTurtle.w);
    return Look(ndc(at), c.rgb, 0.88 * s.seen * mix(0.45, 1.0, room), mix(1.6 + 0.8 * c.a, 2.3 - 0.6 * c.a, uLight) * mix(0.7, 1.0, room));   // as in print: light is big dots on black, small ones on white
  }
  vec2 px = box.xy + q * box.zw; float a = 0.8, size = 1.7;
  if (part == 2) {                 // the sea: swell, a wake, and gifts passing through
    // It fills the screen, and on a phone it goes along with the page: what leaves above comes back below.
    float gone = uDrift * uPx.y * 0.5, past = uPx.y * (1.0 / uTall - 1.0) * 0.5, all = box.w + 2.0 * past;
    if (uDrift != 0.0) px.y = mod(q.y * all - gone, all) - past;
    float deep = px.y + gone;
    float swell = sin(px.x * 0.011 + uTime * 0.7 + sin(deep * 0.013 + uTime * 0.3) * 1.6) * sin(deep * 0.017 - uTime * 0.45);
    px += vec2(cos(uTime * 0.5 + deep * 0.02), swell) * 7.0;
    vec2 off = px - uTurtle.xy; float near = 1.0 - smoothstep(0.0, uTurtle.w * 1.9, length(off));
    px += normalize(off + 0.001) * near * uTurtle.w * 0.75;
    vec2 hand = px - uCursor; float touch = 1.0 - smoothstep(0.0, 130.0, length(hand));
    px += normalize(hand + 0.001) * touch * 42.0;
    float ring = exp(-abs(length(px - box.xy - vec2(0.12, 0.92) * box.zw) - uPulse * 900.0) * 0.022) * smoothstep(2.2, 0.0, uPulse);
    col = mix(by(vec3(0.12, 0.42, 0.62), vec3(0.16, 0.56, 0.68)), by(vec3(0.42, 0.90, 0.98), vec3(0.0, 0.30, 0.48)), 0.5 + 0.5 * swell);
    col = mix(col, by(vec3(0.65, 0.95, 1.0), vec3(0.0, 0.22, 0.40)), max(near * 0.6, touch * 0.6));
    col = by(col + vec3(1.0, 0.65, 0.15) * ring, mix(col, vec3(0.88, 0.48, 0.0), min(1.0, ring * 1.6)));
    a = 0.42 + 0.5 * max(0.0, swell) + 0.3 * max(near, touch) + ring * 0.6; size = 2.0 + 1.1 * max(0.0, swell) + ring;
  }
  if (part == 12) return letter(px);
  if (part == 13) {                // the student's room (room.js): each point brings its colour
    vec3 own = vec3((ivec3(int(d.w)) >> ivec3(0, 6, 12)) & 63) / 63.0;
    return Look(ndc(px), by(own, own * 0.62), 0.9, 1.9);
  }
  return Look(ndc(px), col, a, size);
}

Look look(int k) { if (uKind[k] == 1) return vessel(); if (uKind[k] == 2) return web(); return flatForm(k); }

/** From one form to the next: each point leaves in its own time, on a bowed path.
 *  Brighter in flight on black; fainter on a pale page, where dark dots would
 *  hide the words they pass. */
Look blend(Look a, Look b, float m, float late, float bow) {
  float f = smoothstep(0.0, 1.0, clamp(m * 1.7 - late * 0.7, 0.0, 1.0)), mid = sin(f * 3.14159);
  vec2 side = vec2(a.at.y - b.at.y, b.at.x - a.at.x) * (bow - 0.35) * 0.9;
  return Look(mix(a.at, b.at, f) + side * mid, mix(a.col, b.col, f), mix(a.a, b.a, f) + mix(0.45, -0.25, uLight) * mid, mix(a.s, b.s, f) + mix(1.2, 0.3, uLight) * mid);
}

/** 0 to 1 with no jolt at either end: neither the speed nor its change starts suddenly. */
float soft(float a, float b, float x) { x = clamp((x - a) / (b - a), 0.0, 1.0); return x * x * x * (x * (x * 6.0 - 15.0) + 10.0); }

float loose = 0.0;                 // how far this point is from both ends of its way (pour)
/** Off the first screen: the name and the picture beside it let go from below, run
 *  together into one ribbon, and fill the desk from below. When a point leaves comes
 *  from its place on the first screen, not from where the scroll has taken it since
 *  (gone), or every turn of the wheel would push it back along its way. */
Look pour(Look a, Look b, float m, float gone, float paged) {
  float high = clamp(0.5 + (a.at.y - gone) * 0.55, 0.0, 1.0), deep = clamp(((0.5 - b.at.y * 0.5) * uPx.y - uBox[2].y) / uBox[2].w, 0.0, 1.0);
  // The name goes up with the page, so all of it has to be on its way before it is off the screen.
  float from = mix(0.30, 0.17, paged) * (0.5 * high + 0.5 * aRand.z), to = 0.91 - 0.2 * (0.5 * deep + 0.5 * aRand.y);
  float t = clamp((m - from) / (to - from), 0.0, 1.0), fall = smoothstep(0.0, 1.0, t), gather = soft(0.0, 0.62, t), spread = soft(0.42, 1.0, t);
  // Its place across the ribbon is its place across the desk: they fan out without crossing.
  float across = (b.at.x * uPx.x * 0.5 + uPx.x * 0.5 - uBox[2].x) / uBox[2].z - 0.5, flying = gather * (1.0 - spread);
  vec2 at = vec2(0.0, mix(a.at.y, b.at.y, fall));
  float ribbon = uStream / uPx.x * 2.0 - 1.0 + uNarrow * (across * 1.3 + (aRand.x - 0.5) * (0.5 + 2.0 * aRand.w * aRand.w) + 0.35 * sin(at.y * 2.6 - uTime * 0.5));
  at.x = mix(mix(a.at.x, ribbon, gather), b.at.x, spread);
  // Letting go, the grains drift a little apart, or a letter would leave as a row of streaks.
  float air = soft(0.0, 0.2, t) * (1.0 - soft(0.3, 0.95, t));
  at += air * ((aRand.xz - 0.5) * vec2(0.22, 0.30) + 0.05 * sin(a.at.yx * vec2(5.0, 4.0) + aRand.y * 1.5 + uTime * 0.4)) * vec2(min(1.0, 1.6 / uAspect), 1.0);
  loose = max(air, flying);
  // On its own way it keeps to the smoothed scroll; what it leaves and where it lands stay with the page.
  at.y -= uTrail * mix(paged, 1.0, fall) * soft(0.0, 0.35, t) * (1.0 - soft(0.6, 1.0, t));
  return Look(at, mix(a.col, b.col, fall), mix(a.a, b.a, fall) * (1.0 - mix(0.36, 0.28, uLight) * loose), mix(a.s, b.s, fall));
}

void main() {
  Look o;
  if (aRand.w < 0.035) o = stars();                      // a few are always stars
  else {
    if (uMix2 >= 1.0) o = look(2);
    else {
      if (spells()) o = letter(uNameBox.xy + texelFetch(uName, ivec2(gl_VertexID % 256, gl_VertexID / 256), 0).xy * uNameBox.zw);
      else {
        o = look(0);
        if (uMix1 > 0.0) o = blend(o, look(1), uMix1, aRand.y, aRand.w);
      }
      if (uIntro < 1.0) o = blend(stars(), o, uIntro, aRand.y, aRand.w);     // the page opens on stars
      if (uMix2 > 0.0) { if (uSpell > 0.5) o = pour(o, look(2), uMix2, spells() ? uGone.x : uGone.y, spells() ? 1.0 : uPaged); else o = blend(o, look(2), uMix2, aRand.z, aRand.w); }
    }
  }
  if (uSpell > 0.5) {              // passing words, they pass behind them, dimmed
    vec2 px = vec2(o.at.x * 0.5 + 0.5, 0.5 - o.at.y * 0.5) * uPx; float over = 0.0;
    for (int i = 0; i < 3; i++) {
      vec2 out2 = max(max(uQuiet[i].xy - px, px - uQuiet[i].xy - uQuiet[i].zw), 0.0);
      over = max(over, 1.0 - smoothstep(0.0, mix(26.0, clamp(uPx.x * 0.055, 30.0, 80.0), loose), length(out2)));
    }
    o.a *= 1.0 - 0.84 * over;
  }
  gl_Position = onto(vec4(o.at, 0.0, 1.0)); gl_PointSize = max(1.0, o.s * uSize * uDpr * (1.0 + 0.2 * uLight));
  vCol = vec4(o.col, min(1.0, o.a * (1.0 + 0.4 * uLight)));
}`;
const POINT_FS = `${HEAD}
in vec4 vCol; out vec4 o;
// No alpha means the light adds up, as stars do on black; on a pale page the
// same points are ink, and cover what is behind them.
void main() { float d = length(gl_PointCoord - 0.5); float a = vCol.a * smoothstep(0.5, 0.18, d); o = vec4(vCol.rgb * a, a * uLight); }`;

const NORMAL_VS = `${HEAD}${VIEW}
layout(location=0) in vec3 aPos; layout(location=1) in vec3 aNor; layout(location=2) in vec3 aInfo;  // end, wrong, along
uniform float uGrow, uFront, uCover; out vec4 vCol;
void main() {
  float fixedYet = smoothstep(-0.02, 0.03, uFront - aInfo.z);
  float turn = mix(aInfo.y, 1.0, fixedYet), live = exp(-abs(uFront - aInfo.z) * 40.0);
  gl_Position = onto(view(aPos + aNor * turn * aInfo.x * uGrow * (0.026 + 0.014 * live)));
  vec3 col = mix(by(vec3(1.0, 0.42, 0.56), vec3(0.85, 0.10, 0.36)), by(vec3(0.42, 0.70, 1.0), vec3(0.08, 0.36, 0.90)), smoothstep(-0.2, 0.2, turn)) + live * by(vec3(0.35), vec3(-0.08));
  float gone = smoothstep(-0.02, 0.02, uCover - aInfo.z);
  vCol = vec4(col, min(1.0, uGrow * 2.0) * (0.25 + 0.7 * aInfo.x) * (1.0 - gone));
}`;
const FLAT_FS = `${HEAD}
in vec4 vCol; uniform float uSolid; out vec4 o; void main() { o = vec4(vCol.rgb * vCol.a, vCol.a * uSolid); }`;

const MESH_VS = `${HEAD}${VIEW}
layout(location=0) in vec3 aPos; layout(location=1) in vec3 aNor; layout(location=2) in float aAlong;
out vec3 vN; out float vAlong, vZ;
void main() { vZ = aPos.z; vN = uTurn * aNor; vAlong = aAlong; gl_Position = onto(view(aPos)); }`;
const MESH_FS = `${HEAD}
in vec3 vN; in float vAlong, vZ; uniform float uCover, uCut; out vec4 o;
void main() {
  float left = uCover - vAlong; if (left < 0.0) discard;
  vec3 n = normalize(vN), gold = vec3(0.82, 0.55, 0.10);
  float key = max(0.0, dot(n, normalize(vec3(0.45, 0.65, 0.6)))), sky = 0.5 + 0.5 * n.y;
  float rim = pow(1.0 - max(0.0, n.z), 2.6), shine = pow(max(0.0, dot(n, normalize(vec3(0.24, 0.35, 0.9)))), 38.0);
  vec3 c = gold * (0.10 + 0.20 * sky + 0.95 * key) + vec3(1.0, 0.9, 0.7) * shine * 0.45 + by(vec3(0.50, 0.36, 1.0) * 0.75, vec3(0.16, 0.05, 0.10)) * rim;
  c = by(c, c * 1.06 + gold * 0.12);
  c += vec3(0.75, 0.80, 1.0) * exp(-left * 55.0) * step(uCover, 1.02);
  // The layer chosen in the viewer, as a band around the vessel.
  c = mix(c, by(vec3(0.62, 0.86, 1.0), vec3(0.08, 0.36, 0.95)), smoothstep(0.0085, 0.0065, abs(vZ - uCut)));
  o = vec4(c, 1.0);
}`;

const FRAME_VS = `${HEAD}${VIEW}
uniform float uSweep, uSpread, uShow; out vec4 vCol;
void main() {
  float z = (float(gl_InstanceID) + 0.5) * 0.58 / float(${SLICES}) - 0.29;
  vec2 q = vec2[4](vec2(-1,-1), vec2(1,-1), vec2(1,1), vec2(-1,1))[gl_VertexID] * vec2(0.38, 0.30);
  float now = exp(-abs(z - uSweep + 0.012) * 70.0);
  gl_Position = onto(view(vec3(q, z * (1.0 + uSpread))));
  vCol = vec4(by(vec3(0.62, 0.56, 1.0), vec3(0.38, 0.20, 0.80)), uShow * (1.0 + uLight) * (0.06 * step(z, uSweep) + 0.8 * now));
}`;

const BACK_VS = `${HEAD}
out vec2 uv; void main() { uv = vec2(gl_VertexID & 1, gl_VertexID >> 1) * 2.0; gl_Position = vec4(uv * 2.0 - 1.0, 0.999, 1.0); uv.y = (uv.y * 2.0 - 1.0) / uTall * 0.5 + 0.5; }`;
const BACK_FS = `${HEAD}
in vec2 uv; uniform vec2 uGlow; uniform vec3 uGround, uGlowing; uniform float uAspect, uLit, uWater, uFinale, uTime; out vec4 o;
void main() {
  float d = length((uv - uGlow) * vec2(min(uAspect, 1.6), 1.0));
  vec3 c = uGround + uGlowing * exp(-d * d * 5.0) * uLit;   // the colours of the project on screen (worlds.js)
  c = mix(c, mix(by(vec3(0.020, 0.075, 0.130), vec3(0.89, 0.96, 0.97)), by(vec3(0.030, 0.200, 0.270), vec3(0.60, 0.86, 0.90)), smoothstep(0.1, 0.9, uv.x)), uWater);
  // The last light, along the bottom edge.
  float low = exp(-max(0.0, uv.y) * (3.6 + 0.7 * sin(uv.x * 5.0 + uTime * 0.25) + 0.5 * sin(uv.x * 11.0 - uTime * 0.17))) * uFinale;
  c = mix(c + five(uv.x) * low * 0.36, mix(c, five(uv.x), low * 0.30), uLight);
  c += (fract(sin(dot(gl_FragCoord.xy, vec2(12.99, 78.23))) * 43758.5) - 0.5) / 255.0;
  o = vec4(c, 1.0);
}`;

// ── The scene ────────────────────────────────────────────────────────────────
export function createScene(canvas, { pages, pageCount, small, still, pad = 0 }) {
  // With no graphics chip the browser would draw this on the processor and keep it fully busy,
  // so it is told to refuse, and the page shows its stills instead (goFlat in app.js).
  const gl = canvas.getContext("webgl2", { alpha: false, antialias: true, powerPreference: "high-performance", failIfMajorPerformanceCaveat: true });
  if (!gl) return null;
  // Some browsers say yes all the same (a remote desktop on Windows, for one), so look at what is drawing.
  const named = gl.getExtension("WEBGL_debug_renderer_info");
  if (/swiftshader|basic render|llvmpipe|softpipe|software/i.test(gl.getParameter(named ? named.UNMASKED_RENDERER_WEBGL : gl.RENDERER))) return null;

  const program = (vs, fs) => {
    const p = gl.createProgram();
    for (const [type, src] of [[gl.VERTEX_SHADER, vs], [gl.FRAGMENT_SHADER, fs]]) {
      const s = gl.createShader(type);
      gl.shaderSource(s, src); gl.compileShader(s);
      if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(s));
      gl.attachShader(p, s);
    }
    gl.linkProgram(p);
    if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(p));
    const at = {};
    for (let i = 0; i < gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS); i++) {
      const name = gl.getActiveUniform(p, i).name.replace("[0]", "");
      at[name] = gl.getUniformLocation(p, name);
    }
    return { p, at };
  };
  const arrays = (list) => {
    const vao = gl.createVertexArray();
    gl.bindVertexArray(vao);
    list.forEach(([data, size], i) => {
      gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
      gl.bufferData(gl.ARRAY_BUFFER, data, gl.STATIC_DRAW);
      gl.enableVertexAttribArray(i);
      gl.vertexAttribPointer(i, size, gl.FLOAT, false, 0, 0);
    });
    return vao;
  };

  const mesh = loadMesh();
  // Points in random order, so that drawing the first few thousand is an even
  // sample of the whole vessel: that is how a slow device draws fewer.
  const order = Uint32Array.from({ length: mesh.n }, (_, i) => i);
  for (let i = mesh.n - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [order[i], order[j]] = [order[j], order[i]]; }
  const take = (src, size, ids) => { const out = new Float32Array(ids.length * size); ids.forEach((v, i) => { for (let k = 0; k < size; k++) out[i * size + k] = src[v * size + k]; }); return out; };

  const points = arrays([[take(mesh.scan, 3, order), 3], [Float32Array.from({ length: mesh.n * 4 }, Math.random), 4], [take(mesh.along, 1, order), 1]]);

  // The directions are the real ones, and so is which of them start out backwards.
  const someIds = order.filter((v) => v % 5 === 0).subarray(0, small ? 2600 : 5200), pairs = Uint32Array.from({ length: someIds.length * 2 }, (_, i) => someIds[i >> 1]);
  const info = new Float32Array(pairs.length * 3);
  pairs.forEach((v, i) => { info[i * 3] = i & 1; info[i * 3 + 1] = mesh.backwards(v / 5) ? -1 : 1; info[i * 3 + 2] = mesh.along[v]; });
  const normals = arrays([[take(mesh.scan, 3, pairs), 3], [take(mesh.direction, 3, pairs.map((v) => v / 5)), 3], [info, 3]]);

  const surface = arrays([[mesh.pos, 3], [mesh.nor, 3], [mesh.along, 1]]);
  gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, mesh.index, gl.STATIC_DRAW);
  const nothing = gl.createVertexArray();

  const P = { back: program(BACK_VS, BACK_FS), point: program(POINT_VS, POINT_FS), normal: program(NORMAL_VS, FLAT_FS), mesh: program(MESH_VS, MESH_FS), frame: program(FRAME_VS, FLAT_FS) };

  const tex = gl.createTexture();
  gl.bindTexture(gl.TEXTURE_2D, tex);
  for (const k of [gl.TEXTURE_MIN_FILTER, gl.TEXTURE_MAG_FILTER]) gl.texParameteri(gl.TEXTURE_2D, k, gl.NEAREST);

  // One texture per flat picture, 256 points to a row.
  const rows = Math.ceil(mesh.n / 256), forms = new Map();
  const blank = gl.createTexture();
  gl.bindTexture(gl.TEXTURE_2D, blank);
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA32F, 1, 1, 0, gl.RGBA, gl.FLOAT, new Float32Array(4));
  for (const k of [gl.TEXTURE_MIN_FILTER, gl.TEXTURE_MAG_FILTER]) gl.texParameteri(gl.TEXTURE_2D, k, gl.NEAREST);

  let count = small ? 13000 : mesh.n, sharp = Math.min(devicePixelRatio || 1, small ? 2 : 1.75);
  const least = Math.max(1, sharp / 2);  // below this the grains are coarser than the screen, and shimmer
  let w = 0, h = 0, dpr = 1;             // the screen's size, without what reaches past it
  const resize = () => {
    w = canvas.clientWidth; h = canvas.clientHeight - 2 * pad; dpr = sharp;
    canvas.width = Math.round(w * dpr); canvas.height = Math.round((h + 2 * pad) * dpr);
    gl.viewport(0, 0, canvas.width, canvas.height);
  };
  new ResizeObserver(resize).observe(canvas);
  resize();

  const WHOLE = new Set(["uPageCount", "uPages", "uForm0", "uForm1", "uForm2", "uName"]);
  const matrix = ([yaw, pitch]) => {   // yaw about the upright axis, then pitch (column-major)
    const [cy, sy, cp, sp] = [Math.cos(yaw), Math.sin(yaw), Math.cos(pitch), Math.sin(pitch)];
    return [cy, sp * sy, -cp * sy, 0, cp, sp, sy, -sp * cy, cp * cy];
  };
  const use = (prog, u) => {
    gl.useProgram(prog.p);
    for (const [k, v] of Object.entries(u)) {
      const at = prog.at[k];
      if (at === undefined) continue;
      if (k === "uTurn") gl.uniformMatrix3fv(at, false, v);
      else if (k === "uSway" || k === "uBody") gl.uniformMatrix3fv(at, false, v);
      else if (k === "uPanel" || k === "uBox" || k === "uNameBox" || k === "uQuiet" || k === "uTurtle" || k === "uLimb" || k === "uNeck" || k === "uSun") gl.uniform4fv(at, v);
      else if (k === "uGround" || k === "uGlowing") gl.uniform3fv(at, v);
      else if (k === "uKind") gl.uniform1iv(at, v);
      else if (k === "uFree") gl.uniform1fv(at, v);
      else if (WHOLE.has(k)) gl.uniform1i(at, v);
      else if (v.length) gl.uniform2fv(at, v);
      else gl.uniform1f(at, v);
    }
  };

  return {
    points: mesh.n,
    get height() { return h; },
    /** Give a flat picture its points (shapes.js), or replace them. */
    setForm(name, data) {
      const full = new Float32Array(rows * 256 * 4);
      full.set(data);
      if (!forms.has(name)) forms.set(name, gl.createTexture());
      gl.activeTexture(gl.TEXTURE0);
      gl.bindTexture(gl.TEXTURE_2D, forms.get(name));
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA32F, 256, rows, 0, gl.RGBA, gl.FLOAT, full);
      for (const k of [gl.TEXTURE_MIN_FILTER, gl.TEXTURE_MAG_FILTER]) gl.texParameteri(gl.TEXTURE_2D, k, gl.NEAREST);
    },
    /** The page is running slowly: fewer points, then fewer pixels. */
    ease() {
      if (count > 9000) { count = Math.max(9000, Math.round(count * 0.6)); return; }
      if (sharp > least) { sharp = Math.max(least, sharp * 0.75); resize(); }
    },
    /** `mix`: { forms: three of { kind, name, box, free }, first, second } */
    draw(pose, time, panels, mix, sea, { slip = 0, drift = 0, lift = 0, gone = 0, trail = 0, paged = 0 } = {}) {
      const showsVessel = mix.forms.some((f, i) => f.kind === KIND.VESSEL && (i === 2 ? mix.second > 0 : mix.second < 1));
      const sway = matrix(still ? [0.3, 0.12] : [0.42 * Math.sin(time * 0.45), 0.12]);
      // Which way the viewer is, along her own three axes: her shell hides what is behind it from there.
      const seen = mix.forms.some((f) => f.free) ? [sway[2], -sway[5], sway[8]] : [0, 0, 1], b = sea.pose.body, eye = [0, 3, 6].map((i) => seen[0] * b[i] + seen[1] * b[i + 1] + seen[2] * b[i + 2]);
      const u = {
        uTurn: matrix(pose.turn), uSway: sway,
        uKind: mix.forms.map((f) => f.kind), uFree: mix.forms.map((f) => (f.free ? 1 : 0)), uBox: mix.forms.flatMap((f) => f.box || [0, 0, 1, 1]),
        uMix1: mix.first, uMix2: mix.second, uForm0: 1, uForm1: 2, uForm2: 3, uName: 4,
        uSpell: mix.name ? 1 : 0, uNameBox: mix.name || [0, 0, 1, 1], uIntro: mix.intro ?? 1, uQuiet: mix.quiet || new Array(12).fill(-999), uStream: mix.stream || 0, uNarrow: w > 900 ? 0.13 : 0.4, uGone: [gone, lift], uTrail: trail, uPaged: paged,
        uTurtle: sea.turtle, uLimb: sea.pose.limbs, uBody: sea.pose.body, uNeck: sea.pose.neck, uSun: sea.pose.sun, uEye: [eye[0] / eye[2], eye[1] / eye[2]], uCursor: sea.cursor, uPulse: sea.pulse,
        uTall: h / (h + 2 * pad), uSlip: slip, uDrift: drift, uAspect: w / h, uZoom: pose.zoom, uShift: [pose.shift[0], pose.shift[1] + lift], uTime: time, uDpr: dpr, uSize: small ? 1.1 : 1, uPx: [w, h],
        uGather: pose.gather, uSweep: pose.sweep, uFlat: pose.flat, uSpread: pose.spread, uDim: pose.dim, uCover: pose.cover,
        uCut: pose.cut, uGrow: pose.grow, uFront: pose.front, uShow: pose.frames, uPanel: panels, uPages: 0, uPageCount: pageCount,
        uGlow: [0.5 + pose.shift[0] / 2, 0.5 + pose.shift[1] / 2], uGround: pose.ground, uGlowing: pose.glow, uLit: pose.lit, uLight: pose.light, uSolid: pose.light, uWater: pose.water, uFinale: pose.finale,
      };
      gl.clear(gl.DEPTH_BUFFER_BIT);
      gl.disable(gl.BLEND); gl.disable(gl.DEPTH_TEST);
      gl.bindVertexArray(nothing); use(P.back, u); gl.drawArrays(gl.TRIANGLES, 0, 3);
      if (showsVessel && pose.cover > 0) {
        gl.enable(gl.DEPTH_TEST);
        gl.bindVertexArray(surface); use(P.mesh, u); gl.drawElements(gl.TRIANGLES, mesh.index.length, gl.UNSIGNED_SHORT, 0);
      }
      gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
      gl.enable(gl.DEPTH_TEST); gl.depthMask(false);
      if (showsVessel && pose.frames > 0.001) { gl.bindVertexArray(nothing); use(P.frame, u); gl.drawArraysInstanced(gl.LINE_LOOP, 0, 4, SLICES); }
      if (showsVessel && pose.grow > 0.001) {
        // Laid over each other, not added: thousands of them would add to white
        // and lose the pink and blue the step is about.
        gl.bindVertexArray(normals); use(P.normal, { ...u, uSolid: 1 }); gl.drawArrays(gl.LINES, 0, pairs.length);
      }
      gl.activeTexture(gl.TEXTURE0);
      if (mix.forms.some((f) => f.kind === KIND.WEB)) {
        gl.bindTexture(gl.TEXTURE_2D, tex);
        gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA32F, pageCount * 2, 1, 0, gl.RGBA, gl.FLOAT, pages);
      }
      mix.forms.forEach((f, i) => { gl.activeTexture(gl.TEXTURE1 + i); gl.bindTexture(gl.TEXTURE_2D, forms.get(f.name) || blank); });
      if (mix.name) { gl.activeTexture(gl.TEXTURE4); gl.bindTexture(gl.TEXTURE_2D, forms.get("hero-name") || blank); }
      gl.bindVertexArray(points); use(P.point, u); gl.drawArrays(gl.POINTS, 0, count);
      gl.depthMask(true);
    },
  };
}
