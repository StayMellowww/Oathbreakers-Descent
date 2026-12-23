// Outside, in the rain (Milestone 5.10), drawn in code against refs/locked/outside-rain.png: the Church's dark flank and
// its lit door, a flat road seen side-on, and a wide valley going back in haze: green hills, two villages, a broken
// aqueduct with water still falling from it, a river. The light opens as the Vessel nears the road's end, and the rain thins.
import { archSpans, hash } from "./materials.js";
import { LINES, aqueduct, hillside, river, sky, smoke, spills, villages } from "./valley-art.js";
import { heroLight } from "./armory.js";
import { ROAD } from "./ending-road.js";
import { drawNpc } from "./npc-rig.js";

const mix = (a, b, t) => a.map((v, i) => v + (b[i] - v) * t), clamp = v => Math.max(0, Math.min(1, v)), F = ROAD.feet;
const SKY = [[0.47, 0.46, 0.58], [0.73, 0.70, 0.78]], GOLD = [1.0, 0.96, 0.82], MIST = [0.68, 0.69, 0.75], RAIN = [0.80, 0.81, 0.90];
const WALL = { dark: [0.085, 0.08, 0.13], base: [0.15, 0.145, 0.22], light: [0.21, 0.205, 0.30], lip: [0.32, 0.31, 0.44] };
const LEAF = [[0.20, 0.31, 0.19], [0.31, 0.45, 0.25], [0.45, 0.60, 0.33]], BARK = [[0.17, 0.13, 0.14], [0.28, 0.21, 0.20]];
const GRASS = [[0.13, 0.20, 0.14], [0.22, 0.33, 0.20], [0.35, 0.48, 0.28]], PETAL = [0.93, 0.92, 0.86], WATER = [0.76, 0.79, 0.86];
const STONE = [[0.17, 0.165, 0.24], [0.27, 0.265, 0.36], [0.42, 0.41, 0.52]];

// ---- Layers: built once, in order, and replayed at their own scroll ----------------------------
const far = z => (z > 0.45 ? 0.33 * z : 0); // the light record dims with depth; the open air does not
const kept = new Map();
function layer(rect, key, f, camX, build) {
  let items = kept.get(key);
  if (!items) {
    items = []; let last = null;
    build((x, y, w, h, c, z = 0.6, e = 0) => {
      x = Math.round(x); y = Math.round(y); w = Math.round(w); h = Math.round(h); if (w < 1 || h < 1) return;
      if (last && last.c === c && last.z === z && last.e === e) {
        if (last.y === y && last.h === h && last.x + last.w === x) { last.w += w; return; }
        if (last.x === x && last.w === w && last.y + last.h === y) { last.h += h; return; }
      }
      items.push(last = { x, y, w, h, c, z, e, m: { z, e: e + far(z) } });
    });
    kept.set(key, items);
  }
  const from = camX * f, shift = Math.round(camX * (1 - f) * 1) ;
  for (const q of items) if (q.x < from + 644 && q.x + q.w > from - 4) rect(q.x + shift, q.y, q.w, q.h, q.c, q.m);
}

// A line of hills: `line(x)` is its top. Rows of runs, so that a whole hillside is a few hundred pieces; mist gathers low.
function hills(put, x0, x1, line, bottom, body, mist, z, seed, { trees = 0, step = 3 } = {}) {
  const top = []; for (let x = x0; x < x1; x += 3) top.push(Math.round(line(x)));
  const tones = Array.from({ length: 9 }, (_, i) => mix(body, MIST, mist * (i / 8) ** 1.5)), high = Math.min(...top), lit = mix(body, [0.78, 0.82, 0.72], 0.22);
  for (let y = high; y < bottom; y += step) {
    const c = tones[Math.min(8, Math.floor((y - high) / (bottom - high) * 9))]; let run = null;
    for (let i = 0; i <= top.length; i++) { const on = i < top.length && top[i] <= y; if (on && run === null) run = i; else if (!on && run !== null) { put(x0 + run * 3, y, (i - run) * 3, step, c, z); run = null; } }
  }
  top.forEach((t, i) => put(x0 + i * 3, t, 3, 2, lit, z));
  // Folds of ground and clumps of wood on the slopes, fading with the mist.
  for (let i = 0; i < (x1 - x0) / 9; i++) {
    const x = x0 + hash(seed, i, 1) * (x1 - x0), t = line(x), d = hash(seed, i, 2), y = t + 6 + d * (bottom - t) * 0.7, c = mix(mix(body, [0.12, 0.18, 0.18], 0.28), MIST, mist * clamp((y - high) / (bottom - high)));
    const w = 8 + hash(seed, i, 3) * 26; put(x, y, w, 1, c, z); put(x + 3, y + 1, w * 0.6, 1, c, z);
  }
  for (let i = 0; i < trees; i++) {
    const x = x0 + hash(seed, i, 5) * (x1 - x0), y = line(x) + hash(seed, i, 6) * 26, r = 3 + hash(seed, i, 7) * 5, c = mix(mix(body, [0.12, 0.20, 0.17], 0.42), MIST, mist * clamp((y - high) / (bottom - high)) * 0.8);
    for (let j = -r; j <= r; j++) { const a = Math.sqrt(r * r - j * j) * (0.8 + hash(i, Math.round(j), 8) * 0.4); put(x - a, y + j - r * 0.6, a * 2, 1, j < -r * 0.3 ? mix(c, lit, 0.5) : c, z); }
  }
}
const wave = (base, amp, len, seed) => x => base - amp * (0.5 + 0.5 * Math.sin(x / len + seed)) - amp * 0.35 * Math.sin(x / (len * 0.37) + seed * 2.1) - 3 * Math.sin(x / 17 + seed);

// ---- The road's own ground ---------------------------------------------------------------------
function tree(put, x, feet, h, seed, z = 0.4) {
  for (let j = 0; j < h; j++) { const u = j / h, w = 6 - u * 3 + (u < 0.1 ? 4 * (0.1 - u) * 10 : 0), cx = x + Math.sin(u * 3.4 + seed) * 5; put(cx - w / 2, feet - j, w, 1, BARK[0], z); put(cx - w / 2, feet - j, 1, 1, BARK[1], z); }
  const tips = [[-22, -h + 24, 8], [22, -h + 27, 8], [-15, -h + 7, 10], [16, -h + 4, 11], [-3, -h - 9, 12], [9, -h - 15, 8], [2, -h + 14, 8], [-27, -h + 38, 5], [28, -h + 42, 5]];
  for (const [dx, dy] of tips) for (let k = 0; k < 24; k++) { const u = k / 24; put(x + dx * u + Math.sin(2.1 + seed) * 5 * (1 - u), feet - h * 0.3 + (dy + h * 0.3) * u - Math.sin(u * Math.PI) * h * 0.06, 3 - u * 2, 2, BARK[0], z); }
  // Each clump of leaves: ragged rows, dark below, then broken light on its upper left.
  for (const [i, [dx, dy, r]] of tips.entries()) {
    const cx = x + dx, cy = feet + dy;
    for (let j = -r; j <= r; j += 2) { const a = Math.sqrt(r * r - j * j) * 1.25, n = hash(seed, i, j) * 5; put(cx - a - n, cy + j * 0.82, a * 2 + n + hash(j, i, seed) * 5, 2, j > r * 0.35 ? LEAF[0] : LEAF[1], z); }
    for (let k = 0; k < r * 3; k++) { const a = hash(seed, i, k) * 6.28, d = Math.sqrt(hash(seed, k, i + 9)) * r, up = -Math.sin(a) * d - Math.cos(a) * d * 0.5; put(cx + Math.cos(a) * d * 1.15, cy + Math.sin(a) * d * 0.78, 3, 1, LEAF[up > r * 0.15 ? 2 : up > -r * 0.4 ? 1 : 0], z); }
  }
}
function tufts(put, x0, x1, base, seed, z, tall = 8, tone = GRASS) {
  for (let x = x0; x < x1; x += 2) {
    const h = 2 + hash(seed, x) ** 2 * tall, c = tone[Math.floor(hash(seed, x, 2) * 3)]; put(x, base - h, 1, h + 1, c, z); if (hash(seed, x, 3) > 0.7) put(x + (hash(seed, x, 4) > 0.5 ? 1 : -1), base - h - 1, 1, 2, c, z);
    if (hash(seed, x, 5) > 0.955) { put(x - 1, base - h - 3, 3, 2, PETAL, z, 0.12); put(x, base - h - 4, 1, 1, PETAL, z, 0.12); put(x, base - h - 2, 1, 1, [0.92, 0.74, 0.34], z, 0.1); }
  }
}
const PUDDLES = [[352, 58], [610, 40], [905, 74], [1108, 34], [1392, 66], [1706, 46], [1868, 84], [2090, 60]];
export const STONES = [1716, 1744, 1772, 1800, 1828, 1856, 1884]; // seven by the road, for the seven who went before

function church(put) {
  const z = 0.35;
  put(0, 0, 212, F, WALL.base, z);
  for (let y = 6, r = 0; y < F; y += 13, r++) for (let x = (r % 2) * 14 - 14; x < 208; x += 28) { put(x, y, Math.min(27, 212 - x), 1, WALL.dark, z); if (x < 184) put(x + 27, y, 1, 13, WALL.dark, z); if (hash(r, x, 41) > 0.62) put(Math.max(0, x + 2), y + 2, Math.min(24, 210 - x), 10, hash(r, x, 42) > 0.5 ? WALL.light : [0.13, 0.125, 0.195], z); }
  // Blind lancets high in the wall, and a string course.
  for (const [x, w, y, h] of [[20, 34, 30, 110], [66, 34, 30, 110], [150, 40, 46, 92]]) { archSpans(w + 8, h + 6).forEach((s, j) => s && put(x - 4 + s[0], y - 6 + j, s[1] - s[0], 1, j < 3 ? WALL.lip : WALL.light, z)); archSpans(w, h).forEach((s, j) => s && put(x + s[0], y + j, s[1] - s[0], 1, WALL.dark, z)); put(x + w / 2 - 1, y + 12, 3, h - 12, WALL.light, z); for (let j = 40; j < h; j += 24) put(x + 2, y + j, w - 4, 2, WALL.light, z); }
  put(0, 156, 212, 7, WALL.light, z); put(0, 156, 212, 1, WALL.lip, z); put(0, 163, 212, 2, WALL.dark, z);
  // Buttresses, stepped, the last of them broken short.
  for (const [x, w, top] of [[108, 24, 0], [208, 28, 40]]) {
    put(x, top, w, F - top, WALL.light, 0.33); put(x, top, 3, F - top, WALL.lip, 0.33); put(x + w - 6, top, 6, F - top, WALL.dark, 0.33);
    for (const y of [96, 188]) if (y > top) { put(x - 4, y, w + 8, 5, WALL.light, 0.33); put(x - 4, y, w + 8, 1, WALL.lip, 0.33); put(x - 2, y + 5, w + 4, 2, WALL.dark, 0.33); }
    put(x - 5, F - 22, w + 10, 22, WALL.base, 0.33); put(x - 5, F - 22, w + 10, 2, WALL.lip, 0.33);
  }
  for (let x = 208; x < 236; x += 4) put(x, 40 - hash(x, 43) * 14, 4, 15, WALL.light, 0.33);
  // The way out: a pointed door, standing open on candlelight.
  archSpans(54, 84).forEach((s, j) => s && put(145 + s[0], F - 84 + j, s[1] - s[0], 1, j < 2 ? WALL.lip : WALL.light, 0.32));
  archSpans(46, 80).forEach((s, j) => s && put(149 + s[0], F - 80 + j, s[1] - s[0], 1, WALL.dark, 0.32));
  archSpans(36, 72).forEach((s, j) => s && put(154 + s[0], F - 72 + j, s[1] - s[0], 1, mix([0.24, 0.12, 0.08], [0.92, 0.55, 0.24], (j / 72) ** 1.4), 0.31, 0.25 + 0.4 * j / 72));
  put(154, F - 62, 9, 62, [0.25, 0.15, 0.13], 0.3); put(162, F - 62, 1, 62, [0.42, 0.26, 0.19], 0.3); for (const y of [50, 26]) put(154, F - y, 9, 2, WALL.dark, 0.3);
  // Fallen blocks at the corner, and ivy up it.
  for (let i = 0; i < 16; i++) { const x = 234 + hash(i, 44) * 34 * (1 - (i % 4) / 5), y = F - 5 - (i % 4) * 7, w = 9 + hash(i, 45) * 9; put(x, y, w, 7, WALL.base, 0.3); put(x, y, w, 1, WALL.lip, 0.3); put(x + w - 2, y + 1, 2, 6, WALL.dark, 0.3); }
  for (let i = 0; i < 60; i++) { const x = 196 + hash(i, 46) * 42, y = F - 10 - hash(i, 47) ** 1.5 * 170; put(x, y, 4, 3, LEAF[Math.floor(hash(i, 48) * 2)], 0.29); put(x + 2, y + 2, 1, 5, LEAF[0], 0.29); }
}
// What the Church left along the road: broken arches standing on their own piers, grown over.
function ruin(put, x, n, seed) {
  for (let k = 0; k <= n; k++) {
    const px = x + k * 58, h = 60 + hash(seed, k) * 46; put(px, F - h, 13, h, STONE[1], 0.42); put(px, F - h, 2, h, STONE[2], 0.42); put(px + 9, F - h, 4, h, STONE[0], 0.42); put(px - 3, F - 6, 19, 6, STONE[1], 0.42); put(px - 3, F - 6, 19, 1, STONE[2], 0.42);
    for (let y = F - h + 9; y < F - 6; y += 11) put(px, y, 13, 1, STONE[0], 0.42);
    for (let i = 0; i < 18; i++) { const y = F - hash(seed, k, i) * h; put(px - 2 + hash(i, k, seed) * 13, y, 4, 3, LEAF[i % 3 === 0 ? 1 : 0], 0.41); }
  }
  for (let k = 0; k < n; k++) { // the springing of each arch, whole only once
    const a = x + k * 58 + 13, w = 45, whole = k === 0, top = F - 92; for (let i = 0; i < w; i++) { const u = i / w * 2 - 1, y = top + 34 * (1 - Math.sqrt(1 - u * u)); if (!whole && i > 9 && i < w - 6) continue; put(a + i, y, 1, 9, STONE[1], 0.42); put(a + i, y, 1, 2, STONE[2], 0.42); }
    if (whole) { put(x, top - 8, 71, 9, STONE[1], 0.42); put(x, top - 8, 71, 1, STONE[2], 0.42); for (const c of [0, 71 - 13]) put(x + c, top, 13, 60, STONE[1], 0.42); for (let i = 0; i < 12; i++) for (let j = 0; j < 5 + hash(seed, i, 9) * 22; j += 3) put(x + i * 6 + Math.sin(j / 4) * 1.5, top + j - 6, 2, 3, LEAF[(i + j) % 2], 0.41); }
  }
}
function ground(put) {
  const W = ROAD.width, z = 0.2;
  // The verge behind, the road's flat top, its courses, then the grass this side of it.
  tufts(put, 262, W, F, 51, 0.3, 9);
  put(0, F, W, 72, STONE[0], z); put(0, F, W, 2, STONE[2], z); put(0, F + 2, W, 12, STONE[1], z); put(0, F + 14, W, 2, [0.10, 0.10, 0.15], z);
  for (let x = 0, i = 0; x < W; i++) { const w = 18 + Math.round(hash(i, 52) * 22); put(x, F + 2, 1, 12, STONE[0], z); if (hash(i, 53) > 0.6) put(x + 2, F + 4, w - 3, 8, mix(STONE[1], STONE[2], 0.22), z); x += w; }
  for (let r = 0; r < 3; r++) for (let x = (r % 2) * 13; x < W; x += 30 + Math.round(hash(r, x, 54) * 14)) { put(x, F + 17 + r * 8, 24, 6, [0.145, 0.14, 0.205], z); put(x, F + 17 + r * 8, 24, 1, STONE[1], z); }
  for (let x = 270; x < W; x += 6) if (hash(x, 55) > 0.72) tufts(put, x, x + 8, F + 1, 56, 0.19, 3);
  for (let i = 0; i < 7; i++) { const x = STONES[i], h = 21 + (i === 3 ? 7 : hash(i, 57) * 5); put(x - 5, F - h + 2, 10, h - 2, STONE[1], 0.28); put(x - 3, F - h, 6, 2, STONE[2], 0.28); put(x - 5, F - h + 2, 1, h - 2, STONE[2], 0.28); put(x + 3, F - h + 3, 2, h - 3, STONE[0], 0.28); put(x - 1, F - h + 6, 2, 8, STONE[0], 0.28); put(x - 3, F - h + 8, 6, 2, STONE[0], 0.28); tufts(put, x - 10, x + 10, F, 58 + i, 0.26, 5); }
}

// ---- The scene ---------------------------------------------------------------------------------
export function paintOutside({ batch, rect: world, game, paintPlayer }) {
  const { tick, camera, room, player } = game, camX = Math.round(camera.x), open = clamp(camX / (ROAD.width - 640)), rect = (x, y, w, h, c, m) => world(x, y, w, h, c, m);
  const at = f => (x, y, w, h, c, z, e = 0) => rect(x + Math.round(camX * (1 - f)), y, w, h, c, { z, e: e + far(z) });
  // The sky, paler and warmer as the light opens.
  const low = mix(SKY[1], [0.92, 0.86, 0.78], open * 0.5), high = mix(SKY[0], [0.60, 0.58, 0.68], open * 0.6);
  rect(camX, 0, 640, 262, low, { z: 0.9, e: far(0.9) });
  layer(rect, `sky${Math.round(open * 8)}`, 0.04, camX, put => sky(put, Math.round(open * 8) / 8));
  // Ridge behind ridge, each paler than the one before it, down to the river.
  layer(rect, "far", 0.07, camX, put => hillside(put, LINES.far, -20, 760, 232, [0.60, 0.60, 0.70], { mist: 0.85, from: 0.42, z: 0.8, seed: 71, lit: 0.10 }));
  layer(rect, "high", 0.11, camX, put => hillside(put, LINES.high, -20, 826, 240, [0.47, 0.52, 0.59], { mist: 0.85, from: 0.24, z: 0.78, seed: 72, lit: 0.16, wood: 260 }));
  layer(rect, "mid", 0.16, camX, put => hillside(put, LINES.mid, -20, 910, 256, [0.38, 0.47, 0.46], { mist: 0.8, from: 0.12, z: 0.75, seed: 73, lit: 0.2, wood: 420 }));
  layer(rect, "floor", 0.22, camX, put => hillside(put, LINES.floor, -20, 1010, 291, [0.38, 0.50, 0.40], { mist: 0.25, from: 0.42, z: 0.7, seed: 74, lit: 0.2, wood: 150 }));
  river(at(0.22), camX, tick, open);
  layer(rect, "slope", 0.3, camX, put => { hillside(put, LINES.slope, -20, 1140, 292, [0.33, 0.46, 0.35], { mist: 0.5, from: 0.12, z: 0.64, seed: 75, lit: 0.22, wood: 420 }); aqueduct(put, 0.62); });
  spills(at(0.3), tick);
  layer(rect, "near", 0.42, camX, put => { hillside(put, LINES.near, -20, 1330, 300, [0.27, 0.40, 0.27], { mist: 0.42, from: 0, z: 0.55, seed: 76, lit: 0.24, wood: 240 }); villages(put, 0.53); });
  smoke(at(0.42), tick);
  // A low bank of mist between the valley and the road.
  for (let i = 0; i < 22; i++) { // in soft heaps, wide below and narrow above
    const w = 70 + hash(i, 97) * 110, x = ((hash(i, 98) * 960 + tick * (0.05 + hash(i, 99) * 0.07) - camX * 0.5) % 960 + 960) % 960 - 180, y = 262 + hash(i, 96) * 20, k = 0.18 + hash(i, 95) * 0.2;
    for (let j = 0; j < 4; j++) rect(Math.round(camX + x + w * (3 - j) * 0.13), Math.round(y + j * 2), Math.round(w * (1 - (3 - j) * 0.26)), 2, mix([0.33, 0.45, 0.35], MIST, k + j * 0.05), { z: 0.5, e: far(0.5) });
  }
  layer(rect, "bank", 0.78, camX, put => { hills(put, -10, 1900, x => 278 - 6 * Math.sin(x / 60) - 3 * Math.sin(x / 19), 296, GRASS[1], 0, 0.45, 76, { trees: 18 }); });
  layer(rect, "road", 1, camX, put => {
    ruin(put, 604, 2, 81); ruin(put, 1318, 1, 83); tree(put, 336, F, 62, 1.3); tree(put, 1020, F, 74, 2.7); tree(put, 1536, F, 58, 4.1); tree(put, 2060, F, 78, 5.6);
    church(put); ground(put);
  });
  // Standing water: the sky in it, the rain on it.
  for (const [x, w] of PUDDLES) for (let j = 0; j < 4; j++) { const s = [3, 0, 2, 9][j]; rect(x + s, F + 1 + j * 2, w - s * 2, 2, mix(mix(high, low, 0.8), GOLD, 0.25 * open), { z: 0.19, e: 0.02 }); if (j < 3) rect(x + s + ((tick >> 4) + j * 17) % Math.max(1, w - 18), F + 1 + j * 2, 9, 1, [0.92, 0.92, 0.95], { z: 0.19 }); }
  for (const [i, x] of STONES.entries()) { const f = 0.7 + 0.3 * hash(i, tick >> 3); rect(x - 1, F - 4, 3, 4, [0.86, 0.82, 0.76], { z: 0.25, e: 0.2 }); rect(x, F - 7, 1, 3, [1.0, 0.72, 0.34], { z: 0.25, e: 0.9 * f }); }

  batch.layer(0.15, 0);
  for (const n of room.npcs ?? []) drawNpc(rect, n, { tick, player });
  paintPlayer();
  // Rain, in two depths, thinning toward the light, and its splashes on the road.
  const wet = 1 - 0.72 * open;
  for (let i = 0; i < 150 * wet; i++) {
    const near = i % 3 === 0, v = near ? 8.5 : 5.5, n = Math.floor((tick * v + hash(i, 91) * 400) / 400), y = (tick * v + hash(i, 91) * 400) % 400 - 30, x = ((hash(i, 92, n % 97) * 700 - y * 0.08 - camX * (near ? 1 : 0.5)) % 680 + 680) % 680 - 20;
    if (y < F + 6) rect(Math.round(camX + x), Math.round(y), 1, near ? 11 : 7, near ? RAIN : mix(RAIN, MIST, 0.45), { z: near ? 0.1 : 0.12, e: 0.02 });
  }
  for (let i = 0; i < 46 * wet; i++) { const t = (tick + i * 11) % 18, x = camX + hash(i, 93, Math.floor((tick + i * 11) / 18) % 211) * 640; if (t < 7 && x > 236) { rect(Math.round(x - t * 0.6), F - 1 - (t < 4 ? t : 7 - t) * 0.6, 1, 1, RAIN, { z: 0.1 }); rect(Math.round(x + t * 0.6), F - 1 - (t < 4 ? t : 7 - t) * 0.6, 1, 1, RAIN, { z: 0.1 }); } }
  layer(rect, "grass", 1.18, camX, put => { put(-10, 344, 2600, 16, [0.07, 0.11, 0.085], 0.02); tufts(put, -10, 2590, 346, 95, 0.02, 24, [[0.07, 0.11, 0.085], [0.10, 0.16, 0.11], [0.15, 0.23, 0.14]]); });

  const sway = 0.92 + 0.08 * hash(tick >> 3, 7), lights = [{ x: 172 - camX, y: F - 30, radius: 130, color: [1.0, 0.62, 0.30], intensity: 1.5 * sway, shadow: false }];
  for (const x of [STONES[1], STONES[3], STONES[5]]) lights.push({ x: x - camX, y: F - 10, radius: 54, color: [1.0, 0.72, 0.40], intensity: 0.55, shadow: false });
  lights.push(heroLight(player, camX));
  const day = 0.92 + 0.14 * open;
  return { lights: lights.filter(l => l.x > -l.radius && l.x < 640 + l.radius), ambient: [day, day * 0.99, day * (1.05 - 0.07 * open)], fogTop: low, fogBottom: low, fogCentre: low, fogFocus: [0.8, 0.2], fogStrength: 0, shaft: [0.6, 0.8, 30, 0], mist: 0, bloom: 0.5, bloomThreshold: 0.96, time: tick / 60 };
}
