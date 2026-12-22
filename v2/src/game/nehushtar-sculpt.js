// Nehushtar sculpted in the Keepers' clay (keeper-clay.js) after refs/locked/nehushtar-*.png and their notes (5.8): a
// solid black shape, a round empty head, a tall stitched mitre, a ragged hem with no feet under it; Vespera's broken gold
// halo mended the wrong way round; six stolen wings, white and gold, sewn on with black thread, the lowest pair ragged.
// He faces the front. Heights are px over his hem, x px to his left hand's side (mirrored by `face`).
import { TONES, clay, clamp, mix, ramp } from "./keeper-clay.js";
import { hash } from "./materials.js";
const ROBE = 0, CAPE = 1, GOLD = 2, WING = 3, THREAD = 4, HAND = 5, VOID = 6;
const CLAY = clay({ W: 330, H: 214, OX: 165, OH: 40, low: 1, thin: [GOLD, THREAD, HAND, VOID] }), { clear, lay, tube, line, ball } = CLAY;
export const { emit } = CLAY;
export const PALETTE = [null, [0.05, 0.04, 0.08],
  ...ramp([0.012, 0.010, 0.022], [0.030, 0.026, 0.050], [0.17, 0.15, 0.25]), ...ramp([0.03, 0.026, 0.05], [0.085, 0.075, 0.13], [0.27, 0.24, 0.37]),
  ...ramp([0.34, 0.20, 0.12], [0.76, 0.52, 0.22], [1.0, 0.88, 0.52]), ...ramp([0.34, 0.30, 0.44], [0.74, 0.70, 0.78], [1.0, 0.98, 0.95]),
  ...ramp([0.02, 0.02, 0.03], [0.03, 0.03, 0.05], [0.05, 0.04, 0.08]), ...ramp([0.02, 0.018, 0.035], [0.05, 0.045, 0.08], [0.24, 0.21, 0.33]), ...ramp([0.0, 0.0, 0.004], [0.004, 0.003, 0.01], [0.012, 0.01, 0.02])];
const GLOW = [0.02, 0.04, 0.24, 0.16, 0, 0.03, 0];
export const SHINE = PALETTE.map((_, i) => (i > 1 ? GLOW[Math.floor((i - 2) / TONES)] * (0.4 + ((i - 2) % TONES) * 0.13) : 0.01));
const rad = d => d * Math.PI / 180, TAU = Math.PI * 2;

// One wing, `s` the side it is on: the arm rises at `arm` degrees and bends toward `outer`, the longest feather's way;
// feathers nearest his back point along `inner`. `torn` leaves feathers out.
function wing(s, rx, rh, [arm, outer, inner, size], z, g, torn) {
  const X = v => s * v, a = rad(arm), mid = [rx + Math.cos(a) * 20 * size, rh + Math.sin(a) * 20 * size], b = rad(arm + (outer - arm) * 0.4), wrist = [mid[0] + Math.cos(b) * 20 * size, mid[1] + Math.sin(b) * 20 * size];
  const at = t => (t < 0.5 ? [mix(rx, mid[0], t * 2), mix(rh, mid[1], t * 2)] : [mix(mid[0], wrist[0], t * 2 - 1), mix(mid[1], wrist[1], t * 2 - 1)]);
  for (const [row, n, short, wide, lift] of [[0, 15, 1, 3.6, 0], [1, 12, 0.55, 3.2, 2.8], [2, 10, 0.3, 2.8, 5.6]]) for (let i = 0; i < n; i++) {
    if (torn && row < 2 && hash(i, row, 9 + (s > 0 ? 1 : 0)) > 0.72) continue;
    const t = i / (n - 1), [x, h] = at(0.05 + t * 0.95), d = rad(mix(inner, outer, t ** 1.1)), long = (30 + 40 * Math.sin(clamp(t * 1.1) * Math.PI * 0.55)) * size * short * (0.94 + hash(i, row, torn ? 3 : 1) * (torn ? 0.02 : 0.12)), c = Math.cos(d), v = Math.sin(d), curl = d + rad(7);
    const ex = x + c * long * 0.6 + Math.cos(curl) * long * 0.4, eh = h + v * long * 0.6 + Math.sin(curl) * long * 0.4, tone = (i % 2 ? 0.07 : -0.07) + (row ? 0.05 : -0.06) - (torn ? 0.1 : 0);
    tube([[X(x), h, wide * 0.8], [X(x + c * long * 0.6), h + v * long * 0.6, wide], [X(ex), eh, 1.2]], WING, g, z + lift + i * 0.12, tone, 0.55, (q, k) => (Math.abs(k) < 0.14 ? -0.1 : 0));
    if (!row && t > 0.2) tube([[X(mix(x, ex, 0.82)), mix(h, eh, 0.82), 2], [X(ex), eh, 1]], GOLD, g, z + lift + i * 0.12 + 1.2, 0.05);
  }
  tube([[X(rx), rh, 4], [X(mid[0]), mid[1], 4.4], [X(wrist[0]), wrist[1], 2.8]], WING, g, z + 8, 0.12);
  // The seam: a crooked black line across the root, with its stitches.
  const nx = -Math.sin(a), nh = Math.cos(a);
  for (let k = -9; k <= 9; k += 0.5) { const q = 0.62 + Math.sin(k * 0.8 + rh) * 0.09, x = mix(rx, mid[0], q) + nx * k, h = mix(rh, mid[1], q) + nh * k; lay(X(x), h, z + 22, THREAD, g); if (Math.round(k * 2) % 7 === 0) for (let u = -2; u <= 2; u++) lay(X(x + Math.cos(a) * u), h + Math.sin(a) * u, z + 22, THREAD, g); }
}
function arm(s, sh, hand, z, g, open) {
  const dx = hand[0] - sh[0], dh = hand[1] - sh[1], l = Math.hypot(dx, dh) || 1, k = Math.sqrt(Math.max(0, 900 - l * l / 4)) * 0.6, el = [(sh[0] + hand[0]) / 2 + dh / l * k * 0.5, (sh[1] + hand[1]) / 2 - Math.abs(dx) / l * k];
  const X = p => [s * p[0], p[1]];
  tube([[...X(sh), 5], [...X(el), 3]], CAPE, g, z, -0.05); tube([[...X(el), 2.8], [...X(hand), 1.8]], HAND, g + 1, z + 1, 0.12);
  // Fingers too long.
  const way = Math.atan2(hand[1] - el[1], hand[0] - el[0]);
  for (let i = -2; i <= 2; i++) { const q = way + i * (open ? 0.42 : 0.12) + (open ? 0.2 : 0), n = i === -2 ? 6 : 10 - Math.abs(i); line(X(hand), X([hand[0] + Math.cos(q) * n, hand[1] + Math.sin(q) * n]), 0.8, HAND, g + 2, z + 2, 0.16); }
}
let kept = "";
// p: wt, wm, wl (the three pairs), near and far hands ([x, h] on their own sides), lean (px at the head), bow, open
// (hands spread), front (wings closed over him), slip (the halo's fall), ragged phase of the hem `sway`.
export function sculpt(p) {
  const key = JSON.stringify(p, (_, v) => (typeof v === "number" ? Math.round(v * 2) / 2 : v)); if (key === kept) return; kept = key; clear();
  const zw = p.front ? 26 : -46, cx = h => (p.lean ?? 0) * (h / 110) ** 1.3;
  for (const s of [-1, 1]) {
    wing(s, 4, 62, p.wl, zw, 60, true); wing(s, 5, 78, p.wm, zw + (p.front ? 8 : -10), 64, false); wing(s, 5, 90, p.wt, zw + (p.front ? 16 : -20), 68, false);
  }
  // The robe: one long fall from the shoulders, folds that barely show, and a hem in rags.
  for (let h = -8; h <= 92; h += 0.5) {
    const t = 1 - h / 92, w = 8 + 6 * t ** 1.6 + (h > 80 ? (h - 80) * 0.35 : 0);
    for (let x = -w; x <= w; x += 0.5) {
      const col = Math.floor((x + 40) / 3), cut = 13 * hash(col, 4) + 3 * Math.sin((p.sway ?? 0) + col); if (h < cut - 8) continue;
      const u = x / w, fold = Math.sin(u * 8 + t * 2.4) * t;
      lay(x + cx(h) + Math.sin((p.sway ?? 0) + h / 26) * 2.4 * t * t, h, Math.sqrt(Math.max(0, 1 - u * u)) * 8 + fold * 1.8, ROBE, 20, fold * 0.08 - (h < 22 ? 0.06 : 0));
    }
  }
  for (let h = 6; h < 78; h += 1) if (Math.floor(h / 3) % 2) lay(cx(h) + Math.sin(h) * 0.5, h, 14, CAPE, 21, 0.18);   // the stitched seam down his front
  const S = cx(90), C = cx(103), B = p.bow ?? 0;
  for (const s of [-1, 1]) tube([[S, 97, 7], [S + s * 8, 92, 6.4], [S + s * 13, 84, 4.2]], CAPE, 24, 8, 0, 0.9, q => (Math.floor(q / 3) % 2 ? 0.06 : 0));
  arm(-1, [10 - S, 88], p.far, 14, 30, p.open); arm(1, [10 + S, 88], p.near, 14, 36, p.open);
  // The halo, mended wrong: two pieces that do not meet, one of them back to front.
  const hx = C + (p.slip ?? 0) * 16, hh = 121 - (p.slip ?? 0) * 20;
  for (let i = 0; i < 220; i++) { const a = i / 220 * TAU, piece = a > 0.7 && a < 3.6 ? 1 : a > 3.9 && a < 6.6 - 0.3 ? 2 : 0; if (!piece) continue; const o = piece === 1 ? [0, 0] : [3, -3], spur = i % 22 === 0, r0 = 19; for (const r of spur ? [r0 - 1, r0, r0 + 1, r0 + 3, r0 + 5, r0 + 6] : [r0 - 1, r0, r0 + 1]) lay(hx + o[0] + Math.cos(a) * r, hh + o[1] + Math.sin(a) * r, 1, GOLD, 80, r < r0 ? -0.08 : 0.14); }
  for (const [x, h] of [[21, 9], [24, 13], [18, 16], [25, 4]]) for (const d of [0, 1]) lay(hx + x + d, hh + h, 2, GOLD, 81, 0.2);
  // The mitre, its two peaks and the seam up it, then the head: nothing in it.
  for (let h = 106; h <= 139; h += 0.5) { const t = (h - 106) / 33, w = t < 0.45 ? 8.6 + t * 4 : 10.4 * Math.sqrt(Math.max(0, 1 - ((t - 0.45) / 0.55) ** 1.7)); for (let x = -w; x <= w; x += 0.5) lay(C + x, h - B * 0.4, 10 + Math.sqrt(Math.max(0, 1 - (x / w) ** 2)) * 5, CAPE, 26, t < 0.1 ? 0.16 : Math.abs(x) < 0.6 && Math.floor(h / 2) % 2 ? 0.2 : -0.02); }
  ball(C, 103 - B, 8.6, 9, VOID, 28, 18, 0);
  CLAY.shade();
}
export const eyesOf = p => { const c = (p.lean ?? 0) * (103 / 110) ** 1.3, h = 104 - (p.bow ?? 0); return [[c - 5, h], [c + 4, h]]; };

