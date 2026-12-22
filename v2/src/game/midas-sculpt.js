// Midas-Vane's second look (4.11; the owner's pick, "The Treasurer", 2026-12-21): the auditor of his lock in the
// vestments of his old office. Laid in the Keepers' clay (keeper-clay.js) from one pose:
//   sink how far he is down, lean, bow (the head), trail (the hem, gliding), walk
//   tilt, raise: the scale worn as a yoke; pan: the near pan swung out, px ahead of him; grip: it is lifted in his hand
//   near, far: his hands, trailing and leading. He stands three-quarters on, so his shoulders are at the two
//   edges of him, under the cape's first fall, and no arm starts at his chest. nearUp, farUp: the fingers point up
//   book: { dx, h, open, flat }, its middle and its foot; chain: it is still chained to him; poor: his buttons are gone
import { hash } from "./materials.js";
import { INK, clamp, clay, mix, ramp } from "./keeper-clay.js";
const ROBE = 0, CAPE = 1, GOLD = 2, IRON = 3, PAGE = 4, BOOK = 5, MASK = 6, COIN = 7;
export const CLAY = clay({ W: 330, H: 160, OX: 104, OH: 6, thin: [GOLD, IRON, PAGE, COIN] });
const { clear, lay, tube, line, ball, ring, shade } = CLAY;
export const PALETTE = [null, [0.026, 0.02, 0.045], ...[
  ramp([0.10, 0.03, 0.06], [0.40, 0.11, 0.17], [0.82, 0.38, 0.40]), ramp([0.17, 0.14, 0.17], [0.62, 0.57, 0.58], [0.98, 0.95, 0.92]),
  ramp([0.19, 0.10, 0.05], [0.68, 0.48, 0.18], [1.0, 0.90, 0.56]), ramp([0.10, 0.10, 0.15], [0.38, 0.38, 0.47], [0.80, 0.82, 0.92]),
  ramp([0.30, 0.24, 0.18], [0.78, 0.71, 0.54], [1.0, 0.97, 0.84]), ramp([0.07, 0.04, 0.05], [0.27, 0.17, 0.16], [0.60, 0.44, 0.36]),
  ramp([0.15, 0.09, 0.05], [0.55, 0.42, 0.21], [0.96, 0.84, 0.54]), ramp([0.30, 0.17, 0.06], [0.86, 0.64, 0.25], [1.0, 0.95, 0.68]),
].flat()];
export const GLOW = [0, 0, ...Array.from({ length: 8 }, (_, m) => Array.from({ length: 7 }, (_, i) => (m === COIN ? 0.10 + 0.05 * i : m === GOLD ? 0.035 * i : i > 4 ? 0.05 * (i - 4) : 0.03))).flat()];
// Where his shoulders are, for the poses to reach from.
export const TALL = 50;
export const shoulders = p => { const S = TALL - p.sink, x = p.lean + p.bow * 0.35; return { near: [x - 11, S - 4], far: [x + 10, S - 4] }; };

let kept = "";
export function sculpt(p) {
  const key = JSON.stringify(p); if (key === kept) return; kept = key; clear();
  const S = TALL - p.sink, k = clamp(p.sink / 24), X = h => p.lean * clamp(h / S) + p.bow * 0.35 * clamp(h / S) ** 2, at = shoulders(p);
  arm(at.far, p.far, p.farUp, p.far[1] > S + 6 ? 8 : 17, 95, 0, p.far[0] - at.far[0] > 9 ? 1 : -1);
  robe(p, S, k, X); cape(p, S, X); yoke(p, S, X); head(p, S, X); ledger(p, S);
  arm(at.near, p.near, p.nearUp, p.near[1] > S + 6 ? 29 : 18, 105, 0.03, p.near[1] - at.near[1] > 6 || p.near[0] - at.near[0] < -8 ? -1 : 1);
  shade();
}
const coin = (x, h, z, g, r = 1.5) => ball(x, h, r, r, COIN, g, z, 0.02, 0.6);
// One arm: shoulder, elbow, wrist. q says to which side of the line from shoulder to hand the elbow goes.
function arm(a, b, up, z, g, d, q) {
  const dx = b[0] - a[0], dh = b[1] - a[1], l = Math.hypot(dx, dh) || 1, out = Math.sqrt(Math.max(9, 225 - l * l / 4)) * 0.8;
  const e = [(a[0] + b[0]) / 2 + q * dh / l * out, (a[1] + b[1]) / 2 - q * dx / l * out], to = t => [mix(e[0], b[0], t), mix(e[1], b[1], t)], crease = (r, v) => (Math.sin(r * 0.9 + v * 1.5) > 0.7 ? -0.12 : 0), fore = z + 6;
  tube([[...a, 5.6], [mix(a[0], e[0], 0.5), mix(a[1], e[1], 0.5), 5], [...e, 4.4]], ROBE, g, z, d, 0.8, crease);
  tube([[...e, 4.4], [...to(0.45), 4.2], [...to(0.76), 5]], ROBE, g, fore, d, 0.8, crease); tube([[...to(0.72), 5.1], [...to(0.8), 5.2]], GOLD, g + 1, fore + 0.6, d);
  // A gold hand, the fingers too long.
  const s = up ? 1 : -1; ball(...b, 2.6, 2.4, GOLD, g + 2, fore + 9, 0.04 + d); line(to(0.8), b, 1.7, GOLD, g + 2, fore + 4, d);
  for (let i = 0; i < 4; i++) tube([[b[0] - 2 + i * 1.6, b[1] + s, 0.95], [b[0] - 2.4 + i * 1.9, b[1] + s * 4.5, 0.85], [b[0] - 1.8 + i * 1.7, b[1] + s * (7.5 - Math.abs(i - 1.5)), 0.5]], GOLD, g + 3 + (i % 2), fore + 10, 0.06 + d);
}
function robe(p, S, k, X) {
  const back = u => mix(20 + 5 * k + p.trail * 9, 9.5, u ** 0.7), front = u => mix(15 + 8 * k, 8.5, u ** 0.7);
  for (let h = 0; h <= S + 2; h++) {
    const u = clamp(h / S), b = back(u), f = front(u), c = X(h) + (p.walk ? (1 - u) ** 2 * 2 : 0);
    for (let x = Math.ceil(c - b); x <= c + f; x++) {
      const v = x < c ? (x - c) / b : (x - c) / f, round = Math.sqrt(1 - v * v); if (h < 1.6 + 1.3 * Math.sin(v * 9 + 2) + (p.trail ? 3 * hash(x >> 1, 7) : 0)) continue;
      // The robe falls open over a close dark cassock, its edges turned back in gold.
      const slit = v > 0.10 && v < 0.62, edge = Math.abs(v - 0.10) < 0.055 || Math.abs(v - 0.62) < 0.055;
      lay(x, h, round * 11 + Math.sin(v * 9.5 + Math.sin(h * 0.06) * 0.7) * 1.7 * clamp(1.1 - u * 1.2) - (slit ? 1.8 : 0) + (edge ? 1.2 : 0), edge ? GOLD : ROBE, slit ? 2 : 1, slit ? -0.12 : 0);
    }
  }
  const at = (h, v) => { const u = clamp(h / S); return X(h) + v * (v < 0 ? back(u) : front(u)); };
  for (let i = 0; i < (p.poor ? 1 : 8); i++) { const h = S - 9 - i * 5; if (h > 4) coin(at(h, 0.36), h, 11.5, 5, 1.6); }
  for (let j = 0; j < 8; j++) for (const v of [-0.78, -0.42, -0.12, 0.8]) { const h = 5 + j * 6 + 4 * hash(j, Math.round(v * 9)); if (h < S - 8 && hash(j * 3, Math.round(v * 20)) > 0.75) coin(at(h, v), h, 11, 6, 1.1); }
  const b = S * 0.6; tube([[at(b, -0.95), b + 1, 1.5], [at(b, 0), b, 1.7], [at(b, 0.95), b, 1.5]], BOOK, 7, 10, -0.05); for (const v of [-0.6, -0.2, 0.36, 0.75]) ball(at(b, v), b, 1.8, 2, GOLD, 8, 12, 0.08);
}
// Four falls of pale cloth over his shoulders, each hemmed in gold points. The first lies over his sleeve.
function cape(p, S, X) {
  for (let r = 3; r >= 0; r--) {
    const top = S + 3, low = S - 5 - r * 4.6, w = 12 + r * 2.2, c = X(S) - 0.5;
    for (let h = Math.floor(low - 3); h <= top; h++) for (let x = Math.ceil(c - w - 2); x <= c + w + 1; x++) {
      const v = (x - c) / (w + (x < c ? 2 : 0)), t = clamp((top - h) / (top - low)); if (Math.abs(v) > Math.min(1, 0.5 + 0.55 * Math.sqrt(t))) continue;
      const point = 2.6 * Math.abs(Math.cos(v * 5.2 + r * 1.57)); if (h < low - point + 1.5) continue;
      const lip = h < low - point + 3; lay(x, h, (r ? 17 - r * 2.2 : 23.5) + Math.sqrt(1 - v * v) * 3.5 - t * 1.5 + Math.sin(v * 12 + r) * 0.6, lip ? GOLD : CAPE, 10 + r, lip ? 0.1 : 0);
    }
  }
}
function yoke(p, S, X) {
  const y = S + 4 + p.raise, t = p.tilt * 7, z = 27, c = X(S);
  for (const q of [-1, 1]) {
    const ex = c + q * 27, eh = y + q * t; tube([[c, y + 1, 2.3], [c + q * 9, y + 3 + q * t * 0.3, 2.1], [c + q * 17, y + 1.5 + q * t * 0.65, 1.6], [ex - q * 3, eh, 1.3]], GOLD, 30, z, 0.02);
    tube([[c + q * 10, y + 4 + q * t * 0.35, 1.2], [c + q * 13, y + 7 + q * t * 0.45, 0.9], [c + q * 16, y + 6.5 + q * t * 0.6, 0.6]], GOLD, 31, z + 0.5, 0.1);
    ring(ex, eh, 1.6, 3.6, GOLD, 32, z + 1, 0.05);
    const out = q > 0 && p.pan !== null; let px = ex, ph = Math.max(4, eh - 28); if (out) { px = 18 + p.pan; ph = 4; } if (q > 0 && p.grip) ph += (eh - 9 - ph) * p.grip;
    for (const d of [-9, 0, 9]) line([ex, eh - 3], [px + d, ph + 1], 0.55, d ? GOLD : IRON, 33 + d, 14 + (d ? 0 : -1), -0.06);
    for (let i = -10; i <= 10; i++) { const u = i / 10, deep = 3.4 * Math.sqrt(1 - u * u); for (let j = 0; j <= deep; j++) lay(px + i, ph - j, 16 + Math.sqrt(1 - u * u) * 2 - j * 0.3, GOLD, 40 + q, j === 0 ? 0.2 : -0.04); }
    // Swung out, the pan is heaped to the height it hurts at.
    const heap = out ? 8 : 3; for (let i = 0; i < heap * 4; i++) { const u = hash(i, 5 + q) * 2 - 1; coin(px + u * 8, ph + 1 + heap * (1 - u * u) * hash(i, 9), 15 + hash(i, 4), 45 + i % 4, 1.5); }
  }
}
function head(p, S, X) {
  const x0 = X(S) + 4 + p.bow * 0.55, y = S + 12 - p.bow * 0.5, g = -0.10 - p.bow * 0.03, c = Math.cos(g), n = Math.sin(g), P = (a, b) => [x0 + a * c - b * n, y + a * n + b * c];
  tube([[X(S) - 3, S + 3, 7.4], [...P(-1.5, -5), 7]], CAPE, 50, 24, -0.03, 0.8, (r, v) => (Math.sin(r * 1.3 + v * 2.5) > 0.5 ? -0.11 : 0.03));   // the cowl, wound round his neck
  for (let j = -14; j <= 14; j++) for (let i = -14; i <= 14; i++) {
    const a = i * c + j * n, b = -i * n + j * c, e = (a / 9.8) ** 2 + (b / 11) ** 2; if (e > 1) continue;
    const q = ((a - 6.8) / 6) ** 2 + ((b + 1) / 8.4) ** 2; if (q < 0.8) { lay(x0 + i, y + j, 34, INK, 51); continue; }
    lay(x0 + i, y + j, 27 + Math.sqrt(1 - e) * 7 + (q < 1.35 ? 1 : 0), CAPE, 50, q < 1.35 ? 0.12 : -0.04);
  }
  // The mask: a long plate of dull gold set in the hood, a ridge for the nose, a dark cut for the eye, no light in it.
  for (let b = -8; b <= 5; b += 0.5) for (let a = 2.4; a <= 11; a += 0.5) {
    const t = clamp((b + 8) / 13), front = 8 + 1.6 * Math.sin(t * Math.PI) + (b > -2.2 && b < 1 ? 1.3 * (1 - Math.abs(b + 1.4) / 2.4) : 0), rear = 4 - 1.5 * Math.sin(t * Math.PI); if (a > front || a < rear) continue;
    const cut = (b > 0.3 && b < 2.3 && a > 4.8 && a < 8) || (Math.abs(b + 5) < 0.4 && a > 5.6); lay(...P(a, b), 36 + (a - rear) * 0.35, cut ? INK : MASK, cut ? 53 : 52, 0.16);
  }
  // The crown is grown into the skull: a band round the brow, and jewelled tines straight out of the bone.
  tube([[...P(-9.4, 1.5), 1.5], [...P(-3, 4.3), 1.7], [...P(4, 6.6), 1.8], [...P(9.8, 7), 1.5]], GOLD, 54, 33, 0.02);
  for (const [a, tall] of [[-9, 7], [-4.5, 11], [0, 14], [4.5, 11], [9, 7]]) {
    const foot = P(a, 3 + a * 0.33), l = tall * (1 - p.bow * 0.02), tip = [foot[0] + a * 0.18 - n * l * 0.9, foot[1] + l * c]; tube([[...foot, 1.3], [mix(foot[0], tip[0], 0.3), mix(foot[1], tip[1], 0.3), 0.9], [...tip, 0.6]], GOLD, 55 + Math.round(a), 32, 0.12); ball(...tip, 1.6, 1.6, COIN, 70, 33, 0.05);
  }
}
function ledger(p, S) {
  const b = p.book, z = b.back ? 12 : 26;
  if (b.open) for (let i = -10; i <= 10; i++) { const u = Math.abs(i) / 10, sag = 2.4 * Math.sin(u * Math.PI * 0.8); for (let j = 0; j <= (b.flat ? 4 : 11); j++) { const x = b.dx + i, h = b.h + j + sag; if (j === 0) lay(x, h - 1, z - 1, BOOK, 80, 0.1); lay(x, h, z + (1 - u) * -2 + sag * 0.6, PAGE, 81 + (i < 0 ? 1 : 0), i === 0 ? -0.3 : j > 1 && j < 10 && j % 2 === 0 && Math.abs(i) > 1 && Math.abs(i) < 9 && hash(i, j) > 0.2 ? -0.24 : 0.06); } }
  else if (b.flat) { for (let i = -9; i <= 9; i++) for (let j = 0; j <= 8; j++) { const gilt = j > 1 && j < 7 && i < 8; lay(b.dx + i, b.h + j, z + (gilt ? 0 : 1), gilt ? PAGE : BOOK, gilt ? 83 : 82, gilt ? (j % 2 ? -0.1 : 0) : 0.1); } for (const q of [-5, 4]) for (let j = 0; j <= 8; j++) lay(b.dx + q, b.h + j, z + 2, GOLD, 85, 0.08); }
  else {
    for (let i = -6; i <= 6; i++) for (let j = 0; j <= 15; j++) { const e = Math.min(6 - Math.abs(i), j, 15 - j), gilt = i > 4 && e > 0; lay(b.dx + i, b.h + j, z + Math.min(e, 1.5) * 0.8 - (gilt ? 1 : 0), gilt ? PAGE : BOOK, gilt ? 83 : 82, e < 1 ? 0.1 : 0.02); }
    for (const [i, j] of [[-5, 1], [-5, 14], [3, 1], [3, 14]]) ball(b.dx + i, b.h + j, 1.2, 1.2, GOLD, 84, z + 1, 0.05); ring(b.dx - 1, b.h + 7.5, 1, 2.8, GOLD, 85, z + 1.5, 0.08);
  }
  if (p.chain && b.h < S) { const to = [p.lean * 0.6 + 2, S * 0.6]; for (let i = 1; i < 8; i++) { const t = i / 8; ring(mix(b.dx - 3, to[0], t), Math.max(2, mix(b.h, to[1], t) - Math.sin(t * Math.PI) * 6), 0.5, 1.2, IRON, 86 + i % 2, 17, 0.1); } }
}
