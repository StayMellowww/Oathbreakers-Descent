// Milestone 4.5e art for the Pride wing's rewards: Aurelia's Remembrance (the Low Note) and the
// Seraphim's Wing-Blades Cassian forges from it. Drawn in code (AGENTS.md).
import { hash } from "./materials.js";

const GOLD = [0.98, 0.80, 0.42], GOLD_LIT = [1.0, 0.94, 0.76], GOLD_DARK = [0.50, 0.34, 0.16], OUT = [0.06, 0.045, 0.08];
const RED = [0.80, 0.24, 0.12], HOT = [1.0, 0.58, 0.26], WHITE = [1.0, 0.92, 0.74];

// The Low Note: a shard broken from the mouth of her staff's bell: a jagged top, the flare and the
// rolled lip below, a crack up from the lip, and the one note cut through it and alight. heat runs
// 0 to 1 on Cassian's anvil. l lit rim, b bronze, d shade, g the gilt lip, n the note, k the crack.
const SHARD = [
  "......l........",
  ".....lbl...l...",
  "....lbbbl.lbl..",
  "...lbbbbblbbd..",
  "...lbbnnbbbbd..",
  "..lbbbnnnbbbd..",
  "..lbbbnbnnbd...",
  "..lbbbnbbnbbd..",
  ".lbbbbnbbbbbd..",
  ".lbbbbnbbbkbbd.",
  "lbbnnnnbbkbbbd.",
  "lbnnnnnbbkbbbd.",
  "lbnnnnbbbbkbbbd",
  "lbbnnbbbbbkbbbd",
  "llllllllllkllll",
  "ggggggggggkgggg",
  ".dddddddd..ddd.",
];
export function lowNote(rect, x, y, { heat = 0, tick = 0 } = {}) {
  const C = heat > 0.75 ? { l: HOT, g: HOT, b: [0.86, 0.36, 0.14], d: RED, n: WHITE, k: RED } : heat > 0.35 ? { l: HOT, g: HOT, b: RED, d: [0.46, 0.14, 0.10], n: WHITE, k: OUT }
    : { l: GOLD, g: GOLD_DARK, b: [0.46, 0.31, 0.18], d: [0.30, 0.20, 0.13], n: [1.0, 0.95, 0.80], k: [0.16, 0.10, 0.09] };
  const ring = 0.9 + 0.25 * Math.sin(tick * 0.14), E = { l: 0.45 + heat * 0.5, g: 0.35 + heat * 0.4, b: 0.16 + heat * 0.3, d: 0.06 + heat * 0.3, n: ring + heat * 0.4, k: 0 };
  const at = (i, j) => { const c = SHARD[j]?.[i]; return c && c !== "." ? c : null; };
  for (let j = -1; j <= SHARD.length; j++) for (let i = -1; i <= 15; i++) {
    const c = at(i, j);
    if (c) rect(x - 7 + i, y - 8 + j, 1, 1, C[c], { z: 0.139, e: E[c] });
    else if (at(i - 1, j) || at(i + 1, j) || at(i, j - 1) || at(i, j + 1)) rect(x - 7 + i, y - 8 + j, 1, 1, OUT, { z: 0.1395 });
  }
}

// The forged pair, their grips crossed, like a small pair of raised wings: each a wrapped grip,
// a gilt guard and a blade cut as a long primary feather, a bright spine along its leading edge and
// parted barbs behind. Hot from the anvil (glow 1) and cooling.
const BLADE = [ // one blade, grip at the bottom right; s spine, g barb, d shade, q quill line, h grip, k guard
  "ss..........",
  "sgs.........",
  "sggs........",
  ".sggs.......",
  ".dgggs......",
  "s.dgggs.....",
  "sg.dggs.....",
  ".sg.dggs....",
  ".dgg.dgs....",
  "..dgg.dgs...",
  "...dgg.gs...",
  "s...dg.dgs..",
  "sg...dggqs..",
  ".dgg..dgqs..",
  "...dgg.dgs..",
  ".....dggqs..",
  ".......kkkk.",
  "........hk..",
  "........hh..",
  ".........hh.",
  "..........hh..",
  "...........hh.",
  "............hh",
  "............kk",
];
export function wingBlades(rect, x, y, spin, glow) {
  const hot = glow > 0.6, warm = glow > 0.25, e = 0.4 + glow * 0.8;
  const C = hot ? { s: WHITE, g: HOT, q: WHITE, d: RED, k: WHITE, h: [0.40, 0.20, 0.22] }
    : { s: GOLD_LIT, g: warm ? [1.0, 0.72, 0.34] : GOLD, q: GOLD_LIT, d: GOLD_DARK, k: GOLD_LIT, h: [0.34, 0.24, 0.42] };
  const beat = Math.round(Math.sin(spin) * 0.8), filled = new Map();
  for (const side of [-1, 1]) for (let j = 0; j < BLADE.length; j++) for (let i = 0; i < BLADE[j].length; i++) {
    const c = BLADE[j][i]; if (c === ".") continue;
    const out = Math.round((11 - i) * 1 + (16 - j) * 0.12 * beat) + 1; // the beat spreads the tips
    filled.set(`${side * out},${j - 11}`, c);
  }
  for (const [key, c] of filled) {
    const [i, j] = key.split(",").map(Number);
    rect(x + i, y + j, 1, 1, C[c], { z: 0.138, e: c === "h" ? 0.15 : c === "d" ? e * 0.5 : c === "g" ? e * 0.8 : e * 1.1 });
    for (const [u, v] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) if (!filled.has(`${i + u},${j + v}`)) rect(x + i + u, y + j + v, 1, 1, OUT, { z: 0.1395 });
  }
  if (glow > 0.1) for (let i = 0; i < 6; i++) rect(x - 9 + Math.round(hash(i, Math.floor(spin * 4)) * 18), y + 12 + (i % 3), 1, 1, HOT, { z: 0.141, e: glow });
}

// A single loose feather 8 px long, turning as it flies: her Pride leaving her. A pale quill down
// the middle, a vane 3 px wide that tapers, its underside dark.
export function featherMote(rect, x, y, turn, e, c = GOLD) {
  const dx = Math.cos(turn), dy = Math.sin(turn), seen = new Set();
  const put = (u, v, col, glow) => { const px = Math.round(x + dx * u - dy * v), py = Math.round(y + dy * u + dx * v), key = `${px},${py}`; if (seen.has(key)) return; seen.add(key); rect(px, py, 1, 1, col, { z: 0.14, e: glow }); };
  // The quill curves; the vane is gilt, notched once, dark below.
  const bend = u => Math.round(u * u * 0.08);
  for (let u = -4; u <= 4; u += 0.5) put(u, bend(u), u < -1 ? GOLD_LIT : c, e * 0.7);
  for (let u = -1; u <= 4; u += 0.5) { if (u !== 1) put(u, bend(u) - 1, c, e * 0.5); if (u < 3.5) put(u, bend(u) + 1, GOLD_DARK, e * 0.35); if (u > 0 && u < 2.5) put(u, bend(u) - 2, GOLD_DARK, e * 0.45); }
}
