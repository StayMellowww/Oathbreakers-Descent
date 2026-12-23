// What stands behind the Keepers' fights (docs/reviews/m05-boss-halls.md): the stonework, vaulting, tracery and
// centrepieces of the Hoard Chamber, the Dormitory and the belfry. All of it lies behind the play (z 0.29 or deeper) and
// none of it is touched by the rules. The band a Keeper stands before (y 200-312) is kept low in contrast, so every tell
// still reads; the richness goes above it. Still work is recorded once and replayed in order (cacheOrdered).
import { cacheOrdered } from "./hub-detail.js";
import { archSpans, hash } from "./materials.js";

const TOP = 16, FLOOR = 312, LEFT = 32, RIGHT = 608;
const mix = (a, b, k) => a.map((v, i) => v + (b[i] - v) * k);

// Is (x, y) inside one of the wall's pointed openings, or within `pad` of it?
function holes(openings, pad = 0) {
  const spans = openings.map(o => archSpans(o.w, o.h));
  return (x, y) => openings.some((o, i) => { const s = spans[i][Math.max(0, y - o.y)]; return y >= o.y - pad && y < o.y + o.h && s && x >= o.x + s[0] - pad && x < o.x + s[1] + pad; });
}

// Dressed stone over a flat back wall: long courses with worn edges, a few blocks paler or sunk, quieter toward the floor.
function ashlar(rect, openings, tone, seed, z = 0.4195) {
  const open = holes(openings, 1);
  for (let y = TOP, row = 0; y < FLOOR; y += 12, row++) {
    const k = y < 190 ? 1 : 0.55;
    for (let x = LEFT - (row % 2) * 14, i = 0; x < RIGHT; x += 28, i++) {
      const v = hash(seed, row, i), face = v > 0.72 ? mix(tone.wall, tone.pale, 0.5 * k) : v < 0.2 ? mix(tone.wall, tone.deep, 0.6 * k) : null;
      for (let px = Math.max(LEFT, x); px < Math.min(RIGHT, x + 28); px += 4) {
        const w = Math.min(4, RIGHT - px);
        if (open(px, y) || open(px + 3, y + 11) || open(px, y + 11) || open(px + 3, y)) continue;
        if (face) rect(px, y, w, 12, face, { z, e: 0.06 * k });
        rect(px, y + 11, w, 1, mix(tone.wall, tone.deep, 0.8 * k), { z: z - 0.0001 });
        if (px > x) rect(px, y, w, 1, mix(tone.wall, tone.pale, 0.28 * k), { z: z - 0.0001 });
      }
      if (x > LEFT && !open(x, y) && !open(x, y + 11)) rect(x, y, 1, 12, mix(tone.wall, tone.deep, 0.8 * k), { z: z - 0.0002 });
    }
  }
}
// A moulding round an opening: a lit outer roll, a dark hollow and a hood with a keystone.
function moulding(rect, o, tone, z = 0.4185) {
  for (const [pad, c, e] of [[6, tone.deep, 0], [5, tone.pale, 0.14], [3, tone.wall, 0.05], [1, tone.deep, 0]]) {
    archSpans(o.w + pad * 2, o.h + pad).forEach((s, j) => {
      if (!s) return;
      const y = o.y - pad + j, inner = archSpans(o.w, o.h)[j - pad];
      const x0 = o.x - pad + s[0], x1 = o.x - pad + s[1];
      if (!inner) rect(x0, y, x1 - x0, 1, c, { z, e });
      else { rect(x0, y, o.x + inner[0] - x0, 1, c, { z, e }); rect(o.x + inner[1], y, x1 - o.x - inner[1], 1, mix(c, tone.deep, 0.35), { z, e: e / 2 }); }
    });
  }
  rect(o.x + o.w / 2 - 4, o.y - 11, 8, 9, tone.pale, { z: z - 0.0001, e: 0.05 }); rect(o.x + o.w / 2 - 4, o.y - 3, 8, 1, tone.deep, { z: z - 0.0002 });
}
// Three clustered shafts against the wall, on a stepped base under a leafed capital.
function pier(rect, x, top, tone, z = 0.412, w = 14) {
  const m = { z }, h = FLOOR - top;
  for (const [dx, pw] of [[-w / 2, 4], [-3, 6], [w / 2 - 4, 4]]) { rect(x + dx, top, pw, h, tone.wall, { ...m, e: 0.06 }); rect(x + dx, top, 1, h, tone.pale, { ...m, e: 0.12 }); rect(x + dx + pw - 1, top, 1, h, tone.deep, m); }
  rect(x - w / 2 + 4, top, w / 2 - 7, h, tone.deep, m); rect(x + 3, top, w / 2 - 7, h, tone.deep, m);
  for (const [dy, half, c] of [[0, 12, tone.pale], [3, 10, tone.wall], [7, 9, tone.trim]]) rect(x - half, top + dy - 4, half * 2, dy === 7 ? 2 : 3, c, { ...m, e: 0.16 });
  for (let k = -8; k <= 8; k += 4) rect(x + k - 1, top + 1, 2, 3, tone.trim, { ...m, z: z - 0.0001, e: 0.1 });
  for (const [dy, half] of [[14, 9], [8, 11], [4, 13]]) { rect(x - half, FLOOR - dy, half * 2, dy === 4 ? 4 : 6, tone.wall, m); rect(x - half, FLOOR - dy, half * 2, 1, tone.pale, { ...m, e: 0.04 }); }
}
// A vault rib from (x0, y0) up to the crown (x1, y1): it leaves the pier upright and lies level at the crown.
function rib(rect, x0, y0, x1, y1, tone, z = 0.411, t = 5) {
  const n = Math.round(Math.abs(x1 - x0) + Math.abs(y1 - y0));
  for (let i = 0; i <= n; i++) {
    const k = i / n * Math.PI / 2, x = Math.round(x1 + (x0 - x1) * Math.cos(k)), y = Math.round(y0 + (y1 - y0) * Math.sin(k));
    if (y < TOP) continue;
    rect(x - (t >> 1), y, t, 2, mix(tone.wall, tone.pale, 0.35), { z, e: 0.09 }); rect(x - (t >> 1), y, 1, 2, tone.pale, { z: z - 0.0001, e: 0.2 }); rect(x + (t >> 1), y, 1, 2, tone.deep, { z: z - 0.0001 });
    if (tone.gilt && i % 14 === 0) rect(x - 1, y, 2, 2, tone.trim, { z: z - 0.0002, e: 0.16 });
  }
}
function boss(rect, x, y, r, tone, z = 0.409) {
  for (let k = -r; k <= r; k++) { const w = Math.round(Math.sqrt(r * r - k * k)); if (y + k >= TOP) { rect(x - w, y + k, w * 2 + 1, 1, tone.trim, { z, e: 0.1 }); rect(x - w, y + k, 2, 1, tone.pale, { z: z - 0.0001, e: 0.14 }); } }
  rect(x - 1, y - 1, 3, 3, tone.deep, { z: z - 0.0002 });
}
// A row of narrow blind arches, dim, each with a lit left reveal.
function arcade(rect, x0, y, n, w, h, gap, tone, z = 0.4175) {
  for (let i = 0; i < n; i++) archSpans(w, h).forEach((s, j) => {
    if (!s) return;
    const x = x0 + i * (w + gap);
    rect(x + s[0], y + j, s[1] - s[0], 1, tone.deep, { z }); rect(x + s[0], y + j, 1, 1, tone.wall, { z: z - 0.0001 }); rect(x + s[1] - 1, y + j, 1, 1, tone.pale, { z: z - 0.0001, e: 0.05 });
  });
  rect(x0 - 4, y + h, n * (w + gap) - gap + 8, 3, tone.wall, { z }); rect(x0 - 4, y + h, n * (w + gap) - gap + 8, 1, tone.pale, { z: z - 0.0001, e: 0.05 });
}
// Light fallen through a break: a leaning, dithered wedge, densest at its heart.
function beam(rect, x0, y0, w0, x1, y1, w1, colour, e, seed, z = 0.35) {
  for (let y = y0; y < y1; y += 2) {
    const k = (y - y0) / (y1 - y0), c = x0 + (x1 - x0) * k, w = w0 + (w1 - w0) * k;
    for (let x = Math.round(c - w / 2); x < c + w / 2; x += 2) {
      const edge = 1 - Math.abs(x - c) / (w / 2);
      if (hash(x >> 1, y >> 1, seed) < 0.30 * edge * (1 - 0.6 * k)) rect(x, y, 1, 2, colour, { z, e: e * edge * (1 - 0.55 * k) });
    }
  }
}
// The floor's front: worn flags under the lip, with an inlay the wing's own. Painted after the play's own stone.
function flags(rect, tone, seed) {
  const m = { z: 0.195, o: 1 };
  for (let x = LEFT, i = 0; x < RIGHT; i++) {
    const w = Math.min(RIGHT - x, 26 + Math.floor(hash(seed, i) * 18)), v = hash(seed, i, 2);
    rect(x, FLOOR + 3, w, 9, v > 0.6 ? tone.pale : tone.wall, { ...m, e: 0.03 }); rect(x, FLOOR + 3, w - 1, 1, mix(tone.pale, tone.lip, 0.4), { ...m, e: 0.05 });
    rect(x + w - 1, FLOOR + 3, 1, 9, tone.deep, m);
    if (v < 0.25) for (let k = 0; k < 6; k++) rect(x + 8 + k + (hash(i, k) > 0.5 ? 1 : 0), FLOOR + 4 + k, 1, 1, tone.deep, m);
    x += w;
  }
  rect(LEFT, FLOOR + 12, RIGHT - LEFT, 1, tone.deep, m); rect(LEFT, FLOOR + 13, RIGHT - LEFT, 2, tone.trim, { ...m, e: 0.08 }); rect(LEFT, FLOOR + 15, RIGHT - LEFT, 1, tone.deep, m);
  for (let x = LEFT + 18; x < RIGHT - 8; x += 36) { rect(x - 3, FLOOR + 13, 6, 2, tone.lip, { ...m, z: 0.194, e: 0.14 }); }
}
function candle(rect, x, foot, h, tick, i, z = 0.27) {
  rect(x, foot - h, 2, h, [0.80, 0.74, 0.62], { z, e: 0.12 }); rect(x, foot - h, 1, h, [0.95, 0.88, 0.72], { z, e: 0.2 });
  const f = 0.8 + 0.25 * Math.sin(tick * 0.17 + i * 2.3); rect(x, foot - h - 3, 1, 3, [1.0, 0.72, 0.36], { z, e: 1.1 * f }); rect(x, foot - h - 4, 1, 1, [1.0, 0.9, 0.6], { z, e: 0.9 * f });
}

// ---- The Hoard Chamber ---------------------------------------------------------------------------

const V = { wall: [0.165, 0.15, 0.27], pale: [0.36, 0.33, 0.50], deep: [0.075, 0.07, 0.14], lip: [0.56, 0.52, 0.66], trim: [0.50, 0.37, 0.17], gilt: true };
const GOLD = { base: [0.58, 0.42, 0.17], light: [0.98, 0.80, 0.42], dark: [0.26, 0.17, 0.08] };
export const VAULT_WINDOWS = [{ x: 80, y: 120, w: 100, h: 160 }, { x: 460, y: 120, w: 100, h: 160 }];

export function hoardWall(rect, tick) {
  cacheOrdered(rect, "hall:hoard", rect => {
    ashlar(rect, VAULT_WINDOWS, V, 61);
    for (const o of VAULT_WINDOWS) moulding(rect, o, V);
    // The wall of strong-drawers between the piers: rank on rank, each with its brass pull, a few forced and leaking gold.
    const z = 0.416;
    rect(206, 40, 228, 168, V.deep, { z });
    for (let r = 0; r < 12; r++) for (let c = 0; c < 12; c++) {
      const x = 208 + c * 19, y = 42 + r * 14, v = hash(r, c, 9), dim = r > 9 ? 0.6 : 1;
      rect(x, y, 17, 12, mix(V.wall, V.pale, v * 0.45 * dim), { z: z - 0.0001 }); rect(x, y, 17, 1, mix(V.wall, V.pale, 0.8 * dim), { z: z - 0.0002, e: 0.03 }); rect(x, y + 11, 17, 1, V.deep, { z: z - 0.0002 });
      if (v > 0.93) { rect(x + 2, y + 3, 13, 7, V.deep, { z: z - 0.0003 }); rect(x + 3, y + 7, 11, 3, GOLD.base, { z: z - 0.0004, e: 0.3 }); rect(x + 4, y + 7, 8, 1, GOLD.light, { z: z - 0.0005, e: 0.5 }); }
      else { rect(x + 6, y + 5, 5, 2, GOLD.base, { z: z - 0.0003, e: 0.12 * dim }); rect(x + 6, y + 5, 2, 1, GOLD.light, { z: z - 0.0004, e: 0.25 * dim }); }
    }
    for (const [y, h] of [[36, 5], [208, 4]]) { rect(202, y, 236, h, GOLD.dark, { z: z - 0.0005 }); rect(202, y, 236, 1, GOLD.base, { z: z - 0.0006, e: 0.2 }); }
    // Over each strongbox door, an arch with a coin at its crown.
    for (const x of [260, 382]) {
      archSpans(64, 30).forEach((s, j) => s && rect(x - 32 + s[0], 228 + j, s[1] - s[0], 1, j < 4 ? V.pale : V.deep, { z: 0.402 }));
      for (let k = -5; k <= 5; k++) { const w = Math.round(Math.sqrt(25 - k * k)); rect(x - w, 246 + k, w * 2 + 1, 1, k < 0 ? GOLD.base : GOLD.dark, { z: 0.401, e: 0.14 }); }
    }
    arcade(rect, 40, 60, 5, 24, 40, 6, V); arcade(rect, 454, 60, 5, 24, 40, 6, V);
    // Piers at the wall's thirds, and the vault sprung off them.
    for (const x of [193, 447]) pier(rect, x, 92, V);
    for (const [a, b, y] of [[193, 320, 18], [447, 320, 18], [193, 112, 18], [447, 528, 18], [32, 112, 18], [608, 528, 18]]) rib(rect, a, 88, b, y, V);
    for (const x of [112, 320, 528]) boss(rect, x, 23, 6, V);
    beam(rect, 212, 40, 14, 204, FLOOR, 64, [1.0, 0.82, 0.48], 0.34, 3); beam(rect, 428, 40, 14, 438, FLOOR, 64, [1.0, 0.82, 0.48], 0.34, 4);
  });
  for (const [x, foot, h] of [[42, 247, 9], [48, 247, 6], [594, 247, 8], [588, 247, 11]]) candle(rect, x, foot, h, tick, x);
}

export const hoardFloor = rect => cacheOrdered(rect, "hall:hoard-floor", rect => flags(rect, V, 61));

// The Church's great balance, hung from the crown of the vault: a turned stem, a long arm and two deep pans, the heavy one
// heaped. It never quite comes to rest.
export function greatBalance(rect, tick) {
  const z = 0.31, m = { z, e: 0.22 }, cx = 320, tilt = 9 + 2 * Math.sin(tick * 0.011), by = 84;
  for (let y = 16; y < 46; y += 6) { rect(cx - 3, y, 7, 5, GOLD.dark, m); rect(cx - 1, y + 1, 3, 3, [0.05, 0.04, 0.07], m); rect(cx - 3, y, 1, 5, GOLD.base, m); }
  // The stem: a ring, knops and a long point.
  for (let y = 44; y < 160; y++) {
    const k = y - 44, half = k < 6 ? 5 : k < 12 ? 3 : k < 26 ? 4 + Math.round(3 * Math.sin((k - 12) / 14 * Math.PI)) : k < 54 ? 9 - Math.abs(k - 40) * 0.35 : k < 72 ? 3 + Math.round(4 * Math.sin((k - 54) / 18 * Math.PI)) : k < 96 ? 3 : Math.max(1, Math.round(6 * Math.sin((k - 96) / 20 * Math.PI)));
    const h = Math.round(half);
    rect(cx - h, y, h * 2 + 1, 1, GOLD.base, m); rect(cx - h, y, Math.max(1, h >> 1), 1, GOLD.light, { ...m, e: 0.45 }); rect(cx + h - (h >> 1), y, (h >> 1) + 1, 1, GOLD.dark, m);
  }
  const half = 92, arm = { z: z - 0.001, e: 0.24 };
  for (let k = -half; k <= half; k++) {
    const t = Math.abs(k) / half, h = Math.round(8 - 4 * t + (t > 0.9 ? 2 : 0)), curl = Math.round(5 * Math.sin(t * Math.PI)), y = Math.round(by - tilt * k / half) - curl - (h >> 1);
    rect(cx + k, y, 1, h, GOLD.base, arm); rect(cx + k, y, 1, 2, GOLD.light, { ...arm, e: 0.5 }); rect(cx + k, y + h - 1, 1, 1, GOLD.dark, arm);
    if (Math.abs(k) % 23 === 0 && k) rect(cx + k - 1, y - 1, 3, h + 2, GOLD.light, { ...arm, e: 0.36 });
  }
  for (let k = -9; k <= 9; k++) { const w = Math.round(Math.sqrt(81 - k * k)); rect(cx - w, by + k, w * 2 + 1, 1, Math.abs(k) > 6 ? GOLD.light : GOLD.base, { z: z - 0.002, e: 0.32 }); }
  rect(cx - 4, by - 1, 9, 3, GOLD.dark, { z: z - 0.003 }); rect(cx - 1, by - 5, 3, 11, GOLD.dark, { z: z - 0.003 });
  for (const s of [-1, 1]) {
    const ex = cx + s * half, ey = Math.round(by - s * tilt) + 2, py = ey + 62, w = 27;
    for (const f of [-1, 0, 1]) for (let k = 0; k < 62; k++) rect(Math.round(ex + f * (w - 3) * k / 62), ey + k, 1, 1, k % 4 < 2 ? GOLD.base : GOLD.light, { z, e: 0.24 });
    for (let k = 0; k < 13; k++) { const hw = Math.round(w * Math.sqrt(1 - (k / 13) ** 2)); rect(ex - hw, py + k, hw * 2 + 1, 1, k > 10 ? GOLD.dark : GOLD.base, m); rect(ex - hw + 1, py + k, Math.max(2, hw >> 1), 1, GOLD.light, { ...m, e: 0.34 }); rect(ex + hw - (hw >> 1), py + k, hw >> 1, 1, GOLD.dark, m); }
    rect(ex - w - 1, py - 1, w * 2 + 3, 2, GOLD.light, { ...m, e: 0.5 });
    if (s < 0) for (let x = -20; x <= 20; x++) { const h = Math.round(12 * Math.cos(x / 21 * Math.PI / 2) + hash(x, 5) * 2); rect(ex + x, py - 1 - h, 1, h, (x + h) % 3 ? GOLD.base : GOLD.dark, { ...m, z: z + 0.001 }); rect(ex + x, py - 1 - h, 1, 1, GOLD.light, { ...m, z: z + 0.001, e: 0.6 }); }
  }
}

// ---- The Dormitory -------------------------------------------------------------------------------

const C = { wall: [0.165, 0.165, 0.285], pale: [0.36, 0.36, 0.52], deep: [0.075, 0.075, 0.145], lip: [0.58, 0.58, 0.74], trim: [0.42, 0.31, 0.17] };
const BRONZE = { base: [0.44, 0.32, 0.17], light: [0.80, 0.62, 0.36], dark: [0.19, 0.13, 0.08] };
const DIAL = { base: [0.62, 0.61, 0.68], light: [0.80, 0.79, 0.86], dark: [0.40, 0.40, 0.50], ink: [0.09, 0.085, 0.16] };
export const CLOCK = { x: 320, y: 108, r: 84 };
export const DORMITORY_WINDOWS = [{ x: 236, y: 196, w: 168, h: 116 }, { x: 80, y: 46, w: 28, h: 50 }, { x: 532, y: 46, w: 28, h: 50 }];

// The hours as strokes: each is a row of upright and crossed marks set round the dial, read from its middle.
const HOURS = ["XII", "I", "II", "III", "IV", "V", "VI", "VII", "VIII", "IX", "X", "XI"];
function numeral(rect, text, cx, cy, a, r, m) {
  const W = { I: 3, V: 6, X: 6 }, total = [...text].reduce((n, ch) => n + W[ch], 0), ux = Math.cos(a), uy = Math.sin(a), H = 11;
  let at = -total / 2;
  const dot = (along, up, w = 1) => rect(Math.round(cx + ux * (r + up) - uy * along), Math.round(cy + uy * (r + up) + ux * along), w, 1, DIAL.ink, m);
  for (const ch of text) {
    for (let k = 0; k <= H; k += 0.6) {
      const t = k / H;
      if (ch === "I") { dot(at + 1, k - H / 2, 2); }
      if (ch === "V") { dot(at + 2.7 - 2.5 * t, k - H / 2, 2); dot(at + 2.7 + 2.3 * t, k - H / 2); }
      if (ch === "X") { dot(at + 0.4 + 4.6 * t, k - H / 2, 2); dot(at + 5 - 4.6 * t, k - H / 2); }
    }
    at += W[ch];
  }
}

export function dormitoryWall(rect, tick, gear) {
  const { x: cx, y: cy, r } = CLOCK;
  cacheOrdered(rect, "hall:dormitory", rect => {
    ashlar(rect, DORMITORY_WINDOWS, C, 97);
    for (const o of DORMITORY_WINDOWS) moulding(rect, o, C);
    for (const x of [140, 500]) { pier(rect, x, 76, C, 0.412, 18); }
    for (const [a, b, y0] of [[140, 214, 72], [500, 426, 72], [140, 76, 72], [500, 564, 72], [32, 76, 90], [608, 564, 90]]) rib(rect, a, y0, b, 18, C);
    for (const x of [76, 564]) boss(rect, x, 23, 5, C);
    arcade(rect, 40, 124, 4, 18, 44, 5, C); arcade(rect, 512, 124, 4, 18, 44, 5, C); arcade(rect, 160, 124, 3, 18, 44, 5, C); arcade(rect, 416, 124, 3, 18, 44, 5, C);
    // The sleepers' cells: an arched alcove over each cot.
    for (const x of [67, 169, 471, 573]) { archSpans(48, 74).forEach((s, j) => s && rect(x - 24 + s[0], 238 + j, s[1] - s[0], 1, C.deep, { z: 0.4165 })); moulding(rect, { x: x - 20, y: 242, w: 40, h: 70 }, C, 0.4162); }
    // The dial: a bronze ring studded at the minutes, a pale enamel face, a dark well at its middle where the works show.
    const m = { z: 0.408 };
    for (let k = -r - 9; k <= r + 9; k++) { const w = Math.round(Math.sqrt((r + 9) ** 2 - k * k)); if (cy + k >= TOP) rect(cx - w, cy + k, w * 2 + 1, 1, k < -r * 0.4 ? BRONZE.light : k < r * 0.5 ? BRONZE.base : BRONZE.dark, { ...m, e: 0.12 }); }
    for (let k = -r - 5; k <= r + 5; k++) { const w = Math.round(Math.sqrt((r + 5) ** 2 - k * k)); rect(cx - w, cy + k, w * 2 + 1, 1, BRONZE.dark, m); }
    for (let k = -r; k <= r; k++) {
      const w = Math.round(Math.sqrt(r * r - k * k)), t = (k + r) / (2 * r);
      rect(cx - w, cy + k, w * 2 + 1, 1, mix(DIAL.base, DIAL.dark, t * 0.8), { ...m, e: 0.20 - 0.08 * t }); rect(cx - w, cy + k, Math.round(w * 0.5), 1, mix(DIAL.light, DIAL.dark, t * 0.9), { ...m, e: 0.22 - 0.1 * t });
    }
    for (const q of [r - 2, r - 24]) for (let i = 0; i < q * 7; i++) { const a = i / q / 7 * 2 * Math.PI; rect(Math.round(cx + Math.cos(a) * q), Math.round(cy + Math.sin(a) * q), 1, 1, DIAL.ink, m); }
    for (let i = 0; i < 60; i++) { const a = i * Math.PI / 30, long = i % 5 ? 3 : 6; for (let k = 0; k < long; k++) rect(Math.round(cx + Math.cos(a) * (r - 3 - k)), Math.round(cy + Math.sin(a) * (r - 3 - k)), i % 5 ? 1 : 2, i % 5 ? 1 : 2, DIAL.ink, m); }
    HOURS.forEach((text, i) => numeral(rect, text, cx, cy, -Math.PI / 2 + i * Math.PI / 6, r - 15, m));
    for (let k = -46; k <= 46; k++) { const w = Math.round(Math.sqrt(46 * 46 - k * k)); rect(cx - w, cy + k, w * 2 + 1, 1, BRONZE.base, { ...m, e: 0.1 }); }
    for (let k = -43; k <= 43; k++) { const w = Math.round(Math.sqrt(43 * 43 - k * k)); rect(cx - w, cy + k, w * 2 + 1, 1, [0.055, 0.05, 0.10], m); }
    // Cracks run out from one blow, up and to the right.
    for (let c = 0; c < 6; c++) {
      let a = c * 1.05 + hash(97, c) * 0.7, x = cx + 46, y = cy - 40;
      for (let k = 0; k < r * 1.2; k++) { a += (hash(97, c, k) - 0.5) * 0.45; x += Math.cos(a); y += Math.sin(a); const q = Math.hypot(x - cx, y - cy); if (q > r || q < 47) break; rect(Math.round(x), Math.round(y), k < 12 ? 2 : 1, 1, DIAL.ink, { z: 0.4075 }); }
    }
  });
  // The works in the well, each wheel meshed with the next.
  for (const [x, y, q, k] of [[-16, 12, 23, 1], [18, -8, 15, -1.53], [-10, -24, 11, -2.1], [20, 22, 12, -1.92]]) gear(rect, cx + x, cy + y, q, tick * 0.0015 * k, 0.4065);
  for (const [x, foot, h] of [[40, 231, 10], [46, 231, 6], [52, 231, 8], [598, 231, 9], [592, 231, 6], [586, 231, 11]]) candle(rect, x, foot, h, tick, x);
}
export const dormitoryFloor = rect => cacheOrdered(rect, "hall:dormitory-floor", rect => flags(rect, C, 97));
// Its hands, over the works: long, pierced and pointed. `hour` and `minute` are angles.
export function clockHands(rect, hour, minute) {
  const { x: cx, y: cy, r } = CLOCK;
  for (const [a, len, w] of [[hour, r * 0.60, 4], [minute, r * 0.88, 3]]) {
    const ux = Math.cos(a), uy = Math.sin(a), m = { z: 0.4055, e: 0.05 };
    for (let k = -12; k < len; k += 0.7) {
      const t = k / len, half = k < 0 ? 2 : t > 0.72 ? (1 - t) / 0.28 * (w + 1.5) : t > 0.6 ? 1.6 + (t - 0.6) / 0.12 * w : 1.6;
      for (let q = -half; q <= half; q += 0.8) rect(Math.round(cx + ux * k - uy * q), Math.round(cy + uy * k + ux * q), 1, 1, Math.abs(q) > half - 0.9 ? DIAL.ink : BRONZE.light, Math.abs(q) > half - 0.9 ? m : { ...m, z: 0.4054, e: 0.4 });
    }
  }
  for (let k = -5; k <= 5; k++) { const w = Math.round(Math.sqrt(25 - k * k)); rect(cx - w, cy + k, w * 2 + 1, 1, k < -1 ? BRONZE.light : BRONZE.base, { z: 0.405, e: 0.2 }); }
}

// ---- The belfry ----------------------------------------------------------------------------------

const B = { wall: [0.19, 0.185, 0.31], pale: [0.38, 0.37, 0.55], deep: [0.09, 0.085, 0.165], lip: [0.72, 0.70, 0.90], trim: [0.62, 0.46, 0.20], gilt: true };
const GLASS = [[0.34, 0.42, 0.86], [0.88, 0.62, 0.28], [0.68, 0.30, 0.46], [0.34, 0.66, 0.74], [0.52, 0.38, 0.78]], LEAD = [0.06, 0.055, 0.10];
export const BELFRY_LOWER = [{ x: 80, y: 176, w: 100, h: 136 }, { x: 270, y: 168, w: 100, h: 144 }, { x: 460, y: 176, w: 100, h: 136 }];
export const BELFRY_UPPER = [{ x: 80, y: 40, w: 100, h: 100 }, { x: 282, y: 40, w: 76, h: 100 }, { x: 460, y: 40, w: 100, h: 100 }];

// Leaded glass left in an opening: whole at its head, broken away in teeth below. `keep` is how far down it survives, 0 to 1.
function glass(rect, o, keep, seed, glow = 1, z = 0.416) {
  const spans = archSpans(o.w, o.h), cx = o.x + o.w / 2, ry = o.y + 34;
  spans.forEach((s, j) => {
    if (!s) return;
    const y = o.y + j;
    for (let x = o.x + s[0]; x < o.x + s[1]; x += 1) {
      const side = Math.min(x - o.x - s[0], o.x + s[1] - 1 - x), tooth = hash(x >> 3, seed) * 0.22 + hash(x >> 1, seed, 3) * 0.05;
      if (j / o.h > keep + tooth - 0.1 && (side > 3 + hash(j >> 2, seed, x < cx ? 1 : 2) * 9 || j / o.h > keep + 0.28)) continue;
      // A rose in the head, diamond quarries under it.
      const d = Math.hypot(x - cx, y - ry), a = Math.atan2(y - ry, x - cx), petal = Math.floor((a + Math.PI) / (Math.PI / 4));
      const inRose = d < 19, u = (x - o.x + (y - o.y)) % 12, v = (x - o.x - (y - o.y) + 600) % 12;
      const lead = inRose ? d > 17.4 || Math.abs(d - 7) < 0.8 || (d > 7 && Math.abs(((a + Math.PI) % (Math.PI / 4)) - 0.02) * d < 1) : u === 0 || v === 0;
      const pick = inRose ? (d < 7 ? 1 : petal % 2 ? 0 : 2) : Math.floor(hash(Math.floor((x - o.x + (y - o.y)) / 12), Math.floor((x - o.x - (y - o.y) + 600) / 12), seed) * 9);
      const c = lead ? LEAD : pick < 5 ? GLASS[pick] : mix([0.36, 0.38, 0.62], [0.46, 0.48, 0.70], pick / 8);
      rect(x, y, 1, 1, c, { z, e: lead ? 0 : glow * (inRose ? 0.5 : pick < 5 ? 0.38 : 0.26) });
    }
  });
}
// Stone tracery: a mullion up the middle that forks into two lights.
function tracery(rect, o, tone, foot = 1, z = 0.415) {
  const cx = o.x + o.w / 2, spring = o.y + Math.round(o.h * 0.42), low = o.y + Math.round(o.h * foot);
  rect(cx - 2, spring, 4, low - spring, tone.wall, { z }); rect(cx - 2, spring, 1, low - spring, tone.pale, { z: z - 0.0001, e: 0.08 }); rect(cx + 1, spring, 1, low - spring, tone.deep, { z: z - 0.0001 });
  const spans = archSpans(o.w, o.h), w = o.w / 2;
  for (const s of [0, 1]) archSpans(w, 40).forEach((q, j) => {
    if (!q) return;
    const y = spring - 6 + j, wall = spans[y - o.y];
    if (!wall || j > 30) return;
    for (const x of [o.x + s * w + q[0], o.x + s * w + q[1] - 2]) if (x >= o.x + wall[0] && x + 2 <= o.x + wall[1]) rect(x, y, 2, 1, tone.wall, { z: z - 0.0002, e: 0.05 });
  });
}

export function belfryWall(rect) {
  cacheOrdered(rect, "hall:belfry", rect => {
    const all = [...BELFRY_LOWER, ...BELFRY_UPPER];
    ashlar(rect, all, B, 97);
    for (const o of all) moulding(rect, o, B);
    for (const [i, o] of BELFRY_UPPER.entries()) if (i !== 1) { glass(rect, o, 0.62, 21 + i); tracery(rect, o, B); }
    glass(rect, BELFRY_UPPER[1], 0.30, 25);
    for (const [i, o] of BELFRY_LOWER.entries()) glass(rect, o, 0.20, 31 + i, 0.6);
    // Tall piers between the bays, a niche in each at the upper storey, and the vault sprung off them over the bell.
    for (const x of [225, 415]) {
      pier(rect, x, 62, B, 0.412, 18);
      for (const s of [-1, 1]) { rib(rect, x, 58, x + s * 95, 20, B, 0.411, 5); rib(rect, x, 58, x + s * 46, 18, B, 0.4115, 3); }
    }
    for (const [x, to] of [[32, 130], [608, 510]]) { rib(rect, x, 70, to, 20, B, 0.411, 5); }
    for (const x of [130, 320, 510]) boss(rect, x, 28, 5, B);
  });
}
export const belfryFloor = rect => cacheOrdered(rect, "hall:belfry-floor", rect => flags(rect, B, 97));
// The bell's frame: raking oak trusses bolted to the roof beam, and the ringers' wheel turning with the swing.
export function bellFrame(rect, swing, dy = 0) {
  const OAK = [0.27, 0.18, 0.14], OAK_LIGHT = [0.44, 0.31, 0.22], OAK_DARK = [0.13, 0.08, 0.07], m = { z: 0.315, e: 0.16 };
  for (const s of [-1, 1]) {
    for (let k = 0; k <= 56; k++) { const x = 320 + s * (92 - k), y = 24 + dy + Math.round(k * 0.36); rect(x, y, 1, 6, OAK, m); rect(x, y, 1, 1, OAK_LIGHT, m); rect(x, y + 5, 1, 1, OAK_DARK, m); }
    rect(320 + s * 90 - 5, 22 + dy, 10, 9, B.trim, { ...m, z: 0.314, e: 0.14 });
  }
  rect(268, 40 + dy, 104, 6, OAK, m); rect(268, 40 + dy, 104, 1, OAK_LIGHT, m); rect(268, 45 + dy, 104, 1, OAK_DARK, m);
  for (const x of [268, 292, 346, 368]) rect(x, 39 + dy, 4, 8, B.trim, { ...m, z: 0.314, e: 0.16 });
  const wx = 382, wy = 46 + dy, r = 19, turn = swing * 0.12;
  for (let i = 0; i < 130; i++) { const a = i / 130 * 2 * Math.PI; rect(Math.round(wx + Math.cos(a) * r), Math.round(wy + Math.sin(a) * r), 2, 2, Math.sin(a) < 0 ? OAK_LIGHT : OAK, { ...m, z: 0.313 }); }
  for (let s = 0; s < 6; s++) { const a = turn + s * Math.PI / 3; for (let k = 2; k < r; k++) rect(Math.round(wx + Math.cos(a) * k), Math.round(wy + Math.sin(a) * k), 1, 1, OAK, { ...m, z: 0.313 }); }
  rect(wx - 2, wy - 2, 5, 5, B.trim, { ...m, z: 0.312, e: 0.25 });
  for (let y = wy; y < 196; y += 2) rect(wx + r + 1 + (y % 6 === 0 ? 1 : 0) + Math.round(Math.sin(y * 0.03) * swing), y, 1, 2, [0.52, 0.44, 0.34], { z: 0.3135, e: 0.06 }); // its rope
}

// ---- The Heart-Forge -----------------------------------------------------------------------------

const F = { wall: [0.20, 0.175, 0.33], pale: [0.40, 0.35, 0.55], deep: [0.085, 0.07, 0.15], lip: [0.66, 0.58, 0.72], trim: [0.48, 0.13, 0.19], gilt: true };
const CAP = (rect, x, y, half, tone, z) => { for (const [dy, d, c] of [[0, 4, tone.pale], [3, 2, tone.wall], [6, 1, tone.trim]]) rect(x - half - d, y + dy, (half + d) * 2, dy === 6 ? 2 : 3, c, { z, e: 0.14 }); };

// A stub's height on the votive shelf: they stand in heaps, tallest at each heap's middle, with bare stone between.
const votive = x => { const u = ((x - 112) % 64) / 64, heap = Math.sin(u * Math.PI) - 0.35 - 0.25 * hash(Math.floor((x - 112) / 64), 86); return heap <= 0 || hash(x, 81) < 0.12 ? 0 : 2 + Math.round(heap * 14 * (0.45 + 0.55 * hash(x, 82))); };

export function forgeStone(rect) {
  cacheOrdered(rect, "hall:forge", rect => {
    const { x: cx, y: cy, r } = { x: 214, y: 112, r: 82 };
    for (const x of [322, 510]) CAP(rect, x, 84, 8, F, 0.4065);
    for (const [a, b] of [[322, 214], [322, 416], [510, 416], [510, 580]]) rib(rect, a, 82, b, 19, F);
    rib(rect, 32, 92, 214, 19, F);
    for (const x of [214, 416, 580]) boss(rect, x, 23, 5, F);
    moulding(rect, { x: 556, y: 46, w: 40, h: 104 }, F);
    // What is left of the rose: garnet and violet glass clinging between the spokes, out by the rim.
    const glassy = [[0.62, 0.10, 0.18], [0.40, 0.16, 0.50], [0.78, 0.30, 0.20], [0.30, 0.20, 0.52]];
    for (let y = -r + 1; y < r; y++) for (let x = -r; x < r; x++) {
      const d = Math.hypot(x, y); if (d > r - 1 || d < 40) continue;
      const a = Math.atan2(y, x); if (a > -0.15 && a < 1.4) continue;
      const cell = Math.floor((a + Math.PI) / (Math.PI / 12)), keep = r - 6 - hash(cell, 71) * 26 - 4 * Math.abs(Math.sin(a * 17));
      if (d < keep) continue;
      const seam = Math.abs(((a + Math.PI) % (Math.PI / 12)) - Math.PI / 24) * d > Math.PI / 24 * d - 1 || Math.abs(d - 66) < 0.7;
      rect(cx + x, cy + y, 1, 1, seam ? LEAD : glassy[(cell * 3 + (d > 66 ? 1 : 0)) % 4], { z: 0.4145, e: seam ? 0 : 0.34 });
    }
    // The votive shelf under the string course: hundreds of stubs, drowned in their own wax.
    for (let x = 112; x < 500; x += 3) {
      if ((x > 314 && x < 331) || !votive(x)) continue;
      const h = votive(x);
      rect(x, 227 - h, 2, h, [0.58, 0.52, 0.55], { z: 0.4108, e: 0.07 }); rect(x, 227 - h, 1, h, [0.64, 0.58, 0.61], { z: 0.4107, e: 0.07 });
      if (hash(x, 83) > 0.74) { const n = 3 + Math.floor(hash(x, 84) * 10); rect(x, 227, 2, n, [0.44, 0.40, 0.48], { z: 0.4102, e: 0.05 }); rect(x, 227 + n, 1, 2, [0.40, 0.36, 0.45], { z: 0.4102 }); }
    }
  });
}
// The few stubs still burning; `k` is how much of the hall's light is left (none in the Hush).
export function forgeVotives(rect, tick, k) {
  if (k <= 0.05) return;
  for (let x = 112; x < 500; x += 3) {
    if ((x > 314 && x < 331) || !votive(x) || hash(x, 85) > 0.34) continue;
    const h = votive(x), f = k * (0.75 + 0.25 * hash(x, tick >> 3));
    rect(x, 227 - h - 3, 1, 3, [1.0, 0.62, 0.28], { z: 0.4106, e: 0.9 * f });
  }
}
export const forgeFloor = rect => cacheOrdered(rect, "hall:forge-floor", rect => flags(rect, F, 7));

// ---- The Shattered Hall --------------------------------------------------------------------------

const G = { wall: [0.165, 0.17, 0.295], pale: [0.36, 0.38, 0.54], deep: [0.075, 0.08, 0.15], lip: [0.62, 0.66, 0.80], trim: [0.52, 0.56, 0.70], gilt: true };

// A mourner in stone: hooded, hands folded, the robe falling in long pleats to a small plinth.
function mourner(rect, x, feet, h, tone, z, wings = false) {
  const head = Math.round(h * 0.17);
  if (wings) for (const s of [-1, 1]) for (let j = 0; j < h * 0.62; j++) { const t = j / (h * 0.62), w = Math.round((4 + 7 * Math.sin(Math.min(1, t * 1.5) * Math.PI * 0.6)) * (1 - t * 0.55)), at = x + s * 5 + (s < 0 ? -w : 0); rect(at, feet - h + 7 + j, w, 1, j % 4 === 3 ? tone.deep : mix(tone.wall, tone.pale, 0.4 - t * 0.3), { z: z + 0.0002 }); }
  for (let j = 0; j < h; j++) {
    const y = feet - h + j, t = j / h;
    const half = j < head ? Math.round(1 + 3 * Math.sqrt(Math.sin(Math.min(1, (j + 1) / head) * Math.PI * 0.6))) : Math.round(4 + 3 * Math.min(1, (j - head) / 6) + 3.5 * Math.max(0, t - 0.45));
    for (let k = -half; k <= half; k++) { const lit = (half - k) / (2 * half), fold = j > head + 4 && (k + 40 + Math.round(t * 2)) % 4 === 0; rect(x + k, y, 1, 1, fold ? tone.deep : mix(tone.wall, tone.lip, 0.15 + 0.6 * lit * (1 - t * 0.5)), { z, e: 0.08 }); }
    if (j > 3 && j < head) rect(x - 2, y, 4, 1, tone.deep, { z: z - 0.0001 });
  }
  const hy = feet - h + head + 9; rect(x - 4, hy, 8, 2, mix(tone.wall, tone.pale, 0.9), { z: z - 0.0001, e: 0.05 }); rect(x - 1, hy - 3, 2, 3, tone.pale, { z: z - 0.0001, e: 0.05 });
  rect(x - 11, feet, 22, 3, tone.pale, { z, e: 0.05 }); rect(x - 9, feet + 3, 18, 4, tone.wall, { z }); rect(x - 6, feet + 7, 12, 3, tone.deep, { z });
}
// A shallow niche with its figure.
function niche(rect, x, feet, w, h, tone, wings) {
  archSpans(w, h).forEach((s, j) => s && rect(x - w / 2 + s[0], feet - h + j, s[1] - s[0], 1, tone.deep, { z: 0.417 }));
  moulding(rect, { x: x - w / 2, y: feet - h, w, h }, tone, 0.4165);
  mourner(rect, x, feet, Math.round(h * 0.76), tone, 0.4155, wings);
}
export function shatteredStone(rect, dim = 1) {
  cacheOrdered(rect, `hall:shattered:${dim}`, lit => {
    const rect = dim === 1 ? lit : (x, y, w, h, c, m) => lit(x, y, w, h, c.map(v => v * dim), { ...m, e: 0 });
    for (const o of [{ x: 62, y: 52, w: 44, h: 128 }, { x: 516, y: 84, w: 36, h: 96 }]) moulding(rect, o, G, 0.4145);
    for (const x of [146, 482]) CAP(rect, x, 76, 9, G, 0.4085);
    for (const [a, b] of [[146, 84], [482, 548]]) { rib(rect, a, 74, b, 19, G); boss(rect, b, 23, 5, G); }
    rib(rect, 32, 86, 84, 19, G); rib(rect, 608, 86, 548, 19, G);
    for (const x of [172, 453]) niche(rect, x, 262, 30, 66, G, false);
    // The frame's carving: leaves laid round its outer edge, larger at the quarters, a crest at its head.
    const S0 = [0.44, 0.47, 0.60], S1 = [0.80, 0.83, 0.95], S2 = [0.17, 0.19, 0.30];
    for (let i = 0; i < 48; i++) {
      const a = i * Math.PI / 24 - Math.PI / 2, big = i % 6 === 0, len = big ? 17 : 8, wide = big ? 6 : 3, lean = big ? 0 : (i % 2 ? 0.5 : -0.5), base = 116;
      for (let k = 0; k < len; k += 0.7) {
        const half = wide * Math.sin((k / len) ** 0.7 * Math.PI) + 0.5, d = a + lean * k / base;
        for (let q = -half; q <= half; q += 0.7) {
          const px = 312 + Math.cos(d) * (base + k) - Math.sin(d) * q, py = 144 + Math.sin(d) * (base + k) + Math.cos(d) * q;
          if (py < TOP + 1) continue;
          const n = Math.abs(q) < 0.6 ? S2 : -Math.sin(d) * 0.5 + (q * Math.sin(d) < 0 ? 0.3 : -0.1) > 0.15 ? S1 : S0;
          rect(Math.round(px), Math.round(py), 1, 1, n, { z: 0.4062, e: 0.12 });
        }
      }
    }
  });
}
export const shatteredFloor = rect => cacheOrdered(rect, "hall:shattered-floor", rect => flags(rect, G, 131));

// ---- The Gullet-Vault ----------------------------------------------------------------------------

const M = { wall: [0.19, 0.175, 0.32], pale: [0.37, 0.345, 0.51], deep: [0.08, 0.07, 0.14], lip: [0.62, 0.58, 0.70], trim: [0.60, 0.55, 0.54] };
const OLD_BONE = [[0.52, 0.49, 0.52], [0.36, 0.33, 0.41], [0.055, 0.045, 0.085]];
function skull(rect, x, y, seed, k, z) {
  const c = OLD_BONE.map((v, i) => i < 2 ? v.map(q => q * k) : v), m = { z, e: 0.04 * k };
  rect(x + 1, y, 5, 1, c[0], m); rect(x, y + 1, 7, 4, c[0], m); rect(x + 5, y + 1, 2, 4, c[1], m); rect(x + 1, y + 5, 5, 2, c[1], m);
  const t = hash(seed, 3) > 0.5 ? 0 : 1; rect(x + t, y + 2, 2, 2, c[2], { z: z - 0.0001 }); rect(x + 3 + t, y + 2, 2, 2, c[2], { z: z - 0.0001 }); rect(x + 2 + t, y + 4, 1, 1, c[2], { z: z - 0.0001 });
  for (const q of [2, 4]) rect(x + q, y + 6, 1, 1, c[2], { z: z - 0.0001 });
}
export function gulletStone(rect) {
  cacheOrdered(rect, "hall:gullet", rect => {
    moulding(rect, { x: 296, y: 34, w: 156, h: 278 }, M, 0.4135);
    // The ossuary: burial shelves cut in the side walls, skulls set in rows, long bones stacked end-on.
    for (const [x0, cols, y0, rows] of [[44, 9, 52, 6], [478, 8, 52, 7]]) {
      const w = cols * 14 + 4, h = rows * 17 + 3;
      rect(x0 - 2, y0 - 6, w + 4, 4, M.pale, { z: 0.4158, e: 0.05 }); rect(x0 - 2, y0 - 2, w + 4, 2, M.deep, { z: 0.4158 });
      for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) {
        const x = x0 + c * 14, y = y0 + r * 17, v = hash(x0, r, c), k = 0.92 - 0.4 * r / rows;
        if (v < 0.07) continue; // a shelf still walled up
        rect(x, y, 13, 14, OLD_BONE[2], { z: 0.416 }); rect(x, y + 14, 14, 2, M.pale, { z: 0.4158, e: 0.03 }); rect(x + 13, y, 1, 14, M.wall, { z: 0.4158 });
        if (v < 0.30) continue; // robbed
        if (v < 0.68) { skull(rect, x + 2, y + 7, r * 31 + c, k, 0.4155); if (hash(r, c, 5) > 0.6) skull(rect, x + 5, y + 1, c, k * 0.6, 0.4157); }
        else for (let j = 0; j < 3; j++) for (let i = 0; i < 3; i++) { const bx = x + 1 + i * 4, by = y + 2 + j * 4; rect(bx, by, 3, 3, OLD_BONE[1].map(q => q * k), { z: 0.4155 }); rect(bx, by, 2, 1, OLD_BONE[0].map(q => q * k), { z: 0.4154, e: 0.03 }); rect(bx + 1, by + 1, 1, 1, OLD_BONE[2], { z: 0.4153 }); }
      }
      rect(x0 - 2, y0 + h - 3, w + 4, 3, M.wall, { z: 0.4157 }); rect(x0 - 2, y0 + h - 3, w + 4, 1, M.pale, { z: 0.4156, e: 0.05 });
    }
    // Along the string course, a frieze of skulls, dim: the fight stands before it.
    for (const [a, b] of [[34, 282], [464, 604]]) for (let x = a; x < b; x += 9) if (hash(x, 91) > 0.12) skull(rect, x, 229, x, 0.62, 0.4106);
  });
}
export const gulletFloor = rect => cacheOrdered(rect, "hall:gullet-floor", rect => { flags((x, y, w, h, c, m) => { for (const [a, b] of [[32, 208], [432, 608]]) { const l = Math.max(a, x), r = Math.min(b, x + w); if (r > l) rect(l, y, r - l, h, c, m); } }, M, 223); });

// ---- Before the Sealed Gate ----------------------------------------------------------------------

const D = { wall: [0.21, 0.195, 0.36], pale: [0.42, 0.395, 0.60], deep: [0.08, 0.07, 0.16], lip: [0.74, 0.68, 0.74], trim: [0.60, 0.46, 0.22], gilt: true };
export function gateHallStone(rect) {
  cacheOrdered(rect, "hall:gate", rect => {
    // Two angels in the blind arches by the way in, and gilding left on the capitals.
    for (const [x, y, w, h] of [[66, 130, 44, 120], [118, 154, 34, 96]]) moulding(rect, { x, y, w, h }, D, 0.4075);
    mourner(rect, 88, 236, 62, D, 0.4065, true); mourner(rect, 135, 238, 50, D, 0.4065, true);
    for (const x of [158, 257, 406, 492]) { rect(x - 9, 100, 18, 2, D.trim, { z: 0.4055, e: 0.22 }); for (let k = -7; k <= 6; k += 4) rect(x + k, 95, 2, 4, D.trim, { z: 0.4055, e: 0.16 }); }
    // Torn white hangings with the Church's gold hem, on their rods beside the broken lights.
    for (const [x, y, len, s] of [[251, 112, 88, 5], [400, 112, 104, 9], [152, 112, 70, 13]]) {
      rect(x - 2, y - 2, 16, 2, D.trim, { z: 0.397, e: 0.24 });
      for (let k = 0; k < 12; k++) { const n = Math.round(len * (0.62 + 0.38 * hash(s, k >> 1))), c = k % 4 < 2 ? [0.74, 0.72, 0.84] : [0.52, 0.50, 0.66]; rect(x + k, y, 1, n, c, { z: 0.3975, e: 0.12 }); if (n > len * 0.86) rect(x + k, y + n - 5, 1, 2, D.trim, { z: 0.3974, e: 0.2 }); }
      rect(x + 5, y + 14, 2, 16, D.trim, { z: 0.3973, e: 0.2 }); rect(x + 2, y + 19, 8, 2, D.trim, { z: 0.3973, e: 0.2 });
    }
  });
}
