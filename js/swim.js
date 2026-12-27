// What the turtle does with her body (turtle.js). She strokes hard when she is
// getting somewhere and sculls when she isn't, coasts between beats, looks into
// a bend before she turns, and leans as she comes round.
import { pose } from "./turtle.js";

const clamp = (x, a, b) => Math.min(b, Math.max(a, x)), TURN = Math.PI * 2;
const wrap = (a) => a - TURN * Math.round(a / TURN);
/** 0 to 1 and back, between two moments of the beat. */
const during = (phase, from, to) => { const f = (((phase - from) % 1) + 1) % 1 / (to - from); return f < 1 ? Math.sin(f * Math.PI) ** 2 : 0; };
const toward = (now, goal, dt, seconds) => now + (goal - now) * (1 - Math.exp(-dt / seconds));

export function createSwimmer(still) {
  const REST = 0.64;                   // flippers held out, the flat of the blade up
  let phase = REST, effort = 0.3, pace = 0, heading = 0, spin = 0, lean = 0, neck = 0, heave = 0, push = 0;
  // No two beats are the same, and no two flippers.
  let odd = { rate: 1, left: 1, right: 1 }, own = [1, 1], glance = 0, look = 0, nextLook = 0;
  const state = pose({ heading, size: 1, roll: 0, pitch: 0, bend: 0, neck: 0, tail: 0, time: 0, front: [[REST, 1], [REST, 1]], hind: [[0, 0], [0, 0]] });

  return {
    state,
    get heading() { return heading; },
    /** How hard she is pulling at this moment, 0 to 1. */
    get push() { return push; },
    /** Face a way at once: she has just come into view. */
    face(way) { heading = way; spin = lean = neck = 0; },
    /** One frame. `speed` in shell lengths a second, `want` where to head, `ahead` where the way leads next. */
    swim(dt, time, { speed, want, ahead, size }) {
      if (still) {
        heading += wrap(want - heading) * (1 - Math.exp(-dt * 9));
        return pose({ heading, size, roll: 0, pitch: 0, bend: 0, neck: 0.1, tail: 0, time: 0, front: [[REST, 1], [REST + 0.04, 1]], hind: [[4, 0], [10, 0]] }, state);
      }
      pace = toward(pace, Math.min(speed, 4), dt, speed > pace ? 0.25 : 0.7);
      const off = wrap(want - heading), work = clamp(pace / 1.5 + Math.abs(spin) * 0.3, 0, 1), calm = 1 - work;

      // The beat. It lingers where the flippers are held out, the longer the less
      // there is to do, and hurries home, not the pull, when there is more.
      phase += dt * (0.19 + 0.2 * Math.min(pace, 2.4) + 0.12 * Math.abs(spin)) * odd.rate * (1 - 0.8 * calm * during(phase, 0.52, 0.8)) * (1 + 0.8 * work * during(phase, 0.42, 1.04));
      if (phase >= 1) {
        phase -= 1;
        const some = () => (Math.random() - 0.5) * 2;
        odd = { rate: 1 + some() * 0.12, left: 1 + some() * (0.06 + calm * 0.5), right: 1 + some() * (0.06 + calm * 0.5) };
      }
      effort = toward(effort, 0.3 + 0.62 * work, dt, 0.35);
      own = [odd.left, odd.right].map((v, i) => toward(own[i], v, dt, 0.5));
      push = during(phase, 0.02, 0.42) * effort;
      heave = toward(heave, push, dt, 0.4);

      // The turn: the head goes first, then the lean, and the shell comes round after.
      spin = toward(spin, clamp(off * 3.4, -2.5, 2.5), dt, 0.11);
      heading += spin * dt;
      lean = toward(lean, clamp(off * 0.12 + spin * 0.12, -0.36, 0.36), dt, 0.18);
      if (time > nextLook) { nextLook = time + 1.4 + Math.random() * 3.4; glance = Math.random() < 0.4 ? 0 : (Math.random() - 0.5) * 0.7; }
      look = toward(look, glance * calm, dt, 0.4);
      neck = toward(neck, clamp(wrap(ahead - heading) * 0.6, -0.55, 0.55) + look, dt, 0.14);

      // Outside of the bend she reaches further; inside, she holds back and drags a hind foot.
      const bend = clamp(spin / 2, -1, 1), slip = 0.012 * Math.sin(time * 0.4) + 0.05 * bend;
      const front = [-1, 1].map((side, i) => [phase + 1 + slip * side, clamp(effort * own[i] * (1 - side * bend * (side * bend > 0 ? 0.55 : 0.2)), 0.1, 1.08), calm * (Math.sin(time * 0.93 + side * 0.7) * 0.7 + Math.sin(time * 0.61 + side * 2) * 0.5)]);
      const hind = [-1, 1].map((side) => {
        const inside = Math.max(0, side * bend), idle = Math.sin(time * 0.7 + side * 1.9) + 0.6 * Math.sin(time * 1.13 + side);
        return [4 + idle * 3.5 + inside * 48 + Math.max(0, -side * bend) * 14 + inside * 12 * Math.sin(time * 6), idle * 8 - inside * 40];
      });
      return pose({
        heading: heading + 0.035 * calm * Math.sin(time * 0.45), size: size * (1 + 0.025 * heave), roll: lean + 0.05 * calm * Math.sin(time * 0.37 + 1), pitch: 0.1 * heave - 0.03,
        bend: bend * 0.075, neck, tail: 0.5 * Math.sin(time * 0.9) * 0.4 - bend * 0.6, time, front, hind,
      }, state);
    },
  };
}
