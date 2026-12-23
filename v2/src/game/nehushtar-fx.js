// Nehushtar's seven attacks, his ray, and the seven hands, drawn (5.9c, second pass): each is a made thing in its Sin's
// metal or fire, sculpted with the same light as he is, from above and the left. Nothing here decides what hurts: every
// solid part covers the shape in nehushtar.js that does, and what trails behind it is broken and dark.
import { hash } from "./materials.js";
import { H as UP } from "./nehushtar-heights.js";
import { N, STAGE, areaOf, bladeAt, brandsAt, rayOf, rays, wallParts } from "./nehushtar.js";

const { left: L, right: R, floor: F } = STAGE, TAU = Math.PI * 2;
// Wrath, Pride, Gluttony, Sloth, Greed, Envy, Lust: as Ending A's, the Door's and the altars'.
export const SINS = [[1.0, 0.34, 0.12], [1.0, 0.82, 0.42], [0.62, 0.82, 0.36], [0.46, 0.66, 1.0], [1.0, 0.66, 0.20], [0.66, 0.78, 0.98], [1.0, 0.36, 0.52]];
const clamp = (v, lo = 0, hi = 1) => Math.max(lo, Math.min(hi, v)), ease = t => t * t * (3 - 2 * t), mix = (a, b, t) => a + (b - a) * t, tint = (a, b, t) => a.map((v, i) => mix(v, b[i], t));
const INK = [0.05, 0.035, 0.09], WHITE = [1, 0.99, 0.95];
// Ramps run ink, deep, shade, body, light, white.
const HOLY = [INK, [0.50, 0.24, 0.12], [0.84, 0.50, 0.16], [1.0, 0.75, 0.30], [1.0, 0.91, 0.62], WHITE];
const HEAT = [INK, [0.30, 0.08, 0.10], [0.68, 0.17, 0.08], [0.96, 0.40, 0.10], [1.0, 0.74, 0.28], [1.0, 0.95, 0.72]];
const IRON = [INK, [0.10, 0.09, 0.14], [0.17, 0.16, 0.23], [0.27, 0.25, 0.35], [0.45, 0.42, 0.55], [0.72, 0.68, 0.82]];
const STEEL = [INK, [0.16, 0.22, 0.42], [0.31, 0.42, 0.68], [0.55, 0.68, 0.92], [0.80, 0.89, 1.0], WHITE];
const CLOCK = [INK, [0.10, 0.17, 0.42], [0.20, 0.34, 0.70], [0.42, 0.60, 0.96], [0.72, 0.85, 1.0], WHITE];
const GOLD = [INK, [0.34, 0.17, 0.08], [0.62, 0.36, 0.10], [0.90, 0.60, 0.18], [1.0, 0.82, 0.42], [1.0, 0.97, 0.80]];
const ROSE = [INK, [0.30, 0.05, 0.17], [0.60, 0.10, 0.27], [0.94, 0.27, 0.42], [1.0, 0.60, 0.66], [1.0, 0.95, 0.92]];
const TOOTH = [INK, [0.28, 0.27, 0.14], [0.55, 0.54, 0.34], [0.80, 0.79, 0.60], [0.94, 0.93, 0.80], WHITE];
const GUM = [INK, [0.13, 0.17, 0.09], [0.24, 0.32, 0.14], [0.40, 0.52, 0.20], [0.62, 0.78, 0.36], [0.88, 0.96, 0.66]];
let view = 0;   // the top of the frame, in the room's px

// ---- Tools ---------------------------------------------------------------------------------------
// Smooth noise along a line, 0 to 1.
const flow = (x, seed) => { const i = Math.floor(x), f = x - i; return mix(hash(i, seed, 201), hash(i + 1, seed, 201), f * f * (3 - 2 * f)); };
const made = new Map();
// A sprite: `at(x, y)` gives a tone (ramp × 6 + step) or -1; the ink outline is added; kept as runs.
function sprite(key, x0, y0, x1, y1, at, ink = 0) {
  let runs = made.get(key); if (runs) return runs;
  const w = x1 - x0 + 3, h = y1 - y0 + 3, g = new Int16Array(w * h).fill(-1); runs = [];
  for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) g[(y - y0 + 1) * w + x - x0 + 1] = at(x, y);
  for (let j = 0; j < h; j++) for (let i = 0, from = 0, last = -1; i <= w; i++) {
    let c = i < w ? g[j * w + i] : -1; if (c < 0 && i < w && ((i && g[j * w + i - 1] >= 0) || g[j * w + i + 1] >= 0 && i < w - 1 || (j && g[(j - 1) * w + i] >= 0) || (j < h - 1 && g[(j + 1) * w + i] >= 0))) c = ink;
    if (c !== last || i === w) { if (last >= 0) runs.push([from + x0 - 1, j + y0 - 1, i - from, last]); from = i; last = c; }
  }
  made.set(key, runs); return runs;
}
const GLOW = [0, 0, 0, 0.04, 0.12, 0.5];
function stamp(rect, runs, x, y, ramps, z = 0.143, { flip = false, glow = 1, keep = null } = {}) {
  x = Math.round(x); y = Math.round(y);
  for (const [dx, dy, w, t] of runs) { if (keep && !keep(dx, dy)) continue; const s = t % 6; rect(flip ? x - dx - w + 1 : x + dx, y + dy, w, 1, ramps[(t / 6) | 0][s], { z, e: GLOW[s] * glow }); }
}
// Round limbs, lit from the upper left; each { a: [x, y], b: [x, y], r0, r1, up, m }, the higher over the lower.
function limbs(parts) {
  return (x, y) => {
    let best = -99, tone = -1;
    for (const { a, b, r0, r1 = r0, up = 0, m = 0 } of parts) {
      const vx = b[0] - a[0], vy = b[1] - a[1], t = clamp(((x - a[0]) * vx + (y - a[1]) * vy) / (vx * vx + vy * vy || 1)), dx = x - a[0] - vx * t, dy = y - a[1] - vy * t, r = mix(r0, r1, t), d = dx * dx + dy * dy;
      if (d > r * r) continue; const h = up + Math.sqrt(r * r - d); if (h <= best) continue;
      best = h; const l = (-dx * 0.55 - dy * 0.8) / r; tone = m * 6 + (l > 0.62 ? 5 : l > 0.2 ? 4 : l > -0.3 ? 3 : l > -0.68 ? 2 : 1);
    }
    return tone;
  };
}
// Sparks thrown up from (x, y), each with a short tail; `u` 0 to 1 is their life.
export function sparks(rect, x, y, ramp, u, { n = 8, wide = 16, high = 14, seed = 0 } = {}) {
  if (u <= 0 || u >= 1) return;
  for (let i = 0; i < n; i++) {
    const g = (hash(seed, i, 94) - 0.5) * 2, k = 0.5 + hash(seed, i, 95) * 0.5, at = q => [x + g * wide * q, y - high * k * (4 * q * (1 - q) + q * 0.3)];
    for (let j = 0; j < 3; j++) { const q = u - j * 0.05; if (q <= 0) break; const [X, Y] = at(q), s = j === 0 && u < 0.6 ? 2 : 1; rect(Math.round(X), Math.round(Y), s, s, ramp[Math.max(2, (u < 0.45 ? 5 : 4) - j)], { z: 0.1418, e: j ? 0.1 : 0.4 * (1 - u) }); }
  }
}
// A flame standing on (x, y), `w` wide and `h` high.
function flame(rect, x, y, w, h, tick, seed, ramp = HEAT, z = 0.1436) {
  for (const [k, tone] of [[1, 2], [0.72, 3], [0.46, 4], [0.24, 5]]) for (let j = 0; j < h * (0.55 + k * 0.45); j += 2) {
    const u = j / (h * (0.55 + k * 0.45)), n = flow(j * 0.13 - tick * 0.22, seed), half = w / 2 * k * (1 - u ** 1.6) * (0.55 + 0.75 * n); if (half < 0.5) continue;
    const c = x + (flow(j * 0.09 - tick * 0.16, seed + 7) - 0.5) * w * 0.9 * u; rect(Math.round(c - half), Math.round(y - j - 2), Math.max(1, Math.round(half * 2)), 2, ramp[tone], { z: z - tone * 0.0002, e: GLOW[tone] });
  }
}
// His halo's own ring, broken as it is.
export function broken(rect, x, y, r, c, e, turn = 0) { for (let i = 0; i < 72; i++) { const a = i / 72 * TAU; if ((a > 0.4 && a < 0.8) || (a > 3.6 && a < 3.9)) continue; rect(Math.round(x + Math.cos(a + turn) * r), Math.round(y - Math.sin(a + turn) * r), 2, 2, c, { z: 0.147, e }); } }
const star = (rect, x, y, n, ramp, z = 0.1415) => { x = Math.round(x); y = Math.round(y); for (let i = n; i > 0; i--) { const c = ramp[i > n * 0.6 ? 3 : i > n * 0.3 ? 4 : 5], w = i > n * 0.4 ? 1 : 3; rect(x - i, y - (w >> 1), i * 2 + 1, w, c, { z, e: 0.4 }); rect(x - (w >> 1), y - i, w, i * 2 + 1, c, { z, e: 0.4 }); } };

// ---- Rays ----------------------------------------------------------------------------------------
// Along a line in slices across it: visit(x, y, d, tall), where `tall` turns a true width into a slice's.
function along(s, step, visit) {
  const dx = s.ex - s.x, dy = s.ey - s.y, n = Math.hypot(dx, dy), m = Math.max(Math.abs(dx), Math.abs(dy)), flat = Math.abs(dx) > Math.abs(dy);
  for (let i = 0; i < m; i += step) { const x = s.x + dx * i / m, y = s.y + dy * i / m; if (x < -24 || x > 664 || y < view - 24 || y > view + 384) continue; visit(x, y, i * n / m, n / m, flat); }
}
const slice = (rect, x, y, flat, half, step, c, z, e) => { const h = Math.max(1, Math.round(half * 2)); if (flat) rect(Math.round(x), Math.round(y - half), step, h, c, { z, e }); else rect(Math.round(x - half), Math.round(y), h, step, c, { z, e }); };
// On his stage a ray ends at the stone, where it pools.
function landing(r, a) { if (areaOf(a).floor !== F || r.ey <= F) return null; const X = r.x + (r.ex - r.x) * (F - r.y) / (r.ey - r.y); return X > L && X < R && r.y < F ? X : null; }
function blaze(rect, r, a, tick, age, seed = 0) {
  const X = landing(r, a), s = X === null ? r : { ...r, ex: X, ey: F }, flash = age < 2 ? 1.5 : 0;
  along(s, 2, (x, y, d, k, flat) => {
    // Light running outward: its skin tears and heals, its heart thickens in pulses, and it flares where it leaves him.
    const skin = 4.4 + (flow(d * 0.11 - tick * 0.9, seed) - 0.35) * 2.6 + Math.max(0, 1 - d / 26) * 4 + flash, beat = Math.max(0, Math.sin(d * 0.055 - tick * 0.5)) ** 6, heart = 1.5 + flow(d * 0.07 - tick * 0.7, seed + 3) * 1.1 + beat * 1.1 + flash;
    slice(rect, x, y, flat, (skin + 1) * k, 2, HOLY[1], 0.1435, 0);
    slice(rect, x, y, flat, skin * k, 2, HOLY[2], 0.1433, 0);
    slice(rect, x, y, flat, skin * 0.78 * k, 2, HOLY[3], 0.1431, 0.05);
    slice(rect, x, y, flat, Math.min(skin * 0.62, heart + 1) * k, 2, HOLY[4], 0.1429, 0.15);
    slice(rect, x, y, flat, heart * k, 2, WHITE, 0.1427, 0.7);
  });
  const n = Math.hypot(s.ex - s.x, s.ey - s.y) || 1, ux = (s.ex - s.x) / n, uy = (s.ey - s.y) / n;
  for (let i = 0; i < 26; i++) { // slivers shed from it, turning away
    const d = (hash(i, 91, seed) * n + tick * (4 + hash(i, 92) * 4)) % n, u = ((tick + i * 5) % 14) / 14, side = (i % 2 ? 1 : -1) * (5 + u * 7), x = s.x + ux * d - uy * side, y = s.y + uy * d + ux * side; if (y < view - 4 || y > view + 364) continue;
    for (let j = 0; j < 4 - u * 3; j++) rect(Math.round(x - ux * j * 1.5), Math.round(y - uy * j * 1.5), 1, 1, HOLY[u < 0.4 ? 4 : 3], { z: 0.1437, e: 0.1 });
  }
  if (X !== null) { // molten light on the stone
    for (const [w, y, h, t] of [[17, 1, 2, 2], [13, 0, 3, 3], [9, -1, 3, 4], [5, -2, 4, 5]]) { const W = w + (flow(tick * 0.5, seed + t) - 0.5) * 5; rect(Math.round(X - W), F + y, Math.round(W * 2), h, HOLY[t], { z: 0.1424 - t * 0.0001, e: GLOW[t] }); }
    for (const q of [-1, 1]) flame(rect, X + q * (7 + age * 0.6), F, 7, 9 + age * 0.5, tick, seed + q + 5, HOLY, 0.1426);
    sparks(rect, X, F - 3, HOLY, ((tick + seed * 3) % 12) / 12, { n: 9, wide: 26, high: 22, seed: seed + (tick / 12 | 0) });
  }
}
// The warning: a hair of gold with beads of light running out along it, that draws tight and whitens before it burns.
function warning(rect, r, a, k, tight, tick) {
  const X = landing(r, a), s = X === null ? r : { ...r, ex: X, ey: F };
  along(s, 3, (x, y, d, q, flat) => {
    if (tight) { slice(rect, x, y, flat, 2 * q, 3, HOLY[1], 0.1436, 0); slice(rect, x, y, flat, 1 * q, 3, WHITE, 0.1433, 0.6); return; }
    const bead = ((d - tick * 5) % 54 + 54) % 54; if (d > k * 760) return;
    slice(rect, x, y, flat, bead < 9 ? 1 : 0.5, 3, HOLY[bead < 9 ? 5 : bead < 18 ? 4 : 3], 0.1434, bead < 9 ? 0.5 : 0.08);
  });
  if (X !== null) { rect(Math.round(X - 7), F - 1, 14, 1, HOLY[tight ? 5 : 3], { z: 0.143, e: 0.3 }); rect(Math.round(X - 3), F - 2, 6, 1, HOLY[tight ? 5 : 4], { z: 0.143, e: 0.3 }); }
}
// ---- The climb's beam ---------------------------------------------------------------------------
// The thread: broken and restless while it follows; whole, tight and white once it has stopped.
function thread(rect, r, t, k, stopped, tick) {
  along(r, 2, (x, y, d, q, flat) => {
    if (stopped) { slice(rect, x, y, flat, 1.8 * q, 2, HOLY[2], 0.1436, 0); slice(rect, x, y, flat, 0.9 * q, 2, WHITE, 0.1433, 0.55); return; }
    const run = ((d - tick * 7) % 64 + 64) % 64; if (run > 46) return;
    slice(rect, x, y, flat, (run < 12 ? 1.1 : 0.55) * q, 2, HOLY[run < 12 ? 5 : run < 28 ? 4 : 3], 0.1434, run < 12 ? 0.5 : 0.14);
  });
  if (stopped) edges(rect, r, UP.climb.ray.r, tick);
}
// How wide it will be, marked from the moment it stops.
function edges(rect, r, half, tick) {
  along(r, 3, (x, y, d, q, flat) => { if (((d - tick * 2) % 15 + 15) % 15 > 8) return; for (const s of [-1, 1]) { const o = s * half * q; slice(rect, flat ? x : x + o, flat ? y + o : y, flat, 0.5, 3, HOLY[3], 0.1438, 0.1); } });
}
// The beam itself, `half` wide to a side. Full, it is as wide as what it hurts: a torn gold skin, a body of light,
// a white heart, two strands wound about it, and rings of light running out along it.
function beam(rect, r, half, tick, full, gone = 0) {
  if (half < 0.6) return;
  along(r, 2, (x, y, d, q, flat) => {
    if (gone && hash(d >> 3, 7, 251) < gone * 0.8) return;
    const tear = (flow(d * 0.10 - tick * 1.1, 31) - 0.4) * Math.min(3, half * 0.35), ring = full * Math.max(0, Math.sin(d * 0.045 - tick * 0.62)) ** 10, round = Math.sqrt(Math.min(1, (d + 1) / (half * 1.6)));
    const skin = Math.max(0.6, (half + tear + ring * 2) * round), off = (o, w, c, z, e) => slice(rect, flat ? x : x + o * q, flat ? y + o * q : y, flat, w * q, 2, c, z, e);
    off(0, skin + 1.5, HOLY[1], 0.1435, 0); off(0, skin, HOLY[2], 0.1433, 0.02); off(0, skin * 0.84, HOLY[3], 0.1431, 0.10); off(0, skin * 0.6, HOLY[4], 0.1429, 0.16);
    off(0, (half * (0.30 + ring * 0.3) + flow(d * 0.06 - tick * 0.8, 33) * half * 0.14) * round, WHITE, 0.1427, 0.7);
    if (half > 5) for (const s of [0, Math.PI]) { const w = Math.sin(d * 0.07 - tick * 0.34 + s), front = Math.cos(d * 0.07 - tick * 0.34 + s) > 0; off(w * half * 0.92, 0.9, front ? WHITE : HOLY[2], front ? 0.1425 : 0.1430, front ? 0.5 : 0); }
  });
  const n = Math.hypot(r.ex - r.x, r.ey - r.y), ux = (r.ex - r.x) / n, uy = (r.ey - r.y) / n;
  for (let i = 0; i < (half > 3 ? 54 : 18); i++) { // embers thrown off it, and feathers of light
    const d = (hash(i, 91, 5) * n + tick * (5 + hash(i, 92) * 6)) % n, u = ((tick + i * 7) % 20) / 20, side = (i % 2 ? 1 : -1) * (half + 2 + u * 16), x = r.x + ux * d - uy * side, y = r.y + uy * d + ux * side; if (x < -6 || x > 646 || y < view - 6 || y > view + 366) continue;
    for (let j = 0; j < 5 - u * 4; j++) rect(Math.round(x - ux * j * 1.5), Math.round(y - uy * j * 1.5), u < 0.3 ? 2 : 1, 1, HOLY[u < 0.3 ? 5 : u < 0.6 ? 4 : 3], { z: 0.1437, e: 0.25 * (1 - u) });
  }
}
// Where it comes from: his broken halo turned toward the Vessel like an eye, opening as it gathers.
function source(rect, s, k, burning, stopped, tick) {
  const R = 17 + k * 9 + (burning ? 4 : 0), c = Math.cos(s.g), n = Math.sin(s.g), at = (g, r, squash) => { const u = Math.cos(g) * r * squash, v = Math.sin(g) * r; return [s.x + c * (18 + u) - n * v, s.y + n * (18 + u) + c * v]; };
  for (const [r, q, m, turn] of [[R, 0.34, 46, tick / 14], [R * 0.66, 0.34, 30, -tick / 9]]) for (let i = 0; i < m; i++) { if (i % 11 > 7) continue; const [x, y] = at(i / m * TAU + turn, r, q); rect(Math.round(x) - 1, Math.round(y) - 1, 2, 2, HOLY[burning || stopped ? 5 : 4], { z: 0.1424, e: burning ? 0.7 : 0.3 }); }
  for (let i = 0; i < 14; i++) { const u = 1 - ((tick * (1 + k) + i * 9) % 30) / 30, [x, y] = at(i / 14 * TAU + 0.4, R + 4 + u * 26, 0.5); if (k > 0 && !burning) rect(Math.round(x), Math.round(y), 2, 1, HOLY[u > 0.5 ? 3 : 5], { z: 0.1424, e: 0.3 }); } // light drawn in
}
// The halo charging: a second ring turning against the first, and drawing in.
function charge(rect, x, y, k, tick, tight) {
  const r = 34 - k * 8;
  for (let i = 0; i < 48; i++) { if (i % 6 > 3) continue; const g = i / 48 * TAU - tick / 11; rect(Math.round(x + Math.cos(g) * r), Math.round(y + Math.sin(g) * r), 2, 2, HOLY[tight ? 5 : i % 6 === 0 ? 4 : 3], { z: 0.1455, e: tight ? 0.6 : 0.15 }); }
  for (let i = 0; i < 8; i++) { const g = i / 8 * TAU + tick / 16, d = r + 4 + (1 - k) * 10; for (let j = 0; j < 5; j++) rect(Math.round(x + Math.cos(g) * (d + j)), Math.round(y + Math.sin(g) * (d + j)), 1, 1, HOLY[j < 2 ? 4 : 3], { z: 0.1455, e: 0.2 }); }
}

// ---- The False Host: swords with wings for a guard -----------------------------------------------
function sword(step, grown) {
  const g = step / 40 * TAU, c = Math.cos(g), s = Math.sin(g), bright = -s * -0.55 + c * -0.8 > 0 ? 1 : -1;   // which flat faces the light
  return sprite(`sword${step}:${grown}`, -20, -20, 20, 20, (x, y) => {
    const u = x * c + y * s, v = -x * s + y * c, w = Math.abs(v), side = v * bright > 0;
    if (u > 17 * grown / 4 + 0.01) return -1;
    if (u >= -4) { const half = u > 8 ? 3 * (1 - (u - 8) / 9.5) : 2.6 + 0.4 * Math.sin((u + 4) / 12 * Math.PI); if (w <= half) return u > 13 ? 5 : w < 0.55 ? 2 : side ? (w > half - 1 ? 5 : 4) : 3; }
    const back = -5 - Math.max(0, w - 1.5) * 0.75; // two small wings swept back
    if (w <= 9 && u <= back + 1.4 && u >= back - 2.4 - (w > 2 ? Math.max(0, 3.4 - Math.abs(w - 5)) : 0)) return 6 + (u > back ? 5 : (Math.round(w) % 3 === 0 ? 2 : side ? 4 : 3));
    if (u < -6 && u >= -12 && w <= 1.2) return 6 + (Math.round(u) % 2 ? 1 : 2);
    if ((u + 13.5) ** 2 + v * v < 4.2) return 6 + (side ? 5 : 3);
    return -1;
  });
}

// ---- The Brands: the Church's own iron, white at the mark --------------------------------------
const BRAND = cool => sprite(`brand${cool}`, -9, -128, 9, 0, (x, y) => {
  const w = Math.abs(x), up = -y;
  if (up <= 44) { // the head: a broad leaf with the cross cut out of it
    const half = up < 11 ? 0.8 + up * 0.58 : 7; if (w > half) return -1;
    if (up > 13 && up < 39 && w > 1.6 && w < 5 && Math.abs(up - 27) > 1.8) return 6 * (cool > 2 ? 1 : 0) + Math.max(1, 2 - (cool > 1 ? 1 : 0));
    const heat = 5.6 - up / 13 - cool * 1.1 + (x < -5 ? 0.7 : x > 5 ? -0.8 : 0) + (hash(x, up >> 1, 31) - 0.5) * 0.7; return heat >= 0.8 ? Math.min(5, Math.round(heat)) : 6 + (x < -4 ? 4 : x > 3 ? 2 : 3);
  }
  if (up <= 51) return w <= 8 ? 6 + (up > 49 ? 5 : up < 46 ? 1 : w === 5 ? 5 : x < -3 ? 4 : x > 4 ? 2 : 3) : -1;
  if (up <= 56) return w <= 5 - (up - 51) * 0.4 ? 6 + (x < -1 ? 4 : x > 2 ? 1 : 2) : -1;
  if (w > 2.5) return -1; const twist = ((up + x * 2) % 9 + 9) % 9; return 6 + (twist < 2 ? 1 : twist < 5 ? 3 : x < 0 ? 5 : 4);
});

// ---- The Hours: the hands of the Great Clock ----------------------------------------------------
// One row of a hand, `q` px from its point: how far it reaches, and what is cut out of it.
function handRow(q) {
  if (q < 20) { const u = q / 20, half = 3.4 + 5.6 * Math.sin(Math.PI * Math.min(1, u * 1.1)) ** 1.4 * (u < 0.92 ? 1 : 0.3); return [half, q > 6 && q < 15 ? Math.min(3.4, half - 3.4) : 0]; }
  if (q < 25) return [q === 22 || q === 23 ? 6.4 : 5, 0];
  const v = (q - 25) % 58; if (v > 38 && v < 53) { const j = v - 45.5; return [Math.sqrt(Math.max(12, 56 - j * j)) + 0.4, Math.sqrt(Math.max(0, 15 - j * j))]; }
  return [3.6, 0];
}
function clockHand(rect, x, p, dir, tone, z, plain = false) { // dir 1: the point is at its foot; -1: at its head
  for (let q = 0; q < p.h; q += plain ? 3 : 1) {
    const y = Math.round(dir > 0 ? p.y + p.h - 1 - q : p.y + q); if (y < view - 2 || y > view + 361) continue;
    const [half, hole] = handRow(q); if (plain) { const w = Math.round(half); if (hash((q + x * 2) >> 4, x >> 4, 41) > 0.3) for (const s of [-w, w - 1]) rect(x + s, y, 1, 3, tone, { z }); continue; } // only its edges, in long broken lines
    const a = Math.round(half), gold = q >= 20 && q < 25 || (q > 25 && half > 4); const C = gold ? GOLD : CLOCK;
    rect(x - a - 1, y, a * 2 + 2, 1, INK, { z }); rect(x - a, y, a * 2, 1, C[3], { z: z - 0.0002, e: 0.04 }); rect(x + Math.ceil(a / 2), y, a - Math.ceil(a / 2), 1, C[2], { z: z - 0.0003 }); rect(x + a - 1, y, 1, 1, C[1], { z: z - 0.0004 });
    rect(x - a, y, Math.max(1, a >> 1), 1, C[q < 3 ? 5 : 4], { z: z - 0.0003, e: 0.12 }); if (!hole) rect(x - 1, y, 2, 1, q < 20 ? WHITE : gold ? C[4] : C[5], { z: z - 0.0004, e: q < 20 ? 0.7 : 0.25 });
    else { const h = Math.max(1, Math.round(hole)); rect(x - h, y, h * 2, 1, INK, { z: z - 0.0005 }); if (h > 2) rect(x - 1, y, 2, 1, C[2], { z: z - 0.0006 }); }
  }
}

// ---- The Veil of Fire ----------------------------------------------------------------------------
// A standing sheet: a hard bright edge toward the Vessel, and behind it tongues that lean back and up as it comes.
function sheet(rect, x, top, foot, back, tick, k, seed) {
  for (let y = Math.max(top, view - 12); y < Math.min(foot, view + 366); y += 2) {
    const n = flow(y * 0.055 + tick * 0.13, seed), m = flow(y * 0.16 + tick * 0.27, seed + 5), sway = (flow(y * 0.03 + tick * 0.05, seed + 9) - 0.5) * 3 * k, front = Math.round(x + sway - back * (4.5 + m * 1.6) * k);
    const put = (d0, d1, lift, c, z, e, h = 2) => { const w = Math.round(d1 - d0); if (w > 0) rect(back > 0 ? front + Math.round(d0) : front - Math.round(d0) - w, y - Math.round(lift), w, h, c, { z, e }); };
    const body = (8.5 + m * 2) * k, lick = flow(y * 0.085 + tick * 0.17, seed + 13), tail = (3 + 13 * n + 30 * Math.max(0, lick - 0.42) * (0.7 + m)) * k;
    put(-1, body + 2, 0, INK, 0.1438, 0);
    for (let d = -5; d < tail; d += 4) { const u = Math.max(0, d) / tail; put(body + d, body + Math.min(tail, d + 4), Math.max(0, d) * 1.15, ROSE[u < 0.25 ? 3 : u < 0.6 ? 2 : 1], 0.1437 - u * 0.0001, 0.04 * (1 - u), y + 4 < foot ? 5 : 2); }
    put(0, body + 1, 0, ROSE[3], 0.1434, 0.05); put(0, body * 0.62 + m * 2, 0, ROSE[4], 0.1432, 0.14); put(1, 1 + body * (0.18 + 0.3 * m), 0, ROSE[5], 0.143, 0.7);
    for (let f = 0; f < 3; f++) { const g = flow(y * 0.045 + tick * (0.09 + f * 0.03), seed + 20 + f), d = body * (0.45 + f * 0.28) + (g - 0.5) * 7 * k; if (hash((y + tick * 2) >> 4, f, seed + 21) > 0.35) put(d, d + 1.6 + g, 0, ROSE[f === 1 ? 4 : 2], 0.1431 - f * 0.0001, 0.05); } // folds climbing through it
  }
  for (let i = 0; i < 26 * k; i++) { const u = ((tick * (0.9 + hash(i, 52)) + hash(i, 53) * 70) % 70) / 70, y = top + hash(i, 54, seed) * (foot - top) - u * 40, X = x + back * (12 + u * 40 * (0.5 + hash(i, 55))) + Math.sin(u * 9 + i) * 3; rect(Math.round(X), Math.round(y), u < 0.4 ? 2 : 1, u < 0.4 ? 2 : 1, ROSE[u < 0.3 ? 5 : u < 0.6 ? 4 : 3], { z: 0.1429, e: 0.2 * (1 - u) }); }
}

// ---- The Tithe: the Church's coin ---------------------------------------------------------------
const COIN = turn => sprite(`coin${turn}`, -11, -8, 11, 8, (x, y) => {
  const t = [1, 0.86, 0.58, 0.26][turn], rx = 7.6 * t + 0.4, ry = 7.6, at = q => ((x - q) / rx) ** 2 + (y / ry) ** 2;
  if (at(0) > 1) { const thick = [0, 1, 2, 3][turn]; for (let q = 1; q <= thick; q++) if (at(q) <= 1) return (y + 9) % 2 ? 1 : 2; return -1; }
  const d = Math.sqrt(at(0)), l = -x / rx * 0.55 - y / ry * 0.8, u = x / rx * 7.6; if (d > 0.76) return l > 0.45 ? 5 : l > 0 ? 4 : l > -0.5 ? 3 : 2;
  if (turn === 3) return 3;
  // The seal: the broken halo, and two eyes under it.
  const h = Math.hypot(u, y - 0.5); if (h > 2.9 && h < 4.3 && !(u > 1 && y < -1.5 && u < 3.4)) return l > 0 ? 5 : 1; if (Math.abs(Math.abs(u) - 1.2) < 0.7 && Math.abs(y - 0.5) < 0.9) return 0; return l > 0.1 ? 3 : 2;
});
const BIT = lit => sprite(`bit${lit}`, -2, -2, 2, 2, (x, y) => (x * x / (lit ? 5 : 1.6) + y * y / 5 > 1 ? -1 : x + y < -1 ? 5 : x + y > 1 ? 2 : 4));

// ---- The Table: it is a mouth -------------------------------------------------------------------
const FANG = kind => sprite(`fang${kind}`, -5, -17, 5, 0, (x, y) => {
  const up = -y, tall = [16, 13, 15, 11, 14][kind], bend = [0.9, -1.4, 1.6, 0, -0.6][kind], wide = [3.6, 3.2, 3.4, 4, 3][kind]; if (up > tall) return -1;
  const u = up / tall, c = bend * u * u * 1.6, half = kind === 3 ? wide * (u < 0.7 ? 1 - u * 0.15 : 0.9) : wide * (1 - u ** 1.5) + 0.35, d = (x - c) / half;
  if (Math.abs(d) > 1 || (kind === 3 && u > 0.72 && Math.abs(x - c) < 1.2)) return -1; // the broad ones have two cusps
  const stain = u < 0.24 ? 2 : u < 0.4 && hash(x, up, 61) > 0.5 ? 1 : 0; return Math.max(1, (d < -0.35 ? 5 : d < 0.3 ? 4 : d < 0.7 ? 3 : 2) - stain);
});
function gum(rect, x0, x1, floor, k, tick, wet) {
  for (let x = x0; x < x1; x += 2) {
    const lump = Math.abs(Math.sin((x - x0) / 8 * Math.PI)), h = Math.round((2 + lump * 2.4 + Math.sin(tick / 13 + x / 17) * 0.8) * k); if (h < 1) continue;
    rect(x, floor - h - 1, 2, 1, INK, { z: 0.1428 }); rect(x, floor - h, 2, h + 4, GUM[2], { z: 0.1427 }); rect(x, floor + 1, 2, 3, GUM[1], { z: 0.1426 }); rect(x, floor - h, 2, 1, GUM[lump > 0.7 ? 4 : 3], { z: 0.1425, e: 0.05 });
    if (wet && hash(x, 62) > 0.8) rect(x, floor - h + 1, 1, 1, GUM[5], { z: 0.1424, e: 0.3 });
  }
}

const ART = {
  halo(rect, s, a, tick) {
    const n = Math.floor(s.t / s.v.every), t = s.t % s.v.every, tell = s.v.tell; if (n >= s.bursts) return;
    if (n > 0 && t < 9) for (const [i, r] of rays(s, n - 1).entries()) { const X = landing(r, a); along(X === null ? r : { ...r, ex: X, ey: F }, 3, (x, y, d, k, flat) => { if (hash(d >> 2, i, 81) > t / 9) slice(rect, x, y + t * 0.4, flat, 1.6 * (1 - t / 9), 3, HOLY[t < 4 ? 3 : 2], 0.1437, 0); }); } // what is left of the last ones, falling as dust
    if (t < tell) { charge(rect, s.x, s.y, t / tell, tick, t > tell - 8); if (t > 2) for (const r of rays(s, n)) warning(rect, r, a, t / 14, t > tell - 8, tick); return; }
    for (const [i, r] of rays(s, n).entries()) blaze(rect, r, a, tick, t - tell, i * 11 + n);
    broken(rect, s.x, s.y, 24, WHITE, 0.6, s.t / 14); broken(rect, s.x, s.y, 27 + (t - tell), HOLY[4], 0.2, -s.t / 9);
  },
  host(rect, s, a, tick) {
    for (const r of s.rings) {
      const t = s.t - r.at; if (t < 0) continue; const tell = s.v.tell;
      if (t < tell) star(rect, r.x, r.y, Math.round(3 + 7 * clamp(t / tell)), STEEL, 0.1439);
      for (const [i, b] of r.blades.entries()) {
        const show = clamp(t / 9 - i * 0.09), hot = t > tell - 10, p = bladeAt(r, b), c = Math.cos(b.g), v = Math.sin(b.g), step = ((Math.round(b.g / TAU * 40) % 40) + 40) % 40; if (show <= 0) continue;
        const draw = t < tell ? -4 * ease(clamp((t - tell + 10) / 9)) : 0, x = p.x + c * draw, y = p.y + v * draw; // drawn back before they go
        if (t > tell) for (let q = 0; q < 34; q += 2) { const u = q / 34; for (const o of [-1.5, 1.5]) if (hash((q - tick * 3) >> 2, i, 82) > u * 0.9) rect(Math.round(x - c * (15 + q) - v * o * (1 - u)), Math.round(y - v * (15 + q) + c * o * (1 - u)), u < 0.3 ? 2 : 1, u < 0.3 ? 2 : 1, STEEL[u < 0.25 ? 4 : u < 0.6 ? 3 : 2], { z: 0.1441 }); }
        stamp(rect, sword(step, Math.ceil(show * 4)), x, y, [hot ? [INK, STEEL[2], STEEL[3], STEEL[4], WHITE, WHITE] : STEEL, GOLD], 0.143, { glow: hot ? 1.4 : 0.6 });
        if (t > tell - 9 && t < tell) star(rect, x + c * 16, y + v * 16, 5 - Math.abs(t - tell + 5), STEEL);
      }
    }
  },
  brands(rect, s, a, tick) {
    const B = { ...N.brands, ...s.v };
    for (const b of brandsAt(s)) {
      const x = Math.round(b.x), half = B.w / 2, seed = x;
      if (b.t <= B.tell) { // the stone takes the mark first, and the iron shows overhead
        const k = b.t / B.tell, near = b.t > B.tell - 12, w = Math.round(half * ease(clamp(k * 1.6)));
        rect(x - half - 3, F, half * 2 + 6, 3, HEAT[1], { z: 0.1445 }); rect(x - w, F, w * 2, 2, HEAT[near ? 4 : 3], { z: 0.1444, e: 0.1 }); rect(x - Math.round(w * 0.6), F, Math.round(w * 1.2), 1, near ? WHITE : HEAT[4], { z: 0.1443, e: 0.4 });
        for (const q of [-1, 1]) { rect(x + q * (half + 1) - 1, F - 3 - Math.round(k * 5), 2, 3 + Math.round(k * 5), HEAT[near ? 5 : 3], { z: 0.1443, e: near ? 0.5 : 0.1 }); for (let y = F - 16; y > 0; y -= 14) rect(x + q * half, y + (tick >> 1) % 14, 1, near ? 7 : 4, HEAT[near ? 4 : 2], { z: 0.146, e: near ? 0.2 : 0 }); }
        for (let i = 0; i < 5; i++) { const u = ((b.t + i * 9) % 30) / 30; rect(Math.round(x + (hash(i, seed, 83) - 0.5) * 16), Math.round(F - 4 - u * 44), 1, 2, HEAT[u < 0.5 ? 5 : 4], { z: 0.1442, e: 0.3 }); }
        if (near) flame(rect, x, F, 10, 6 + k * 8, tick, seed); stamp(rect, BRAND(0), x, k * 9, [HEAT, IRON], 0.1445); continue;
      }
      const age = b.t - B.tell - B.fall, y = Math.round(b.y);
      if (b.falling) {
        for (let q = 0; q < 4; q++) flame(rect, x + (q - 1.5) * 4, y - 14 - q * 5 % 9, 9, 62, tick * 2, seed + q, HEAT, 0.1446);
        stamp(rect, BRAND(0), x, y, [HEAT, IRON], 0.143, { glow: 1.6 }); for (const q of [-1, 1]) for (let j = 0; j < 40; j += 3) if (hash(j, tick, q + 5) > 0.4) rect(x + q * (9 + (j >> 4)), y - 50 - j * 2, 1, 6, HEAT[j < 16 ? 5 : 3], { z: 0.1445, e: 0.1 });
      } else { // struck: it goes dark from the top, and crumbles; the mark is left burning
        const u = clamp(age / 13); if (u >= 1) continue;
        stamp(rect, BRAND(Math.min(3, 1 + Math.floor(u * 3.5))), x, y, [HEAT, IRON], 0.1445, { glow: 0.3, keep: (dx, dy) => hash(dx >> 1, dy >> 1, seed) > u * 1.25 - 0.2 });
      }
      if (age >= 0) {
        const u = clamp(age / 13), out = half + ease(u) * 22;
        rect(x - half - 4, F, half * 2 + 8, 3, HEAT[2], { z: 0.1437 }); rect(x - half, F, half * 2, 2, HEAT[u < 0.4 ? 5 : 4], { z: 0.1436, e: 0.4 * (1 - u) });
        for (const q of [-1, 1]) { flame(rect, x + q * out, F, 12 * (1 - u) + 3, 20 * (1 - u) + 4, tick, seed + q + 9); flame(rect, x + q * out * 0.55, F, 9 * (1 - u) + 2, 13 * (1 - u) + 3, tick, seed + q + 13); }
        sparks(rect, x, F - 2, HEAT, u, { n: 14, wide: 38, high: 34, seed });
        for (let i = 0; i < 5; i++) { const r = Math.round((3 + hash(i, seed, 84) * 3) * (0.6 + u)); rect(x + Math.round((hash(i, seed, 85) - 0.5) * 34 * (0.4 + u)) - r, F - 6 - Math.round(u * 20 * hash(i, seed, 86)) - r, r * 2, r, IRON[u < 0.5 ? 2 : 1], { z: 0.1447 }); }
      }
    }
  },
  hours(rect, s, a, tick) {
    const { left: A, right: Z, top, floor } = areaOf(a), H = { ...N.hours, ...s.v };
    for (const w of s.walls) {
      const t = s.t - w.at, [g0, g1] = w.gap ? w.gap : w.low ? [floor - H.floorGap, floor] : [floor - H.gap[1], floor - H.gap[0]];
      if (t < 0) { // the way through, marked where the hands will come from
        if (t < -H.tell) continue; const k = clamp((t + H.tell) / 18), x = w.from < 0 ? A - 10 : Z + 10, beat = (tick >> 2) % 4;
        for (const [y, dir] of [[g0, 1], [g1, -1]]) { if (dir < 0 && !w.gap && w.low) { rect(x - 7, y - 1, 14, 1, CLOCK[4], { z: 0.143, e: 0.3 }); continue; } clockHand(rect, x, { y: dir > 0 ? y - Math.round(34 * k) : y, h: Math.round(34 * k) }, dir, null, 0.143); }
        for (let i = 0, n = Math.floor((g1 - g0 - 8) / 8); i < n; i++) { const y = g0 + 6 + i * 8, d = -w.from, on = (i + beat) % 4 === 0; for (let j = 0; j < 3; j++) { rect(x + d * (j * 2 - 3), y + j, 2, 1, on ? WHITE : CLOCK[3], { z: 0.143, e: on ? 0.5 * k : 0.1 }); rect(x + d * (j * 2 - 3), y + 4 - j, 2, 1, on ? WHITE : CLOCK[3], { z: 0.143, e: on ? 0.5 * k : 0.1 }); } }
        continue;
      }
      if (w.x === null) continue; const x = Math.round(w.x), parts = wallParts(w).filter(p => p.h > 0);
      for (const p of parts) {
        const dir = p.y + p.h <= g0 + 1 ? 1 : -1;
        for (const [q, c] of [[22, 2], [11, 3]]) clockHand(rect, x + w.from * q, p, dir, CLOCK[c], 0.1444, true); // where it stood a moment ago
        clockHand(rect, x, p, dir, null, 0.1432);
      }
    }
  },
  veil(rect, s, a, tick) {
    const { left: A, right: Z, top, floor } = areaOf(a), stage = floor === F;
    for (const [i, w] of s.sheets.entries()) {
      const t = s.t - w.at;
      if (t < 0) { if (t < -s.v.tell) continue; const k = (t + s.v.tell) / s.v.tell, x = s.from < 0 ? A - 18 : Z + 18; sheet(rect, x, top, stage ? F + 60 : floor, s.from, tick, 0.18 + 0.6 * ease(k), i * 20); if (k > 0.7 && tick % 6 < 3) rect(x - s.from * 6 - 1, top, 2, (stage ? F + 60 : floor) - top, WHITE, { z: 0.1428, e: 0.5 }); continue; }
      if (w.x === null) continue; sheet(rect, w.x, top, floor, s.from, tick, 1, i * 20);
      if (stage && w.x > L && w.x < R) { for (const q of [-1, 0, 1, 2]) flame(rect, w.x + s.from * q * 8, F, 10, 14 + q * 3 + (q === 0 ? 6 : 0), tick, i + q + 3, ROSE, 0.1433); sparks(rect, w.x, F - 2, ROSE, (tick % 13) / 13, { n: 8, wide: 24, high: 24, seed: tick / 13 | 0 }); }
    }
  },
  tithe(rect, s, a, tick) {
    const wait = s.t < s.v.tell, old = s.t > s.v.tell + s.life - 40;
    for (const q of s.spilt) { // broken on the stone: its two halves and the small change
      const t = s.t - q.t, u = t / 20;
      for (let j = 0; j < 11; j++) { const g = -Math.PI * (0.1 + 0.8 * hash(j, q.x | 0, 87)), v = 1 + hash(j, q.x | 0, 88) * 1.6; if (hash(j, q.x | 0, 89) > u * 1.1 - 0.1) stamp(rect, BIT((t >> 2) + j & 1), q.x + Math.cos(g) * v * t, q.y + Math.sin(g) * v * t + 0.07 * t * t, [GOLD], 0.1432); }
      if (t < 7) star(rect, q.x, q.y, 9 - t, GOLD);
    }
    for (const [i, c] of s.coins.entries()) {
      const k = wait ? clamp(s.t / s.v.tell) : 1, spin = [0, 1, 2, 3, 2, 1][((tick >> 2) + i * 2) % 6], back = ((tick >> 2) + i * 2) % 6 > 3, dull = old && tick % 6 < 3; // near its end it flickers dull, but never out of sight while it hurts
      if (wait) { // struck out of small change that comes to him
        for (let j = 0; j < 9; j++) { const g = j / 9 * TAU + tick / 9, d = 26 * (1 - ease(k)) + 2; stamp(rect, BIT((tick >> 2) + j & 1), c.x + Math.cos(g) * d, c.y + Math.sin(g) * d * 0.8, [GOLD], 0.1432); }
        if (k > 0.55) stamp(rect, COIN(spin), c.x, c.y, [GOLD], 0.143, { flip: back }); if (k > 0.8) star(rect, c.x, c.y, Math.round((1 - k) * 40) + 2, GOLD); continue;
      }
      for (let j = 0; j < 30; j += 2) { const u = j / 30, d = 6 + j * 1.1, wob = Math.sin(tick / 6 - j / 5) * u * 4; rect(Math.round(c.x - Math.cos(c.g) * d - Math.sin(c.g) * wob - 1), Math.round(c.y - Math.sin(c.g) * d + Math.cos(c.g) * wob - 1), u < 0.4 ? 3 : 2, u < 0.4 ? 3 : u < 0.8 ? 2 : 1, GOLD[u < 0.35 ? 3 : u < 0.7 ? 2 : 1], { z: 0.1439 }); }
      for (let j = 1; j < 5; j++) { const d = 7 + j * 8, wob = Math.sin(tick / 6 + j * 2) * (2 + j); stamp(rect, BIT((tick >> 2) + j & 1), c.x - Math.cos(c.g) * d - Math.sin(c.g) * wob, c.y - Math.sin(c.g) * d + Math.cos(c.g) * wob, [GOLD], 0.1434); }
      stamp(rect, COIN(spin), c.x, c.y, [dull ? [INK, GOLD[1], GOLD[1], GOLD[2], GOLD[2], GOLD[3]] : GOLD], 0.143, { flip: back, glow: dull ? 0 : 1.3 }); if (spin === 0 && !dull) star(rect, c.x - 4, c.y - 4, 4, GOLD);
    }
  },
  table(rect, s, a, tick) {
    const t = s.t, tell = s.tell;
    for (const [x0, x1, floor = F] of s.spans) {
      const rising = t < tell, k = clamp(t / tell), hot = t > tell - 24, up = rising ? (k > 0.35 ? 0.1 + (k - 0.35) * 0.16 : 0) : clamp((t - tell + 3) / 5) * (s.stays ? 1 : clamp((tell + s.life - t + 1) / 5)), shake = rising && hot ? (tick >> 1) % 2 : 0;
      for (const row of [1, 0]) for (let x = x0 + 4 + row * 4, i = 0; x < x1 - 1; x += 8, i++) {
        const kind = Math.floor(hash(i, row, 63) * 5), rise = Math.round(17 * (1 - up)) + (row ? 4 : 0), y = floor + rise; if (up <= 0) continue;
        stamp(rect, FANG(kind), x + shake, y, [row ? [INK, GUM[1], TOOTH[1], TOOTH[1], TOOTH[2], TOOTH[2]] : hot && rising && tick % 6 < 3 ? [INK, WHITE, WHITE, WHITE, WHITE, WHITE] : TOOTH], row ? 0.1434 : 0.143, { flip: hash(i, 64) > 0.5, glow: 0.4, keep: (dx, dy) => y + dy < floor });
      }
      gum(rect, x0, x1, floor, clamp(k * 2.5) * (rising || s.stays ? 1 : clamp((tell + s.life - t) / 14)), tick, true);
      if (rising && hot) rect(x0, floor - 1, x1 - x0, 1, tick % 6 < 3 ? WHITE : GUM[4], { z: 0.1422, e: 0.3 });
      const bite = (t - tell) / 14; if (bite > 0 && bite < 1) for (let x = x0 + 12; x < x1; x += 28) sparks(rect, x, floor - 8, GUM, bite, { n: 6, wide: 16, high: 26, seed: x });
      if (!rising) for (let x = x0 + 9, i = 0; x < x1; x += 34, i++) { const u = ((tick + i * 23) % 70) / 70, n = Math.round(9 * Math.min(1, u * 2)); if (u < 0.7) rect(x, floor - 9, 1, n, GUM[4], { z: 0.1429, e: 0.05 }); else rect(x, floor - 1 - Math.round((1 - u) * 6), 1, 2, GUM[5], { z: 0.1429, e: 0.1 }); } // spit
    }
  },
  // The climb's beam: a thread that follows, stops, swells to its full width, burns there, and thins away.
  ray(rect, s, a, tick) {
    const k = UP.climb.ray, t = s.t, r = rayOf(s), swell = k.aim + k.hold - k.grow, full = k.aim + k.hold, out = full + k.burn;
    if (t < swell) thread(rect, r, t, k, t > k.aim, tick);
    else if (t < full) { edges(rect, r, k.r, tick); beam(rect, r, mix(1.2, k.r * 0.8, ((t - swell) / k.grow) ** 1.8), tick, 0); }
    else if (t < out) beam(rect, r, k.r + (t - full < 3 ? 2.5 : 0), tick, 1);
    else if (t < out + k.fade) beam(rect, r, k.r * (1 - (t - out) / k.fade) ** 1.5, tick, 0, (t - out) / k.fade);
    if (t < out + k.fade) source(rect, s, clamp((t - k.aim) / k.hold), t >= full && t < out, t > k.aim, tick);
  },
};
// Growing things start from nothing, and nothing is not drawn.
const real = rect => (x, y, w, h, c, m) => { if (w >= 1 && h >= 1) rect(x, y, w, h, c, m); };
export function drawNehushtarEffects(out, a, tick = 0, top = 0) { const rect = real(out); view = top; for (const s of a.spells ?? []) ART[s.kind](rect, s, a, tick); }

// ---- Seven hands, one for each fallen Keeper, in the colours of the Sins they carried -------------
// Where each takes hold: x from his middle, px over his hem, and which way the fingers close.
const GRIPS = [[-15, 20, 1], [17, 30, -1], [-50, 66, 1], [14, 56, -1], [52, 72, -1], [-14, 50, 1], [3, 8, -1]];
const RAMP = SINS.map((c, i) => { const soft = tint(c, [0.74, 0.70, 0.76], 0.22); return [tint(c, INK, 0.88), tint(soft, [0.16, 0.08, 0.24], 0.66), tint(soft, [0.22, 0.12, 0.30], 0.38), tint(soft, INK, 0.06), tint(soft, WHITE, 0.45), tint(soft, WHITE, 0.82)]; });
// A right hand seen from its back, wrist below, fingers closing to the right: two lengths each, with the knuckle between.
const HAND = (open, i) => {
  const f = (y, long, g) => { const k = [3 + long * 0.55, y - long * 0.30 * (1 - g) * 1.6], t = [k[0] + long * mix(0.42, 0.28, g), k[1] + long * mix(-0.35, 0.62, g)]; return [{ a: [2, y + 1], b: k, r0: 2.5, r1: 2.2, up: 2 }, { a: k, b: t, r0: 2.2, r1: 1.3, up: 2.4 }]; };
  return sprite(`hand${open}:${i % 3}`, -12, -20, 24, 16, limbs([
    { a: [-3, 16], b: [-2, 4], r0: 4.6, r1: 5, up: 0 }, { a: [-2, 2], b: [0, -5], r0: 6.6, r1: 5.4, up: 0.6 },
    ...[[-8.5, 13], [-4, 16], [0.8, 15], [5, 11.5]].flatMap(([y, long], n) => f(y, long + (i + n) % 2, open ? 0.05 + n * 0.08 : 0.72 + n * 0.09)),
    { a: [-4, 4], b: [2, 11], r0: 2.9, r1: 2.3, up: 1.6 }, { a: [2, 11], b: [9, open ? 14 : 10], r0: 2.3, r1: 1.4, up: 2 },
    { a: [-5, 11], b: [1, 12.5], r0: 1.1, r1: 1, up: 4.4 },   // the last of a cuff
  ]));
};
export function lightHands(out, a, k, from, tick) {
  const rect = real(out);
  for (let i = 0; i < 7; i++) {
    const ramp = RAMP[i], [dx, up, side] = GRIPS[i], reach = ease(clamp(k * 1.5 - i * 0.07)); if (reach <= 0) continue;
    const X1 = a.x0 + dx - side * 5, Y1 = a.y0 - up, X0 = a.x0 + (i - 3) * 46, wrist = Y1 + 15, tall = Math.max(10, from - wrist), elbow = 0.5 + (i % 3) * 0.08;
    // The arm: up from the void to an elbow that bows outward, then in to him.
    const at = u => mix(X0, X1 - side * 3, ease(u)) - side * Math.sin(Math.PI * u) * (16 + i % 3 * 5) + Math.sin(tick / 26 + i + u * 4) * 1.4, thick = u => 4.6 + 2.6 * Math.exp(-(((u - elbow - 0.16) / 0.17) ** 2)) + 1.2 * Math.exp(-(((u - elbow) / 0.05) ** 2)) - u * 0.4, end = tall * reach;
    for (let q = 0; q < end; q += 1) {
      const u = q / tall, y = Math.round(from - q), c = at(u), w = thick(u), x0 = Math.round(c - w), n = Math.round(w * 2); if (y > view + 362 && view) continue;
      if (u < 0.22 && hash(q >> 1, i, 87) > u * 4 + 0.12) continue;                      // it is not all there, lower down
      rect(x0 - 1, y, n + 2, 1, ramp[0], { z: 0.1428 }); rect(x0, y, n, 1, ramp[3], { z: 0.1426, e: 0.04 }); rect(x0, y, Math.max(1, Math.round(n * 0.18)), 1, ramp[5], { z: 0.1424, e: 0.15 }); rect(x0 + Math.round(n * 0.18), y, Math.round(n * 0.24), 1, ramp[4], { z: 0.1424, e: 0.1 });
      const dark = Math.round(n * (0.62 + 0.13 * Math.sin(q / 13 + i * 1.7))); rect(x0 + dark, y, n - dark, 1, ramp[2], { z: 0.1424 }); rect(x0 + n - 1, y, 1, 1, ramp[1], { z: 0.1422 });
      for (const [o, long] of [[-0.12, 0.62], [0.2, 0.45]]) if (hash(q >> 4, i, o > 0 ? 88 : 89) < long && u > 0.3) rect(Math.round(c + w * (o + Math.sin(q / 17 + i) * 0.14)), y, 1, 1, ramp[2], { z: 0.142 }); // its cords
      const run = ((q - tick * 1.8 + i * 31) % 84 + 84) % 84; if (run < 16) { const g = Math.sin(run / 16 * Math.PI), m = Math.round(n * 0.55 * g); if (m > 0) rect(x0 + Math.round((n - m) * 0.4), y, m, 1, ramp[run > 5 && run < 11 ? 5 : 4], { z: 0.1419, e: 0.25 * g }); } // a pulse of what it carried
      const cuff = tall - q; if (cuff > 6 && cuff < 14) { rect(x0 - 2, y, n + 4, 1, INK, { z: 0.1418 }); rect(x0 - 1, y, n + 2, 1, IRON[cuff === 7 ? 1 : cuff === 13 ? 5 : 3], { z: 0.1417 }); rect(x0 - 1, y, 3, 1, IRON[cuff === 7 ? 2 : 5], { z: 0.1416 }); rect(x0 + n - 2, y, 3, 1, IRON[1], { z: 0.1416 }); } // the shackle each still wears
    }
    const wide = reach < 1, Y = wide ? from - end - 14 : Y1; if (end < 12) continue;
    stamp(rect, HAND(wide ? 1 : 0, i), wide ? at(reach) + side * 3 : X1, Y, [ramp], 0.1412, { flip: side < 0, glow: 0.7 });
    for (let j = 0; j < 5; j++) { const u = ((tick + j * 17 + i * 7) % 60) / 60, q = hash(i, j, 89); rect(Math.round(at(q * reach) + (hash(i, j, 90) - 0.5) * 22), Math.round(from - q * end - u * 18), 1, 1 + (j & 1), ramp[4], { z: 0.1429, e: 0.15 }); }
  }
}

// ---- The breaking of his stage -------------------------------------------------------------------
export function drawBreaking(out, a) {
  const rect = real(out); if (a.state !== "broken") return; const t = a.timer, k = clamp(t / 90); view = 0;
  if (t > 60) lightHands(rect, a, clamp((t - 60) / 70), 380, t);
  for (let c = 0; c < 6; c++) {
    let x = L + 32 + c * 60; const deep = Math.round(40 * k);
    for (let y = 0; y < deep; y += 2) { // a wound in the stone: dark lip, ember, white heart, and side cracks
      x += (hash(y >> 1, c) - 0.5) * 6; const w = Math.max(1, Math.round((3.5 - y / 16) * (0.5 + k * 0.7))), X = Math.round(x);
      rect(X - w - 2, F + y, w * 2 + 4, 2, HEAT[1], { z: 0.1412 }); rect(X - w - 1, F + y, w * 2 + 2, 2, HEAT[2], { z: 0.1411 }); rect(X - w, F + y, w * 2, 2, HEAT[3], { z: 0.141, e: 0.05 }); rect(X - (w >> 1), F + y, Math.max(1, w), 2, HEAT[5], { z: 0.1409, e: 0.5 });
      if (hash(y, c, 5) > 0.72) { const s = hash(y, c, 7) > 0.5 ? 1 : -1; let sx = X, sy = F + y; for (let j = 0; j < (6 + hash(y, c, 6) * 16) * k; j += 2) { sx += s * 2; sy += Math.round((hash(j, y, c) - 0.35) * 2); if (sy >= F && sy < F + 40) rect(sx, sy, 2, 1, HEAT[j < 6 ? 4 : 2], { z: 0.1411, e: j < 6 ? 0.1 : 0 }); } }
    }
    if (k > 0.15) { const X = L + 32 + c * 60; flame(rect, X, F + 1, 11 * k, (18 + hash(c, 3) * 16) * k, t, c * 5); for (let i = 0; i < 2; i++) sparks(rect, X, F - 1, HEAT, ((t + i * 19 + c * 7) % 40) / 40, { n: 6, wide: 24, high: 40 * k + 6, seed: c * 9 + i }); }
  }
  for (let i = 0; i < 34; i++) { // what falls from under it, turning
    if (t < 20 + hash(i, 1) * 60) continue; const u = ((t + hash(i, 1) * 80) % 80) / 80, n = 3 + Math.round(hash(i, 2) * 5), x = Math.round(L + 4 + hash(i, 3) * (R - L - 8) + (hash(i, 4) - 0.5) * 14 * u), y = Math.round(F + 40 + u * u * 50), h = Math.max(2, Math.round(n * (0.6 + 0.4 * Math.abs(Math.cos(u * 7 + i)))));
    rect(x - 1, y - 1, n + 2, h + 2, INK, { z: 0.1392 }); rect(x, y, n, h, IRON[2], { z: 0.139 }); rect(x, y, n, 1, IRON[4], { z: 0.1388 }); rect(x + n - 1, y + 1, 1, h - 1, IRON[1], { z: 0.1388 });
  }
}
