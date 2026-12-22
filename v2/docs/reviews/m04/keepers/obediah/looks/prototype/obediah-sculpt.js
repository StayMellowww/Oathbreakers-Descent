// Obediah sculpted: heights and materials, one light, seven tones, ink where one part stands over another.
import { hash } from "./materials.js";
export const W = 200, H = 140, OX = 90, OH = 8;
export const LOOK = "A";
export const grid = new Uint8Array(W * H);
const Z = new Float32Array(W * H), M = new Uint8Array(W * H), G = new Uint8Array(W * H), D = new Float32Array(W * H);
const clamp = (t, lo = 0, hi = 1) => Math.max(lo, Math.min(hi, t)), mix = (a, b, t) => a + (b - a) * t;
const TONES = 7, NONE = 255, INK = 200, ROBE = 0, APRON = 1, BRASS = 2, STEEL = 3, SKIN = 4, WOOD = 5, HOOD = 6, FRAME = 7;
const ramp = (a, b, c) => Array.from({ length: TONES }, (_, i) => { const t = i / (TONES - 1); return a.map((v, k) => (t < 0.5 ? mix(v, b[k], t * 2) : mix(b[k], c[k], t * 2 - 1))); });
const slate = ramp([0.07, 0.065, 0.12], [0.27, 0.255, 0.38], [0.66, 0.65, 0.84]), brass = ramp([0.17, 0.09, 0.05], [0.62, 0.44, 0.17], [1.0, 0.88, 0.52]);
const SETS = {
  A: { robe: slate, hood: ramp([0.08, 0.07, 0.13], [0.33, 0.30, 0.44], [0.74, 0.71, 0.90]), apron: ramp([0.10, 0.05, 0.04], [0.40, 0.255, 0.18], [0.80, 0.58, 0.42]), frame: brass },
  B: { robe: ramp([0.06, 0.07, 0.10], [0.22, 0.27, 0.34], [0.56, 0.66, 0.78]), hood: ramp([0.06, 0.07, 0.11], [0.27, 0.32, 0.41], [0.64, 0.74, 0.88]), apron: ramp([0.10, 0.05, 0.05], [0.36, 0.21, 0.17], [0.74, 0.50, 0.40]), frame: brass },
  C: { robe: ramp([0.12, 0.10, 0.15], [0.47, 0.43, 0.49], [0.93, 0.90, 0.92]), hood: ramp([0.13, 0.10, 0.15], [0.52, 0.47, 0.52], [0.98, 0.94, 0.94]), apron: ramp([0.08, 0.06, 0.13], [0.31, 0.25, 0.42], [0.66, 0.58, 0.82]), frame: ramp([0.08, 0.08, 0.12], [0.36, 0.35, 0.44], [0.78, 0.78, 0.90]) },
  D: { robe: ramp([0.09, 0.05, 0.08], [0.33, 0.20, 0.26], [0.72, 0.52, 0.58]), hood: ramp([0.09, 0.05, 0.08], [0.37, 0.23, 0.29], [0.78, 0.58, 0.64]), apron: ramp([0.07, 0.06, 0.08], [0.27, 0.22, 0.24], [0.62, 0.54, 0.54]), frame: brass },
}[LOOK];
export const PALETTE = [null, [0.026, 0.02, 0.045], ...[SETS.robe, SETS.apron, brass, ramp([0.14, 0.14, 0.20], [0.54, 0.55, 0.64], [0.97, 0.98, 1.0]), ramp([0.20, 0.15, 0.18], [0.60, 0.52, 0.56], [0.94, 0.87, 0.86]), ramp([0.09, 0.045, 0.035], [0.34, 0.19, 0.12], [0.74, 0.48, 0.30]), SETS.hood, SETS.frame].flat()];
export const GLOW = [0, 0, ...Array.from({ length: 8 }, (_, m) => Array.from({ length: TONES }, (_, i) => (m === BRASS || m === FRAME ? 0.03 * i : i > 4 ? 0.05 * (i - 4) : 0.03))).flat()];
const lay = (px, ph, z, m, g, d = 0) => { px = Math.round(px) + OX; ph = Math.round(ph) + OH; if (px < 1 || ph < 1 || px >= W - 1 || ph >= H - 1) return; const n = ph * W + px; if (z <= Z[n]) return; Z[n] = z; M[n] = m; G[n] = g; D[n] = d; };
function tube(pts, m, g, z, d = 0, squash = 1, skin = null) {
  let run = 0;
  for (let i = 0; i + 1 < pts.length; i++) {
    const [ax, ah, ar] = pts[i], [bx, bh, br] = pts[i + 1], dx = bx - ax, dh = bh - ah, l2 = dx * dx + dh * dh || 1e-6, R = Math.max(ar, br), l = Math.sqrt(l2);
    for (let h = Math.floor(Math.min(ah, bh) - R); h <= Math.max(ah, bh) + R; h++) for (let x = Math.floor(Math.min(ax, bx) - R); x <= Math.max(ax, bx) + R; x++) {
      const t = clamp(((x - ax) * dx + (h - ah) * dh) / l2), qx = x - ax - dx * t, qh = h - ah - dh * t, r = ar + (br - ar) * t, q = r * r - qx * qx - qh * qh;
      if (q >= 0) lay(x, h, z + Math.sqrt(q) * squash, m, g, d + (skin ? skin(run + t * l, (qh * dx - qx * dh) / l / r) : 0));
    }
    run += l;
  }
}
const ball = (x, h, rx, rh, m, g, z, d = 0, sq = 0.7) => { for (let j = -Math.ceil(rh); j <= rh; j++) for (let i = -Math.ceil(rx); i <= rx; i++) { const q = 1 - (i / rx) ** 2 - (j / rh) ** 2; if (q >= 0) lay(x + i, h + j, z + Math.sqrt(q) * Math.min(rx, rh) * sq, m, g, d); } };
const ring = (x, h, r0, r1, m, g, z, d = 0) => { for (let j = -r1; j <= r1; j++) for (let i = -r1; i <= r1; i++) { const q = Math.hypot(i, j); if (q <= r1 + 0.3 && q >= r0) lay(x + i, h + j, z + 1.2 - Math.abs(q - (r0 + r1) / 2) * 0.8, m, g, d); } };
const line = (a, b, r, m, g, z, d = 0) => tube([[...a, r], [...b, r]], m, g, z, d);
const gear = (x, h, r, turn, g, z) => { ring(x, h, r * 0.62, r, BRASS, g, z); for (let i = 0; i < 8; i++) { const t = turn + i * Math.PI / 4; line([x + Math.cos(t) * r, h + Math.sin(t) * r], [x + Math.cos(t) * (r + 1.6), h + Math.sin(t) * (r + 1.6)], 0.8, BRASS, g, z); if (i % 2) line([x, h], [x + Math.cos(t) * r, h + Math.sin(t) * r], 0.7, BRASS, g, z - 0.5, -0.1); } ball(x, h, 1.5, 1.5, BRASS, g, z + 1, 0.1); };
const dial = (x, h, r, time, g, z) => { ball(x, h, r, r, SKIN, g, z, 0.14, 0.12); ring(x, h, r - 0.4, r + 1, BRASS, g + 1, z + 2.4); for (let i = 0; i < 12; i++) { const t = i * Math.PI / 6; lay(x + Math.cos(t) * (r - 1.8), h + Math.sin(t) * (r - 1.8), z + 3, INK, g + 2); } line([x, h], [x + Math.sin(time) * (r - 2.2), h + Math.cos(time) * (r - 2.2)], 0.5, INK, g + 2, z + 3); line([x, h], [x + Math.sin(time * 5 + 2) * (r - 3.6), h + Math.cos(time * 5 + 2) * (r - 3.6)], 0.8, INK, g + 2, z + 3); };

export function sculpt(p) {
  Z.fill(-99); M.fill(NONE); G.fill(0); D.fill(0); grid.fill(0);
  const s = p.s, S = 64 - 27 * s, lean = 9 + 8 * s, cx = h => { const u = h / S; return -2 + lean * u ** 1.8; };
  frame(p, s, S, lean); boots(p, s); robe(p, s, S, cx); hood(p, s, S, lean); key(p); arms(p, s, S, lean);
  shade();
}
function frame(p, s, S, lean) {
  const g = -0.02 + 0.30 * s, len = 74 * (1 - 0.36 * s), bx = -21 + 5 * s, bh = 22 - 14 * s, ux = Math.sin(g), uh = Math.cos(g), P = (a, b) => [bx + ux * b + uh * a, bh + uh * b - ux * a], bob = p.bob;
  if (LOOK === "B") {
    // A long-case clock on his back: door of glass, the bob in it, a hood with a dial and a broken pediment.
    for (let b = -4; b <= len + 2; b += 0.5) for (let a = -5; a <= 13; a += 0.5) {
      const head = b > len - 21, foot = b < 5, half = head ? 9.6 : foot ? 9 : 7.4, u = a - 4; if (Math.abs(u) > half) continue;
      const [x, h] = P(a, b), glass = !head && !foot && Math.abs(u) < 4.4 && b > 8 && b < len - 24, edge = Math.min(half - Math.abs(u), 2);
      lay(x, h, -24 + (head ? 4 : foot ? 3 : 0) + edge * 0.9 - (glass ? 4 : 0), glass ? INK : WOOD, head ? 40 : foot ? 41 : 42, (Math.abs(b - 5) < 0.6 || Math.abs(b - (len - 21)) < 0.8 ? 0.16 : 0) + (hash(Math.round(a), 3) - 0.5) * 0.12);
    }
    const c = P(4, len - 9.5); dial(c[0], c[1], 6.4, p.time, 43, -16);
    for (const q of [-1, 1]) tube([[...P(4 + q * 10, len + 1), 1.8], [...P(4 + q * 6, len + 6), 1.8], [...P(4 + q * 3, len + 7), 1.4]], WOOD, 46, -18, 0.12);
    ball(...P(4, len + 6), 2, 2.4, BRASS, 47, -17, 0.1);
    const t = P(4 + bob * 14, 13); line(P(4, len - 24), t, 0.7, BRASS, 48, -22); ball(t[0], t[1], 3.8, 3.8, BRASS, 49, -20, 0.08);
    return;
  }
  const m = FRAME, top = len;
  for (const a of [0, 13]) { line(P(a, 0), P(a, top - 8), 1.25, m, 40 + a, -22, a ? 0.08 : -0.06); for (const b of [0, top - 8]) ball(...P(a, b), 2, 2, m, 41 + a, -20, 0.1); }
  line(P(-2, 0), P(15, 0), 1.6, m, 44, -21); line(P(-2, top - 8), P(15, top - 8), 1.6, m, 45, -21, 0.06); line(P(0, top * 0.42), P(13, top * 0.42), 0.9, m, 46, -24, -0.15);
  // Crest: an arch over the pivot, a plain finial.
  for (let i = 0; i < 10; i++) { const a = i / 10 * Math.PI, b = (i + 1) / 10 * Math.PI; line(P(6.5 - Math.cos(a) * 6.5, top - 7 + Math.sin(a) * 8), P(6.5 - Math.cos(b) * 6.5, top - 7 + Math.sin(b) * 8), 1.1, m, 47, -21, 0.05); }
  if (LOOK === "C") for (const [a, b] of [[0, 0.75], [13, 0.62], [4, 0.9]]) tube([[...P(a, top * b), 1.8], [...P(a + 1, top * b - 9), 1.5], [...P(a - 1, top * b - 17), 0.8]], ROBE, 60 + a, -17, -0.1);   // sheets hung to dry on it
  const c = P(6.5 + bob * 26, 11); line(P(6.5, top - 6), c, 0.8, BRASS, 48, -23, 0.05); ball(c[0], c[1], 5.6, 5.6, BRASS, 49, -21, 0.05);
  const v = P(6.5, top + 1), w = p.aim ?? 0.12; line(v, [v[0] + Math.sin(w) * 14, v[1] + Math.cos(w) * 14], 0.9, BRASS, 50, -18, 0.2); ball(v[0], v[1], 1.9, 1.9, BRASS, 51, -17, 0.15);
}
function boots(p, s) { for (const [x, d, z] of [[4, p.stride, -6], [-7, -p.stride, -3]]) { ball(x + d * 2 + 1 + 5 * s, 1.6, 5.4, 2.6, ROBE, 20 + z, z, -0.5); } }
function robe(p, s, S, cx) {
  const C = LOOK === "C";
  for (let h = 2; h <= S + 4; h++) {
    const u = h / S, end = u > 0.86 ? Math.sqrt(clamp(1 - ((u - 0.86) / 0.22) ** 2)) : 1, back = (11.5 - 1.5 * u + 5 * s * (1 - u) + (C ? 9 * (1 - u) ** 3 : 1.5 * (1 - u) ** 2)) * end, front = (11.5 - 3 * u + 6 * s * (1 - u)) * end, c = cx(h);
    for (let x = Math.ceil(c - back); x <= c + front; x++) {
      const v = x < c ? (x - c) / back : (x - c) / front, round = Math.sqrt(1 - v * v);
      if (h < 3 + 1.1 * Math.sin(v * 8 + 1) + (LOOK === "D" ? 5 * hash(x >> 1, 5) : 0)) continue;
      // Folds fall from the belt, wider to the hem; above it the cloth creases at the waist.
      const waist = u > 0.56, fold = waist ? Math.sin((h + x * 0.7) * 0.75) * 0.5 * clamp(1 - Math.abs(u - 0.66) / 0.12) : Math.sin(v * 7.5 + Math.sin(h * 0.07) * 0.8) * 1.5 * clamp(1.15 - u * 1.5);
      lay(x, h, round * 9 + fold, ROBE, 1, C ? 0.02 : 0);
      if (v > (C ? 0.35 : -0.08) && u > 0.17 && u < 0.93 && !(LOOK === "D" && u > 0.62)) {
        const leaf = waist ? 0 : Math.sin(v * 6 + 0.6) * 0.9 * (1 - u * 1.4);
        lay(x + (u < 0.5 ? 1 : 0), h, round * 9 + 2.7 + leaf, APRON, 2, (hash(x, h >> 1) - 0.5) * 0.08 + (h < S * 0.17 + 2 || (v < 0.03 && !C) ? 0.14 : 0));
      }
    }
  }
  const at = (h, v) => { const u = h / S; return cx(h) + v * (v < 0 ? 11.5 - 1.5 * u + 5 * s * (1 - u) : 11.5 - 3 * u + 6 * s * (1 - u)); }, b = S * 0.555;
  tube([[at(b, -0.96), b + 1, 1.5], [at(b, 0), b, 1.7], [at(b, 0.98), b + 0.5, 1.5]], APRON, 3, 10, -0.16); ball(at(b, 0.52), b, 2, 2, BRASS, 4, 12, 0.12);
  if (C) {
    // A blanket about his shoulders, drawn down his back to the floor.
    for (let h = 3; h <= S + 3; h++) { const u = h / S, w = (12.5 - 1.5 * u + 5 * s * (1 - u) + 13 * (1 - u) ** 3) * (u > 0.9 ? Math.sqrt(clamp(1 - ((u - 0.9) / 0.2) ** 2)) : 1), c = cx(h); for (let x = Math.ceil(c - w); x <= c - w * 0.12 + (u > 0.6 ? (u - 0.6) * 22 : 0); x++) { const v = (x - c) / w; lay(x, h, Math.sqrt(clamp(1 - v * v)) * 9 + 3.2 + Math.sin(v * 9 + h * 0.05) * 1.2, APRON, 5, h % 12 < 2 ? 0.2 : 0); } }
    return;
  }
  // The harness that holds the clock, a pouch at his hip, and tools hung from the belt.
  tube([[at(S * 0.9, -0.5), S * 0.96, 1.3], [at(S * 0.8, 0.2), S * 0.8, 1.3], [at(S * 0.66, -0.8), S * 0.64, 1.3]], APRON, 6, 11, 0.02);
  const q = at(b, -0.5); for (let j = -9; j <= -1; j++) for (let i = -4; i <= 4; i++) lay(q + i, b + j, 12 + Math.min(4.6 - Math.abs(i), 2) * 0.8, APRON, 7, j > -4 ? 0.14 : 0.02); ball(q, b - 4, 1.1, 1.1, BRASS, 8, 14, 0.15);
  const tool = (v, len, kind, g) => { const x = at(b, v), y = b - 2; line([x, y], [x, y - len], 0.7, STEEL, g, 14, 0.08); if (kind) { ring(x, y - len - 1, 1, 2, STEEL, g, 14, 0.12); lay(x, y - len - 3, 17, INK, g + 1); } else line([x - 2, y - len], [x + 2, y - len], 1, STEEL, g, 14, 0.12); };
  tool(0.08, 7 - 3 * s, 1, 10); tool(0.42, 14 - 6 * s, 0, 12); tool(0.74, 10 - 4 * s, 1, 14);
  if (LOOK === "D") {
    // His side stands open on the works that run him.
    const x = at(S * 0.74, 0.02), h = S * 0.75, r = 9 - 2 * s; for (let j = -r; j <= r; j++) for (let i = -8; i <= 8; i++) { const e = (i / 8) ** 2 + (j / r) ** 2; if (e <= 1) lay(x + i, h + j, 13, e > 0.8 ? BRASS : INK, e > 0.8 ? 16 : 17, 0); }
    ring(x - 1, h, 3.2, 4.8, BRASS, 18, 15, 0.05); for (let i = 0; i < 6; i++) { const t = p.time + i * Math.PI / 3; lay(x - 1 + Math.cos(t) * 6.2, h + Math.sin(t) * 6.2, 16, BRASS, 18, 0.1); } ball(x - 1, h, 1.4, 1.4, BRASS, 19, 16, 0.2);
  }
}
function hood(p, s, S, lean) {
  const X = lean + 6 + 3 * s, Y = S + 8 - 2 * s, g = -0.5 - 0.2 * s - (p.nod ?? 0), c = Math.cos(g), n = Math.sin(g), P = (a, b) => [X + a * c - b * n, Y + a * n + b * c], C = LOOK === "C", D4 = LOOK === "D";
  tube([[lean - 5, S - 2, 7.6], [...P(-4, -3), 8]], HOOD, 30, 7, -0.04, 0.9, (r, v) => Math.sin(v * 7 + r * 0.5) * 0.07);   // the cowl on his shoulders
  // The hood itself: deep, drawn to a point that falls behind.
  for (let j = -17; j <= 17; j++) for (let i = -17; i <= 19; i++) {
    const [x, h] = [X + i, Y + j], a = (i * c + j * n), b = (-i * n + j * c), e = (a / (a > 0 ? 12.2 : 10.5)) ** 2 + (b / (b > 0 ? 9.2 : 11)) ** 2; if (e > 1) continue;
    const q = ((a - 8) / 7.4) ** 2 + ((b + 3) / 8.2) ** 2;
    if (q < 0.72) { lay(x, h, 22, INK, 31); continue; }
    lay(x, h, 13 + Math.sqrt(1 - e) * 8 + (q < 1.25 ? 1.2 : 0), HOOD, 30, q < 1.25 ? 0.12 : Math.abs(b - 3 - a * 0.25) < 0.6 && a < 2 ? -0.12 : 0);
  }
  if (C) tube([[...P(-3, 7), 6], [...P(-11, 8), 5], [X - 19, Y + 2, 4], [X - 22, Y - 9, 3], [X - 21, Y - 18, 2]], HOOD, 30, 14, 0, 0.8, r => (r % 7 < 1.2 ? -0.1 : 0)), ball(X - 21, Y - 21, 2.8, 2.8, BRASS, 33, 14, 0.1);
  else tube([[...P(-1, 4), 5.6], [...P(-8, 5.5), 4.6], [...P(-13.5, 2.5), 2.8], [...P(-15.5, -2.5), 1.3]], HOOD, 30, 13.5, 0, 0.8);
  if (D4) { const [x, h] = P(8.4, -2.4); dial(x, h, 6, p.time, 34, 23); return; }
  // The loupe: a dull brass tube at the hollow's edge, its glass dark.
  const [x, h] = P(10.4, 1.2); tube([[...P(6.5, 2), 1.4], [x, h, 2]], BRASS, 34, 23, -0.05); ring(x, h, 1.5, 3, BRASS, 35, 25, 0.02); ball(x, h, 1.5, 1.5, STEEL, 36, 25, -0.42, 0.2); lay(x - 1, h + 1, 29, STEEL, 36, 0.2);
}
function key(p) {
  const [x, h] = p.hand, dx = Math.sin(p.ang), dh = -Math.cos(p.ang), L = p.shaft, at = (d, o = 0) => [x + dx * d + dh * o, h + dh * d - dx * o];
  line(at(-3), at(L), 1.25, STEEL, 70, 17, 0.02); for (const d of [3, 6]) line(at(d, -2.2), at(d, 2.2), 1, BRASS, 71, 18, 0.05);
  ring(...at(-9), 3.6, 6, BRASS, 72, 17); line(at(-13), at(-4), 0.7, BRASS, 73, 16.5, -0.1); for (const o of [-6.5, 6.5]) ball(...at(-9, o), 1.8, 1.8, BRASS, 74, 18, 0.05);
  for (const [d, l] of [[L - 1, 7], [L - 4, 4.5], [L - 7, 7]]) line(at(d, 0), at(d, l * p.bit), 1.1, BRASS, 75, 17.5, p.glint ? 0.3 : 0.06); line(at(L - 7, 7 * p.bit), at(L - 1, 7 * p.bit), 0.9, BRASS, 75, 17.5, p.glint ? 0.3 : 0);
}
function arms(p, s, S, lean) {
  const [hx, hh] = p.hand, sh = [lean - 2, S - 6], sleeve = LOOK === "D" ? BRASS : ROBE;
  const elbow = (a, b, k) => { const l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, d = Math.sqrt(Math.max(9, 16 * 16 - l * l / 4)) * 0.8 * k; return p.up ? [(a[0] + b[0]) / 2 + d, (a[1] + b[1]) / 2 + 2] : [(a[0] + b[0]) / 2 - Math.abs(b[1] - a[1]) / l * d * 0.6 - 1, (a[1] + b[1]) / 2 - Math.abs(b[0] - a[0]) / l * d]; };
  const far = p.far ?? [hx - Math.sin(p.ang) * 13 + 1, hh + Math.cos(p.ang) * 13 - 1], fs = [sh[0] + 5, sh[1]], fe = elbow(fs, far, 0.7);
  tube([[...fs, 4.6], [...fe, 4], [far[0] - 3, far[1], 3.2]], ROBE, 64, -4, -0.2); fingers(far, 65, 0, -0.1, 0.9);
  const e = elbow(sh, [hx, hh], 1), crease = (r, v) => (Math.sin(r * 0.95 + v * 1.6) > 0.72 ? -0.13 : 0);
  if (sleeve === BRASS) { tube([[...sh, 6], [...e, 4.4]], ROBE, 66, p.up ? 24 : 18, 0, 0.9, crease); tube([[...e, 3.6], [hx - 3, hh, 3]], BRASS, 67, p.up ? 26 : 20, 0, 1, r => (r % 5 < 1 ? -0.3 : 0)); ball(e[0], e[1], 4.2, 4.2, BRASS, 69, p.up ? 27 : 21, 0.05); }
  else { tube([[...sh, 6], [mix(sh[0], e[0], 0.5), mix(sh[1], e[1], 0.5), 5.2], [...e, 4.3], [p.up ? hx : hx - 4, p.up ? hh - 5 : hh + 0.5, 3.8]], ROBE, 66, p.up ? 24 : 18, 0.03, 0.9, crease); if (!p.up) tube([[hx - 5, hh + 0.5, 4.1], [hx - 3.4, hh + 0.4, 4.1]], ROBE, 67, 19.5, 0.14, 0.8); }
  fingers([hx, hh], 68, p.up ? 30 : 23, 0.04, 1);
}
function fingers([x, h], g, z, d, k) {
  ball(x - 1, h, 3 * k, 2.7 * k, SKIN, g, z, d); for (let i = 0; i < 3; i++) { line([x, h + 1.7 - i * 1.7], [x + 3 * k, h + 1.3 - i * 1.8], 0.95, SKIN, g + 1 + i, z + 1 + i * 0.2, d + 0.05); ball(x + 3.8 * k, h + 0.8 - i * 1.8, 1.1, 1, BRASS, g + 5, z + 2, d + 0.1); }   // brass thimbles
}
function shade() {
  const near = (q, g, z) => { const d = Z[q] - z; return M[q] < INK && d < 5 && d > -5 && (G[q] === g || Math.abs(d) < 1.2); };
  const inked = (q, g, z) => M[q] !== NONE && M[q] !== INK && G[q] !== g && Z[q] - z > 2.2, cast = (q, g, z) => q < W * H && M[q] !== NONE && G[q] !== g && Z[q] - z > 4;
  for (let j = 1; j < H - 1; j++) for (let i = 1; i < W - 1; i++) {
    const n = j * W + i, m = M[n]; if (m === NONE) continue; if (m === INK) { grid[n] = 1; continue; }
    const z = Z[n], g = G[n], thin = m === BRASS || m === STEEL || m === SKIN;
    if (!thin && (inked(n - 1, g, z) || inked(n + 1, g, z) || inked(n - W, g, z) || inked(n + W, g, z))) { grid[n] = 1; continue; }
    const l = near(n - 1, g, z), r = near(n + 1, g, z), b = near(n - W, g, z), t = near(n + W, g, z), gx = l && r ? (Z[n + 1] - Z[n - 1]) / 2 : r ? Z[n + 1] - z : l ? z - Z[n - 1] : 0, gh = b && t ? (Z[n + W] - Z[n - W]) / 2 : t ? Z[n + W] - z : b ? z - Z[n - W] : 0;
    let s = (0.52 - gx * 0.62 - gh * 0.62) / Math.sqrt(gx * gx + gh * gh + 1);
    if (cast(n + W * 2 + 1, g, z)) s -= 0.14; if (cast(n + W * 4 + 2, g, z)) s -= 0.1;
    s = 0.17 + s * 0.76 + D[n] + (M[n + W] === NONE ? 0.18 : 0) + (M[n - 1] === NONE && !thin ? 0.16 : 0);   // a cool rim down his back, from the window
    grid[n] = 2 + m * TONES + Math.floor(clamp(s, 0.13, 0.999) * TONES);
  }
}
