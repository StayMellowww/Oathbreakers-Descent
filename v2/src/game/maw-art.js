// The Osseous Maw (the Gluttony wing, Milestone 4.10b), drawn in code against the locked Maw room studies
// (refs/locked/maw-*.png and their lock notes): indigo stone built round the bones of one great beast, dull
// ochre tallow dried under the lips, drains and still water, all side-on. The bones are a beast's, never a
// person's. Painted by quarry-art.js paintQuarry.
//   Rib Walk        ribs from floor to vault, unevenly spaced; stumps, bone niches, the linen dock
//   Cistern Steps   (head and foot) one way across a shaft and then its water; the lever and its sluice
//   Low Channel     the drain the cistern emptied into, tallied by its counter
//   Offering Table  the great cracked table under its chutes, the breach, the jaw to walk under
//   Gullet-Vault    ribs closing from a broken spine over a plain dark pool
import { gulletFloor, gulletStone } from "./hall-art.js";
import { archSpans, hash } from "./materials.js";
import { addWater, cacheLayer } from "./hub-detail.js";
import { chevron } from "./hub-art.js";
import { REST_TICKS } from "./practice.js";
import { STONEWORK } from "./sanctum-art.js";
import { waterLine } from "./vorag-art.js";
import { armThrow, floodLine, leverAt, sluiceLift } from "./cistern.js";

const { S, blind, wall, pier, root, strands, flowers, litChain, wallFall } = STONEWORK;
const NEAR = [0.18, 0.16, 0.31], NEAR_DARK = [0.115, 0.10, 0.205], EMPTY = [0.03, 0.025, 0.05];
const BONE = [[0.88, 0.84, 0.78], [0.67, 0.63, 0.63], [0.45, 0.42, 0.50], [0.27, 0.245, 0.35]];
const TALLOW = [[0.66, 0.54, 0.30], [0.47, 0.37, 0.23], [0.29, 0.23, 0.22]];
const IRON = [0.21, 0.195, 0.30], IRON_DARK = [0.11, 0.10, 0.165], IRON_LIT = [0.56, 0.53, 0.70];
const RUST = [[0.17, 0.095, 0.10], [0.31, 0.175, 0.15], [0.47, 0.28, 0.21]];
const LINEN = [[0.72, 0.68, 0.72], [0.50, 0.46, 0.55], [0.31, 0.28, 0.39]];
const WOOD = [[0.17, 0.115, 0.16], [0.30, 0.21, 0.25], [0.48, 0.36, 0.39]];
const TIN = [[0.60, 0.57, 0.62], [0.38, 0.35, 0.44], [0.19, 0.17, 0.26]];
const WATER = [0.085, 0.10, 0.185], DEEP_WATER = [0.045, 0.05, 0.10], SHEEN = [0.56, 0.58, 0.80];
const LAMP = [1.0, 0.64, 0.32], DUSK = [0.74, 0.76, 0.97], CANDLE = [1.0, 0.70, 0.42];
const mix = (a, b, t) => a.map((v, i) => v + (b[i] - v) * t);

// Cut at the cache's 64 px buckets, so overlapping pieces in one layer replay in the order they are drawn.
const cut = rect => (x, y, w, h, c, m) => {
  for (let a = x; a < x + w;) { const b = Math.min(x + w, (Math.floor(a / 64) + 1) * 64); rect(a, y, b - a, h, c, m); a = b; }
};
const layer = (rect, room, key, build) => cacheLayer(rect, room, key, r => build(cut(r)));

// ---- Bone --------------------------------------------------------------------------------------

const bezier = (a, b, c, d) => t => {
  const u = 1 - t, k = [u * u * u, 3 * u * u * t, 3 * u * t * t, t * t * t];
  return [a[0] * k[0] + b[0] * k[1] + c[0] * k[2] + d[0] * k[3], a[1] * k[0] + b[1] * k[1] + c[1] * k[2] + d[1] * k[3]];
};
// A length of bone along at(t), rad(t) px to each side: lit from the upper left, with a dark lower edge, fine
// cracks along its length and worn patches. `dim(x, y)` 0..1 sinks it toward the wall's own dark.
function bone(rect, at, rad, len, seed, { z = 0.37, dim = () => 0, pale = 0.1 } = {}) {
  const px = new Map(), n = Math.ceil(len * 1.6);
  for (let i = 0; i <= n; i++) {
    const t = i / n, [x, y] = at(t), [x2, y2] = at(Math.min(1, t + 0.004)), [x1, y1] = at(Math.max(0, t - 0.004));
    const d = Math.hypot(x2 - x1, y2 - y1) || 1, nx = -(y2 - y1) / d, ny = (x2 - x1) / d, r = Math.max(0.5, rad(t));
    for (let q = -r; q <= r; q += 0.5) px.set(`${Math.round(x + nx * q)},${Math.round(y + ny * q)}`, [t, q / r, -(nx * 0.62 + ny * 0.78) * (q / r), r]);
  }
  const rows = new Map();
  for (const [k, v] of px) { const [x, y] = k.split(",").map(Number); (rows.get(y) ?? rows.set(y, []).get(y)).push([x, v]); }
  for (const [y, list] of rows) {
    list.sort((a, b) => a[0] - b[0]);
    let from = null, last = null, key = null, col = null, em = 0;
    const flush = () => { if (from !== null) rect(from, y, last - from + 1, 1, col, { z, e: em }); };
    for (const [x, [t, v, l, r]] of list) {
      const s = Math.floor(t * len), crack = r > 3 && Math.abs(v - 0.25 * Math.sin(s * 0.045 + seed) - (hash(seed, s >> 5) - 0.5)) * r < 0.5 && hash(seed, s >> 4, 3) > 0.42;
      let k = l > 0.52 ? 0 : l > -0.12 ? 1 : l > -0.62 ? 2 : 3;
      if (crack) k = Math.min(3, k + 2); else if (r > 3 && hash(seed, s >> 2, Math.round(v * 3)) > 0.86) k = Math.min(3, k + 1);
      const g = Math.round(Math.min(1, dim(x, y)) * 8) / 8, c = k + ":" + g;
      if (c !== key || x !== last + 1) { flush(); from = x; key = c; col = mix(BONE[k], NEAR_DARK, g); em = k === 0 ? pale * (1 - g) : 0; }
      last = x;
    }
    flush();
  }
}
// A knuckle: the two lobes at a long bone's end, at (x, y), the bone lying along angle a.
function knuckle(rect, x, y, a, r, seed, o) {
  const nx = -Math.sin(a), ny = Math.cos(a);
  for (const s of [-1, 1]) { const cx = x + nx * s * r * 0.72, cy = y + ny * s * r * 0.72; bone(rect, t => [cx - r * 0.35 + t * r * 0.7, cy], () => r * 0.72, r * 1.4, seed + s, o); }
}
// A rib standing on the floor at (x, feet), out by `out` px and over to its tip: thick at the foot, thin at
// the tip. The foot sinks into shadow, so what walks before it is the brighter.
function rib(rect, x, feet, tip, out, seed, { w = 8, z = 0.37, back = 0, high = 0.42 } = {}) {
  const at = bezier([x, feet + 2], [x + out, feet - (feet - tip[1]) * high], [x + out * 0.7 + (tip[0] - x) * 0.2, tip[1] - 4], tip), len = Math.hypot(tip[0] - x, tip[1] - feet) * 1.2;
  bone(rect, at, t => w * (1 - 0.62 * t ** 1.4) * (t < 0.05 ? 1.35 - t * 7 : 1), len, seed, { z, dim: (px, y) => Math.min(0.85, back + 0.55 * Math.max(0, Math.min(1, (y - feet + 78) / 66))) });
}
// A rib snapped off short, its break pale and pitted.
function stump(rect, x, feet, h, lean, w, seed, z = 0.375) {
  bone(rect, t => [x + lean * t * t, feet + 2 - h * t], t => w * (1.2 - 0.3 * t), h, seed, { z, dim: (px, y) => 0.62 + 0.25 * Math.max(0, 1 - (feet - y) / 26), pale: 0 });
  const tx = Math.round(x + lean), ty = feet - h;
  for (let k = -w + 2; k < w - 1; k++) { const j = 1 + Math.round(1.6 * hash(seed, k >> 2)) + (k > 0 ? 1 : 0); rect(tx + k, ty - j, 1, j + 1, mix(BONE[2], NEAR_DARK, 0.45), { z }); if (Math.abs(k) < w * 0.45) rect(tx + k, ty - j + 1, 1, 2, NEAR_DARK, { z: z - 0.001 }); }
  // Broken stone about its foot.
  for (let i = 0; i < 9; i++) { const bx = Math.round(x - w - 7 + hash(seed, i, 8) * (w * 2 + 14)), bw = 4 + Math.round(hash(i, seed, 8) * 6), bh = 2 + Math.round(hash(i, seed, 9) * 4); rect(bx, feet - bh, bw, bh, i % 3 ? S.dark : S.base, { z: z - 0.003 }); rect(bx, feet - bh, bw - 1, 1, S.base, { z: z - 0.004 }); }
}
// Roots over a rib's foot.
function gripped(rect, x, feet, seed, z = 0.355) {
  for (let i = 0; i < 4; i++) { const s = i % 2 ? 1 : -1; root(rect, x + s * (2 + i * 2), feet - 26 + i * 5, Math.PI / 2 - s * (0.55 + 0.2 * i), Math.round((20 - i * 5) * 1.1), seed + i, z, 3, false); }
}
// One joint of the spine, side-on: a waisted drum under a blade.
function vertebra(rect, x, y, w, seed, z = 0.36, dim = 0.2) {
  const h = Math.round(w * 0.62), o = k => mix(BONE[k], NEAR_DARK, dim);
  for (let j = 0; j < h; j++) { const u = Math.abs(j / (h - 1) - 0.5) * 2, n = Math.round(w * (0.38 + 0.12 * u * u)); rect(x - n, y + j, n * 2, 1, o(j < 2 ? 0 : j < h * 0.55 ? 1 : j < h * 0.8 ? 2 : 3), { z }); rect(x + n - 2, y + j, 2, 1, o(3), { z }); }
  for (let j = 0; j < 9; j++) rect(x - 3 + (j >> 2), y - j, 6 - (j >> 1), 1, o(j < 2 ? 2 : 1), { z });
  rect(x - 3, y + Math.round(h * 0.45), 3, 3, o(3), { z: z - 0.001 });
}
// A dark niche of stacked long bones, only their ends and shafts to be seen, dim.
function boneNiche(rect, x, w, h, feet, seed) {
  archSpans(w + 8, h + 4).forEach((s, j) => { if (s) { rect(x - 4 + s[0], feet - h - 4 + j, s[1] - s[0], 1, j % 11 === 0 ? S.mortar : S.base, { z: 0.41 }); rect(x - 4 + s[0], feet - h - 4 + j, 1, 1, S.lipShade, { z: 0.41 }); } });
  const spans = archSpans(w, h);
  spans.forEach((s, j) => s && rect(x + s[0], feet - h + j, s[1] - s[0], 1, EMPTY, { z: 0.409 }));
  // Shafts laid along with their two-lobed heads at either end, and between them heads seen end-on.
  for (let y = feet - 9, r = 0; y > feet - h * 0.74; y -= 6, r++) {
    const s = spans[y - feet + h]; if (!s) continue;
    for (let px = x + s[0] + 1 + Math.floor(hash(seed, r) * 5), i = 0; px < x + s[1] - 5; i++) {
      const long = hash(seed, r, i) > 0.3, n = Math.min(x + s[1] - 1 - px, long ? 13 + Math.floor(hash(i, r, seed) * 11) : 5), d = 0.36 + 0.34 * hash(r, i, seed), sag = Math.floor(hash(i, seed, r) * 2);
      const c = k => mix(BONE[k], NEAR_DARK, d), m = { z: 0.408 }, head = (hx, side) => { rect(hx, y + sag, 3, 2, c(1), m); rect(hx, y + sag + 3, 3, 2, c(2), m); rect(hx + (side > 0 ? 0 : 1), y + sag + 1, 2, 3, c(1), m); };
      if (n >= 11) { head(px, -1); head(px + n - 3, 1); rect(px + 3, y + sag + 1, n - 6, 1, c(1), m); rect(px + 3, y + sag + 2, n - 6, 1, c(2), m); }
      else if (n >= 5) { rect(px + 1, y + sag, 3, 5, c(2), m); rect(px, y + sag + 1, 5, 3, c(1), m); rect(px + 2, y + sag + 2, 1, 1, EMPTY, m); }
      px += n + 1 + Math.floor(hash(r, seed, i) * 3);
    }
  }
  rect(x - 6, feet - 4, w + 12, 4, S.base, { z: 0.405 }); rect(x - 6, feet - 4, w + 12, 1, S.lipShade, { z: 0.405 });
}

// ---- Tallow, lamps, linen and drains -------------------------------------------------------------

// Old tallow dried under a lip at y: short tongues, dull, never on the walking line.
function tallow(rect, x0, x1, y, len, seed, { z = 0.186, o = 1 } = {}) {
  const m = { z, o };
  for (let x = x0, i = 0; x < x1; i++) {
    const w = Math.min(x1 - x, 2 + Math.floor(hash(seed, i, 1) * 4)), edge = Math.min(1, (x - x0 + 4) / 14, (x1 - x + 1) / 14), n = Math.max(1, Math.round(len * edge * (hash(seed, i, 2) > 0.5 ? 0.3 + 0.7 * hash(i, seed) : 0.14)));
    rect(x, y, w, Math.ceil(n * 0.6), TALLOW[1], m); rect(x, y, w, 1, TALLOW[0], m); rect(x + w - 1, y + 1, 1, Math.max(1, Math.ceil(n * 0.6) - 1), TALLOW[2], m);
    if (n > 4) { rect(x + (w >> 2), y + Math.ceil(n * 0.6), Math.max(1, w - 2), Math.ceil(n * 0.4), TALLOW[1], m); rect(x + (w >> 2), y + n, Math.min(2, w), 2, TALLOW[0], m); }
    x += w + (hash(seed, i, 6) > 0.62 ? 1 + Math.floor(hash(i, seed, 7) * 5) : 0);
  }
}
// A small iron lamp on a wall bracket at (x, y): a warm pane, the wall's only warmth.
function lamp(rect, x, y, tick, lit = true, z = 0.352) {
  const m = { z }, f = 0.86 + 0.14 * hash(x, Math.floor(tick / 6));
  rect(x - 7, y - 11, 8, 2, IRON, m); rect(x - 7, y - 11, 8, 1, IRON_LIT, m); rect(x - 8, y - 14, 2, 9, IRON, m); rect(x, y - 9, 1, 3, IRON_LIT, m);
  rect(x - 3, y - 6, 7, 2, IRON, m); rect(x - 2, y - 7, 5, 1, IRON_LIT, m); rect(x - 3, y - 4, 7, 8, IRON_DARK, m); rect(x - 4, y + 4, 9, 2, IRON, m); rect(x - 4, y + 4, 9, 1, IRON_LIT, m);
  rect(x - 2, y - 3, 5, 6, lit ? [0.92, 0.52, 0.22] : [0.07, 0.065, 0.11], { z, e: lit ? 0.5 * f : 0 });
  if (lit) { rect(x, y - 2, 1, 4, [1.0, 0.86, 0.58], { z, e: 0.95 * f }); rect(x - 3, y - 3, 1, 6, IRON, m); rect(x + 3, y - 3, 1, 6, IRON, m); }
}
// The linen line: a rope slung through `pts` ([x, y, sag]), strips of linen left pegged along it.
function linenLine(rect, pts, cloths, z = 0.366) {
  const y = x => { let i = 0; while (i < pts.length - 2 && x > pts[i + 1][0]) i++; const [a, ya, sag = 14] = pts[i], [b, yb] = pts[i + 1], u = (x - a) / (b - a); return Math.round(ya + (yb - ya) * u + sag * 4 * u * (1 - u)); };
  for (let x = pts[0][0]; x < pts.at(-1)[0]; x++) rect(x, y(x), 1, 1, LINEN[x % 5 ? 2 : 1], { z });
  for (const [x0, w, len, s] of cloths) for (let u = 0; u < w; u++) {
    const f = Math.sin(u * 0.9 + s) + 0.5 * Math.sin(u * 0.37 + s * 2), n = Math.round(len * (0.72 + 0.28 * hash(s, u >> 2)) - (u < 3 || u > w - 4 ? len * 0.2 : 0)), top = y(x0 + u);
    rect(x0 + u, top, 1, n, LINEN[f > 0.6 ? 0 : f > -0.45 ? 1 : 2], { z: z - 0.001 }); rect(x0 + u, top + n - 2, 1, 2, LINEN[2], { z: z - 0.001 });
    if (u % 13 === 4) rect(x0 + u, top - 1, 2, 3, WOOD[2], { z: z - 0.002 });
  }
}
// A round iron drain in a wall: its rim, dark mouth and bars, a stain under it.
function drain(rect, x, y, r, seed, z = 0.4) {
  for (let j = -r - 3; j <= r + 3; j++) { const a = Math.floor(Math.sqrt(Math.max(0, (r + 3) ** 2 - j * j))), b = Math.abs(j) <= r ? Math.floor(Math.sqrt(r * r - j * j)) : -1; rect(x - a, y + j, a * 2 + 1, 1, j < -r * 0.3 ? S.lipShade : S.base, { z }); if (b >= 0) rect(x - b, y + j, b * 2 + 1, 1, EMPTY, { z: z - 0.001 }); }
  for (let k = -r + 3; k < r; k += 5) { const h = Math.floor(Math.sqrt(r * r - k * k)); rect(x + k, y - h, 2, h * 2, IRON, { z: z - 0.002 }); rect(x + k, y - h, 1, h * 2, IRON_LIT, { z: z - 0.002 }); }
  for (let k = -r + 2; k < r - 1; k += 2) rect(x + k, y + r + 2, 1, Math.round(6 + hash(seed, k) * 22), NEAR_DARK, { z: z - 0.001 });
}
// A length of rusted chute down from the vault, its elbow and its open mouth.
function chute(rect, x, top, bottom, lean, w, seed, z = 0.38) {
  const turn = bottom - Math.abs(lean) * 1.1 - 10, at = y => (y < turn ? x : x + Math.round(lean * Math.min(1, (y - turn) / Math.max(1, bottom - turn))));
  for (let y = top; y < bottom; y++) { const c = at(y), v = hash(seed, y >> 2); rect(c - w, y, w * 2, 1, v > 0.8 ? RUST[0] : RUST[1], { z }); rect(c - w, y, 2, 1, RUST[2], { z }); rect(c + w - 3, y, 3, 1, RUST[0], { z }); if (v < 0.2) rect(c - 2, y, 3, 1, RUST[2], { z }); }
  for (let y = top + 18; y < bottom - 8; y += 31) { const c = at(y); rect(c - w - 2, y, w * 2 + 4, 5, RUST[1], { z: z - 0.001 }); rect(c - w - 2, y, w * 2 + 4, 1, RUST[2], { z: z - 0.001 }); rect(c - w - 2, y + 4, w * 2 + 4, 1, RUST[0], { z: z - 0.001 }); for (const d of [-w, 0, w - 1]) rect(c + d, y + 2, 1, 1, RUST[2], { z: z - 0.002 }); }
  const c = at(bottom); rect(c - w - 2, bottom - 3, w * 2 + 4, 4, RUST[1], { z: z - 0.002 }); rect(c - w - 2, bottom - 3, w * 2 + 4, 1, RUST[2], { z: z - 0.002 }); rect(c - w, bottom + 1, w * 2, 3, EMPTY, { z: z - 0.002 });
  for (let k = -w + 1; k < w; k += 3) { const n = Math.round(3 + hash(seed, k, 5) * 11); rect(c + k, bottom + 2, 2, n, TALLOW[1], { z: z - 0.003 }); rect(c + k, bottom + 1 + n, 2, 1, TALLOW[0], { z: z - 0.003 }); }
}
// An empty hook on its chain.
function hook(rect, x, top, y, s, z = 0.375) {
  litChain(rect, x, top, y, z);
  for (const [dx, dy, w, h] of [[0, 0, 2, 9], [0, 9, 2, 2], [1, 11, 2, 2], [2, 13, 4, 2], [6, 11, 2, 2], [7, 7, 2, 4]]) { const X = s > 0 ? x + dx : x - dx - w + 2; rect(X, y + dy, w, h, IRON, { z }); rect(X, y + dy, 1, h, IRON_LIT, { z }); }
}
// An iron floor grate flush in a floor at y.
function grate(rect, x, y, w) {
  const m = { z: 0.186, o: 1 }; rect(x, y, w, 5, IRON, m); rect(x, y, w, 1, IRON_LIT, m); for (let k = 3; k < w - 2; k += 4) rect(x + k, y + 1, 2, 3, EMPTY, m);
}

// ---- Walls and solids --------------------------------------------------------------------------

// A back wall with ragged breaches: hole(y) gives each row's open spans [[a, b], …].
function breached(rect, x0, x1, y0, y1, hole, seed) {
  for (let y = y0; y < y1; y++) {
    let from = x0;
    for (const [a, b] of hole(y)) { rect(from, y, a - from, 1, NEAR, { z: 0.42 }); from = b; }
    rect(from, y, x1 - from, 1, NEAR, { z: 0.42 });
  }
  // Coursing on what stands, and broken stone ends lit along the breach's edges.
  for (let y = y0, r = 0; y < y1 - 4; y += 13, r++) for (let x = x0 + (r % 2 ? -12 : 0); x < x1; x += 26) {
    const a = Math.max(x0, x), b = Math.min(x + 26, x1), spans = [0, 6, 12].flatMap(k => hole(Math.min(y1 - 1, y + k)));
    if (b - a < 3 || spans.some(([p, q]) => b > p - 1 && a < q + 1)) continue;
    const v = hash(seed, x, y);
    if (v > 0.72) rect(a + 1, y + 1, b - a - 2, 11, mix(NEAR, S.light, 0.16), { z: 0.419 }); else if (v < 0.12) rect(a + 1, y + 1, b - a - 2, 11, NEAR_DARK, { z: 0.419 });
    rect(a, y, b - a, 1, NEAR_DARK, { z: 0.4185 }); rect(a, y, 1, Math.min(13, y1 - y), NEAR_DARK, { z: 0.4185 });
  }
  for (let y = y0; y < y1; y++) for (const [a, b] of hole(y)) {
    if (b - a < 4) continue;
    const j = 5 + Math.round(hash(seed, y >> 3) * 5), k = 5 + Math.round(hash(y >> 3, seed) * 5);
    rect(a - j, y, j, 1, y % 13 === 0 ? S.mortar : S.base, { z: 0.415 }); rect(a - 2, y, 2, 1, S.dark, { z: 0.414 });
    rect(b, y, k, 1, y % 13 === 0 ? S.mortar : S.light, { z: 0.415 }); rect(b, y, 1, 1, S.lipShade, { z: 0.414 });
  }
}
// A ragged hole about (cx, cy), rx by ry, its edge stepping in courses, cut flat at `floor`.
const ragged = (cx, cy, rx, ry, floor, seed) => y => {
  const u = (y - cy) / ry; if (Math.abs(u) >= 1 || y >= floor) return [];
  const w = rx * Math.sqrt(1 - u * u), n = y >> 3, j = s => Math.round((hash(seed, n, s) - 0.5) * 16);
  return [[Math.round(cx - w) + j(1), Math.round(cx + w) + j(2)]];
};
// The same hole with its lower east side still standing, from row y0 down, no further out than x1: a ledge
// there has a wall to hang from.
const shored = (hole, y0, x1) => y => hole(y).map(([a, b]) => [a, y < y0 ? b : Math.min(b, x1 + Math.max(0, 40 - (y - y0) * 2) + Math.round(hash(y >> 3, 5) * 6))]);
// A lancet's rows as spans for breached().
function lancetRow(y, x, w, y0, h) { const s = y >= y0 && y < y0 + h ? archSpans(w, h)[y - y0] : null; return s ? [[x + s[0], x + s[1]]] : []; }

// Bone brackets under a ledge: a pair from one iron boss on the wall behind, or one from the stone beside it.
function brackets(rect, s, side, kind = 0, clear = 99) {
  const y = s.y + 9, o = { z: 0.205, dim: (x, yy) => 0.12 + 0.02 * (yy - y) };
  if (side) {
    const x = side < 0 ? s.x : s.x + s.w, d = side < 0 ? 1 : -1;
    bone(rect, bezier([x + d, y + 27], [x + d * 5, y + 20], [x + d * 12, y + 14], [x + d * Math.min(24, s.w - 4), y]), t => 3.6 - 1.2 * Math.sin(t * Math.PI), 36, s.x, o); knuckle(rect, x + d * Math.min(22, s.w - 6), y + 2, 0.5 * d, 4, s.x, o);
    return;
  }
  const mid = s.x + s.w / 2;
  if (kind === 1 || clear < 48) { // a stone corbel in three steps, shallower where a floor is close under it
    const h = Math.min(7, Math.floor((clear - 14) / 3));
    for (const [j, hw] of [[0, 0.36], [1, 0.25], [2, 0.14]]) { const n = Math.round(s.w * hw), top = y + 1 + j * h; rect(mid - n, top, n * 2, h, S.base, { z: 0.205 }); rect(mid - n, top, 1, h, S.lipShade, { z: 0.204 }); rect(mid - n, top + h - 1, n * 2, 1, S.dark, { z: 0.204 }); rect(mid + n - 2, top, 2, h, S.dark, { z: 0.204 }); }
    return;
  }
  if (kind === 2) { // the tail's last joints, one under another, dwindling into a stone socket in the wall
    const c = Math.round(mid), o = k => mix(BONE[k], NEAR_DARK, 0.18);
    rect(c - 7, y + 24, 14, 11, S.base, { z: 0.206 }); rect(c - 7, y + 24, 14, 1, S.lipShade, { z: 0.206 }); rect(c - 5, y + 34, 10, 3, S.dark, { z: 0.206 });
    for (const [top, w, h] of [[0, 34, 11], [11, 24, 9], [20, 15, 7]]) {
      for (let j = 0; j < h; j++) { const u = Math.abs(j / (h - 1) - 0.4) * 1.7, n = Math.round(w * (0.36 + 0.14 * Math.min(1, u * u))); rect(c - n, y + top + j, n * 2, 1, o(j < 2 ? 0 : j < h * 0.55 ? 1 : j < h - 1 ? 2 : 3), { z: 0.205 }); rect(c + n - 2, y + top + j, 2, 1, o(3), { z: 0.205 }); }
      rect(c - 2, y + top + (h >> 1), 3, 2, o(3), { z: 0.204 });
    }
    return;
  }
  for (const c of s.w > 72 ? [s.x + s.w * 0.27, s.x + s.w * 0.73] : [s.x + s.w / 2]) {
    const r = Math.min(24, s.w * (s.w > 72 ? 0.2 : 0.38));
    for (const d of [-1, 1]) { bone(rect, bezier([c + d * 2, y + 27], [c + d * 5, y + 16], [c + d * r * 0.7, y + 13], [c + d * r, y + 1]), t => 3.7 - 1.4 * Math.sin(t * Math.PI), 36, s.x + d, o); knuckle(rect, c + d * r, y + 3, 0.6 * d, 4.2, s.x + d * 3, o); }
    rect(Math.round(c) - 5, y + 23, 10, 9, IRON, { z: 0.204 }); rect(Math.round(c) - 5, y + 23, 10, 1, IRON_LIT, { z: 0.204 }); rect(Math.round(c) - 1, y + 27, 2, 2, IRON_LIT, { z: 0.203 });
  }
}
// The Maw's play solids: coursed indigo stone under a worn lip; ledges are stone slabs on bone brackets, with
// tallow under them. A wall to be climbed (`climb`) wears a row of bone pegs. `own` leaves a shelf to the room.
function solids(rect, room, lips, seed, kit, { own = () => false, wet = null, climb = false } = {}) {
  for (const [i, b] of kit.blocks(room).entries()) kit.masonry(rect, b, { lip: false, seed: seed * 31 + i, tone: S, course: 9 });
  layer(rect, room, "maw-lips", rect => {
    for (const lip of lips) {
      const under = wet && lip.y > wet.line && lip.x < wet.x1; // a lip that stood under water: darker, silted
      rect(lip.x, lip.y, lip.w, 2, under ? mix(S.lip, [0.44, 0.44, 0.50], 0.55) : S.lip, { z: 0.2, o: 1, ny: -0.85 }); rect(lip.x, lip.y + 2, lip.w, 1, S.lipShade, { z: 0.2, o: 1, ny: -0.4 });
    }
    if (climb) for (const c of room.climbs) {
      const x = c.side < 0 ? c.x - 7 : c.x + 1, m = { z: 0.19, o: 1 };
      rect(x, c.to + 4, 6, c.from - c.to - 8, S.dark, m);
      for (let y = c.to + 9; y < c.from - 10; y += 13) { rect(x + 1, y, 4, 9, BONE[1], m); rect(x + (c.side < 0 ? 4 : 1), y, 1, 9, BONE[0], { ...m, e: 0.1 }); rect(x, y, 6, 2, BONE[1], m); rect(x, y + 7, 6, 2, BONE[2], m); }
    }
    // How far below a ledge the next stone lies.
    const under = s => { for (let d = 16; d < 64; d += 8) for (let x = s.x; x < s.x + s.w; x += 8) if (room.map.cells.has(`${x / 8},${(s.y + d) / 8}`)) return d; return 99; };
    for (const [i, s] of kit.shelfRuns(room).entries()) {
      if (own(s)) continue;
      const m = { z: 0.2, o: 1 }, at = (x, r) => room.map.cells.has(`${x / 8},${r}`), row = s.y / 8;
      brackets(rect, s, at(s.x - 8, row) ? -1 : at(s.x + s.w, row) ? 1 : 0, i % 3, under(s));
      rect(s.x, s.y, s.w, 2, S.lip, { ...m, e: 0.1, ny: -0.85 }); rect(s.x, s.y + 2, s.w, 6, S.light, m); rect(s.x, s.y + 8, s.w, 2, S.dark, m);
      for (let x = s.x + 6; x < s.x + s.w - 3; x += 13) rect(x, s.y + 3, 1, 5, S.dark, m);
      tallow(rect, s.x + Math.round(s.w * 0.55), s.x + s.w - 4, s.y + 3, 13, s.x + s.y);
    }
  });
  kit.stairRubble(rect, room);
}
// Carving on a deep face of stone in front: blind arches [x, w, h, feet], so great blocks are not blank.
function relief(rect, list) {
  for (const [x, w, h, f] of list) archSpans(w, h).forEach((s, j) => { if (!s) return; rect(x + s[0], f - h + j, s[1] - s[0], 1, S.dark, { z: 0.195, o: 1 }); rect(x + s[0] - 1, f - h + j, 2, 1, S.mortar, { z: 0.194, o: 1 }); rect(x + s[1] - 1, f - h + j, 2, 1, S.lipShade, { z: 0.194, o: 1 }); });
}
// A dry gutter cut along the floor's front edge, under its lip.
function gutter(rect, x0, x1, y, seed) {
  const m = { z: 0.188, o: 1 };
  rect(x0, y + 7, x1 - x0, 8, [0.055, 0.05, 0.095], m); rect(x0, y + 15, x1 - x0, 2, S.lipShade, m); rect(x0, y + 6, x1 - x0, 1, S.mortar, m);
  for (let x = x0; x < x1 - 8; x += 7) if (hash(seed, x) > 0.55) rect(x, y + 13, 3 + Math.floor(hash(x, seed) * 8), 2, hash(seed, x, 2) > 0.6 ? TALLOW[2] : NEAR, m);
  for (const x of [x0, x1 - 4]) { rect(x, y + 5, 4, 13, S.base, m); rect(x, y + 5, 4, 1, S.lipShade, m); }
}
// Half an arch springing from stone at x0 out to x1 under a slab (either way), y the slab's underside.
function springer(rect, x0, x1, y, drop, z = 0.3) {
  const body = mix(S.base, NEAR, 0.5), d = Math.sign(x1 - x0), n = Math.abs(x1 - x0);
  for (let k = 0; k < n; k++) { const x = d > 0 ? x0 + k : x0 - k - 1, h = 5 + Math.round(drop * (1 - Math.sin((k + 0.5) / n * Math.PI / 2))); rect(x, y, 1, h, body, { z }); rect(x, y + h - 4, 1, 1, S.dark, { z: z - 0.001 }); rect(x, y + h, 1, 2, d > 0 ? S.lipShade : S.light, { z: z - 0.001 }); }
}

// ---- The linen cartway's gate (passage 2-6) -----------------------------------------------------

// A low cart arch with a roller over it, the linen drawn down over its mouth and barred when shut; drawn
// up on the roller when open, a pale way behind it. Both ends of the cartway wear it.
export function linenGate(rect, d, barred) {
  const w = 38, h = 46, x0 = d.x - 19, top = d.feet - h, m = { z: 0.25 };
  archSpans(w + 10, h + 6).forEach((s, j) => { if (s) { rect(x0 - 5 + s[0], top - 6 + j, s[1] - s[0], 1, j % 9 === 0 ? S.mortar : S.light, m); rect(x0 - 5 + s[0], top - 6 + j, 2, 1, S.lip, m); } });
  const spans = archSpans(w, h);
  spans.forEach((s, j) => { if (s) rect(x0 + s[0], top + j, s[1] - s[0], 1, barred ? EMPTY : [0.05, 0.05, 0.095], m); });
  // Open: the low way goes back under two ribs of stone to a pale far mouth.
  if (!barred) for (const [aw, ah, c, e] of [[28, 33, S.dark, 0], [25, 31, [0.045, 0.045, 0.085], 0], [18, 22, S.base, 0], [15, 20, [0.50, 0.52, 0.80], 0.42]]) archSpans(aw, ah).forEach((s, j) => { if (s) rect(d.x - (aw >> 1) + s[0], d.feet - ah + j, s[1] - s[0], 1, c, { ...m, e }); });
  const drop = barred ? h - 7 : 15;
  for (let u = 2; u < w - 2; u++) {
    const s = spans.findIndex(p => p && u >= p[0] && u < p[1]); if (s < 0) continue;
    const from = Math.max(s, 9), f = Math.sin(u * 0.72) + 0.5 * Math.sin(u * 0.31 + 1), n = drop - Math.round(hash(u >> 2, 5) * (barred ? 5 : 3)) - from;
    if (n > 0) { rect(x0 + u, top + from, 1, n, LINEN[f > 0.7 ? 0 : f > -0.3 ? 1 : 2], m); rect(x0 + u, top + from + n - 1, 1, 1, LINEN[2], m); }
  }
  // The roller on two iron arms.
  rect(x0 - 3, top + 4, w + 6, 6, WOOD[1], m); rect(x0 - 3, top + 4, w + 6, 1, WOOD[2], m); rect(x0 - 3, top + 9, w + 6, 1, WOOD[0], m);
  for (const x of [x0 - 6, x0 + w + 3]) { rect(x, top + 2, 4, 11, IRON, m); rect(x, top + 2, 1, 11, IRON_LIT, m); }
  if (barred) {
    rect(x0 - 5, d.feet - 25, w + 10, 5, IRON, m); rect(x0 - 5, d.feet - 25, w + 10, 1, IRON_LIT, { ...m, e: 0.1 });
    for (const x of [x0 - 5, x0 + w + 1]) rect(x, d.feet - 29, 4, 13, IRON_LIT, { ...m, e: 0.05 });
    rect(d.x - 4, d.feet - 27, 9, 11, IRON, m); rect(d.x - 4, d.feet - 27, 9, 1, IRON_LIT, { ...m, e: 0.12 }); rect(d.x, d.feet - 23, 1, 4, EMPTY, m);
  } else for (const x of [d.x - 11, d.x + 9]) rect(x, d.feet - 4, 2, 4, LINEN[2], m); // the cart's two rails
  rect(x0 - 6, d.feet - 2, w + 12, 2, S.lipShade, m);
}

// ---- The cistern's water, lever and sluice --------------------------------------------------------

const RIM = 464; // the sluice wall's face
// The water, over the stair that goes down into it. Its dark takes the stair within a few steps, so nothing
// of it reads until the water is gone.
function cisternWater(rect, room, tick) {
  const { flood } = room, line = floodLine(flood);
  if (line === null) return;
  const y0 = Math.round(line), stair = x => { const c = Math.floor(x / 8); let r = Math.floor(y0 / 8); while (!room.map.cells.has(`${c},${r}`) && r < 40) r++; return r * 8; };
  addWater(192, RIM, y0, 0.6);
  let top = RIM;
  for (let x = 192; x < RIM; x += 8) {
    const bed = Math.min(flood.bed, stair(x));
    if (bed <= y0) continue;
    top = Math.min(top, x);
    for (let y = y0; y < bed; y += 12) rect(x, y, 8, Math.min(12, bed - y), mix(WATER, DEEP_WATER, Math.min(1, (y - y0) / 90)), { z: 0.5 });
    // The bed and stair under it, drowned in the same dark, breaking up into the stone below.
    const at = Math.min(1, (bed - y0) / 90), c = mix(WATER, DEEP_WATER, at), n = Math.min(60, Math.round((bed - y0) * 0.7)), solid = Math.round(n * 0.35);
    // The stair's own courses run on under the water to its edge, dimmer the deeper, and thin out line by line
    // into the dry stone below; each step keeps a faint lip.
    for (let k = 0; k < 2; k++) for (let j = 0; j < n; j++) {
      if (j > solid && hash(x >> 2, bed + j, k) < (j - solid) / (n - solid)) continue;
      const row = Math.floor((bed + j) / 9), mortar = (bed + j) % 9 === 0 || (k === 0 && (x + (row % 2) * 8) % 16 === 0 && j % 2 === 0), t = (0.5 + 0.35 * j / n) * (1 - 0.45 * at);
      rect(x + k * 4, bed + j, 4, 1, mix(c, mortar ? S.mortar : S.base, t), { z: 0.46 });
    }
    if (n > 3) { rect(x, bed, 8, 1, mix(c, S.lipShade, 0.62 - 0.42 * at), { z: 0.46 }); }
  }
  rect(top, y0, RIM - top, 1, SHEEN, { z: 0.49, e: 0.3 }); rect(top, y0 + 1, RIM - top, 2, mix(WATER, SHEEN, 0.18), { z: 0.49 });
  for (let i = 0; i < 26; i++) {
    const w = 4 + Math.floor(hash(i, 7) * 13), y = y0 + 4 + Math.floor(hash(i, 5) ** 2 * Math.max(1, flood.bed - y0 - 8)), x = Math.round((hash(i, 3) * 272 + tick * (0.05 + 0.09 * hash(i, 8))) % 272) + 192;
    if (x + w < RIM && stair(x) > y && stair(x + w) > y) rect(x, y, w, 1, [0.27, 0.29, 0.47], { z: 0.49, e: 0.1 });
  }
}
// The water going out under the lifted plate: a sloped tongue from the pool's level down to the channel's.
function sluiceRush(rect, room, tick) {
  const { age } = room.flood, line = floodLine(room.flood), up = Math.round(sluiceLift(room.flood) * 50);
  if (age === null || age === Infinity || line === null || up < 4) return;
  const low = 320 - channelDepth(room, tick), y0 = Math.min(low, Math.max(Math.round(line), 322 - up)), n = Math.max(18, Math.round((low - y0) * 1.7));
  for (let k = 0; k < n; k++) {
    const u = k / n, y = Math.round(y0 + (low - y0) * (1 - (1 - u) ** 2) + Math.sin(k * 0.5 - tick * 0.5) * 0.8), x = RIM - 7 + k;
    rect(x, y, 1, 320 - y, mix(WATER, SHEEN, 0.36 * (1 - u)), { z: 0.18, e: 0.05 * (1 - u) }); rect(x, y, 1, 2, SHEEN, { z: 0.179, e: 0.34 });
    for (let j = y + 4; j < 319; j += 5) if (hash(j, (k - tick * 4) >> 3) > 0.62) rect(x, j, 1, 1, [0.62, 0.64, 0.84], { z: 0.179, e: 0.24 });
  }
  for (let i = 0; i < 22; i++) { const k = Math.floor((tick + i * 7) / 5); rect(RIM - 10 + n + Math.round((hash(i, k) - 0.5) * 34), low + 2 - Math.round(hash(k, i) * 9), 2 + (i % 3), 1 + (i % 2), [0.80, 0.80, 0.95], { z: 0.178, e: 0.3 }); }
}
// The lever on the sluice wall, its crank and rod down the wall's face, and the iron sluice in the
// channel's mouth that the rod lifts.
function sluice(rect, room, tick, near) {
  const { x, feet } = room.lever, k = armThrow(room.flood), up = Math.round(sluiceLift(room.flood) * 50), a = -Math.PI / 2 + 0.75 - 1.5 * k, m = { z: 0.17 };
  rect(x - 9, feet - 5, 19, 5, IRON, m); rect(x - 9, feet - 5, 19, 1, IRON_LIT, m); rect(x - 5, feet - 11, 10, 6, IRON_DARK, m); rect(x - 5, feet - 11, 10, 1, IRON_LIT, m);
  for (let j = 0; j < 25; j++) { const px = Math.round(x + Math.cos(a) * j), py = Math.round(feet - 9 + Math.sin(a) * j); rect(px - 2, py, 4, 1, IRON, m); rect(px - 2, py, 1, 1, IRON_LIT, { ...m, e: 0.12 }); }
  const hx = Math.round(x + Math.cos(a) * 26), hy = Math.round(feet - 9 + Math.sin(a) * 26);
  rect(hx - 4, hy - 4, 9, 9, IRON_DARK, { z: 0.169 }); rect(hx - 3, hy - 3, 7, 7, BONE[0], { z: 0.169, e: 0.42 }); rect(hx + 3, hy - 2, 1, 6, BONE[2], { z: 0.169, e: 0.2 }); rect(hx - 2, hy + 3, 6, 1, BONE[2], { z: 0.169, e: 0.2 });
  // The crank over the wall's edge, and the rod down its face to the sluice's head.
  const rod = { z: 0.188, o: 1 }, end = 252 - up;
  rect(RIM - 3, feet - 9, x - RIM - 2, 3, IRON, m); rect(RIM - 3, feet - 9, x - RIM - 2, 1, IRON_LIT, m); rect(RIM - 6, feet - 12, 7, 8, IRON, m); rect(RIM - 6, feet - 12, 7, 1, IRON_LIT, m);
  rect(RIM - 4, feet - 4, 3, end - feet + 6, IRON, rod); rect(RIM - 4, feet - 4, 1, end - feet + 6, IRON_LIT, rod);
  for (let y = feet + 16; y < 246; y += 32) { rect(RIM - 6, y, 8, 5, IRON, rod); rect(RIM - 6, y, 8, 1, IRON_LIT, rod); }
  // The sluice: a riveted plate in its grooves, drawn up into the wall's slot.
  const s = { z: 0.21, o: 1 }, head = 250 - up, foot = 320 - up;
  rect(RIM - 7, head, 12, foot - head, IRON, s); rect(RIM - 7, head, 2, foot - head, IRON_LIT, s); rect(RIM + 3, head, 2, foot - head, IRON_DARK, s);
  for (let y = 256 - up; y < foot - 4; y += 11) { rect(RIM - 7, y, 12, 3, IRON_DARK, s); rect(RIM - 3, y + 1, 2, 1, IRON_LIT, s); }
  rect(RIM - 7, foot - 2, 12, 2, IRON_LIT, s);
  if (near) chevron(rect, { x, mode: "enter" }, feet - 42, tick, true);
}
const rushOf = ({ flood }) => flood.age === Infinity || flood.age < 24 ? 0 : Math.min(1, (flood.age - 24) / 30) * Math.min(1, Math.max(0.1, (flood.bed - (floodLine(flood) ?? 320)) / 40));
function channelDepth(room, tick) { const r = rushOf(room); return 5 + Math.round(r * 13 + (r ? Math.sin(tick * 0.4) : 0)); }
// What runs through the channel: a rush while the cistern empties, then a shallow sheet that stays.
function channelWater(rect, room, tick) {
  const { age } = room.flood; if (age === null || age < 24) return;
  const dry = age === Infinity, rush = rushOf(room), h = channelDepth(room, tick), x0 = dry ? 408 : RIM;
  rect(x0, 320 - h, 752 - x0, h, WATER, { z: 0.31 }); rect(x0, 320 - h, 752 - x0, 1, SHEEN, { z: 0.309, e: 0.24 });
  for (let i = 0; i < 30; i++) { const w = 5 + Math.floor(hash(i, 3) * 12), x = x0 + Math.round((hash(i, 1) * (752 - x0) + tick * (rush ? 5 : 0.12)) % (752 - x0 - w)); rect(x, 322 - h + Math.floor(hash(i, 2) * (h - 2)), w, 1, rush ? [0.62, 0.64, 0.84] : [0.28, 0.30, 0.48], { z: 0.308, e: rush ? 0.24 : 0.1 }); }
}

// ---- The Offering Table's own pieces ---------------------------------------------------------------

// The great table (top 200, x 240-479) and its two benches (232), all to be stood on: a cracked slab on three
// carved legs, tallow over its edge, a few tarnished cups left standing at the back.
function table(rect) {
  const m = { z: 0.2, o: 1 }, under = { z: 0.215 };
  for (const [x, w] of [[252, 34], [342, 38], [434, 34]]) {
    rect(x, 214, w, 42, S.base, under); rect(x, 214, 3, 42, S.lipShade, under); rect(x + w - 4, 214, 4, 42, S.dark, under); rect(x + 9, 222, w - 18, 26, S.dark, under); rect(x + 9, 222, w - 18, 1, S.mortar, under);
    rect(x - 4, 212, w + 8, 5, S.light, under); rect(x - 5, 256, w + 10, 8, S.base, under); rect(x - 5, 256, w + 10, 1, S.lipShade, under);
  }
  rect(240, 200, 240, 2, S.lip, { ...m, e: 0.1, ny: -0.85 }); rect(240, 202, 240, 7, S.light, m); rect(240, 209, 240, 3, S.dark, m);
  for (let x = 246; x < 476; x += 10) { rect(x, 204, 6, 3, S.base, m); rect(x, 204, 6, 1, S.lipShade, m); }
  // The crack through it: a dark fork.
  for (const [x, y, h] of [[402, 200, 3], [404, 203, 3], [401, 206, 3], [405, 209, 3], [398, 208, 2], [409, 211, 2]]) rect(x, y, 2, h, EMPTY, { z: 0.198, o: 1 });
  for (const [a, b, n, s] of [[250, 330, 30, 3], [346, 388, 15, 5], [414, 472, 34, 7]]) tallow(rect, a, b, 203, n, s);
  for (const [x, w] of [[192, 40], [488, 40]]) {
    for (const lx of [x + 5, x + w - 10]) { rect(lx, 240, 5, 24, S.base, under); rect(lx, 240, 1, 24, S.lipShade, under); }
    rect(x, 232, w, 2, S.lip, { ...m, e: 0.1, ny: -0.85 }); rect(x, 234, w, 5, S.light, m); rect(x, 239, w, 2, S.dark, m); tallow(rect, x + 8, x + 24, 235, 8, x);
  }
  // Cups and a bowl, tarnished, one on its side.
  const cup = (x, h, w) => { const y = 200 - h, c = { z: 0.24 }; rect(x - w, y, w * 2, 5, TIN[1], c); rect(x - w, y, 1, 5, TIN[0], c); rect(x - w, y, w * 2, 1, TIN[0], c); rect(x + w - 2, y + 1, 2, 4, TIN[2], c); rect(x - w + 1, y + 5, w * 2 - 2, 2, TIN[2], c); rect(x - 1, y + 7, 2, h - 9, TIN[1], c); rect(x - 3, 198, 6, 2, TIN[1], c); };
  cup(272, 15, 4); cup(310, 11, 3); cup(452, 14, 4);
  rect(356, 194, 22, 2, TIN[0], { z: 0.24 }); rect(358, 196, 18, 2, TIN[1], { z: 0.24 }); rect(361, 198, 12, 2, TIN[2], { z: 0.24 });
  rect(424, 196, 8, 4, TIN[1], { z: 0.24 }); rect(424, 196, 8, 1, TIN[0], { z: 0.24 }); rect(432, 197, 5, 2, TIN[2], { z: 0.24 });
}
// The jaw: the beast's two lower jaw bones stood on their hinges as an arch, meeting at the chin over the way,
// worn stubs of teeth down their inner edges. More than 100 px clear under it.
function jaw(rect, x0, x1, feet) {
  const mid = (x0 + x1) / 2, top = feet - 156;
  for (const [x, d, s] of [[x1, -1, 5], [x0, 1, 3]]) {
    const at = bezier([x, feet + 2], [x - d * 26, feet - 78], [x + d * 8, top + 14], [mid + d * 3, top]), r = t => 11.5 - 5.5 * t + 3 * Math.exp(-(((t - 0.06) / 0.05) ** 2));
    bone(rect, at, r, 190, s, { z: 0.36, dim: (px, y) => 0.5 * Math.max(0, Math.min(1, (y - feet + 50) / 50)) * 0.7 + (d < 0 ? 0.1 : 0), pale: 0.22 });
    // The stone it was stood on.
    rect(x - 19, feet - 5, 38, 40, S.base, { z: 0.3585 }); rect(x - 19, feet - 5, 38, 1, S.lipShade, { z: 0.3585 }); rect(x + 17, feet - 4, 2, 39, S.dark, { z: 0.3585 });
    // The hinge at its foot, a great round knob, and the few worn molars left.
    knuckle(rect, x - d * 5, feet - 15, 0.2, 11, s, { z: 0.359, dim: () => 0.26 });
    for (const [t, n, w] of d > 0 ? [[0.3, 9, 10], [0.42, 12, 11], [0.55, 7, 9], [0.8, 10, 7]] : [[0.34, 11, 11], [0.56, 12, 10], [0.68, 6, 8]]) {
      // One molar: a block worn round at its end, a groove down its crown, a dark gum line at its root.
      const [px, py] = at(t), edge = Math.round(px + d * (r(t) - 1)), Y = Math.round(py), m = { z: 0.358 };
      for (let j = 0; j < w; j++) { const c = j === 0 || j === w - 1 ? 2 : j === 1 || j === w - 2 ? 1 : 0, len = n - c; rect(d > 0 ? edge : edge - len, Y + j, len, 1, BONE[j < 2 ? 0 : j < w - 2 ? 1 : 2], { ...m, e: j < 2 ? 0.14 : 0 }); }
      rect(d > 0 ? edge + 3 : edge - n + 2, Y + (w >> 1), n - 5, 1, BONE[2], m); rect(d > 0 ? edge - 1 : edge, Y, 1, w, BONE[3], m);
    }
  }
  // Iron staples hold the chin.
  for (const y of [top + 3, top + 13]) { rect(mid - 12, y, 24, 4, IRON, { z: 0.357 }); rect(mid - 12, y, 24, 1, IRON_LIT, { z: 0.357 }); rect(mid - 9, y + 1, 2, 2, IRON_LIT, { z: 0.356 }); rect(mid + 7, y + 1, 2, 2, IRON_LIT, { z: 0.356 }); }
}

// ---- Lights ------------------------------------------------------------------------------------

const LIGHT = {
  ambient: [0.315, 0.305, 0.475], fogTop: [0.40, 0.40, 0.61], fogBottom: [0.185, 0.175, 0.31],
  fogCentre: [0.74, 0.76, 0.96], fogFocus: [0.5, 0.42], fogStrength: 0.85,
  shaft: [0.76, 0.80, 16, 0.12], mist: 0.42, bloom: 0.8, bloomThreshold: 0.78,
};
const DEEP = { ...LIGHT, ambient: [0.295, 0.285, 0.45], fogTop: [0.36, 0.355, 0.55] };
const glow = list => list.map(([x, y, r = 100, k = 1.0, c = DUSK]) => ({ x, y, radius: r, color: c, intensity: k, shadow: false }));
const lamps = list => list.map(([x, y, k = 1.1]) => ({ x, y, radius: 74, color: LAMP, intensity: k, shadow: false }));
function shrineLight(game, x, feet) {
  const room = game.room, rest = game.resting ? 1 - game.resting.age / REST_TICKS : 0, lit = room.shrineState?.lit;
  const spread = lit ? Math.max(0, 1 - (room.shrineState.since ?? Infinity) / 60) : 0;
  return lit ? { x, y: feet - 62, radius: 80 + 30 * Math.max(rest, spread), color: CANDLE, intensity: 1.2 + 0.8 * Math.max(rest, spread), shadow: false }
    : { x, y: feet - 50, radius: 50, color: [0.62, 0.62, 0.86], intensity: 0.5, shadow: false };
}

// ---- Rooms -------------------------------------------------------------------------------------

const WALK_LAMPS = [[96, 240], [282, 206], [788, 214], [912, 186]], HEAD_LAMPS = [[214, 150], [560, 128], [640, 92], [60, 196]], FOOT_LAMPS = [[104, 66], [452, 92], [690, 100]];
const TABLE_LAMPS = [[196, 196], [470, 148], [846, 172]], VAULT_LAMPS = [[74, 180], [566, 200]], CHANNEL_LAMPS = [[112, 244], [452, 208]];
const WALK_HOLE = shored(ragged(604, 176, 150, 190, 296, 31), 182, 688), HALL_HOLE = ragged(606, 132, 96, 128, 226, 37);

export const MAW_ROOMS = {
  "rib-walk": {
    sky: [0.37, 0.38, 0.57], seed: 191, light: LIGHT, lanterns: [], furnaces: [],
    lights: () => [...glow([[604, 120, 190, 1.15], [604, 250, 130, 0.6], [330, 130, 90, 0.55], [860, 120, 100, 0.6], [150, 180, 100, 0.6], [50, 270, 60, 0.4]]), ...lamps(WALK_LAMPS)],
    paint({ rect, room, tick, kit }) {
      layer(rect, room, "maw-wall", rect => breached(rect, 8, 1048, 16, 320, y => [...lancetRow(y, 56, 40, 96, 120), ...WALK_HOLE(y), ...lancetRow(y, 966, 52, 44, 132)], 191));
      layer(rect, room, "maw-back", rect => {
        blind(rect, [[118, 40, 116, 272], [404, 44, 150, 296]]);
        for (const [x, w, h, f, s] of [[318, 36, 52, 236, 1], [800, 32, 48, 226, 2], [936, 36, 62, 248, 4]]) boneNiche(rect, x, w, h, f, s);
        for (const [x, f] of [[172, 272], [290, 296], [906, 248]]) pier(rect, x, 24, f);
        root(rect, 470, 40, 1.9, 120, 5, 0.404, 6); root(rect, 742, 60, 1.2, 130, 8, 0.404, 6); root(rect, 760, 30, 1.7, 170, 9, 0.403, 5);
        strands(rect, 470, 736, 0, 40, 17, 0.396, 0, { y: 0, top: x => 176 - Math.round(188 * Math.sqrt(Math.max(0, 1 - ((x - 604) / 150) ** 2))) + 10 });
      });
      // The beast's ribs, far side first: a broken spine under the vault, then the near ribs.
      layer(rect, room, "maw-ribs-far", rect => {
        for (const [x, w, s] of [[350, 30, 1], [388, 32, 2], [428, 33, 3], [470, 32, 4], [510, 30, 5], [700, 30, 6], [742, 32, 7], [784, 31, 8], [826, 28, 9]]) vertebra(rect, x, 20 + Math.round(hash(s, 3) * 4), w, s, 0.386, 0.45);
        for (const [x, tip, out, w, s] of [[448, [540, 44], -26, 5.5, 21], [776, [690, 52], 24, 5.5, 23], [832, [780, 40], 22, 5, 25]]) rib(rect, x, 296, tip, out, s, { w, z: 0.38, back: 0.42 });
      });
      layer(rect, room, "maw-ribs", rect => {
        for (const [x, tip, out, w, s] of [[382, [556, 66], -44, 9.5, 11], [500, [596, 108], -34, 8, 13], [742, [642, 88], 40, 9.5, 15], [690, [648, 132], 26, 7, 16]]) { rib(rect, x, 296, tip, out, s, { w }); gripped(rect, x, 296, s); }
        // One leans, its head slipped from the spine.
        rib(rect, 838, 288, [742, 34], 6, 19, { w: 7.5, z: 0.365, high: 0.5 });
        for (const [x, h, l, w, s] of [[566, 30, 8, 7, 31], [592, 15, 4, 6, 32], [640, 22, -7, 7, 33]]) stump(rect, x, 296, h, l, w, s);
      });
      layer(rect, room, "maw-linen", rect => {
        linenLine(rect, [[246, 214, 6], [366, 178, 16], [496, 158, 24], [742, 176, 10], [846, 168]], [[258, 22, 26, 3], [414, 34, 30, 5], [450, 18, 20, 7], [590, 46, 34, 9], [782, 22, 22, 11]]);
        // Bales by the dock's gate, against the wall.
        for (const [x, y, w, h] of [[180, 260, 18, 12], [186, 249, 14, 11], [250, 262, 16, 10]]) { rect(x, y, w, h, LINEN[1], { z: 0.34 }); rect(x, y, w, 2, LINEN[0], { z: 0.34 }); rect(x + w - 3, y + 2, 3, h - 2, LINEN[2], { z: 0.34 }); rect(x + (w >> 1), y, 2, h, WOOD[1], { z: 0.339 }); }
      });
      for (const [x, y] of WALK_LAMPS) lamp(rect, x, y, tick);
      solids(rect, room, this.lips, this.seed, kit);
      layer(rect, room, "maw-front", rect => {
        gutter(rect, 288, 822, 296, 61);
        for (const [a, b, y, n, s] of [[196, 262, 275, 22, 71], [928, 1010, 251, 26, 73], [20, 70, 323, 14, 75]]) tallow(rect, a, b, y, n, s);
        flowers(rect, 518, 548, 296, 73, 0.36); flowers(rect, 652, 676, 296, 75, 0.36); flowers(rect, 128, 150, 312, 77, 0.36);
      });
    },
  },
  "cistern-steps": {
    sky: [0.35, 0.36, 0.55], seed: 193, light: DEEP, lanterns: [], furnaces: [],
    lights: () => [...glow([[348, 90, 160, 1.15], [348, 240, 120, 0.7], [520, 220, 100, 0.55], [700, 60, 90, 0.5], [60, 320, 90, 0.6]]), ...lamps(HEAD_LAMPS)],
    paint({ rect, room, tick, kit }) {
      layer(rect, room, "maw-wall", rect => wall(rect, kit, 8, 760, 16, 360, [{ x: 262, y: 20, w: 172, h: 276 }, { x: 120, y: 48, w: 44, h: 104, mullion: true }], 193));
      layer(rect, room, "maw-back", rect => {
        for (let y = 288; y < 360; y++) rect(8, y, 88, 1, mix(NEAR, EMPTY, (y - 288) / 130), { z: 0.4155 });
        blind(rect, [[470, 60, 92, 160], [28, 56, 110, 256]]);
        for (const [x, f] of [[246, 200], [446, 296], [600, 144]]) pier(rect, x, 22, f);
        blind(rect, [[676, 38, 66, 104]]);
        root(rect, 268, 60, 1.3, 150, 21, 0.404, 6); root(rect, 430, 50, 1.9, 140, 23, 0.404, 6); root(rect, 20, 30, 1.2, 130, 25, 0.404, 5); root(rect, 432, 210, 2.2, 70, 27, 0.404, 4);
        strands(rect, 264, 432, 0, 44, 27, 0.396, 0, { x: 262, y: 20, w: 172, h: 276 });
        drain(rect, 520, 270, 11, 5); drain(rect, 196, 176, 8, 7);
        // The bridge's two broken halves, each on its own half arch, and the slab's corbel.
        springer(rect, 240, 319, 208, 40); springer(rect, 436, 344, 208, 46); springer(rect, 608, 528, 160, 30);
      });
      for (const [x, y] of HEAD_LAMPS) lamp(rect, x, y, tick);
      solids(rect, room, this.lips, this.seed, kit);
      layer(rect, room, "maw-front", rect => {
        relief(rect, [[626, 30, 74, 288], [664, 30, 74, 288], [702, 30, 74, 288], [120, 26, 56, 340], [156, 26, 56, 340]]);
        for (const [a, b, y, n, s] of [[676, 748, 107, 30, 81], [534, 600, 147, 24, 83], [350, 420, 195, 22, 85], [246, 306, 195, 18, 86], [186, 232, 203, 34, 87], [300, 420, 299, 16, 89]]) tallow(rect, a, b, y, n, s);
        flowers(rect, 452, 484, 296, 93, 0.36); flowers(rect, 244, 262, 296, 95, 0.36);
      });
    },
  },
  "cistern-steps-foot": {
    sky: [0.33, 0.34, 0.53], seed: 197, light: DEEP, lanterns: [], furnaces: [],
    lights: game => [...glow([[566, 84, 150, 1.15], [300, 90, 120, 0.55], [340, 200, 130, 0.55], [600, 290, 90, 0.5], [720, 292, 70, 0.6], [50, 30, 70, 0.7]]), ...lamps(FOOT_LAMPS), ...(game.room.flood.age === null ? [] : glow([[400, 280, 120, 0.7]]))],
    paint({ rect, room, tick, kit }) {
      layer(rect, room, "maw-wall", rect => wall(rect, kit, 8, 760, 0, 320, [{ x: 496, y: 20, w: 144, h: 156 }, { x: 148, y: 22, w: 40, h: 82, mullion: true }], 197));
      layer(rect, room, "maw-back", rect => {
        // The basin's wall under the tide: darker stone, its old levels in pale lines.
        for (let x = 112; x < RIM; x += 4) { const y = 128 + Math.round(hash(x >> 3, 5) * 3); rect(x, y, 4, 320 - y, mix(NEAR, EMPTY, 0.34), { z: 0.4155 }); }
        for (let y = 142, r = 0; y < 316; y += 13, r++) for (let x = 112 + (r % 2) * 13; x < RIM - 26; x += 26) if (hash(x, y) > 0.35) { rect(x, y, 26, 1, mix(NEAR_DARK, EMPTY, 0.55), { z: 0.415 }); rect(x, y, 1, 13, mix(NEAR_DARK, EMPTY, 0.55), { z: 0.415 }); }
        for (const [y, k] of [[128, 0.8], [146, 0.55], [171, 0.7], [203, 0.35], [238, 0.25]]) for (let x = 112; x < RIM; x += 5) if (hash(x, y) > 0.24) rect(x, y + Math.round(hash(x >> 3, y) * 2), 5, y === 128 ? 2 : 1, mix(NEAR, [0.62, 0.60, 0.66], k * 0.6), { z: 0.414 });
        blind(rect, [[214, 62, 86, 128], [396, 50, 86, 128]]);
        for (const [x, f] of [[132, 112], [344, 128], [476, 152], [654, 152]]) pier(rect, x, 18, f);
        root(rect, 636, 44, 1.9, 110, 33, 0.404, 6); root(rect, 200, 20, 1.8, 90, 35, 0.404, 5);
        strands(rect, 498, 638, 0, 34, 47, 0.396, 0, { x: 496, y: 20, w: 144, h: 156 });
        // The channel behind its low mouth: three low arches and a side drain, dark.
        rect(RIM, 256, 288, 64, NEAR_DARK, { z: 0.4 });
        for (const x of [492, 564, 636]) archSpans(52, 46).forEach((s, j) => { if (s) { rect(x + s[0], 272 + j, s[1] - s[0], 1, mix(NEAR_DARK, EMPTY, 0.6), { z: 0.398 }); rect(x + s[0] - 2, 272 + j, 2, 1, S.base, { z: 0.397 }); rect(x + s[1], 272 + j, 2, 1, S.light, { z: 0.397 }); } });
        drain(rect, 716, 284, 9, 9, 0.397); rect(RIM, 304, 288, 1, mix(NEAR, SHEEN, 0.25), { z: 0.396 });
      });
      for (const [x, y] of FOOT_LAMPS) lamp(rect, x, y, tick);
      channelWater(rect, room, tick);
      solids(rect, room, this.lips, this.seed, kit, { wet: { line: 176, x1: RIM } });
      layer(rect, room, "maw-front", rect => {
        // The mouth's own arch in the wall's face, and the slot the sluice rises in.
        rect(RIM, 154, 6, 102, S.mortar, { z: 0.196, o: 1 });
        rect(RIM - 2, 246, 16, 10, S.light, { z: 0.189, o: 1 }); rect(RIM - 2, 246, 16, 1, S.lip, { z: 0.189, o: 1 });
        relief(rect, [[520, 34, 62, 244], [566, 34, 62, 244], [612, 34, 62, 244], [658, 34, 62, 244], [704, 34, 62, 244]]);
        for (const [a, b, y, n, s] of [[20, 88, 115, 26, 97], [500, 590, 155, 24, 99], [660, 742, 155, 20, 101], [484, 540, 256, 14, 103]]) tallow(rect, a, b, y, n, s);
        flowers(rect, 616, 646, 152, 107, 0.36); flowers(rect, 118, 134, 120, 109, 0.36);
      });
    },
    // Over the stair's own moss and rubble: the water that hides it, then the lever and its sluice.
    over({ rect, room, tick, game }) {
      cisternWater(rect, room, tick);
      sluiceRush(rect, room, tick);
      sluice(rect, room, tick, Boolean(leverAt(room, game.player)) && !game.lock);
    },
  },
  "low-channel": {
    sky: [0.31, 0.32, 0.50], seed: 199, light: { ...DEEP, ambient: [0.28, 0.27, 0.43] }, lanterns: [], furnaces: [],
    lights: () => [...glow([[330, 236, 90, 0.95], [500, 190, 100, 0.75], [70, 250, 60, 0.6], [200, 270, 70, 0.4]]), ...lamps(CHANNEL_LAMPS.slice(1))],
    paint({ rect, room, tick, kit }) {
      layer(rect, room, "maw-wall", rect => {
        wall(rect, kit, 32, 384, 208, 304, [{ x: 306, y: 216, w: 50, h: 62 }], 199); wall(rect, kit, 384, 608, 136, 288, [], 200);
      });
      layer(rect, room, "maw-back", rect => {
        for (let x = 306; x < 356; x += 9) rect(x, 216, 2, 62, IRON, { z: 0.405 }); rect(304, 246, 54, 2, IRON_LIT, { z: 0.404 }); rect(300, 278, 62, 4, S.light, { z: 0.403 }); rect(300, 278, 62, 1, S.lip, { z: 0.403 });
        for (const [x, y, r, s] of [[152, 262, 13, 3], [236, 268, 11, 5], [404, 246, 12, 7]]) drain(rect, x, y, r, s);
        for (const x of [100, 288, 374]) { rect(x - 5, 208, 10, 100, S.base, { z: 0.402 }); rect(x - 5, 208, 1, 100, S.lipShade, { z: 0.402 }); rect(x + 4, 208, 1, 100, S.dark, { z: 0.402 }); for (let j = 0; j < 14; j++) for (const d of [-1, 1]) rect(d < 0 ? x - 19 + j : x + 5, 208 + j, 14 - j, 1, S.base, { z: 0.402 }); }
        // The count: tallies cut in the wall in fives, a few by the mouth, close-set by the dry end.
        for (let i = 0; i < 74; i++) {
          const u = Math.sqrt(hash(i, 61)), x = Math.round(118 + u * 452), low = x < 384, y = Math.round((low ? 218 : 152) + hash(i, 62) * (low ? 24 : 98));
          if ([[100, 12], [152, 20], [236, 18], [331, 36], [374, 14], [404, 20], [452, 14], [500, 26], [550, 20]].some(([c, r]) => Math.abs(x + 5 - c) < r + 6)) continue;
          for (let k = 0; k < 4; k++) rect(x + k * 3, y + (hash(i, k) > 0.7 ? 1 : 0), 1, 7, mix(S.lipShade, S.lip, 0.35), { z: 0.4 });
          for (let k = 0; k < 11; k++) rect(x - 1 + k, y + 6 - Math.round(k * 0.5), 1, 1, S.lip, { z: 0.399 });
        }
        root(rect, 392, 140, 1.4, 60, 51, 0.401, 4); root(rect, 60, 210, 1.3, 50, 53, 0.401, 4); root(rect, 592, 138, 1.9, 70, 55, 0.401, 4);
      });
      for (const [i, [x, y]] of CHANNEL_LAMPS.entries()) lamp(rect, x, y, tick, i > 0);
      solids(rect, room, this.lips, this.seed, kit);
      // In the rock over the drain the beast lies as it fell: a length of its spine and ribs, half dug.
      layer(rect, room, "maw-buried", rect => {
        const o = { z: 0.194, dim: () => 0.42, pale: 0 };
        for (let i = 0; i < 16; i++) { // the ribs, rooted in the spine: some whole, some snapped short
          const x = 84 + i * 27, y = 70 + Math.round(16 * Math.sin(i * 0.41)) - Math.round(i * 1.7), h = [3, 8, 9, 13].includes(i) ? 18 + (i % 3) * 5 : 66 - Math.round(Math.abs(i - 5) * 3.4) + Math.round(hash(i, 91) * 10), short = h < 32;
          bone(rect, bezier([x, y + 6], [x + 17, y + 8 + h * 0.3], [x + (short ? 15 : 17), y + 8 + h * 0.7], [x + (short ? 13 : -10), y + 10 + h]), t => 4.4 - (short ? 0.8 : 2.8) * t, h * 1.4, 60 + i, o);
        }
        for (let i = 0; i < 16; i++) {
          const x = 84 + i * 27, y = 70 + Math.round(16 * Math.sin(i * 0.41)) - Math.round(i * 1.7);
          for (const [dx, dy, w, h, k] of [[-13, 0, 26, 3, 1], [-10, 3, 20, 7, 2], [-13, 10, 26, 3, 3], [-3, -9, 6, 9, 2]]) rect(x + dx, y + dy, w, h, mix(BONE[k], NEAR_DARK, 0.42), { z: 0.194, o: 1 });
        }
              });
      // The sump keeps its water.
      rect(176, 298, 192, 6, WATER, { z: 0.23 }); rect(176, 298, 192, 1, SHEEN, { z: 0.229, e: 0.2 });
      for (let i = 0; i < 9; i++) { const k = Math.floor(tick / 26) + i * 5; rect(178 + Math.floor(hash(i, k) * 176), 300 + Math.floor(hash(k, i) * 3), 4 + Math.floor(hash(k, i, 2) * 8), 1, [0.30, 0.32, 0.50], { z: 0.228, e: 0.1 }); }
      layer(rect, room, "maw-front", rect => { for (const [a, b, y, n, s] of [[44, 120, 291, 16, 111], [450, 560, 275, 20, 113]]) tallow(rect, a, b, y, n, s); });
    },
  },
  "offering-table": {
    sky: [0.37, 0.38, 0.57], seed: 211, light: LIGHT, lanterns: [], furnaces: [],
    lights: game => [...glow([[606, 120, 170, 1.15], [360, 170, 130, 0.55], [330, 70, 100, 0.5], [800, 130, 110, 0.8], [60, 180, 80, 0.5], [910, 190, 60, 0.6]]), ...lamps(TABLE_LAMPS), shrineLight(game, 116, 264)],
    paint({ rect, room, tick, kit }) {
      layer(rect, room, "maw-wall", rect => breached(rect, 8, 952, 16, 264, y => [...lancetRow(y, 44, 36, 60, 104), ...HALL_HOLE(y)], 211));
      layer(rect, room, "maw-back", rect => {
        blind(rect, [[224, 74, 150, 264], [326, 74, 150, 264], [880, 44, 110, 232]]);
        for (const [x, f] of [[166, 264], [312, 264], [444, 264], [738, 240]]) pier(rect, x, 24, f);
        root(rect, 520, 60, 1.2, 130, 61, 0.404, 6); root(rect, 694, 50, 2.0, 140, 63, 0.404, 6); root(rect, 700, 160, 2.6, 70, 65, 0.404, 4);
        strands(rect, 520, 692, 0, 40, 67, 0.396, 0, { y: 0, top: x => 132 - Math.round(126 * Math.sqrt(Math.max(0, 1 - ((x - 606) / 96) ** 2))) + 8 });
        // What fell from it, heaped along its sill: sloped, unlit, a step back in the haze.
        for (let x = 500; x < 712; x += 2) { const h = Math.round(5 + 7 * Math.sin((x - 500) / 212 * Math.PI) * (0.8 + 0.5 * Math.sin(x * 0.071)) + 3 * hash(x >> 2, 6)); rect(x, 227 - h, 2, h + 1, mix(NEAR, S.dark, 0.35), { z: 0.4192 }); if (hash(x >> 2, 9) > 0.6) rect(x, 229 - h, 2, 2, NEAR_DARK, { z: 0.4188 }); }
      });
      layer(rect, room, "maw-chutes", rect => {
        chute(rect, 266, 16, 118, -20, 9, 3); chute(rect, 398, 16, 134, 18, 10, 5); chute(rect, 346, 16, 74, 0, 7, 7);
        for (const [x, y, s] of [[292, 92, 1], [318, 118, -1], [368, 108, 1], [436, 84, -1]]) hook(rect, x, 16, y, s);
      });
      layer(rect, room, "maw-jaw", rect => jaw(rect, 752, 884, 232));
      for (const [x, y] of TABLE_LAMPS) lamp(rect, x, y, tick);
      solids(rect, room, this.lips, this.seed, kit, { own: () => true });
      layer(rect, room, "maw-table", rect => table(rect));
      kit.shrine(rect, 116, 264, tick, room.shrineState);
      layer(rect, room, "maw-front", rect => {
        gutter(rect, 200, 700, 264, 67);
        for (const [a, b, y, n, s] of [[24, 70, 267, 24, 121], [770, 850, 235, 24, 123], [900, 944, 235, 16, 125]]) tallow(rect, a, b, y, n, s);
        flowers(rect, 548, 580, 264, 131, 0.36); flowers(rect, 676, 700, 264, 133, 0.36); flowers(rect, 14, 28, 264, 135, 0.36);
      });
    },
  },
  "gullet-vault": {
    sky: [0.35, 0.36, 0.55], seed: 223, light: { ...LIGHT, fogFocus: [0.58, 0.4] }, lanterns: [], furnaces: [],
    lights: () => [...glow([[372, 150, 150, 1.2], [372, 270, 110, 0.6], [320, 300, 130, 0.4], [170, 120, 100, 0.4], [540, 100, 90, 0.4]]), ...lamps(VAULT_LAMPS)],
    paint({ rect, room, tick, kit }) {
      layer(rect, room, "maw-wall", rect => {
        wall(rect, kit, 32, 608, 16, 312, [{ x: 296, y: 34, w: 156, h: 278 }], 223);
        rect(208, 312, 89, 16, NEAR_DARK, { z: 0.42 }); rect(208, 312, 89, 1, S.mortar, { z: 0.419 }); // the wall goes down behind the pool
      });
      layer(rect, room, "maw-back", rect => {
        rect(32, 236, 254, 3, S.base, { z: 0.411 }); rect(32, 239, 254, 2, NEAR_DARK, { z: 0.4105 }); rect(462, 236, 146, 3, S.base, { z: 0.411 }); rect(462, 239, 146, 2, NEAR_DARK, { z: 0.4105 });
        for (const x of [176, 222, 478, 526]) archSpans(36, 60).forEach((s, j) => { if (s) { rect(x + s[0], 252 + j, s[1] - s[0], 1, mix(NEAR_DARK, EMPTY, 0.3), { z: 0.413 }); rect(x + s[0] - 2, 252 + j, 2, 1, S.base, { z: 0.412 }); rect(x + s[1], 252 + j, 2, 1, S.base, { z: 0.412 }); } });
        root(rect, 300, 120, 1.4, 150, 71, 0.404, 6); root(rect, 450, 100, 1.8, 170, 73, 0.404, 6); root(rect, 446, 220, 2.2, 80, 75, 0.403, 4);
        // One spout high on the west wall, over its grate.
        for (const x of [125]) { rect(x - 9, 146, 20, 5, S.lip, { z: 0.405 }); rect(x - 7, 151, 16, 8, S.base, { z: 0.405 }); rect(x - 4, 152, 10, 6, EMPTY, { z: 0.4045 }); }
      });
      gulletStone(rect);
      wallFall(rect, 122, 158, 312, 6, tick, 122, true);
      // The spine along the vault, broken over the pool's east end, its ribs closing on the light: more of
      // them, and longer, to the west.
      layer(rect, room, "maw-ribs-far", rect => {
        for (const [i, x] of [68, 104, 141, 179, 217, 255, 292, 326].entries()) vertebra(rect, x, 18 + (i % 3), 32, i, 0.386, 0.3);
        for (const [i, x] of [462, 500, 538, 574].entries()) vertebra(rect, x, 20 + (i % 2) * 2, 30, i + 9, 0.386, 0.3);
      });
      layer(rect, room, "maw-ribs", rect => {
        const fang = (x, tip, out, w, s, back) => bone(rect, bezier([x, 26], [x + out, 26 + (tip[1] - 26) * 0.36], [x + out * 0.7, 26 + (tip[1] - 26) * 0.98], tip), t => w * (1 - 0.72 * t ** 1.5), Math.hypot(tip[0] - x, tip[1] - 26) * 1.2, s, { z: 0.37 + back * 0.02, dim: () => 0.1 + back * 0.4 });
        for (const [x, tip, out, w, s, b] of [[140, [262, 238], -50, 7.5, 41, 0.9], [528, [470, 192], 40, 7, 47, 0.9], [190, [308, 226], -58, 9, 42, 0], [232, [326, 190], -44, 8.5, 43, 0.35], [270, [342, 154], -34, 8, 44, 0], [306, [354, 112], -22, 7, 45, 0.3], [546, [430, 206], 62, 9, 46, 0], [484, [416, 122], 34, 7.5, 48, 0]]) fang(x, tip, out, w, s, b);
      });
      for (const [x, y] of VAULT_LAMPS) lamp(rect, x, y, tick);
      solids(rect, room, this.lips, this.seed, kit, { climb: true });
      gulletFloor(rect);
      layer(rect, room, "maw-front", rect => {
        grate(rect, 112, 312, 26);
        for (const [a, b, y, n, s] of [[140, 200, 315, 18, 141], [452, 512, 315, 20, 143]]) tallow(rect, a, b, y, n, s);
        for (const x of [208, 424]) { rect(x, 312, 8, 3, S.lip, { z: 0.189, o: 1 }); rect(x, 315, 8, 13, S.light, { z: 0.189, o: 1 }); }
      });
      // The pool: plain, dark, straight-edged, and shallow.
      // Vorag moves it (4.10d): his tide stands over both banks, and his Draught leaves the bed bare.
      const keeper = room.actors?.find(a => a.kind === "vorag"), line = keeper ? Math.round(waterLine(keeper)) : 317;
      if (line >= 326) { rect(216, 312, 208, 16, EMPTY, { z: 0.505 }); for (let i = 0; i < 14; i++) rect(218 + i * 15, 324 + (i % 3), 9, 1, S.base, { z: 0.5 }); rect(216, 326, 208, 2, S.dark, { z: 0.5 }); return; }
      addWater(...(line < 312 ? [32, 608] : [216, 424]), line, 0.5);
      rect(216, line, 208, 328 - line, DEEP_WATER, { z: 0.5 }); rect(216, line, 208, 1, SHEEN, { z: 0.49, e: 0.26 });
      if (line < 312) for (const [a, b] of [[32, 216], [424, 608]]) { rect(a, line, b - a, 312 - line, WATER, { z: 0.16 }); rect(a, line, b - a, 1, SHEEN, { z: 0.159, e: 0.26 }); for (let i = 0; i < 6; i++) { const k = Math.floor(tick / 26) + i * 5; rect(a + 4 + Math.floor(hash(i, k) * 160), line + 1 + (i % 2), 6 + Math.floor(hash(k, i) * 9), 1, SHEEN, { z: 0.158, e: 0.16 }); } }
      for (let i = 0; i < 9 && line < 320; i++) { const k = Math.floor(tick / 30) + i * 7; rect(219 + Math.floor(hash(i, k) * 190), 319 + Math.floor(hash(k, i) * 7), 5 + Math.floor(hash(k, i, 2) * 9), 1, [0.24, 0.26, 0.42], { z: 0.49, e: 0.08 }); }
    },
  },
};

// What the rooms beyond the Great Door (beyond-art.js) borrow.
export const WATERWORK = { layer, breached, lancetRow, drain, relief, solids, lamp, glow, lamps, shrineLight, IRON, IRON_LIT, EMPTY, NEAR, NEAR_DARK, mix };
