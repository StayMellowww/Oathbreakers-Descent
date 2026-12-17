// Milestone 4.7e art for the Sloth wing's rewards: the altar's hourglass sigil, Obediah's
// Remembrance (the Quiet Clapper), the sand of his Sloth leaving him in the claim, and the
// Sanctuary Bell-Staff Cassian forges from the clapper, off the anvil, in the Vessel's hands and
// its ground chime. Drawn in code (AGENTS.md).
import { hash } from "./materials.js";

const OUT = [0.06, 0.05, 0.09];
const IRON = [0.40, 0.39, 0.49], IRON_LIT = [0.66, 0.64, 0.78], IRON_DARK = [0.17, 0.16, 0.22], RING = [0.55, 0.53, 0.66];
const LINEN = [0.80, 0.82, 0.86], LINEN_SHADE = [0.52, 0.54, 0.60];
const BRONZE = [0.72, 0.50, 0.24], BRONZE_LIT = [0.86, 0.66, 0.36], BRONZE_DARK = [0.34, 0.21, 0.10];
const WOOD = [0.32, 0.24, 0.20], WOOD_LIT = [0.52, 0.42, 0.34];
const RED = [0.80, 0.24, 0.12], HOT = [1.0, 0.58, 0.26], WHITE = [1.0, 0.92, 0.74];
export const SLOTH = [0.42, 0.52, 1.0], SLOTH_DEEP = [0.24, 0.28, 0.80], SLOTH_HOT = [0.84, 0.88, 1.0], CHIME = [0.74, 0.80, 1.0];

// Sloth's sigil, as the Great Door's medallion has it: an hourglass, its sand run down. Carved in the
// altar's face. (Sloth's arch keeps its own keystone from 4.7b, a cog with a stopped hand.)
const HOURGLASS = ["#######", ".#...#.", "..#.#..", "...#...", "..#.#..", ".#####.", "#######"];
export const hourglassCells = HOURGLASS.flatMap((row, j) => [...row].flatMap((c, i) => c === "#" ? [[i - 3, j]] : []));

// The Quiet Clapper: the iron clapper of a bell, hanging almost straight down from the eye at its
// top: a long iron rod, one and a half times the head, then the heavy head widening from a narrow
// shoulder to a flat striking face, bound at mid-height with a band of linen so it cannot strike, the
// binding's loose end hanging past its foot.
// heat runs 0 to 1 on Cassian's anvil, the linen charring first. (x, y) is its middle.
export function quietClapper(rect, x, y, { heat = 0, tick = 0, tilt = 0.14, lift = 0 } = {}) {
  const C = heat > 0.75 ? { lit: WHITE, body: HOT, dark: RED, linen: RED, fold: [0.40, 0.10, 0.06] }
    : heat > 0.35 ? { lit: HOT, body: RED, dark: [0.42, 0.12, 0.08], linen: [0.30, 0.22, 0.18], fold: [0.16, 0.12, 0.10] }
    : lift ? { lit: [0.64, 0.64, 0.76], body: [0.50, 0.49, 0.60], dark: [0.40, 0.39, 0.50], linen: LINEN, fold: LINEN_SHADE }
    : { lit: IRON_LIT, body: IRON, dark: IRON_DARK, linen: LINEN, fold: LINEN_SHADE };
  // lift: in the claim, lit only by its own light against the dark, so it is drawn lighter and evenly.
  const shine = 0.8 + 0.3 * Math.sin(tick * 0.1), e = 0.2 + lift + heat * 0.6;
  const ca = Math.cos(tilt), sa = Math.sin(tilt);
  // Local axes: u down the clapper from its middle, v across it (negative v toward the light).
  const kind = (px, py) => {
    const dx = px - x - 0.5, dy = py - y - 0.5, u = dx * sa + dy * ca, v = dx * ca - dy * sa;
    if (Math.abs(Math.hypot(u + 18, v) - 1.8) < 0.7) return v < 0 ? "lit" : "dark";       // the eye
    if (u > -16.4 && u < -1 && v > -1.2 && v < 0.6) return v < -0.3 ? "lit" : "body";      // the rod, 2 px
    if (u >= -1 && u <= 9) {
      // The head: from a narrow shoulder at the rod it widens all the way down to a flat striking face.
      const half = 1 + (u + 1) * 0.3 - (u > 8.2 ? 0.6 : 0);
      if (Math.abs(v) <= half) {
        if (u > 3 && u < 5.2) return u > 4.3 ? "fold" : "linen";                             // the binding, mid-height
        return v < -half + 1.2 ? "lit" : v > half - 1.2 || u > 8 ? "dark" : "body";
      }
      // The binding's loose end, hanging from the band down past the head's foot.
      if (u > 3.5 && v > half && v < half + 1.6) return u < 6 ? "linen" : "fold";
    }
    if (u > 9 && u < 12 && v > 4.2 && v < 5.6) return "fold";
    return null;
  };
  const cells = new Map();
  for (let py = y - 22; py <= y + 14; py++) for (let px = x - 10; px <= x + 10; px++) { const k = kind(px, py); if (k) cells.set(`${px},${py}`, k); }
  const col = { lit: C.lit, body: C.body, dark: C.dark, linen: C.linen, fold: C.fold };
  for (const [key, k] of cells) {
    const [px, py] = key.split(",").map(Number);
    rect(px, py, 1, 1, col[k], { z: 0.139, e: lift ? lift : k === "lit" ? e + 0.25 * shine : k === "linen" ? e * 0.7 : e });
    for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) if (!cells.has(`${px + a},${py + b}`)) rect(px + a, py + b, 1, 1, OUT, { z: 0.1395 });
  }
}

// One grain of his Sloth leaving him: a mote of indigo sand, a paler grain a step behind it.
export function sandMote(rect, x, y, dx, e, c = SLOTH, hot = SLOTH_HOT) {
  rect(x, y, 1, 1, c, { z: 0.14, e });
  rect(x - Math.sign(dx || 1), y, 1, 1, hot, { z: 0.141, e: e * 0.5 });
}

// A small bronze bell, mouth down, its crown at (x, y): a crown loop, a waisted body and a flared lip
// 7 px wide, the clapper's tip showing under it. sway swings the lip; glow lights it; ghost draws it in
// pale indigo light (the chime's bell).
const GHOST = { lit: [0.92, 0.94, 1.0], body: [0.62, 0.68, 1.0], dark: [0.36, 0.40, 0.80] };
export function smallBell(rect, x, y, { sway = 0, glow = 0, z = 0.139, hot = false, ghost = false } = {}) {
  const b = hot ? { lit: WHITE, body: HOT, dark: RED } : ghost ? GHOST : { lit: BRONZE_LIT, body: BRONZE, dark: BRONZE_DARK };
  const e = (ghost ? 0.7 : 0.25) + glow;
  [[0, 1], [-1, 3], [-1, 3], [-2, 5], [-3, 7]].forEach(([dx, w], j) => {
    const s = j >= 3 ? Math.round(sway) : 0;
    for (let i = 0; i < w; i++) rect(x + dx + i + s, y + j, 1, 1, i === 0 ? b.lit : i === w - 1 || j === 4 ? b.dark : b.body, { z, e: i === 0 ? e * 1.4 : e });
  });
  rect(x + Math.round(sway), y + 5, 1, 1, ghost ? b.dark : IRON_DARK, { z: z + 0.0005, e: ghost ? e * 0.5 : 0 });
}

// The Sanctuary Bell-Staff, upright: a dark staff with a lit edge, its head curled over into a crook,
// and a bronze bell hung from the crook. Off the anvil it glows hot. spin sways the bell.
export function bellStaff(rect, x, y, spin, glow) {
  const hot = glow > 0.6, e = 0.2 + glow * 0.8;
  const shaft = hot ? HOT : WOOD, lit = hot ? WHITE : WOOD_LIT;
  for (let j = -10; j <= 14; j++) { rect(x, y + j, 1, 1, lit, { z: 0.138, e }); rect(x + 1, y + j, 1, 1, shaft, { z: 0.138, e: e * 0.7 }); }
  // The crook: up, over in a curl toward the bell's side, and down to the bell's loop.
  for (const [dx, dy] of [[0, -11], [1, -13], [2, -14], [3, -14], [4, -14], [5, -13], [6, -12], [6, -11], [5, -10]]) rect(x + dx, y + dy, 1, 1, lit, { z: 0.138, e });
  rect(x + 1, y - 12, 1, 1, lit, { z: 0.138, e });
  rect(x - 1, y + 14, 4, 1, hot ? HOT : IRON, { z: 0.138, e });        // the iron shoe
  smallBell(rect, x + 6, y - 9, { sway: Math.sin(spin) * 1.2, glow, hot });
}

// The Bell-Staff's ground chime (the technique): a ghost of the bell slides out along the floor, then
// rings, and the rings stand on the floor where it hits. (x, y) the entity, its floor 3 px below.
export function groundChime(rect, e) {
  const x = Math.round(e.x), floor = Math.round(e.y) + 3, age = e.age, fade = Math.max(0, Math.min(1, (36 - age) / 10));
  if (age < 12) {
    smallBell(rect, x, floor - 7, { sway: Math.sin(age * 0.8) * 1.5, glow: 0.3, z: 0.14, ghost: true });
    for (let k = 1; k <= 5; k++) rect(x - (e.face ?? 1) * (3 + k * 3), floor - 1 - (k & 1), 2, 1, CHIME, { z: 0.141, e: 1.0 - k * 0.16 });
    return;
  }
  smallBell(rect, x, floor - 7, { sway: Math.sin(age * 1.3) * 1.5, glow: 0.4 * fade, z: 0.14, ghost: true });
  // Two rings of sound, each a half-ellipse standing on the floor, growing out to the chime's reach.
  for (const lag of [0, 6]) {
    const t = ((age - 12 + lag) % 12) / 12, r = 4 + t * 9, k = (1 - t) * fade;
    if (k <= 0.05) continue;
    for (let a = 0; a <= 32; a++) {
      const th = Math.PI * a / 32, px = Math.round(x + Math.cos(th) * r), py = Math.round(floor - 1 - Math.sin(th) * r * 0.8);
      if (hash(a, Math.floor(age / 2) + lag) < 0.2) continue;
      rect(px, py, 1, 1, a % 4 ? CHIME : SLOTH_HOT, { z: 0.141, e: 1.1 * k });
    }
  }
  rect(x - 12, floor - 1, 25, 1, SLOTH, { z: 0.1412, e: 0.3 * fade });
}
