// Syrinx sculpted in the Keepers' clay (4.11): the same joints and poses as 4.8d (syrinx-art.js), now with
// light on her body, a cape torn at the hem, and the mirror shards of her shoulder as cut, two-faced panes.
import { clay, ramp, mix, INK, TONES } from "./keeper-clay.js";
import { hash } from "./materials.js";
const LEATHER = 0, HOOD = 1, CAPE = 2, SILVER = 3, SHARD = 4, STEEL = 5, SHAFT = 6, BRAID = 7;
export const W = 176, H = 116, OX = 88, OH = 8;   // the grid, her centre column, and the rows kept under her feet
const CLAY = clay({ W, H, OX, OH, thin: [SILVER, SHARD, STEEL, SHAFT] }), { clear, lay, tube, line, ball } = CLAY;
export const PALETTE = [null, [0.045, 0.04, 0.07],
  ...ramp([0.10, 0.09, 0.16], [0.29, 0.28, 0.43], [0.66, 0.66, 0.88]), ...ramp([0.10, 0.09, 0.16], [0.26, 0.25, 0.38], [0.58, 0.57, 0.78]), ...ramp([0.18, 0.19, 0.29], [0.45, 0.48, 0.61], [0.82, 0.86, 1.0]),
  ...ramp([0.38, 0.41, 0.54], [0.70, 0.73, 0.85], [0.90, 0.92, 1.0]), ...ramp([0.26, 0.30, 0.46], [0.60, 0.66, 0.84], [0.96, 0.98, 1.0]), ...ramp([0.34, 0.36, 0.48], [0.64, 0.67, 0.80], [0.95, 0.97, 1.0]),
  ...ramp([0.12, 0.11, 0.18], [0.28, 0.27, 0.39], [0.52, 0.51, 0.68]), ...ramp([0.07, 0.06, 0.11], [0.24, 0.22, 0.34], [0.52, 0.50, 0.70])];
const GLOW = [0.18, 0.15, 0.2, 0.42, 0.26, 0.5, 0.06, 0.1];
export const SHINE = PALETTE.map((_, i) => (i > 1 ? GLOW[Math.floor((i - 2) / TONES)] * (0.15 + ((i - 2) % TONES) * 0.15) : 0.02));
// The mask by rows from the brow down: where it begins and ends, from the hood's centre.
export const MASK = [[3, 4], [2, 5], [2, 5], [2, 6], [2, 6], [2, 6], [2, 5], [2, 5], [3, 5], [3, 4]];
// The shards: [ahead of the shoulder, over it, the way each points (0 ahead, 90 up), its length, its half width].
const SHARDS = [[-3, 2, 158, 9, 1.5], [-2, 3, 128, 10, 1.6], [0, 3, 98, 9, 1.5], [1, 2, 72, 5, 1.2], [-3, 0, 190, 8, 1.4], [2, 0, 10, 4, 1.2], [-2, -2, 222, 7, 1.4], [1, -2, 318, 5, 1.2], [0, -4, 262, 7, 1.4], [2, -9, 236, 4, 1.1], [3, -11, 300, 4, 1.1]];

// A pane of mirror: a kite, one long half in the light and the other in shade, and a bright spine between.
function pane(x, h, deg, long, wide, z, g) {
  const c = Math.cos(deg * Math.PI / 180), s = Math.sin(deg * Math.PI / 180);
  for (let u = -2; u <= long; u += 0.5) { const w = u < long * 0.3 ? wide * (0.55 + 0.45 * (u + 2) / (long * 0.3 + 2)) : wide * (1 - (u - long * 0.3) / (long * 0.72)); for (let v = -w; v <= w; v += 0.5) lay(x + c * u - s * v, h + s * u + c * v, z + (w - Math.abs(v)) * 0.3, SHARD, g, Math.abs(v) < 0.4 ? 0.3 : (v > 0) === (c > -0.2) ? 0.12 : -0.3); }
}

let kept = "";
// p: her joints (poseOf in syrinx-art.js). Gives the shaded grid of palette numbers.
export function sculpt(p, { masked = true, spear = true } = {}) {
  const key = JSON.stringify([p, masked, spear], (_, v) => (typeof v === "number" ? Math.round(v * 20) / 20 : v)); if (key === kept) return CLAY.grid; kept = key; clear();
  const [hx, hh] = p.hip, [nx, nh] = p.neck, [cx, ch] = p.head, [tx, th] = p.tail, along = Math.atan2(nh - hh, nx - hx), ux = Math.cos(along), uh = Math.sin(along);
  cape([nx - 1, nh + 1], [tx, th]);
  // Legs: fitted leather, a band round the thigh, a high boot with its cuff.
  const leg = (knee, foot, r, z, g, d) => {
    tube([[hx, hh, r], [...knee, r * 0.66]], LEATHER, g, z, d, 0.9, q => (q > 7 && q < 8.6 ? -0.24 : q > 8.6 && q < 9.6 ? 0.12 : 0)); tube([[...knee, r * 0.64], [mix(knee[0], foot[0], 0.35), mix(knee[1], foot[1], 0.35), r * 0.62], [...foot, r * 0.36]], LEATHER, g + 1, z + 1, d - 0.02, 0.9, q => (q < 1.4 ? 0.16 : q < 2.6 ? -0.2 : 0));
    tube([[...foot, 1.4], [foot[0] + 4.5, foot[1], 0.7]], LEATHER, g + 1, z + 1, d); };
  leg(p.k2, p.f2, 4.1, -5, 10, -0.12); leg(p.k1, p.f1, 4.7, 3, 20, 0.02);
  // The trunk: hips, a slim waist, a corselet cut in panels, a belt with its silver clasp.
  const at = t => [mix(hx, nx, t), mix(hh, nh, t)], waist = at(0.42), chest = at(0.8);
  tube([[hx, hh, 4.9], [...waist, 3.6], [...chest, 5.1], [...p.neck, 2.6]], LEATHER, 30, 5, 0.02, 0.95, (q, v) => (Math.abs(v - 0.15) < 0.1 && q > 7 ? -0.2 : q > 7 && q < 16 && Math.floor(q) % 3 === 0 ? -0.13 : 0));
  const belt = at(0.2); line([belt[0] - uh * 4, belt[1] + ux * 4], [belt[0] + uh * 4.5, belt[1] - ux * 4.5], 1, SHAFT, 31, 11, -0.1); lay(belt[0] + uh * 3, belt[1] - ux * 3, 14, STEEL, 32, 0.3); lay(belt[0] + uh * 3, belt[1] - ux * 3 + 1, 14, STEEL, 32, 0.1);
  const sh = [chest[0] + ux * 2, chest[1] + uh * 2];
  if (spear) lance(p);
  // The near arm: a sleeve, a bracer, a gloved hand.
  const mx = (sh[0] + p.hand[0]) / 2, mh = (sh[1] + p.hand[1]) / 2, l = Math.hypot(p.hand[0] - sh[0], p.hand[1] - sh[1]), k = Math.sqrt(Math.max(0, 169 - l * l / 4)) * 0.8, el = [mx + (p.hand[1] - sh[1]) / (l || 1) * k, mh - (p.hand[0] - sh[0]) / (l || 1) * k];
  tube([[...sh, 2.9], [...el, 2.1]], LEATHER, 40, 17, 0.04); tube([[...el, 2.3], [...p.hand, 1.5]], LEATHER, 41, 18, 0.08, 0.9, q => (q > 3 && q < 9 && Math.floor(q) % 2 ? -0.16 : 0)); ball(...p.hand, 1.9, 1.7, LEATHER, 42, 20, 0.14);
  SHARDS.forEach(([dx, dh, deg, long, wide], i) => pane(sh[0] + dx, sh[1] + dh, deg, long, wide, 23 + (i % 3), 50 + i));
  braid(cx - 5, ch - 3, tx, th); hood(p, masked);
  CLAY.shade(); return CLAY.grid;
}

// Torn silver from the shoulders to its tail: folds down its length, paler toward a hem cut in long teeth.
function cape(top, [tx, th]) {
  const steps = Math.ceil(Math.hypot(tx - top[0], th - top[1])) + 4, px = -(th - top[1]), ph = tx - top[0], pl = Math.hypot(px, ph) || 1;
  for (let i = 0; i <= steps * 2; i++) {
    const t = i / steps / 2, x = mix(top[0], tx, t) - Math.sin(t * Math.PI) * 2.5, h = mix(top[1], th, t), wide = mix(4.5, 13.5, Math.sqrt(t));
    for (let j = -wide; j <= wide; j += 0.5) {
      const u = (j / wide + 1) * 4.5, fold = Math.floor(u), tooth = Math.abs(u - fold - 0.5) * 2, end = 1.06 - hash(fold, 3) * 0.18 - tooth * 0.12; if (t > end) continue;
      const slit = t > 0.45 + hash(fold, 9) * 0.4 && u - fold < 0.14; if (slit) continue;
      lay(x + px / pl * j, h + ph / pl * j, -10 + 1.7 * Math.sin(u * 2.9 + t * 1.2), CAPE, 1, 0.04 + t * 0.24 + (hash(fold, 8) - 0.5) * 0.16);
    }
  }
}
// A shaft with a leaf blade at each end, each blade ridged down its middle.
function lance(p) {
  const c = Math.cos(p.ang), s = Math.sin(p.ang), [gx, gh] = p.sp, on = (u, v = 0) => [gx + c * u - s * v, gh + s * u + c * v];
  line(on(-p.aft + 11), on(p.fore - 11), 0.8, SHAFT, 60, 14); for (const u of [-6, 0, 6]) line(on(u - 0.6), on(u + 0.6), 1, STEEL, 61, 14, -0.15);
  for (const [from, dir] of [[p.fore - 12, 1], [-(p.aft - 12), -1]]) {
    for (let i = 0; i <= 12; i += 0.5) { const r = i < 3 ? i * 0.8 : 2.4 * (1 - (i - 3) / 9.5); for (let j = -r; j <= r; j += 0.5) lay(...on(from + dir * i, j), 15, STEEL, 62, Math.abs(j) < 0.4 ? 0.3 : j > 0 ? 0.2 : -0.18); }
    for (const j of [-3, 3]) lay(...on(from, j), 15, STEEL, 63, 0);
  }
}
// Plaited down her back, knot over knot, swinging with the cape.
function braid(bx, bh, tx, th) {
  const ex = mix(bx - 3, tx, 0.5), eh = mix(bh - 30, th + 8, 0.45), n = 11;
  for (let i = 0; i <= n; i++) { const t = i / n, side = i % 2 ? 1 : -1, x = mix(bx, ex, t) - Math.sin(t * 3) * 2.4; ball(x + side * 0.9, mix(bh, eh, t), 2.7 - t * 0.9, 2.3 - t * 0.5, BRAID, 70 + i % 2, 19 + (i % 2), i === n - 1 ? -0.2 : 0.06, 1); }
}
// A tall cowl, its crown drawn back to a soft point and its cloth gathered on her shoulders; the cracked mask sunk in it.
function hood(p, masked) {
  const [cx, ch] = p.head, [nx, nh] = p.neck;
  tube([[cx - 2, ch - 3, 5.2], [nx, nh, 4.6]], HOOD, 80, 25, -0.03, 0.8, q => (Math.floor(q) % 4 === 0 ? -0.12 : 0)); tube([[nx - 4.5, nh + 1, 2.4], [nx + 4, nh + 2, 2]], HOOD, 81, 27, 0.03);
  ball(cx - 1, ch + 1, 6.4, 6.4, HOOD, 80, 26, 0.02, 0.85); ball(cx - 1, ch - 3, 5.6, 5.6, HOOD, 80, 25.5, 0, 0.85); tube([[cx - 2, ch + 5, 2.6], [cx - 8, ch + 1, 0.9]], HOOD, 80, 27);
  for (const [x0, h0, x1, h1] of [[-3, 5, -6, -3], [0, 5, -3, -6]]) for (let i = 0; i <= 16; i++) lay(cx + mix(x0, x1, i / 16), ch + mix(h0, h1, i / 16), 34, HOOD, 80, -0.24);
  for (let j = -7; j <= 4; j++) for (let i = 1; i <= 5; i++) if (i * i + (j + 1.5) ** 2 * 0.8 <= 30) lay(cx + i, ch + j, 36, INK, 82);
  if (!masked) return;
  MASK.forEach(([from, to], n) => { for (let i = from; i <= to; i++) lay(cx + i, ch + 4 - n, 38, SILVER, 83, i === from ? -0.3 : n > 6 && i === from + 1 ? -0.24 : i === to ? 0.2 : 0.08); });
  for (const [i, j] of [[4, 4], [4, 3], [5, 2], [4, 1], [4, 0], [3, -1], [4, -2]]) lay(cx + i, ch + j, 39, INK, 84);
}
