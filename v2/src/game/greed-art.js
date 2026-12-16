// Milestone 4.6e art for the Greed wing's rewards: the altar's crown sigil, Midas-Vane's
// Remembrance (the Bent Penny), the coins of his Greed leaving him in the claim, and the Aureate
// Chakram Cassian forges from the penny, in Cassian's hands, in the Vessel's and thrown. Drawn in
// code (AGENTS.md).
import { hash } from "./materials.js";

const GOLD = [0.98, 0.78, 0.38], GOLD_LIT = [1.0, 0.93, 0.70], GOLD_DARK = [0.48, 0.32, 0.13], OUT = [0.06, 0.045, 0.08];
const COPPER = [0.72, 0.42, 0.22], COPPER_LIT = [0.94, 0.66, 0.40], COPPER_DARK = [0.34, 0.18, 0.10];
const RED = [0.80, 0.24, 0.12], HOT = [1.0, 0.58, 0.26], WHITE = [1.0, 0.92, 0.74];

// Greed's sigil, as the Great Door's medallion has it: a crown of three points over a jewelled band,
// carved in the altar's face and on the arch's keystone.
const CROWN = [
  "#....#....#",
  "##...#...##",
  "##..###..##",
  "###.###.###",
  "###########",
  "#.#.#.#.#.#",
  "###########",
];
export const crownCells = CROWN.flatMap((row, j) => [...row].flatMap((c, i) => c === "#" ? [[i - 5, j]] : []));
export function keystoneCrown(rect, x, y, hue, e) {
  for (const [dx, dy] of crownCells) rect(x + dx, y + dy, 1, 1, hue, { z: 0.26, e });
}

// The Bent Penny: a worn copper penny folded once across its face. The upper half is bent back
// away from the eye, so it shows as a narrower, darker half-lens set back behind the full lower
// half, the outline stepping in at the crease; a bright crease where it folds, a woman's profile
// worn almost flat, and a gouge filed into the middle of its face. heat runs 0 to 1 on Cassian's
// anvil. b the bent-back half, u its lit edge, l lit rim, c copper, d shade, k the crease, f the
// worn face, g the gouge.
const PENNY = [
  "...uuuuu....",
  "..ubbbbbb...",
  "..ubbbbbb...",
  "..kkkkkkk...",
  "lccccffcccd.",
  "lcccfggcccd.",
  "lccccggcccd.",
  "lcccccfcccd.",
  ".lcccccccd..",
  "..ldddddd...",
  "....dddd....",
];
export function bentPenny(rect, x, y, { heat = 0, tick = 0 } = {}) {
  const C = heat > 0.75 ? { l: WHITE, c: HOT, d: RED, k: WHITE, f: [1.0, 0.80, 0.52], b: RED, u: HOT, g: RED }
    : heat > 0.35 ? { l: HOT, c: RED, d: [0.46, 0.14, 0.10], k: WHITE, f: HOT, b: [0.46, 0.14, 0.10], u: RED, g: [0.30, 0.08, 0.06] }
    : { l: COPPER_LIT, c: COPPER, d: COPPER_DARK, k: [1.0, 0.86, 0.62], f: [0.58, 0.32, 0.17], b: [0.44, 0.24, 0.13], u: [0.62, 0.38, 0.22], g: OUT };
  const shine = 0.8 + 0.3 * Math.sin(tick * 0.12), E = { l: 0.4 + heat * 0.5, c: 0.18 + heat * 0.35, d: 0.05 + heat * 0.3, k: shine * 0.9 + heat * 0.4, f: 0.1 + heat * 0.3, b: 0.06 + heat * 0.3, u: 0.2 + heat * 0.4, g: heat * 0.2 };
  const at = (i, j) => { const c = PENNY[j]?.[i]; return c && c !== "." ? c : null; };
  for (let j = -1; j <= PENNY.length; j++) for (let i = -1; i <= 12; i++) {
    const c = at(i, j);
    if (c) rect(x - 6 + i, y - 5 + j, 1, 1, C[c], { z: 0.139, e: E[c] });
    else if (at(i - 1, j) || at(i + 1, j) || at(i, j - 1) || at(i, j + 1)) rect(x - 6 + i, y - 5 + j, 1, 1, OUT, { z: 0.1395 });
  }
}

// One coin of his Greed leaving him: a small disc flipping end over end as it flies (5, 3, 1, 3
// px wide), lit on its upper edge.
export function coinMote(rect, x, y, turn, e, c = GOLD) {
  const w = [5, 3, 1, 3][Math.floor(turn) & 3];
  rect(x - (w >> 1) - 1, y - 1, w + 2, 4, OUT, { z: 0.1405 });
  rect(x - (w >> 1), y, w, 2, c, { z: 0.14, e });
  rect(x - (w >> 1), y - 1 + (w > 1 ? 1 : 0), Math.max(1, w - 1), 1, GOLD_LIT, { z: 0.1395, e: e * 1.2 });
}

// The Aureate Chakram: a gilt ring with six swept teeth round its rim, a dark hole with a grip bar
// across it. spin turns the teeth; glow lights it (1 white-hot off the anvil). r is the ring's
// outer radius (5 in the hand and in flight, 7 at the forge).
export function chakram(rect, x, y, spin, glow, r = 7, z = 0.138) {
  const hot = glow > 0.6, e = 0.35 + glow * 0.8;
  // Small (in flight) the teeth and unlit rim are plain gold and only the lit arc is pale, so it reads
  // as the same warm ring the Vessel holds, never blown out to cream.
  const small = r <= 4;
  const C = hot ? { rim: WHITE, body: HOT, dark: RED, tooth: WHITE } : { rim: GOLD_LIT, body: GOLD, dark: GOLD_DARK, tooth: small ? GOLD : GOLD_LIT, edge: small ? GOLD : GOLD_LIT };
  const seen = new Set();
  const put = (px, py, col, glowE, zz = z) => { const key = `${px},${py}`; if (seen.has(key)) return; seen.add(key); rect(px, py, 1, 1, col, { z: zz, e: glowE }); };
  const inner = Math.max(1.6, r * 0.42);
  // The teeth first, so the ring's own pixels win where they meet: each a short hook swept back
  // against the spin.
  for (let k = 0; k < 6; k++) {
    const a = spin + k / 6 * Math.PI * 2;
    for (let s = 0; s <= 2; s += 0.5) {
      const rr = r + s, b = a - s * 0.32;
      put(Math.round(x + Math.cos(b) * rr), Math.round(y + Math.sin(b) * rr), s > 1.4 ? C.tooth : C.edge ?? C.rim, e * (s > 1.4 ? 1.1 : 0.9) * (small ? 0.6 : 1));
    }
  }
  for (let dy = -r; dy <= r; dy++) for (let dx = -r; dx <= r; dx++) {
    const d = Math.hypot(dx, dy);
    if (d > r + 0.3 || d < inner - 0.2) continue;
    const lit = dx + dy < -r * 0.4, rim = d > r - 1.1, inside = d < inner + 0.9;
    put(x + dx, y + dy, rim ? (lit ? C.rim : C.dark) : inside ? C.dark : lit ? C.rim : C.body, rim && lit ? e * 1.1 : inside ? e * 0.3 : e * 0.7);
  }
  // The grip bar across the hole, turning with it.
  for (let s = -inner; s <= inner; s += 0.5) put(Math.round(x + Math.cos(spin + 0.5) * s), Math.round(y + Math.sin(spin + 0.5) * s), COPPER_DARK, 0.1);
  // An outline so it holds against gold and stone alike.
  for (const key of [...seen]) {
    const [px, py] = key.split(",").map(Number);
    for (const [u, v] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) if (!seen.has(`${px + u},${py + v}`) && Math.hypot(px + u - x, py + v - y) > inner) rect(px + u, py + v, 1, 1, OUT, { z: z + 0.0015 });
  }
  if (glow > 0.45 && r > 4) for (let i = 0; i < 5; i++) rect(x - 8 + Math.round(hash(i, Math.floor(spin * 4)) * 16), y + r + 3 + (i % 3), 1, 1, HOT, { z: z + 0.003, e: glow });
}
