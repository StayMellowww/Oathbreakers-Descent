// Midas-Vane in the Keepers' clay (4.11, options). LOOK picks the letter.
import { hash } from "./materials.js";
import { INK, clamp, clay, mix, ramp } from "./keeper-clay.js";
export const LOOK = "A";
const ROBE = 0, CAPE = 1, GOLD = 2, IRON = 3, PAGE = 4, BOOK = 5, MASK = 6, COIN = 7, A = LOOK === "A", B = LOOK === "B", C = LOOK === "C", R = LOOK === "D";
export const CLAY = clay({ W: 210, H: 150, OX: 104, OH: 6, thin: [GOLD, IRON, PAGE, COIN] });
const { clear, lay, tube, line, ball, ring, shade } = CLAY;
const gold = ramp([0.19, 0.10, 0.05], [0.68, 0.48, 0.18], [1.0, 0.90, 0.56]);
const SET = {
  A: [ramp([0.055, 0.05, 0.085], [0.215, 0.20, 0.31], [0.58, 0.55, 0.78]), ramp([0.06, 0.055, 0.10], [0.26, 0.24, 0.37], [0.66, 0.62, 0.86])],
  B: [ramp([0.06, 0.05, 0.08], [0.23, 0.20, 0.28], [0.58, 0.52, 0.66]), ramp([0.07, 0.06, 0.09], [0.28, 0.24, 0.33], [0.66, 0.60, 0.74])],
  C: [ramp([0.06, 0.06, 0.06], [0.24, 0.23, 0.21], [0.62, 0.60, 0.54]), ramp([0.08, 0.06, 0.05], [0.33, 0.26, 0.20], [0.74, 0.64, 0.50])],
  D: [ramp([0.10, 0.03, 0.06], [0.40, 0.11, 0.17], [0.82, 0.38, 0.40]), ramp([0.17, 0.14, 0.17], [0.62, 0.57, 0.58], [0.98, 0.95, 0.92])],
}[LOOK];
export const PALETTE = [null, [0.026, 0.02, 0.045], ...[SET[0], SET[1], gold, ramp([0.10, 0.10, 0.15], [0.38, 0.38, 0.47], [0.80, 0.82, 0.92]), ramp([0.30, 0.24, 0.18], [0.78, 0.71, 0.54], [1.0, 0.97, 0.84]), ramp([0.07, 0.04, 0.05], [0.27, 0.17, 0.16], [0.60, 0.44, 0.36]), ramp([0.15, 0.09, 0.05], [0.55, 0.42, 0.21], [0.96, 0.84, 0.54]), ramp([0.30, 0.17, 0.06], [0.86, 0.64, 0.25], [1.0, 0.95, 0.68])].flat()];
export const GLOW = [0, 0, ...Array.from({ length: 8 }, (_, m) => Array.from({ length: 7 }, (_, i) => (m === COIN ? 0.10 + 0.05 * i : m === GOLD ? 0.035 * i : i > 4 ? 0.05 * (i - 4) : 0.03))).flat()];

let kept = "";
export function sculpt(p) {
  const key = JSON.stringify(p); if (key === kept) return; kept = key; clear();
  const S = 50 - p.sink, k = clamp(p.sink / 24), X = h => p.lean * clamp(h / S) + p.bow * 0.35 * clamp(h / S) ** 2;
  robe(p, S, k, X); if (C) hoard(p, S, X); cape(p, S, k, X); yoke(p, S, X); head(p, S, X); ledger(p); arms(p, S, X); shade();
}
const coin = (x, h, z, g, r = 1.5) => { ball(x, h, r, r, COIN, g, z, 0.02, 0.6); };
function robe(p, S, k, X) {
  const back = u => mix(20 + 5 * k + p.trail * 9, 9.5, u ** 0.7), front = u => mix(15 + 8 * k, 8.5, u ** 0.7);
  for (let h = 0; h <= S + 2; h++) {
    const u = clamp(h / S), b = back(u), f = front(u), c = X(h) + (p.walk ? (1 - u) ** 2 * 2 : 0);
    for (let x = Math.ceil(c - b); x <= c + f; x++) {
      const v = x < c ? (x - c) / b : (x - c) / f, round = Math.sqrt(1 - v * v); if (h < 1.6 + 1.3 * Math.sin(v * 9 + 2) + (p.trail ? 3 * hash(x >> 1, 7) : 0)) continue;
      const fold = Math.sin(v * 9.5 + Math.sin(h * 0.06) * 0.7) * 1.7 * clamp(1.1 - u * 1.2), creep = B && h < S * 0.60 + 5 * Math.sin(v * 7 + 1) + 6 * (hash(x >> 1, h >> 2) - 0.5);
      // The robe falls open over a close black cassock; gilt or not, its edge is turned back.
      const slit = v > 0.10 && v < 0.62, edge = Math.abs(v - 0.10) < 0.055 || Math.abs(v - 0.62) < 0.055;
      lay(x, h, round * 11 + fold - (slit ? 1.8 : 0) + (edge ? 1.2 : 0), creep ? GOLD : edge && R ? GOLD : ROBE, slit ? 2 : 1, slit && !creep ? -0.12 : edge ? 0.14 : 0);
    }
  }
  const at = (h, v) => { const u = clamp(h / S); return X(h) + v * (v < 0 ? back(u) : front(u)); };
  for (let i = 0; i < (p.poor ? 1 : 8); i++) { const h = S - 9 - i * 5; if (h > 4) coin(at(h, 0.36), h, 11.5, 5, 1.6); }
  for (let j = 0; j < 8; j++) for (const v of [-0.78, -0.42, -0.12, 0.8]) { const h = 5 + j * 6 + 4 * hash(j, Math.round(v * 9)); if (h < S - 8 && hash(j * 3, Math.round(v * 20)) > (R ? 0.75 : 0.45)) coin(at(h, v), h, 11, 6, 1.1); }
  const b = S * 0.6; tube([[at(b, -0.95), b + 1, 1.5], [at(b, 0), b, 1.7], [at(b, 0.95), b, 1.5]], BOOK, 7, 10, -0.05); for (const v of [-0.6, -0.2, 0.36, 0.75]) ball(at(b, v), b, 1.8, 2, GOLD, 8, 12, 0.08);
}
// C: all he has taken back, strapped to his back in a net and a chest.
function hoard(p, S, X) {
  const g = 0.2 + p.bow * 0.02, c = Math.cos(g), n = Math.sin(g), x0 = X(S) - 17, h0 = S - 18, P = (a, b) => [x0 + a * c + b * n, h0 + b * c - a * n];
  for (let b = 0; b <= 20; b += 0.5) for (let a = -13; a <= 11; a += 0.5) { const e = Math.min(a + 13, 11 - a, b, 20 - b), band = Math.abs(a + 8) < 1.6 || Math.abs(a - 6) < 1.6 || b < 2 || b > 18; lay(...P(a, b), 14 + Math.min(e, 2) * 0.8 + (band ? 1.2 : 0), band ? GOLD : BOOK, band ? 21 : 20, band ? -0.04 : (Math.round(b) % 5 === 0 ? -0.12 : 0.1)); }
  ball(...P(-1, 12), 2.8, 3.2, GOLD, 22, 17, 0.06); lay(...P(-1, 11), 21, INK, 23);
  for (let i = 0; i < 40; i++) { const u = hash(i, 1) * 2 - 1; coin(...P(u * 11 - 1, 21 + hash(i, 2) * 9 * (1 - u * u)), 13 + hash(i, 4), 24 + (i % 4), 1.9); }
  for (const [u, l] of [[-12, 7], [-9, 12], [-13, 15]]) coin(...P(u - 1, 20 - l), 17, 28, 1.6);
}
function cape(p, S, k, X) {
  // Four falls of cloth over his shoulders, each hemmed in points with a coin at the point.
  for (let r = 3; r >= 0; r--) {
    const top = S + 3, low = S - 5 - r * 4.6, w = 12 + r * 2.2, c = X(S) - 0.5;
    for (let h = Math.floor(low - 3); h <= top; h++) for (let x = Math.ceil(c - w - 2); x <= c + w + 1; x++) {
      const v = (x - c) / (w + (x < c ? 2 : 0)), t = clamp((top - h) / (top - low)), wide = Math.min(1, 0.5 + 0.55 * Math.sqrt(t)); if (Math.abs(v) > wide) continue;
      const point = 2.6 * Math.abs(Math.cos(v * 5.2 + r * 1.57)); if (h < low - point + 1.5) continue;
      const lip = h < low - point + 3; lay(x, h, 17 - r * 2.2 + Math.sqrt(1 - v * v) * 3.5 - t * 1.5 + Math.sin(v * 12 + r) * 0.6, R && lip ? GOLD : CAPE, 10 + r, lip ? 0.1 : 0);
    }
    if (!R) for (const v of [-0.6, 0, 0.6]) if ((r + Math.round(v * 5)) % 2 === 0) coin(c + v * w, low - 0.5, 19 - r * 2.2, 14 + r, 1.2);
  }
}
function yoke(p, S, X) {
  const y = S + 4 + p.raise, t = p.tilt * 7, at = q => [X(S) + q * 27, y + q * t];
  for (const q of [-1, 1]) {
    const [ex, eh] = at(q); tube([[X(S), y + 1, 2.3], [X(S) + q * 9, y + 3 + q * t * 0.3, 2.1], [X(S) + q * 17, y + 1.5 + q * t * 0.65, 1.6], [ex - q * 3, eh, 1.3]], GOLD, 30, 19, 0.02);
    tube([[X(S) + q * 10, y + 4 + q * t * 0.35, 1.2], [X(S) + q * 13, y + 7 + q * t * 0.45, 0.9], [X(S) + q * 16, y + 6.5 + q * t * 0.6, 0.6]], GOLD, 31, 19.5, 0.1);
    ring(ex, eh, 1.6, 3.6, GOLD, 32, 20, 0.05);
    let px = ex, ph = Math.max(12, eh - 28); if (q > 0 && p.pan !== null) { px = 18 + p.pan; ph = 4; } if (q > 0 && p.grip) ph += (eh - 9 - ph) * p.grip;
    for (const d of [-9, 0, 9]) line([ex, eh - 3], [px + d, ph + 1], 0.55, d ? GOLD : IRON, 33 + d, 14 + (d ? 0 : -1), -0.06);
    for (let i = -10; i <= 10; i++) { const u = i / 10, deep = 3.4 * Math.sqrt(1 - u * u); for (let j = 0; j <= deep; j++) lay(px + i, ph - j, 16 + Math.sqrt(1 - u * u) * 2 - j * 0.3, GOLD, 40 + q, j === 0 ? 0.2 : -0.04); }
    const heap = p.pan !== null && q > 0 ? 9 : C ? 6 : B ? 2 : A ? 2.5 : 3; for (let i = 0; i < heap * 4; i++) { const u = hash(i, 5 + q) * 2 - 1, hh = heap * (1 - u * u) * hash(i, 9); coin(px + u * 8, ph + 1 + hh, 15 + hash(i, 4), 45 + i % 4, 1.5); }
  }
}
function head(p, S, X) {
  const x0 = X(S) + 4 + p.bow * 0.55, y = S + 12 - p.bow * 0.5, g = -0.10 - p.bow * 0.04, c = Math.cos(g), n = Math.sin(g), P = (a, b) => [x0 + a * c - b * n, y + a * n + b * c];
  tube([[X(S) - 3, S + 3, 7.4], [...P(-1.5, -5), 7]], CAPE, 50, 16, -0.03, 0.8, (r, v) => (Math.sin(r * 1.3 + v * 2.5) > 0.5 ? -0.11 : 0.03));   // the cowl, wound round his neck
  for (let j = -13; j <= 13; j++) for (let i = -13; i <= 13; i++) {
    const [x, h] = [x0 + i, y + j], a = i * c + j * n, b = -i * n + j * c, e = (a / 9.8) ** 2 + (b / 11) ** 2; if (e > 1) continue;
    const q = ((a - 6.8) / 6) ** 2 + ((b + 1) / 8.4) ** 2; if (q < 0.8) { lay(x, h, 27, INK, 51); continue; }
    lay(x, h, 20 + Math.sqrt(1 - e) * 7 + (q < 1.35 ? 1 : 0), CAPE, 50, q < 1.35 ? 0.12 : 0);
  }
  // The mask: a long plate of dull gold set in the hood, a ridge for the nose, a dark cut for the eye, no light in it.
  for (let b = -8; b <= 5; b += 0.5) for (let a = 2.4; a <= 11; a += 0.5) {
    const t = (b + 8) / 13, front = 8 + 1.6 * Math.sin(clamp(t) * Math.PI) + (b > -2.2 && b < 1 ? 1.3 * (1 - Math.abs(b + 1.4) / 2.4) : 0), rear = 4 - 1.5 * Math.sin(clamp(t) * Math.PI); if (a > front || a < rear) continue;
    const eye = b > 0.3 && b < 2.3 && a > 4.8 && a < 8, mouth = Math.abs(b + 5) < 0.4 && a > 5.6; lay(...P(a, b), 29 + (a - rear) * 0.35, eye || mouth ? INK : MASK, eye || mouth ? 53 : 52, 0.16);
  }
  // The crown is grown into the skull: a band round the brow, and tines straight up out of the bone.
  tube([[...P(-9.4, 1.5), 1.5], [...P(-3, 4.3), 1.7], [...P(4, 6.6), 1.8], [...P(9.8, 7), 1.5]], GOLD, 54, 26, 0.02); const short = 1 - p.bow * 0.035;
  for (const [a, tall] of B ? [[-9.5, 9], [-5, 13], [-0.5, 10], [4.5, 17], [9.5, 12]] : R ? [[-9, 7], [-4.5, 11], [0, 14], [4.5, 11], [9, 7]] : [[-9.5, 9], [-5, 11], [-0.5, 14], [4.5, 16], [9.5, 19]]) {
    const foot = P(a, 3 + a * 0.33), tip = [foot[0] + (R ? a * 0.18 : 0) - n * tall * 0.4, foot[1] + tall * short]; tube([[...foot, B ? 1.7 : 1.3], [mix(foot[0], tip[0], 0.3), mix(foot[1], tip[1], 0.3), 0.9], [...tip, 0.6]], GOLD, 55 + Math.round(a), 25, 0.12); if (R) ball(...tip, 1.6, 1.6, COIN, 70, 26, 0.05);
  }
}
function ledger(p) {
  const b = p.book, z = 33;
  if (b.open) {
    for (let i = -10; i <= 10; i++) { const u = Math.abs(i) / 10, sag = 2.4 * Math.sin(u * Math.PI * 0.8); for (let j = 0; j <= 11; j++) { const x = b.dx + i, h = b.h + j + sag; if (j === 0) lay(x, h - 1, z - 1, BOOK, 80, 0.1); lay(x, h, z + (1 - u) * -2 + sag * 0.6, PAGE, 81 + (i < 0 ? 1 : 0), i === 0 ? -0.3 : j > 1 && j < 10 && j % 2 === 0 && Math.abs(i) > 1 && Math.abs(i) < 9 && hash(i, j) > 0.2 ? -0.24 : 0.06); } }
  } else {
    for (let i = -6; i <= 6; i++) for (let j = 0; j <= 15; j++) { const e = Math.min(6 - Math.abs(i), j, 15 - j), gilt = i > 4 && e > 0; lay(b.dx + i, b.h + j, z + Math.min(e, 1.5) * 0.8 - (gilt ? 1 : 0), gilt ? PAGE : BOOK, gilt ? 83 : 82, e < 1 ? 0.1 : 0.02); }
    for (const [i, j] of [[-5, 1], [-5, 14], [3, 1], [3, 14]]) ball(b.dx + i, b.h + j, 1.2, 1.2, GOLD, 84, z + 1, 0.05); ring(b.dx - 1, b.h + 7.5, 1, 2.8, GOLD, 85, z + 1.5, 0.08);
  }
  if (p.chain && !b.overhead) { const from = [b.dx - 3, b.h], to = [2, (50 - p.sink) * 0.6]; for (let i = 1; i < 8; i++) { const t = i / 8; ring(mix(from[0], to[0], t), mix(from[1], to[1], t) - Math.sin(t * Math.PI) * 6, 0.5, 1.2, IRON, 86 + i % 2, 31, 0.1); } }
}
function arms(p, S, X) {
  const b = p.book, sh = [X(S) + 5, S - 5], hand = b.overhead ? [b.dx + 1, b.h - 1] : b.floor ? [b.dx - 6, b.h + 12] : b.open ? [b.dx - 3, b.h - 1] : [b.dx - 1, b.h + 15], limb = B ? GOLD : ROBE;
  const elbow = (a, q) => { const l = Math.hypot(q[0] - a[0], q[1] - a[1]) || 1, d = Math.sqrt(Math.max(6, 15 * 15 - l * l / 4)) * 0.75; return b.overhead ? [(a[0] + q[0]) / 2 + d * 1.1, (a[1] + q[1]) / 2 - 2] : [(a[0] + q[0]) / 2 - d * 0.55, (a[1] + q[1]) / 2 - d * 0.6]; };
  const e = elbow(sh, hand), crease = (r, v) => (Math.sin(r * 0.9 + v * 1.5) > 0.7 ? -0.12 : 0);
  tube([[...sh, 5], [...e, 4], [mix(e[0], hand[0], 0.78), mix(e[1], hand[1], 0.78), 4.6]], ROBE, 90, b.overhead ? 17.5 : 26, 0.03, 0.8, crease); if (limb === GOLD) tube([[...e, 3], [...hand, 2.4]], GOLD, 91, b.overhead ? 19 : 29, -0.02, 0.9, r => (r % 5 < 1 ? -0.2 : 0));
  claw(hand, b.overhead ? 1 : -1, 92, 37);
  const w = p.backArm, far = b.overhead ? [b.dx - 5, b.h + 2] : w ? [-16 - 10 * Math.min(1, w), S - 12 + 5 * Math.min(1, w)] : p.wide ? [-18 - 4 * p.wide, S + 16 * p.wide] : [X(S) - 13, S * 0.42], fs = [X(S) - 5, S - 5], fe = b.overhead ? [-14, S + 12] : [mix(fs[0], far[0], 0.5) - 3, mix(fs[1], far[1], 0.5)];
  tube([[...fs, 4.6], [...fe, 4], [mix(fe[0], far[0], 0.8), mix(fe[1], far[1], 0.8), 4.2]], ROBE, 95, b.overhead ? 4 : 13, -0.06, 0.8, crease); claw(far, b.overhead || p.wide ? 1 : -1, 96, b.overhead ? 12 : 21);
}
// A gold hand, the fingers too long.
function claw([x, h], up, g, z) { ball(x, h, 2.6, 2.4, GOLD, g, z, 0.04); for (let i = 0; i < 4; i++) tube([[x - 2 + i * 1.6, h + up, 0.95], [x - 2.4 + i * 1.9, h + up * 4.5, 0.85], [x - 1.8 + i * 1.7, h + up * (7.5 - Math.abs(i - 1.5)), 0.5]], GOLD, g + 1 + (i % 2), z + 1, 0.06); }
