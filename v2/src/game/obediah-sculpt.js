// Obediah's second look (4.11; the owner's pick, "The Long Case", 2026-12-21): the horologist of his lock,
// bowed under a whole long-case clock. Laid in the Keepers' clay (keeper-clay.js) from one pose:
//   s 0 standing .. 1 kneeling, lift 1 px of breath, nod, stride
//   hand, ang, shaft, bit: the great key, where it is held, its way (0 down, +pi/2 ahead), its length, its teeth
//   near, far: where his hands are when they are not on the key; crank: the winding handle's turn
//   time: the dial's two hands [long, short]; aim: the Hour Hand swung out of the dial; bare: the hand is gone
import { hash } from "./materials.js";
import { INK, clamp, clay, mix, ramp } from "./keeper-clay.js";
const W = 220, H = 144, OX = 96, OH = 4;
const ROBE = 0, APRON = 1, BRASS = 2, STEEL = 3, SKIN = 4, WOOD = 5, HOOD = 6, HOT = 7;
export const CLAY = clay({ W, H, OX, OH, thin: [BRASS, STEEL, SKIN, HOT] });
const { clear, lay, tube, line, ball, ring, shade } = CLAY;
export const PALETTE = [null, [0.026, 0.02, 0.045], ...[
  ramp([0.06, 0.07, 0.10], [0.22, 0.27, 0.34], [0.56, 0.66, 0.78]), ramp([0.10, 0.05, 0.05], [0.36, 0.21, 0.17], [0.74, 0.50, 0.40]),
  ramp([0.17, 0.09, 0.05], [0.62, 0.44, 0.17], [1.0, 0.88, 0.52]), ramp([0.14, 0.14, 0.20], [0.54, 0.55, 0.64], [0.97, 0.98, 1.0]),
  ramp([0.20, 0.15, 0.18], [0.60, 0.52, 0.56], [0.94, 0.87, 0.86]), ramp([0.09, 0.045, 0.035], [0.34, 0.19, 0.12], [0.74, 0.48, 0.30]),
  ramp([0.06, 0.07, 0.11], [0.27, 0.32, 0.41], [0.64, 0.74, 0.88]), ramp([0.70, 0.46, 0.18], [0.98, 0.78, 0.40], [1.0, 0.96, 0.74]),
].flat()];
export const GLOW = [0, 0, ...Array.from({ length: 8 }, (_, m) => Array.from({ length: 7 }, (_, i) => (m === HOT ? 0.55 + 0.05 * i : m === BRASS ? 0.03 * i : i > 4 ? 0.05 * (i - 4) : 0.03))).flat()];
// The dial's middle as last laid down: standing, the Hour Hand is shot from here (obediah.js, handLine).
export const DIAL = [0, 0];

let kept = "";
export function sculpt(p) {
  const key = JSON.stringify(p); if (key === kept) return; kept = key;
  clear();
  const s = p.s, S = 64 - 27 * s + (p.lift ?? 0), lean = 9 + 8 * s, cx = h => { const u = h / S; return -2 + lean * u ** 1.8; };
  longcase(p, s); boots(p, s); robe(s, S, cx); hood(p, s, S, lean); if (p.crank !== undefined) crank(p); greatKey(p); arms(p, S, lean);
  shade();
}
// The clock: a door of glass with the bob in it, a hood with the dial, a broken pediment. It never shrinks:
// when he goes down it comes to the floor and leans on him.
const GRAIN = Array.from({ length: 24 }, (_, a) => (hash(a, 3) - 0.5) * 0.12);
function longcase(p, s) {
  const g = -0.02 + 0.44 * s, len = 74, bx = mix(-17, -31, s), bh = mix(26, 3, s), ux = Math.sin(g), uh = Math.cos(g), P = (a, b) => [bx + ux * b + uh * a, bh + uh * b - ux * a];
  for (let b = -4; b <= len + 2; b += 0.5) for (let u = -9.5; u <= 9.5; u += 0.5) {
    const head = b > len - 21, foot = b < 5, half = head ? 9.6 : foot ? 9 : 7.4; if (Math.abs(u) > half) continue;
    const [x, h] = P(u + 4, b), glass = !head && !foot && Math.abs(u) < 4.4 && b > 8 && b < len - 24;
    lay(x, h, -24 + (head ? 4 : foot ? 3 : 0) + Math.min(half - Math.abs(u), 2) * 0.9 - (glass ? 4 : 0), glass ? INK : WOOD, head ? 40 : foot ? 41 : 42, (Math.abs(b - 5) < 0.6 || Math.abs(b - (len - 21)) < 0.8 ? 0.16 : 0) + GRAIN[Math.round(u) + 10]);
  }
  for (const q of [-1, 1]) tube([[...P(4 + q * 10, len + 1), 1.8], [...P(4 + q * 6, len + 6), 1.8], [...P(4 + q * 3, len + 7), 1.4]], WOOD, 46, -18, 0.12);
  ball(...P(4, len + 6), 2, 2.4, BRASS, 47, -17, 0.1);
  const t = P(4 + p.bob * 14, 13); line(P(4, len - 24), t, 0.7, BRASS, 48, -22); ball(t[0], t[1], 3.8, 3.8, BRASS, 49, -20, 0.08);
  const [x, h] = P(4, len - 9.5), r = 6.4, z = -16, [long, short] = p.time, tip = (w, d) => [x + Math.sin(w + g) * d, h + Math.cos(w + g) * d];
  DIAL[0] = x; DIAL[1] = h;
  ball(x, h, r, r, SKIN, 43, z, 0.14, 0.12); ring(x, h, r - 0.4, r + 1, BRASS, 44, z + 2.4);
  for (let i = 0; i < 12; i++) lay(...tip(i * Math.PI / 6, r - 1.8), z + 3, INK, 45);
  if (!p.bare) line([x, h], tip(long, r - 2.2), 0.5, INK, 45, z + 3);
  line([x, h], tip(short, r - 3.6), 0.8, INK, 45, z + 3);
  if (p.aim !== undefined) {
    // The Hour Hand, grown out of the dial: a blade with a counterweight, in front of his shoulder.
    const c = Math.cos(p.aim), n = Math.sin(p.aim), at = (d, o = 0) => [x + n * d + c * o, h + c * d - n * o], m = p.hot ? HOT : BRASS;
    line(at(-5), at(p.reach), 1.1, m, 90, 34, 0.1); tube([[...at(p.reach * 0.55), 1], [...at(p.reach * 0.72), 2.6], [...at(p.reach), 0.6]], m, 90, 34, 0.1); ball(...at(-5), 2, 2, m, 91, 34); ball(x, h, 2, 2, m, 92, 35, 0.1);
  }
}
function boots(p, s) { for (const [x, d, z] of [[4, p.stride, -6], [-7, -p.stride, -3]]) ball(x + d * 2 + 1 + 5 * s, 1.6, 5.4, 2.6, ROBE, 20 + z, z, -0.5); }
function robe(s, S, cx) {
  const back = u => 11.5 - 1.5 * u + 5 * s * (1 - u), front = u => 11.5 - 3 * u + 6 * s * (1 - u);
  for (let h = 2; h <= S + 4; h++) {
    const u = h / S, end = u > 0.86 ? Math.sqrt(clamp(1 - ((u - 0.86) / 0.22) ** 2)) : 1, b = (back(u) + 1.5 * (1 - u) ** 2) * end, f = front(u) * end, c = cx(h);
    for (let x = Math.ceil(c - b); x <= c + f; x++) {
      const v = x < c ? (x - c) / b : (x - c) / f, round = Math.sqrt(1 - v * v);
      if (h < 3 + 1.1 * Math.sin(v * 8 + 1)) continue;
      // Folds fall from the belt, wider to the hem; above it the cloth creases at the waist.
      const waist = u > 0.56, fold = waist ? Math.sin((h + x * 0.7) * 0.75) * 0.5 * clamp(1 - Math.abs(u - 0.66) / 0.12) : Math.sin(v * 7.5 + Math.sin(h * 0.07) * 0.8) * 1.5 * clamp(1.15 - u * 1.5);
      lay(x, h, round * 9 + fold, ROBE, 1);
      if (v > -0.08 && u > 0.17 && u < 0.93) lay(x + (u < 0.5 ? 1 : 0), h, round * 9 + 2.7 + (waist ? 0 : Math.sin(v * 6 + 0.6) * 0.9 * (1 - u * 1.4)), APRON, 2, (hash(Math.round(x - c), h >> 1) - 0.5) * 0.08 + (h < S * 0.17 + 2 || v < 0.03 ? 0.14 : 0));
    }
  }
  const at = (h, v) => { const u = h / S; return cx(h) + v * (v < 0 ? back(u) : front(u)); }, b = S * 0.555;
  tube([[at(b, -0.96), b + 1, 1.5], [at(b, 0), b, 1.7], [at(b, 0.98), b + 0.5, 1.5]], APRON, 3, 10, -0.16); ball(at(b, 0.52), b, 2, 2, BRASS, 4, 12, 0.12);
  // The harness that holds the clock, a pouch at his hip, and tools hung from the belt.
  tube([[at(S * 0.9, -0.5), S * 0.96, 1.3], [at(S * 0.8, 0.2), S * 0.8, 1.3], [at(S * 0.66, -0.8), S * 0.64, 1.3]], APRON, 6, 11, 0.02);
  const q = at(b, -0.5); for (let j = -9; j <= -1; j++) for (let i = -4; i <= 4; i++) lay(q + i, b + j, 12 + Math.min(4.6 - Math.abs(i), 2) * 0.8, APRON, 7, j > -4 ? 0.14 : 0.02); ball(q, b - 4, 1.1, 1.1, BRASS, 8, 14, 0.15);
  const tool = (v, len, kind, g) => { const x = at(b, v), y = b - 2; line([x, y], [x, y - len], 0.7, STEEL, g, 14, 0.08); if (kind) { ring(x, y - len - 1, 1, 2, STEEL, g, 14, 0.12); lay(x, y - len - 3, 17, INK, g + 1); } else line([x - 2, y - len], [x + 2, y - len], 1, STEEL, g, 14, 0.12); };
  tool(0.08, 7 - 3 * s, 1, 10); tool(0.42, 14 - 6 * s, 0, 12); tool(0.74, 10 - 4 * s, 1, 14);
}
function hood(p, s, S, lean) {
  const X = lean + 6 + 3 * s, Y = S + 8 - 2 * s, g = -0.5 - 0.2 * s - (p.nod ?? 0), c = Math.cos(g), n = Math.sin(g), P = (a, b) => [X + a * c - b * n, Y + a * n + b * c];
  tube([[lean - 5, S - 2, 7.6], [...P(-4, -3), 8]], HOOD, 30, 7, -0.04, 0.9, (r, v) => Math.sin(v * 7 + r * 0.5) * 0.07);   // the cowl on his shoulders
  // The hood: deep, a black hollow in it, drawn to a point that falls behind.
  for (let j = -17; j <= 17; j++) for (let i = -17; i <= 19; i++) {
    const [x, h] = [X + i, Y + j], a = (i * c + j * n), b = (-i * n + j * c), e = (a / (a > 0 ? 12.2 : 10.5)) ** 2 + (b / (b > 0 ? 9.2 : 11)) ** 2; if (e > 1) continue;
    const q = ((a - 8) / 7.4) ** 2 + ((b + 3) / 8.2) ** 2;
    if (q < 0.72) { lay(x, h, 22, INK, 31); continue; }
    lay(x, h, 13 + Math.sqrt(1 - e) * 8 + (q < 1.25 ? 1.2 : 0), HOOD, 30, q < 1.25 ? 0.12 : Math.abs(b - 3 - a * 0.25) < 0.6 && a < 2 ? -0.12 : 0);
  }
  tube([[...P(-1, 4), 5.6], [...P(-8, 5.5), 4.6], [...P(-13.5, 2.5), 2.8], [...P(-15.5, -2.5), 1.3]], HOOD, 30, 13.5, 0, 0.8);
  // The loupe: a dull brass tube at the hollow's edge, its glass dark.
  const [x, h] = P(10.4, 1.2); tube([[...P(6.5, 2), 1.4], [x, h, 2]], BRASS, 34, 23, -0.05); ring(x, h, 1.5, 3, BRASS, 35, 25, 0.02); ball(x, h, 1.5, 1.5, STEEL, 36, 25, -0.42, 0.2); lay(x - 1, h + 1, 29, STEEL, 36, 0.2);
}
function greatKey(p) {
  const [x, h] = p.hand, dx = Math.sin(p.ang), dh = -Math.cos(p.ang), L = p.shaft, at = (d, o = 0) => [x + dx * d + dh * o, h + dh * d - dx * o], m = p.glint ? HOT : BRASS;
  line(at(-3), at(L), 1.25, STEEL, 70, 17, p.glint ? 0.2 : 0.02); for (const d of [3, 6]) line(at(d, -2.2), at(d, 2.2), 1, BRASS, 71, 18, 0.05);
  ring(...at(-9), 3.6, 6, BRASS, 72, 17); line(at(-13), at(-4), 0.7, BRASS, 73, 16.5, -0.1); for (const o of [-6.5, 6.5]) ball(...at(-9, o), 1.8, 1.8, BRASS, 74, 18, 0.05);
  for (const [d, l] of [[L - 1, 7], [L - 4, 4.5], [L - 7, 7]]) line(at(d, 0), at(d, l * p.bit), 1.1, m, 75, 17.5, 0.06); line(at(L - 7, 7 * p.bit), at(L - 1, 7 * p.bit), 0.9, m, 75, 17.5);
}
function crank(p) { const [x, h] = CRANK; ring(x, h, 1.6, 4, BRASS, 80, 24, 0.05); ball(x, h, 1.4, 1.4, BRASS, 81, 25, 0.15); line([x, h], p.near, 0.9, BRASS, 82, 26, 0.1); }
export const CRANK = [16, 17];
function arms(p, S, lean) {
  const [hx, hh] = p.near ?? p.hand, up = hh > S + 4, sh = [lean - 2, S - 6];
  const elbow = (a, b, k, high) => { const l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, d = Math.sqrt(Math.max(9, 16 * 16 - l * l / 4)) * 0.8 * k; return high ? [(a[0] + b[0]) / 2 + d, (a[1] + b[1]) / 2 + 2] : [(a[0] + b[0]) / 2 - Math.abs(b[1] - a[1]) / l * d * 0.6 - 1, (a[1] + b[1]) / 2 - Math.abs(b[0] - a[0]) / l * d]; };
  const far = p.far ?? (p.near ? [p.hand[0] + 1, p.hand[1]] : [p.hand[0] - Math.sin(p.ang) * 13 + 1, p.hand[1] + Math.cos(p.ang) * 13 - 1]), fs = [sh[0] + 5, sh[1]], fe = elbow(fs, far, 0.7, far[1] > S + 4);
  tube([[...fs, 4.6], [...fe, 4], [far[0] - 3, far[1], 3.2]], ROBE, 64, -4, -0.2); fingers(far, 65, p.near ? 18 : 0, -0.1, 0.9);
  const e = elbow(sh, [hx, hh], 1, up), crease = (r, v) => (Math.sin(r * 0.95 + v * 1.6) > 0.72 ? -0.13 : 0), z = up ? 24 : p.near ? 22 : 18, back = hx < e[0] && !up ? -1 : 1;
  tube([[...sh, 6], [mix(sh[0], e[0], 0.5), mix(sh[1], e[1], 0.5), 5.2], [...e, 4.3], [up ? hx : hx - 4 * back, up ? hh - 5 : hh + 0.5, 3.8]], ROBE, 66, z, 0.03, 0.9, crease);
  if (!up) tube([[hx - 5 * back, hh + 0.5, 4.1], [hx - 3.4 * back, hh + 0.4, 4.1]], ROBE, 67, z + 1.5, 0.14, 0.8);
  fingers([hx, hh], 68, up ? 30 : z + 5, 0.04, 1);
}
function fingers([x, h], g, z, d, k) {
  ball(x - 1, h, 3 * k, 2.7 * k, SKIN, g, z, d); for (let i = 0; i < 3; i++) { line([x, h + 1.7 - i * 1.7], [x + 3 * k, h + 1.3 - i * 1.8], 0.95, SKIN, g + 1 + i, z + 1 + i * 0.2, d + 0.05); ball(x + 3.8 * k, h + 0.8 - i * 1.8, 1.1, 1, BRASS, g + 5, z + 2, d + 0.1); }   // brass thimbles
}
