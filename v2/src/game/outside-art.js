// Outside, in the rain (Milestone 5.10), drawn in code against refs/locked/outside-rain.png: the Church's dark flank and
// its lit door, a flat road seen side-on, and a wide valley going back in haze: green hills, two villages, a broken
// aqueduct with water still falling from it, a river. The light opens as the Vessel nears the road's end, and the rain thins.
import { archSpans, hash } from "./materials.js";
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

function house(put, x, y, w, h, z, mist, seed) {
  const wall = mix([0.66, 0.62, 0.62], MIST, mist), shade = mix([0.46, 0.43, 0.47], MIST, mist), roof = mix([0.47, 0.26, 0.27], MIST, mist), ridge = mix([0.62, 0.38, 0.36], MIST, mist);
  put(x, y - h, w, h, wall, z); put(x + w * 0.7, y - h, w * 0.3, h, shade, z);
  for (let j = 0; j < h * 0.8; j++) { const k = j / (h * 0.8); put(x - 2 + (w * 0.5) * (1 - k) * 0.6, y - h - h * 0.8 + j, (w + 4) - w * 0.6 * (1 - k), 1, j < 1 ? ridge : roof, z); }
  put(x + 2 + hash(seed, 1) * w * 0.4, y - h * 0.65, 2, 2, [1.0, 0.80, 0.46], z, 0.35); put(x + w * 0.72, y - h * 0.6, 2, 2, [1.0, 0.80, 0.46], z, 0.35);
  put(x + w * 0.6, y - h * 1.9, 3, h * 0.5, shade, z);
}
// The old aqueduct across the valley, broken in two places, grown over.
function aqueduct(put, x0, x1, deck, z) {
  const body = mix([0.33, 0.33, 0.42], MIST, 0.36), dark = mix([0.20, 0.20, 0.29], MIST, 0.34), lit = mix([0.56, 0.55, 0.62], MIST, 0.35), ivy = [mix([0.24, 0.37, 0.24], MIST, 0.24), mix([0.38, 0.52, 0.32], MIST, 0.24)];
  const bay = 44, gone = new Set([3, 8]);
  for (let k = 0, x = x0; x < x1; x += bay, k++) {
    const broken = gone.has(k), foot = deck + 62 + Math.round(hash(k, 31) * 6);
    if (!broken) {
      put(x, deck, bay, 9, body, z); put(x, deck, bay, 2, lit, z); put(x, deck + 9, bay, 1, dark, z);
      const spans = archSpans(bay - 9, 26); spans.forEach((s, j) => { const a = s ? s[0] : (bay - 9) / 2, b = s ? s[1] : (bay - 9) / 2; put(x + 9, deck + 10 + j, a, 1, body, z); put(x + 9 + b, deck + 10 + j, bay - 9 - b, 1, dark, z); });
    } else for (let j = 0; j < 14; j++) { const a = Math.round((14 - j) * 0.8 * hash(k, j >> 1, 33)) + 3; put(x + 9, deck + 2 + j, a, 1, body, z); put(x + bay - a, deck + 4 + j, a, 1, body, z); }
    put(x, deck + (broken ? 2 : 0), 9, foot - deck, body, z); put(x + 6, deck + 10, 3, foot - deck - 10, dark, z); put(x - 1, deck + 10, 11, 2, lit, z); put(x - 2, foot - 5, 13, 5, body, z);
    for (let i = 0; i < 7; i++) { const vx = x + hash(k, i, 35) * bay, n = 4 + hash(k, i, 36) * (broken ? 26 : 17); if (broken && vx > x + 10 && vx < x + bay - 10) continue; put(vx - 2, deck - 2, 6, 3, ivy[1], z); for (let j = 0; j < n; j += 2) put(vx + Math.round(Math.sin(j / 3 + i)), deck + j, 2, 2, ivy[(j >> 1) % 2], z); }
  }
}

// ---- The road's own ground ---------------------------------------------------------------------
function tree(put, x, feet, h, seed, z = 0.4) {
  for (let j = 0; j < h; j++) { const u = j / h, w = 6 - u * 3 + (u < 0.1 ? 4 * (0.1 - u) * 10 : 0), cx = x + Math.sin(u * 3.4 + seed) * 5; put(cx - w / 2, feet - j, w, 1, BARK[0], z); put(cx - w / 2, feet - j, 1, 1, BARK[1], z); }
  const tips = [[-21, -h + 10, 13], [25, -h + 12, 12], [13, -h - 4, 15], [-9, -h - 8, 16], [3, -h + 8, 15], [6, -h - 17, 11]];
  for (const [dx, dy] of tips.slice(0, 3)) for (let k = 0; k < 24; k++) { const u = k / 24; put(x + dx * u + Math.sin(2.1 + seed) * 5 * (1 - u), feet - h * 0.55 + (dy + h * 0.55) * u, 3 - u * 2, 2, BARK[0], z); }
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
  for (let i = 0; i < 26; i++) rect(camX, i * 10, 640, 10, mix(high, low, (i / 25) ** 0.8), { z: 0.9, e: far(0.9) });
  // The break in the cloud, over the far end of the valley, and the light through it.
  const sun = at(0.04), sx = 486, sy = 70, big = 0.75 + 0.55 * open;
  for (let i = 0; i < 6; i++) { // beams, one strip each, fading as they go down
    const slope = -1.15 + i * 0.34, w = 9 + (i * 7) % 11, k0 = (0.24 + 0.36 * open) * (0.6 + 0.4 * hash(i, 60));
    for (let y = sy; y < 196; y += 2) { const u = (y - sy) / 126, k = Math.round(k0 * (1 - u) * 14) / 14; if (k > 0.02) sun(Math.round(sx - 40 + i * 16 + slope * (y - sy)), y, Math.round(w * (1 + u)), 2, mix(mix(high, low, (y / 250) ** 0.8), GOLD, k), 0.89); }
  }
  for (const [W, H, k] of [[118, 25, 0.3], [88, 18, 0.55], [56, 12, 0.8], [30, 7, 1]]) for (let j = -H; j <= H; j += 2) {
    const v = j / H, a = W * big * Math.sqrt(Math.max(0, 1 - v * v)) * (0.72 + hash(Math.round(j / 2), W, 61) * 0.4), lean = j * 1.6 + (hash(Math.round(j / 2), W, 59) - 0.5) * 22;
    sun(Math.round(sx - a + lean), Math.round(sy + j * big), Math.round(a * 2), 3, mix(low, GOLD, k * (0.5 + 0.5 * open)), 0.88);
  }
  for (let i = 0; i < 26; i++) { // cloud, in long torn shelves
    const w = 60 + hash(i, 62) * 150, y = 8 + hash(i, 63) * 112, near = 1 - clamp(Math.abs(y - sy) / 60), f = 0.03 + hash(i, 64) * 0.03, x = ((hash(i, 65) * 900 + tick * (0.02 + hash(i, 66) * 0.03) - camX * f) % 900 + 900) % 900 - 160, sunny = clamp(1 - Math.abs(x + w / 2 - sx) / 190) * near, c = mix(mix(high, low, y / 200), [0.42, 0.41, 0.54], 0.34 * (1 - open * 0.5));
    if (sunny > 0.86) continue;
    for (let j = 0; j < 4; j++) { const s = (3 - j) * (6 + hash(i, j, 67) * 12); rect(Math.round(camX + x + s), Math.round(y + j * 3), Math.max(4, Math.round(w - s * 1.5)), 3, j === 0 && sunny > 0.1 ? mix(c, GOLD, sunny) : c, { z: 0.87, e: far(0.87) }); }
  }
  layer(rect, "far", 0.07, camX, put => { hills(put, -10, 780, wave(168, 42, 74, 1.2), 262, [0.60, 0.61, 0.70], 0.7, 0.8, 71); });
  layer(rect, "mid", 0.14, camX, put => { hills(put, -10, 880, x => Math.min(wave(186, 58, 92, 4.4)(x), 230) + 34 * Math.exp(-(((x - 560) / 90) ** 2)), 268, [0.47, 0.55, 0.56], 0.7, 0.75, 72, { trees: 26 }); });
  // The valley floor and its river, winding away to the light.
  layer(rect, "floor", 0.22, camX, put => { hills(put, -10, 1010, wave(214, 12, 130, 2.0), 290, [0.41, 0.53, 0.43], 0.45, 0.7, 73, { trees: 30 }); });
  const river = at(0.22);
  for (let y = 216; y < 286; y += 2) {
    const u = (y - 206) / 80, cx = 560 + Math.sin(u * 6.2 + 0.6) * (14 + 40 * u) - 40 * u, w = 4 + 84 * u * u + 14 * u;
    river(Math.round(cx - w / 2), y, Math.round(w), 2, mix(WATER, GOLD, 0.3 * open * (1 - u)), 0.68, 0.05); river(Math.round(cx - w / 2), y, 2, 2, [0.50, 0.56, 0.58], 0.68);
    for (let k = 0; k < 1 + u * 3; k++) { const g = (hash(y, k, 74) * w + tick * (0.05 + 0.1 * u)) % w; river(Math.round(cx - w / 2 + g), y, 3 + Math.round(u * 6), 1, [0.92, 0.93, 0.95], 0.67, 0.1); }
  }
  const deck = 196;
  layer(rect, "aqueduct", 0.3, camX, put => aqueduct(put, 300, 916, deck, 0.62));
  const spill = at(0.3); // water still runs in it, and falls where it is broken
  for (const [x, w] of [[300 + 3 * 44 + 11, 7], [300 + 8 * 44 + 10, 9]]) {
    for (let y = deck + 4; y < 262; y += 3) { const u = (y - deck) / 66, d = Math.round(Math.sin((y - tick * 2.4) / 9) * 1.2); spill(x + d - Math.round(u * 2), y, Math.round(w + u * 5), 3, hash(Math.floor((y - tick * 2.4) / 3), x) > 0.5 ? [0.88, 0.90, 0.95] : WATER, 0.61, 0.08); }
    for (let i = 0; i < 9; i++) { const u = ((tick + i * 7) % 50) / 50; spill(Math.round(x - 10 + hash(i, x) * 28), Math.round(262 - u * 12), 6, 2, mix([0.88, 0.90, 0.95], MIST, u), 0.6); }
  }
  // The near slopes, with the two villages and their smoke.
  layer(rect, "near", 0.42, camX, put => {
    hills(put, -10, 1330, x => 274 - 38 * Math.exp(-(((x - 520) / 110) ** 2)) - 44 * Math.exp(-(((x - 1010) / 130) ** 2)) - 34 * Math.exp(-(((x - 150) / 150) ** 2)) - 3 * Math.sin(x / 21), 300, [0.31, 0.44, 0.31], 0.4, 0.55, 75, { trees: 34 });
    for (const [x, y, w, h] of [[474, 238, 18, 11], [500, 234, 24, 14], [532, 236, 17, 11], [553, 241, 20, 10], [960, 236, 20, 12], [986, 232, 17, 15], [1008, 231, 26, 14], [1042, 235, 18, 11], [1064, 240, 22, 10]]) house(put, x, y, w, h, 0.53, 0.16, x);
    put(990, 196, 7, 34, [0.55, 0.52, 0.56], 0.53); for (let j = 0; j < 13; j++) put(993.5 - j * 0.45, 183 + j, j * 0.9 + 1, 1, [0.44, 0.27, 0.30], 0.53);
  });
  const smoke = at(0.42);
  for (const x of [514, 1024, 1076]) for (let i = 0; i < 12; i++) { const u = ((tick * 0.35 + i * 13) % 156) / 156; if (u < 0.75) smoke(Math.round(x + u * u * 34 + Math.sin(u * 9 + x) * 2), Math.round(214 - u * 44), 2 + Math.round(u * 5), 4, mix([0.72, 0.72, 0.77], [0.60, 0.62, 0.67], u), 0.52); }
  // A low bank of mist between the valley and the road.
  for (let i = 0; i < 16; i++) { const x = ((i * 74 + tick * 0.12 - camX * 0.55) % 900 + 900) % 900 - 130, y = 262 + (i % 4) * 5; rect(Math.round(camX + x), y, 150, 3, mix([0.42, 0.49, 0.48], MIST, 0.45), { z: 0.5, e: far(0.5) }); }
  layer(rect, "bank", 0.78, camX, put => { hills(put, -10, 1900, x => 278 - 6 * Math.sin(x / 60) - 3 * Math.sin(x / 19), 296, GRASS[1], 0, 0.45, 76, { trees: 18 }); });
  layer(rect, "road", 1, camX, put => {
    ruin(put, 604, 2, 81); ruin(put, 1318, 1, 83); tree(put, 336, F, 62, 1.3); tree(put, 1020, F, 74, 2.7); tree(put, 1536, F, 58, 4.1); tree(put, 2060, F, 78, 5.6);
    church(put); ground(put);
  });
  // Standing water: the sky in it, the rain on it.
  for (const [x, w] of PUDDLES) for (let j = 0; j < 4; j++) { const s = [3, 0, 2, 9][j]; rect(x + s, F + 1 + j * 2, w - s * 2, 2, mix(mix(high, low, 0.8), GOLD, 0.25 * open), { z: 0.19, e: 0.02 }); if (j < 3) rect(x + s + ((tick >> 4) + j * 17) % Math.max(1, w - 18), F + 1 + j * 2, 9, 1, [0.92, 0.92, 0.95], { z: 0.19 }); }
  for (const [i, x] of STONES.entries()) { const f = 0.7 + 0.3 * hash(i, tick >> 3); rect(x - 1, F - 4, 3, 4, [0.86, 0.82, 0.76], { z: 0.25, e: 0.2 }); rect(x, F - 7, 1, 3, [1.0, 0.72, 0.34], { z: 0.25, e: 0.9 * f }); }

  batch.layer(0.15, 0);
  for (const n of [...room.npcs ?? []]) drawNpc(rect, { ...n, feet: n.feet - (n.going && Math.floor(n.step / 6) % 2 ? 1 : 0) }, { tick, player });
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
