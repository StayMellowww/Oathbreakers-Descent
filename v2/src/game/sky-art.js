// The sky over the Church (Milestone 5.9c), drawn in code against refs/locked/finale-night.png and finale-dawn.png:
// a sea of cloud, the drowned city far down in it, and leaning towers standing up out of it, overgrown, with water
// still falling from them. The same sky turns from night at the foot of the Ascent to dawn over his last two stones;
// over his stages it counts his phases. Nothing here is footing: no level lit edge, and every depth is hazed.
import { heroLight } from "./armory.js";
import { archSpans, hash } from "./materials.js";

const mix = (a, b, t) => a.map((v, i) => v + (b[i] - v) * t), clamp = v => Math.max(0, Math.min(1, v)), TAU = Math.PI * 2;
const K = (hi, lo, star, moon, sun) => ({ hi, lo, star, moon, sun });
const NIGHT = K([0.12, 0.10, 0.23], [0.34, 0.27, 0.50], 1, 1, 0), LATE = K([0.19, 0.15, 0.33], [0.47, 0.36, 0.58], 0.8, 0.9, 0);
const PHASES = [K([0.17, 0.13, 0.31], [0.42, 0.32, 0.56], 0.9, 1, 0), K([0.10, 0.15, 0.32], [0.29, 0.38, 0.58], 0.8, 0.8, 0), K([0.27, 0.18, 0.34], [0.64, 0.42, 0.50], 0.3, 0.3, 0.15),
  K([0.20, 0.18, 0.28], [0.46, 0.38, 0.47], 0.15, 0, 0.1), K([0.33, 0.29, 0.44], [0.70, 0.57, 0.62], 0, 0, 0.45), K([0.53, 0.45, 0.60], [0.97, 0.83, 0.65], 0, 0, 1)];
const blend = (a, b, t) => ({ hi: mix(a.hi, b.hi, t), lo: mix(a.lo, b.lo, t), star: a.star + (b.star - a.star) * t, moon: a.moon + (b.moon - a.moon) * t, sun: a.sun + (b.sun - a.sun) * t });

// The hour now. A new phase does not switch the sky: it turns over a second and a half.
let turning = { room: null };
function hour(game) {
  const { room, camera, tick } = game, him = room.actors?.find(a => a.kind === "nehushtar");
  if (!him) return blend(NIGHT, LATE, clamp(1 - camera.y / Math.max(1, room.height - 360)));
  const to = PHASES[Math.min(him.phase || 1, 6) - 1];
  if (turning.room !== room || tick < turning.tick || tick - turning.tick > 30) turning = { room, now: to, tick, to, from: to, at: -99 };
  if (turning.to !== to) Object.assign(turning, { from: turning.now, to, at: tick });
  const t = clamp((tick - turning.at) / 90); turning.now = blend(turning.from, to, t * t * (3 - 2 * t)); turning.tick = tick;
  return turning.now;
}

// ---- Layers -----------------------------------------------------------------------------------
// Each is built once as rectangles with a tone's number, and shown with that hour's colours.
const T = { dark: 0, shade: 1, body: 2, light: 3, rim: 4, leaf: 5, sprig: 6 };
const kept = new Map();
function built(key, make) {
  let items = kept.get(key);
  if (!items) {
    items = []; let last = null;
    make((x, y, w, h, c) => {
      x = Math.round(x); y = Math.round(y); w = Math.round(w); h = Math.round(h); if (w < 1 || h < 1) return;
      if (last && last.c === c && last.x === x && last.w === w && last.y + last.h === y) { last.h += h; return; }
      items.push(last = { x, y, w, h, c });
    });
    kept.set(key, items);
  }
  return items;
}

// A bank of cloud `span` px long that joins its own end: round puffs, the far ones first, each lit from the upper left.
function bank(put, span, seed, { count, low, high, rise, swell }) {
  const puffs = Array.from({ length: count }, (_, i) => {
    const x = (i + hash(seed, i, 1) * 0.9) / count * span, r = low + hash(seed, i, 2) ** 1.4 * (high - low);
    return { x, r, y: hash(seed, i, 3) * rise - Math.max(0, Math.sin(x / span * TAU * 2 + seed) + 0.3 * Math.sin(x / span * TAU * 5 + seed)) * swell };
  }).sort((a, b) => a.y - a.r * 0.4 - (b.y - b.r * 0.4));
  for (const p of puffs) for (const cx of [p.x, p.x - span, p.x + span]) {
    if (cx + p.r * 1.4 < 0 || cx - p.r * 1.4 > span) continue;
    const { r, y } = p, step = r > 22 ? 3 : 2, k = 1.35;   // wider than tall
    for (let j = -r; j < r * 0.75; j += step) {
      const a = Math.sqrt(r * r - j * j) * k, u = j + r * 0.52, in1 = r * r - u * u, wob = (hash(seed, Math.round(cx + j), 5) - 0.5) * 3;
      const lit = in1 <= 0 ? a * 2 : Math.max(0, r * 0.62 - Math.sqrt(in1) * k + a) + wob;
      put(cx - a, y + j, a * 2, step, j > r * 0.35 ? T.shade : T.body);
      if (lit > 1) put(cx - a, y + j, Math.min(a * 2, lit), step, T.light);
      if (j < -r * 0.45) put(cx - a + 1, y + j, Math.min(a * 2 - 1, j < -r * 0.86 ? a * 1.5 : lit * 0.45), step, T.rim);
    }
  }
}

function ivy(put, x, y, n, seed, reach = 26) {
  for (let i = 0; i < n; i++) {
    const X = x + (hash(seed, i, 11) - 0.5) * 18, Y = y + (hash(seed, i, 12) - 0.5) * 14; put(X - 3, Y, 7, 3, i % 3 ? T.leaf : T.sprig); put(X - 1, Y - 2, 4, 2, T.sprig);
    if (hash(seed, i, 13) > 0.55) { const L = 5 + hash(seed, i, 14) * reach; for (let j = 0; j < L; j += 2) put(X + Math.sin(j / 5 + i) * 1.4, Y + 3 + j, j > L * 0.6 ? 1 : 2, 2, T.leaf); }
  }
}

// A leaning tower: `x` its middle at `base`, `lean` px sideways for each px up. Broken at the head, or still spired.
function tower(put, x, base, w, h, lean, seed, { spire = false, falls = null } = {}) {
  const at = up => x + up * lean, bay = Math.round(w * 1.35), half = w / 2;
  for (let up = 0; up < h; up += 2) {
    const left = at(up) - half, jag = spire ? 0 : Math.max(0, up - h + 26), a = jag * hash(seed, up >> 3, 21) * 0.9, b = jag * hash(seed, up >> 3, 22) * (w / 26), W = w - a - b; if (W < 3) continue;
    put(left + a, base - up, W, 2, T.body); put(left + a + W * 0.66, base - up, W * 0.34, 2, T.shade); put(left + a, base - up, 2, 2, T.light);
    if (hash(seed, up >> 2, 23) > 0.72) put(left + a + 3 + hash(seed, up >> 2, 24) * (W - 12), base - up, 7, 1, T.shade); // worn joints
  }
  // Buttress strips at both corners, and pairs of lancets between them, a storey at a time.
  for (let up = 8; up < h - 14; up += 2) { const X = at(up); put(X - half - 3, base - up, 4, 2, T.body); put(X - half - 3, base - up, 1, 2, T.light); put(X + half - 1, base - up, 4, 2, T.dark); }
  for (let s = 0, up = 14; up + bay < h - 12; up += bay, s++) {
    const n = 2, ow = Math.floor((w - 10) / n) - 4, spans = archSpans(ow, bay - 12);
    for (let q = 0; q < n; q++) spans.forEach((r, j) => { if (!r) return; const u = up + bay - 8 - j, X = at(u) - half + 7 + q * (ow + 4); put(X + r[0], base - u, r[1] - r[0], 1, T.dark); if (r[1] - r[0] > 5) put(X + ow / 2 - 0.5, base - u, 1, 1, j % 17 === 9 || j > 6 ? T.body : T.dark); });
    for (let d = 0; d < 3; d++) { const X = at(up + d); put(X - half - 4, base - up - d, w + 8, 1, d === 2 ? T.body : T.shade); }
    if (hash(seed, s, 25) > 0.35) ivy(put, at(up) + (hash(seed, s, 26) > 0.5 ? half : -half), base - up, 9, seed * 7 + s, 34);
  }
  if (spire) {
    const X = at(h); for (let j = 0; j < w * 1.7; j += 2) { const a = half * (1 - j / (w * 1.7)), Y = base - h - j, c = X + j * lean; put(c - a, Y, a * 2, 2, T.body); put(c, Y, a, 2, T.shade); put(c - a, Y, 1, 2, T.light); if (j % 14 === 6) put(c - a - 2, Y, 3, 2, T.body); }
    for (const s of [-1, 1]) for (let j = 0; j < w * 0.6; j += 2) { const a = 3.5 * (1 - j / (w * 0.6)); put(X + s * half - a, base - h - j, a * 2, 2, s < 0 ? T.body : T.shade); }
  } else ivy(put, at(h - 18), base - h + 18, 12, seed + 90, 30);
  if (falls) falls.push({ x: at(h * 0.42) + (lean > 0 ? half : -half) + 1, y: base - h * 0.42 });
}
// One tall broken window, standing alone.
function frame(put, x, base, w, h, lean, seed) {
  const at = up => x + up * lean, inner = archSpans(w - 18, h - 16);
  for (let up = 0; up < h; up++) {
    const j = h - 12 - up, r = j >= 0 ? inner[Math.min(j, inner.length - 1)] : null, L = at(up) - w / 2, cut = Math.max(0, up - h + 12) * hash(seed, up >> 2, 31) * 2;
    if (!r) { put(L + cut, base - up, w - cut * 2, 1, T.body); continue; }
    put(L, base - up, 9 + r[0], 1, T.body); put(L, base - up, 2, 1, T.light); put(L + 9 + r[1], base - up, w - 9 - r[1], 1, T.shade);
    if (j < h * 0.42 && r[1] - r[0] > 8) { put(L + w / 2 - 1, base - up, 2, 1, T.shade); if (Math.abs(j - h * 0.2) < 1) put(L + 9 + r[0], base - up, r[1] - r[0], 1, T.shade); } // what is left of the tracery
  }
  ivy(put, at(h) - w / 3, base - h + 10, 12, seed, 40); ivy(put, at(h * 0.5) + w / 2 - 4, base - h * 0.5, 8, seed + 3, 30);
}
// A broken arcade joining two towers.
function arcade(put, x0, x1, base, drop, seed) {
  for (let x = x0, k = 0; x < x1; x += 26, k++) {
    if (hash(seed, k, 41) > 0.8) continue;
    const y = base + (x - x0) * drop; for (let j = 0; j < 90; j += 2) { put(x, y + j, 6, 2, T.body); put(x + 4, y + j, 2, 2, T.shade); }
    archSpans(20, 22).forEach((r, j) => { if (!r) { put(x + 6, y + j, 20, 1, T.body); return; } put(x + 6, y + j, r[0], 1, T.body); put(x + 6 + r[1], y + j, 20 - r[1], 1, T.shade); }); for (let i = 0; i < 26; i += 2) put(x + i, y - 5 + i * drop, 2, 6, T.body);
    if (hash(seed, k, 42) > 0.5) ivy(put, x + 8, y, 5, seed + k, 22);
  }
}
const FALLS = { mid: [], near: [] };
const RUINS = {
  far: put => { for (const [x, w, h, lean, s] of [[92, 16, 60, 0.14, 1], [236, 12, 42, -0.12, 0], [402, 13, 54, 0.1, 0], [560, 18, 70, -0.15, 1], [700, 14, 48, 0.12, 0], [815, 17, 66, -0.1, 1]]) tower(put, x, 40, w, h + 40, lean, x, { spire: Boolean(s) }); },
  mid: put => {
    tower(put, 70, 120, 34, 226, -0.17, 5, { falls: FALLS.mid }); arcade(put, 84, 176, 42, 0.12, 6); tower(put, 186, 120, 25, 172, -0.2, 7);
    tower(put, 508, 120, 30, 208, 0.16, 8, { spire: true, falls: FALLS.mid }); arcade(put, 528, 640, 52, -0.08, 9); tower(put, 640, 120, 38, 236, 0.13, 10);
    frame(put, 790, 120, 50, 170, -0.12, 11); tower(put, 900, 120, 28, 200, 0.18, 12, { falls: FALLS.mid });
  },
  // The nearest: tall enough to be climbed past.
  near: put => {
    tower(put, -4, 420, 62, 640, 0.10, 21, { falls: FALLS.near }); frame(put, 176, 420, 66, 330, -0.13, 22);
    tower(put, 636, 420, 58, 700, -0.11, 23, { spire: true, falls: FALLS.near }); tower(put, 905, 420, 54, 560, 0.14, 24, { falls: FALLS.near }); frame(put, 1080, 420, 72, 380, 0.1, 25);
  },
};
function city(put) { // far down, standing in the water
  for (let i = 0; i < 74; i++) {
    const x = i * 13 + hash(i, 51) * 9, block = 0.5 + 0.5 * Math.sin(i / 3.1 + 0.8), tall = i % 11 === 4; if (block < 0.22 && hash(i, 50) > 0.3) continue;
    const w = tall ? 14 : 5 + hash(i, 52) * 8, h = (tall ? 40 : 4) + (6 + hash(i, 53) ** 2 * 34) * block; put(x - w / 2, -h, w, h, i % 2 ? T.body : T.shade); put(x - w / 2, -h, 1, h, T.light);
    const point = tall ? 2.2 : 0.6 + hash(i, 55) * 1.3; for (let j = 0; j < w * point; j++) { const a = w / 2 * (1 - j / (w * point)); put(x - a, -h - j, Math.max(1, a * 2), 1, T.body); }
    if (hash(i, 54) > 0.6) put(x - 1, -h * 0.6, 2, 3, T.rim);
  }
}

// ---- The scene --------------------------------------------------------------------------------
export function paintOpenSky(batch, game) {
  const { camera, room } = game, S = hour(game), tick = game.reducedMotion ? 0 : game.tick, him = room.actors?.some(a => a.kind === "nehushtar");
  game.skyTone = S.lo;
  const camX = camera.x, tall = Math.max(0, room.height - 360), down = tall ? camera.y - tall : 0;   // px climbed, as a negative number
  const { hi, lo } = S, WARM = mix([0.80, 0.80, 0.98], [1.0, 0.95, 0.80], S.sun), GOLD = [1.0, 0.95, 0.76];
  // Depth takes light away in the lighting pass; the open air gives it back.
  const put = (x, y, w, h, c, z, e = 0) => { if (x < 640 && x + w > 0 && y < 360 && y + h > 0) batch.rect(Math.round(x), Math.round(y), Math.round(w), Math.round(h), c, { z, e: e + 0.35 * z }); };
  const at = y => mix(hi, lo, clamp(y / 250) ** 1.15);
  for (let i = 0; i < 45; i++) put(0, i * 8, 640, 8, at(i * 8), 0.9);

  // Stars, some of them breathing; the moon, only ever a glow behind thin cloud.
  if (S.star > 0.02) for (let i = 0; i < 90; i++) {
    const x = (hash(i, 61) * 700 - camX * 0.02 + 700) % 700 - 20, y = hash(i, 62) ** 1.4 * 190 - down * 0.02, k = S.star * (0.35 + 0.65 * hash(i, 63)) * (0.75 + 0.25 * Math.sin(tick / 40 + i)) * clamp(1.2 - y / 200), c = mix(at(y), [0.93, 0.92, 1.0], k);
    put(x, y, 1, 1, c, 0.89); if (i % 11 === 0) { const d = mix(at(y), [0.93, 0.92, 1.0], k * 0.45); put(x - 1, y, 3, 1, d, 0.89); put(x, y - 1, 1, 3, d, 0.89); put(x, y, 1, 1, c, 0.888, 0.3); }
  }
  const disc = (cx, cy, r, c, z, e = 0, flat = 1, cut = 999) => { for (let j = -r; j <= r; j += 2) { const a = Math.sqrt(Math.max(0, r * r - j * j)), y = cy + j * flat; if (a > 0 && y < cut) put(cx - a, y, a * 2, 2, typeof c === "function" ? c(y) : c, z, e); } };
  const mx = 452 - camX * 0.025, my = 74 - down * 0.03;
  if (S.moon > 0.02) for (const [r, k] of [[84, 0.03], [74, 0.055], [64, 0.08], [55, 0.11], [47, 0.15], [40, 0.19], [34, 0.24], [28, 0.31], [23, 0.4], [18, 0.52], [14, 0.62]]) disc(mx, my, r, y => mix(at(y), [0.88, 0.87, 0.98], k * S.moon), 0.885);
  // The sun, half out of the cloud, west of the middle, and what it throws up the sky.
  const horizon = 216 - down * 0.012, sx = 404 - camX * 0.025;
  if (S.sun > 0.02) {
    for (let i = 0; i < 9; i++) { const g = -2.75 + i * 0.29, wide = 0.05 + hash(i, 64) * 0.05; for (let y = horizon - 6; y > 6; y -= 4) { const d = (horizon - y) / Math.sin(-g), k = S.sun * 0.2 * clamp(1 - d / 330); if (k < 0.015) break; const w = d * wide; put(sx + Math.cos(g) * d - w, y, w * 2, 4, mix(at(y), GOLD, k), 0.884); } }
    for (const [r, k] of [[132, 0.05], [118, 0.10], [104, 0.15], [91, 0.21], [79, 0.28], [68, 0.36], [58, 0.47], [49, 0.62], [40, 0.95]]) disc(sx, horizon + 8, r, y => mix(at(y), GOLD, k * S.sun), 0.88, k > 0.9 ? 0.1 * S.sun : 0, 0.86, horizon + 26);
  }
  // Torn shelves of high cloud, heaped above and ragged below, warm underneath once there is a sun. Never a clean level edge.
  for (let i = 0; i < 17; i++) {
    const w = 80 + hash(i, 65) * 170, y = 26 + hash(i, 66) * 140 - down * 0.02, f = 0.03 + hash(i, 67) * 0.03, x = ((hash(i, 68) * 960 + tick * (0.012 + hash(i, 69) * 0.02) - camX * f) % 960 + 960) % 960 - 250;
    const body = mix(at(y), mix(hi, [0.10, 0.08, 0.18], 0.35), 0.30), warm = mix(body, S.sun > 0.1 ? [1.0, 0.78, 0.62] : lo, 0.12 + S.sun * 0.38), high = 7 + hash(i, 70) * 13;
    for (let u = 0; u < w; u += 4) {
      const t = u / w, e = Math.sin(Math.PI * t) ** 0.7, up = Math.round(high * e * (0.45 + 0.55 * Math.abs(Math.sin(u / 17 + i * 2.3))) * (0.75 + 0.5 * hash(i, u >> 4, 86))), lowEdge = Math.round((3 + 3 * hash(i, u >> 3, 71)) * e);
      if (up < 1) continue; put(x + u, y - up, 4, up + lowEdge, body, 0.87); if (lowEdge > 1) put(x + u, y + lowEdge - 2, 4, 2, warm, 0.869);
    }
  }

  // The sea of cloud, far to near, with what stands in it. Each depth is that much less hazed.
  const tones = (haze, green = 0.5) => { const air = mix(mix(at(230), WARM, 0.06), [0.80, 0.62, 0.68], S.sun * 0.5), c = (d, k = haze) => mix(d, air, k), sun = S.sun; return [c([0.07, 0.06, 0.12]), c([0.13, 0.115, 0.20]), c([0.21, 0.19, 0.30]), c(mix([0.36, 0.34, 0.50], [0.86, 0.62, 0.50], sun * 0.6)), c(mix([0.62, 0.56, 0.70], [1.0, 0.84, 0.6], sun)), c([0.13, 0.20, 0.17], haze * (1.3 - green)), c([0.25, 0.35, 0.24], haze * (1.3 - green))]; };
  const cloud = near => { const base = mix(hi, lo, 0.72 - near * 0.42), top = mix(mix(lo, WARM, 0.30 - near * 0.06), base, near * 0.32); return [null, mix(base, hi, 0.26 + near * 0.14), base, mix(base, top, 0.42), mix(base, top, 0.74)]; };
  const show = (items, dx, dy, tone, z) => { for (const q of items) { const x = q.x + dx, y = q.y + dy; if (x < 640 && x + q.w > 0 && y < 360 && y + q.h > 0) batch.rect(Math.round(x), Math.round(y), q.w, q.h, tone[q.c], { z, e: 0.35 * z }); } };
  const banks = (key, span, seed, opts, y, f, fy, drift, near, z) => {
    const items = built(key, p => bank(p, span, seed, opts)), t = cloud(near), dy = y - down * fy, x0 = -(((camX * f + tick * drift) % span) + span) % span;
    for (let x = x0; x < 640; x += span) show(items, Math.round(x), Math.round(dy), t, z);
    for (let i = 0; i < 5; i++) put(0, dy + opts.rise + i * 14, 640, i === 4 ? 360 : 14, mix(t[1], mix(hi, lo, 0.35), i / 5), z - 0.0005);
  };
  const stand = (key, base, f, fy, haze, z) => show(built(key, RUINS[key]), Math.round(-camX * f - (him ? 0 : 20)), Math.round(base - down * fy), tones(haze), z);
  // Water off a broken floor, falling into the cloud: it leans with nothing, and ends in its own mist.
  const falls = (list, base, f, fy, len, haze, z) => {
    const white = mix([0.86, 0.90, 1.0], at(230), haze), blue = mix([0.55, 0.62, 0.84], at(230), haze);
    for (const [i, q] of list.entries()) {
      const x = q.x - camX * f - (him ? 0 : 20), y = q.y + base - down * fy; if (x < -20 || x > 660) continue;
      for (let j = 0; j < len; j += 6) { const u = j / len, w = 6 + u * 4; put(x - w / 2, y + j, w, 6, mix(blue, at(230), 0.12 + u * u * 0.7), z, 0.03); }
      for (let n = 0; n < 9; n++) { // threads
        const long = 14 + hash(i, n, 73) * 26, j = (hash(i, n, 74) * (len + long) + tick * (1.7 + hash(i, n, 75) * 0.8)) % (len + long) - long, u = clamp((j + long / 2) / len), from = Math.max(0, j), to = Math.min(len, j + long);
        if (to > from) put(x - 3 + hash(i, n, 76) * 6 * (1 + u * 0.6), y + from, n % 3 ? 1 : 2, to - from, mix(white, at(230), u * 0.55), z - 0.0002, 0.06);
      }
      for (let n = 0; n < 12; n++) { const t = ((tick + n * 9) % 108) / 108, d = (hash(i, n, 77) - 0.5) * 26 * (0.5 + t); put(x + d - 4, y + len - 4 - t * 12, 8, 3, mix(mix(blue, white, 0.4), at(230), 0.45 + t * 0.5), z - 0.0003); }
    }
  };
  banks("sea", 720, 3, { count: 54, low: 5, high: 13, rise: 14, swell: 5 }, 226, 0.05, 0.012, 0.010, 0, 0.8);
  stand("far", 214, 0.07, 0.016, 0.68, 0.78);
  // The city in its water, seen where the cloud lies low.
  const cy = 262 - down * 0.03; if (cy < 380) {
    const water = mix(mix([0.10, 0.12, 0.24], lo, 0.3), GOLD, S.sun * 0.12);
    for (let i = 0; i < 12; i++) put(0, cy - 6 + i * 6, 640, 6, mix(water, lo, 0.35 * (1 - i / 12)), 0.765);
    show(built("city", city), Math.round(-camX * 0.09), Math.round(cy), tones(0.5), 0.76);
    for (let i = 0; i < 60; i++) { const y = cy + 2 + hash(i, 76) * 52, x = ((hash(i, 77) * 700 - camX * 0.1 + Math.sin(tick / 50 + i) * 4) % 700 + 700) % 700 - 20; if ((tick / 30 + i * 3) % 7 < 5) put(x, y, 4 + hash(i, 78) * 12, 1, mix(water, WARM, 0.18 + 0.3 * hash(i, 79)), 0.759); }
  }
  banks("deep", 860, 5, { count: 44, low: 9, high: 24, rise: 22, swell: 26 }, 292, 0.12, 0.045, 0.018, 0.25, 0.7);
  stand("mid", 226, 0.16, 0.07, 0.46, 0.65); falls(FALLS.mid, 226, 0.16, 0.07, 96, 0.3, 0.645);
  banks("broad", 980, 8, { count: 36, low: 15, high: 38, rise: 26, swell: 26 }, 334, 0.24, 0.10, 0.028, 0.55, 0.6);
  stand("near", him && tall ? 10 : 40, 0.3, 0.3, 0.42, 0.55); falls(FALLS.near, him && tall ? 10 : 40, 0.3, 0.3, 190, 0.18, 0.545);
  banks("close", 1100, 13, { count: 26, low: 24, high: 54, rise: 30, swell: 22 }, 384, 0.4, 0.22, 0.045, 0.85, 0.5);
  // Loose cloud drifting between the ruins and the play, so the climb always has something moving past it.
  for (let i = 0; i < 7; i++) {
    const f = 0.42 + hash(i, 80) * 0.2, y = ((hash(i, 81) * 520 - camera.y * f) % 520 + 520) % 520 - 80, w = 110 + hash(i, 83) * 90, x = ((hash(i, 82) * 940 + tick * 0.08 - camX * f) % 940 + 940) % 940 - 220, c = mix(at(clamp(y / 360) * 230), lo, 0.35);
    for (let u = 0; u < w; u += 2) { const e = Math.sin(Math.PI * u / w) ** 1.5, h = Math.round((4 + 5 * Math.abs(Math.sin(u / 13 + i))) * e); if (h > 0 && hash(i, u, 87) < 0.3 + e * 0.5) put(x + u, y - h + Math.sin(u / 30 + i) * 5, 2, h, c, 0.48); }
  }
}

// The open air lights everything alike; the Vessel's own light and his halo's are the only ones with a place.
export function skyLighting(game) {
  const S = hour(game), cam = game.camera, him = game.room.actors?.find(a => a.kind === "nehushtar"), lights = [heroLight(game.player, cam.x)];
  lights[0].y -= cam.y;
  if (him && !["dormant", "gone", "rise"].includes(him.state)) lights.push({ x: him.x0 - cam.x, y: him.y0 - cam.y - 100, radius: 150, color: [1.0, 0.90, 0.70], intensity: 0.35, shadow: false });
  const day = 0.94 + 0.08 * S.sun;
  return { lights: lights.filter(l => Number.isFinite(l.x) && l.x > -l.radius && l.x < 640 + l.radius && l.y > -l.radius && l.y < 360 + l.radius), ambient: [day, day * 0.99, day * 1.03], fogTop: S.hi, fogBottom: S.lo, fogCentre: S.lo, fogFocus: [0.6, 0.5], fogStrength: 0, shaft: [0.6, 0.8, 30, 0], mist: 0, bloom: 0.45, bloomThreshold: 0.96, time: game.tick / 60 };
}
