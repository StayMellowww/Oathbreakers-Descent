// The valley beyond the road (Ending B; repainted after the owner's playtest, 2026-12-22, against
// refs/locked/outside-rain.png): ridges folding into one another in haze, a torn break in the cloud with the light coming
// through it, a river from its far end to the near bank, a broken aqueduct standing between two hillsides, two villages.
// Nothing floats: every house, pier and tree asks the hill it stands on where the ground is.
import { archSpans, hash } from "./materials.js";

const mix = (a, b, t) => a.map((v, i) => v + (b[i] - v) * t), clamp = v => Math.max(0, Math.min(1, v)), smooth = t => t * t * (3 - 2 * t);
const MIST = [0.70, 0.70, 0.77], GOLD = [1.0, 0.95, 0.80], WATER = [0.74, 0.77, 0.85];
function noise(x, y, s) { const i = Math.floor(x), j = Math.floor(y), u = smooth(x - i), v = smooth(y - j), h = (a, b) => hash(a, b, s); return (h(i, j) * (1 - u) + h(i + 1, j) * u) * (1 - v) + (h(i, j + 1) * (1 - u) + h(i + 1, j + 1) * u) * v; }
const fbm = (x, y, s) => noise(x, y, s) * 0.52 + noise(x * 2.1, y * 2.1, s + 1) * 0.3 + noise(x * 4.3, y * 4.3, s + 2) * 0.18;
// A ridge through points, roughened: the same line for the paint and for whatever stands on it.
function ridge(points, rough, seed) {
  return x => {
    let i = 0; while (i < points.length - 2 && points[i + 1][0] < x) i++;
    const [x0, y0] = points[i], [x1, y1] = points[i + 1], u = smooth(clamp((x - x0) / (x1 - x0)));
    return y0 + (y1 - y0) * u + (noise(x / 26, 0, seed) - 0.5) * rough + (noise(x / 8, 0, seed + 1) - 0.5) * rough * 0.35;
  };
}
export const LINES = {
  far: ridge([[-20, 150], [70, 128], [190, 160], [330, 192], [420, 198], [520, 176], [640, 138], [760, 156]], 12, 201),
  high: ridge([[-20, 112], [60, 104], [150, 122], [250, 160], [350, 198], [450, 206], [560, 190], [660, 152], [760, 120], [860, 132]], 14, 203),
  mid: ridge([[-20, 132], [100, 138], [210, 168], [300, 200], [400, 216], [560, 214], [660, 194], [760, 162], [880, 146], [960, 156]], 12, 205),
  floor: ridge([[-20, 208], [200, 214], [440, 216], [640, 214], [1020, 206]], 4, 207),
  slope: ridge([[-20, 206], [140, 198], [320, 190], [404, 195], [452, 230], [520, 270], [700, 276], [800, 262], [852, 214], [900, 192], [1020, 180], [1160, 190]], 6, 209),
  near: ridge([[-20, 250], [180, 244], [270, 235], [350, 236], [440, 252], [560, 268], [760, 274], [900, 262], [1010, 242], [1080, 234], [1160, 236], [1240, 248], [1360, 258]], 4, 211),
};

// ---- The sky: density of cloud on a coarse grid, lit from the break in it. Nine steps of the light opening. ----
const SW = 720, CX = 4, CY = 3, ROWS = 72, SUN = { x: 470, y: 62 };
let density = null;
export function sky(put, open) {
  density ??= Array.from({ length: ROWS }, (_, r) => Array.from({ length: SW / CX }, (_, c) => { const x = c * CX, y = r * CY; return fbm(x / 118 + y / 260, y / 25, 221) * 0.62 + fbm(x / 46, y / 11, 231) * 0.38; }));
  const top = mix([0.46, 0.45, 0.57], [0.56, 0.54, 0.65], open), low = mix([0.72, 0.69, 0.77], [0.88, 0.82, 0.78], open), dark = mix([0.40, 0.39, 0.51], [0.50, 0.47, 0.58], open), glow = 0.45 + 0.55 * open;
  for (let r = 0; r < ROWS; r++) {
    const y = r * CY, base = mix(top, low, (r / ROWS) ** 0.85); let run = null;
    for (let c = 0; c <= SW / CX; c++) {
      let key = null, col = null;
      if (c < SW / CX) {
        const x = c * CX, d = density[r][c], up = r ? density[r - 1][c] : d, dx = (x - SUN.x - (y - SUN.y) * 0.9) / (118 + 34 * open), dy = (y - SUN.y) / (34 + 10 * open), near = Math.exp(-(dx * dx + dy * dy)), wide = Math.exp(-(dx * dx * 0.22 + dy * dy * 0.16));
        const cloud = smooth(clamp((d - 0.44 + 0.02 * open) * 5.5)), edge = clamp((up - d) * 13 + 0.15) * cloud, thin = 1 - cloud;
        let light = near * thin * 1.25 + near * edge * 0.75 + wide * thin * 0.2 + wide * edge * 0.18;
        // Shafts, fanning down out of the break and dying before the hills.
        if (y > SUN.y + 6) { const g = (x - SUN.x + 24) / (y - SUN.y + 46), fan = Math.exp(-(((g + 0.35) / 0.85) ** 2)), bar = smooth(clamp((noise(g * 7 + 40, 0, 241) - 0.42) * 3.2)); light += bar * fan * 0.34 * (1 - clamp((y - SUN.y) / 158)); }
        const q = [Math.round(cloud * 5) / 5, Math.round(clamp(light * glow) * 12) / 12]; key = `${q}`; col = [q[0], q[1]];
      }
      if (run && key !== run.key) { put(run.c * CX, y, (c - run.c) * CX, CY, mix(mix(base, dark, run.col[0] * 0.62), GOLD, run.col[1]), 0.89); run = null; }
      if (!run && key !== null) run = { key, col, c };
    }
  }
}

// ---- Hillsides: cells shaded by the fold they lie on, going into mist as they go down. ----
export function hillside(put, line, x0, x1, bottom, body, { mist, from = 0, z, seed, lit = 0.2, wood = 0, grain = 3 }) {
  const n = Math.ceil((x1 - x0) / grain), tops = Array.from({ length: n + 1 }, (_, i) => Math.round(line(x0 + i * grain))), high = Math.min(...tops);
  const light = mix(body, [0.84, 0.86, 0.72], lit), dark = mix(body, [0.12, 0.15, 0.24], lit * 1.15), tone = new Map();
  for (let y = high; y < bottom; y += grain) {
    let run = null;
    for (let i = 0; i <= n; i++) {
      let key = null;
      if (i < n && tops[i] <= y) {
        const x = x0 + i * grain, d = y - tops[i], lean = Math.sign(tops[Math.min(n, i + 6)] - tops[Math.max(0, i - 6)]) || 1, f = noise((x - d * lean * 0.75) / 21, d / 70, seed) * 0.7 + noise(x / 9, y / 7, seed + 1) * 0.3;
        const face = d < 3 ? 2 : f > 0.60 ? 1 : f < 0.40 ? -1 : 0, haze = Math.round(clamp(from + (mist - from) * clamp((y - high) / (bottom - high) + (noise(x / 60, 3, seed) - 0.5) * 0.25) ** 1.3) * 9);
        key = face * 100 + haze;
      }
      if (run && key !== run.key) {
        let c = tone.get(run.key); if (!c) { const face = Math.round(run.key / 100), haze = run.key - face * 100; tone.set(run.key, c = mix(face > 0 ? mix(body, light, face / 2) : face < 0 ? dark : body, MIST, haze / 9)); }
        put(x0 + run.i * grain, y, (i - run.i) * grain, grain, c, z); run = null;
      }
      if (!run && key !== null) run = { key, i };
    }
  }
  // Woods: small crowns, thick along the folds and the skyline, each with a lit cap.
  for (let i = 0; i < wood; i++) {
    const x = x0 + hash(seed, i, 5) * (x1 - x0), deep = hash(seed, i, 6) ** 1.7 * 44; if (noise(x / 34, deep / 20, seed + 4) < 0.46) continue;
    const y = line(x) + deep, r = 2 + Math.floor(hash(seed, i, 7) * 3.4), haze = from + (mist - from) * clamp((y - high) / (bottom - high)), c = mix(mix(body, [0.08, 0.16, 0.13], 0.5), MIST, haze), cap = mix(mix(body, [0.42, 0.55, 0.34], 0.4), MIST, haze);
    if (y > bottom - 4) continue;
    for (let j = -r; j <= r; j++) { const a = Math.round(Math.sqrt(r * r - j * j) + hash(i, j, 8)); put(x - a, y + j - r + 1, a * 2, 1, j < -r * 0.25 ? cap : c, z); }
  }
}

export function river(put, camera, tick, open) {
  const top = Math.round(LINES.floor(474)) - 1;
  for (let y = top; y < 290; y++) {
    const u = (y - top) / (290 - top), w = 4 + 26 * u + 92 * u * u, cx = 474 + Math.sin(u * 4.4 + 0.3) * (8 + 34 * u) - 44 * u * u, x = Math.round(cx - w / 2), shine = mix(WATER, GOLD, (0.15 + 0.4 * open) * (1 - u));
    put(x - 2, y, Math.round(w) + 4, 1, [0.36, 0.45, 0.42], 0.69); put(x, y, Math.round(w), 1, mix(shine, [0.62, 0.66, 0.76], 0.5 * noise(y / 5, 1, 251)), 0.68, 0.04);
    if (y % 2) for (let k = 0; k < 1 + u * 4; k++) { const g = (hash(y, k, 74) * w + tick * (0.03 + 0.09 * u)) % w; put(x + Math.round(g), y, 2 + Math.round(u * 6), 1, mix(shine, [0.95, 0.96, 0.98], 0.6), 0.67, 0.06); }
  }
}

// The aqueduct, from one hillside to the other, broken twice; its water still runs, and falls where it stops.
export const WAY = { x: 408, bays: 10, bay: 44, deck: 196, gone: [3, 6] };
export function aqueduct(put, z) {
  const h = 0.3, body = mix([0.34, 0.33, 0.43], MIST, h), dark = mix([0.19, 0.19, 0.28], MIST, h), lit = mix([0.60, 0.58, 0.65], MIST, h), ivy = [mix([0.18, 0.31, 0.19], MIST, 0.2), mix([0.36, 0.51, 0.29], MIST, 0.2)], { x: x0, bays, bay, deck, gone } = WAY;
  for (let k = 0; k <= bays; k++) {
    const x = x0 + k * bay, foot = Math.round(Math.max(LINES.slope(x), LINES.slope(x + 10))) + 3;
    if (k < bays && !gone.includes(k)) {
      put(x, deck, bay, 8, body, z); put(x, deck, bay, 2, lit, z); put(x, deck + 8, bay, 1, dark, z);
      archSpans(bay - 10, 30).forEach((s, j) => { const a = s ? s[0] : (bay - 10) / 2, b = s ? s[1] : a; put(x + 10, deck + 9 + j, a, 1, j < 2 ? dark : body, z); put(x + 10 + b, deck + 9 + j, bay - 10 - b, 1, dark, z); });
      for (let q = 0; q < bay; q += 9) put(x + q, deck + 3, 1, 5, dark, z);
    } else if (k < bays) for (let j = 0; j < 22; j++) { const a = Math.round((22 - j) * (0.25 + 0.5 * hash(k, j >> 1, 33))); put(x + 10, deck + 1 + j, a, 1, body, z); put(x + bay - a, deck + 5 + j, a, 1, dark, z); }
    if (foot > deck + 4) { put(x, deck, 10, foot - deck, body, z); put(x, deck, 2, foot - deck, lit, z); put(x + 7, deck + 8, 3, foot - deck - 8, dark, z); put(x - 2, deck + 9, 14, 3, lit, z); put(x - 2, deck + 12, 14, 1, dark, z); put(x - 2, foot - 8, 14, 8, body, z); put(x - 2, foot - 8, 14, 1, lit, z); for (let y = deck + 18; y < foot - 9; y += 7) put(x + 2, y, 5, 1, dark, z); }
    for (let i = 0; i < 9; i++) { const vx = x + hash(k, i, 35) * bay, open = gone.includes(k) && vx > x + 12 && vx < x + bay - 8, len = 4 + hash(k, i, 36) ** 2 * 34; if (open || k === bays && vx > x + 10) continue; put(vx - 3, deck - 2, 7, 3, ivy[i % 2], z); for (let j = 0; j < len; j += 2) put(vx + Math.round(Math.sin(j / 3 + i) * 1.4), deck + j, 2 + (j % 4 ? 0 : 1), 2, ivy[(j >> 1) % 3 ? 0 : 1], z); }
    // Grass and stones over each foot, so that it stands in the ground and not on it.
    for (let q = -5; q < 16; q += 2) { const g = Math.round(LINES.slope(x + q)); put(x + q, g - 1 - Math.round(hash(k, q, 37) * 3), 2, 6, mix(mix([0.33, 0.46, 0.33], MIST, 0.3), [0.2, 0.3, 0.22], hash(k, q, 38) * 0.4), z); }
  }
}
export function spills(put, tick) {
  for (const k of WAY.gone) {
    const x = WAY.x + k * WAY.bay + 12, end = Math.round(LINES.slope(x)) + 2, w = 6 + (k % 2) * 2;
    for (let y = WAY.deck + 3; y < end; y += 2) { const u = (y - WAY.deck) / (end - WAY.deck), v = Math.floor((y - tick * 2.4) / 3); put(x + Math.round(u * u * 5), y, Math.round(w + u * 4), 2, hash(v, k) > 0.5 ? [0.90, 0.92, 0.96] : WATER, 0.61, 0.06); put(x + Math.round(u * u * 5) + 1 + Math.floor(hash(v, 3) * w), y, 1, 2, [0.62, 0.67, 0.78], 0.605); }
    for (let i = 0; i < 12; i++) { const u = ((tick + i * 7) % 46) / 46; put(Math.round(x - 8 + hash(i, k) * 26), Math.round(end - u * 10), 5, 2, mix([0.90, 0.91, 0.95], MIST, u), 0.6); }
  }
}

// ---- The villages ----
const tint = c => mix(c, MIST, 0.14), H = { wall: tint([0.70, 0.65, 0.63]), side: tint([0.50, 0.46, 0.50]), beam: tint([0.34, 0.27, 0.29]), roof: tint([0.50, 0.25, 0.25]), tile: tint([0.40, 0.19, 0.22]), ridge: tint([0.68, 0.39, 0.35]), stone: tint([0.44, 0.42, 0.47]), warm: [1.0, 0.80, 0.46] };
// The lowest ground under a house carries it; the hill rises over its uphill corner.
const seat = (x, w) => Math.round(Math.max(LINES.near(x), LINES.near(x + w / 2), LINES.near(x + w))) + 2;
function house(put, x, w, h, z, seed) {
  const y = seat(x, w), g = Math.round(w * 0.42), top = y - h, peak = Math.round(g * 0.75);
  put(x, top, w, h, H.wall, z); put(x, top, g, h, H.side, z); put(x, y - 3, w, 3, H.stone, z); put(x + g, top, 1, h, H.beam, z);
  for (let j = 0; j < peak; j++) { const a = Math.round((g / 2) * (1 - (j + 1) / peak)); put(x + a, top - j - 1, g - a * 2, 1, H.side, z); } // the gable end
  for (let j = -2; j <= peak; j++) { const lean = Math.round((g / 2) * j / peak); put(x + g - 1 - (g / 2 - (g / 2 - lean)) , top - j - 1, w - g + 3, 1, j === peak ? H.ridge : (j + seed) % 3 ? H.roof : H.tile, z); put(x - 1 + Math.max(-1, lean), top - j - 1, 2, 1, H.ridge, z); }
  put(x + 2 + Math.round(g / 2) - 2, top + 2, 2, 3, H.warm, z, 0.35); for (let q = x + g + 4; q < x + w - 3; q += 7) { put(q, top + 3, 3, 3, H.beam, z); if (hash(seed, q) > 0.35) put(q, top + 3, 2, 3, H.warm, z, 0.35); }
  put(x + w - 7, top - peak - 5, 4, 7, H.stone, z); put(x + w - 8, top - peak - 6, 6, 1, H.side, z);
  return { x: x + w - 5, y: top - peak - 6 };
}
function tower(put, x, z) {
  const y = seat(x, 11), top = y - 44; put(x, top, 11, 44, H.stone, z); put(x, top, 3, 44, H.side, z); put(x + 8, top, 3, 44, H.wall, z); put(x - 1, top + 12, 13, 1, H.wall, z); put(x + 4, top + 4, 3, 6, H.beam, z); put(x + 4, y - 9, 4, 8, H.beam, z);
  for (let j = 0; j < 17; j++) { const a = (17 - j) * 0.42; put(x + 5.5 - a, top - j, a * 2, 1, j % 3 ? H.roof : H.tile, z); } put(x + 5, top - 22, 1, 6, H.beam, z); put(x + 4, top - 20, 3, 1, H.beam, z);
}
export const VILLAGES = [[[262, 21, 10], [288, 27, 13], [320, 20, 10], [345, 24, 11]], [[1022, 22, 11], [1049, 27, 13], [1096, 24, 12], [1124, 20, 10], [1149, 26, 12]]];
let chimneys = null;
export function villages(put, z) {
  tower(put, 1080, z + 0.001); chimneys = [];
  for (const row of VILLAGES) for (const [i, [x, w, h]] of row.entries()) { const c = house(put, x, w, h, z, x); if (i % 2) chimneys.push(c); }
  // Hedges, garden walls and the grass closing over every foot.
  for (const row of VILLAGES) {
    const a = row[0][0] - 16, b = row.at(-1)[0] + row.at(-1)[1] + 16;
    for (let x = a; x < b; x += 2) { const g = seat(x, 2), r = hash(x, 301), t = mix([0.27, 0.40, 0.27], MIST, 0.16); put(x, g - 2 - Math.round(r * 3), 2, 6 + Math.round(r * 3), r > 0.55 ? t : mix(t, [0.12, 0.2, 0.15], 0.35), z - 0.002); }
    for (let i = 0; i < 9; i++) { const x = a + hash(i, a) * (b - a), g = seat(x, 2), r = 3 + Math.floor(hash(i, b) * 3); for (let j = -r; j <= r; j++) { const q = Math.round(Math.sqrt(r * r - j * j) + hash(i, j, 9)); put(x - q, g - r + j, q * 2, 1, j < -1 ? mix([0.38, 0.52, 0.31], MIST, 0.14) : mix([0.17, 0.28, 0.19], MIST, 0.14), z - 0.003); } }
  }
}
export function smoke(put, tick) {
  for (const { x, y } of chimneys ?? []) for (let i = 0; i < 16; i++) { const u = ((tick * 0.35 + i * 10) % 160) / 160, r = 1 + u * 5; if (u < 0.82) put(Math.round(x + u * u * 30 + Math.sin(u * 8 + x) * 2 - r), Math.round(y - u * 42), Math.round(r * 2), 3, mix([0.80, 0.79, 0.83], [0.64, 0.64, 0.71], u), 0.52); }
}
export { MIST as VALLEY_MIST };
