// Vespera sculpted in the Keepers' clay (keeper-clay.js), after refs/locked/vespera-turn.png and its notes (5.3): white
// plate and gown edged in gold, long fair hair, a broken gold halo with its shards adrift, white wings with gold tips,
// a black iron collar with a cold light in its seam. The straight sword and the golden lance are two weapons.
// Heights are px over the floor, x px ahead of her middle; vespera-art.js poses her.
import { clay, ramp, mix, clamp, TONES } from "./keeper-clay.js";
import { hash } from "./materials.js";
const GOWN = 0, PLATE = 1, GOLD = 2, SKIN = 3, HAIR = 4, IRON = 5, WING = 6, STEEL = 7, COLD = 8;
export const W = 300, H = 170, OX = 150, OH = 8;
const CLAY = clay({ W, H, OX, OH, thin: [GOLD, SKIN, STEEL, COLD] }), { clear, lay, tube, line, ball } = CLAY;
export const { emit } = CLAY;
export const PALETTE = [null, [0.07, 0.05, 0.10],
  ...ramp([0.28, 0.25, 0.36], [0.66, 0.62, 0.68], [0.98, 0.95, 0.90]), ...ramp([0.26, 0.25, 0.38], [0.64, 0.62, 0.72], [0.99, 0.98, 0.98]),
  ...ramp([0.34, 0.20, 0.12], [0.76, 0.52, 0.22], [1.0, 0.88, 0.52]), ...ramp([0.44, 0.27, 0.27], [0.80, 0.60, 0.53], [0.98, 0.84, 0.75]),
  ...ramp([0.36, 0.23, 0.14], [0.78, 0.57, 0.29], [1.0, 0.90, 0.60]), ...ramp([0.03, 0.03, 0.06], [0.11, 0.11, 0.16], [0.36, 0.37, 0.48]),
  ...ramp([0.27, 0.25, 0.38], [0.68, 0.65, 0.74], [1.0, 0.98, 0.96]), ...ramp([0.38, 0.40, 0.52], [0.74, 0.77, 0.86], [1.0, 1.0, 1.0]), ...ramp([0.10, 0.30, 0.44], [0.22, 0.58, 0.80], [0.50, 0.86, 1.0])];
const GLOW = [0.13, 0.13, 0.2, 0.17, 0.16, 0.05, 0.13, 0.26, 0.6];
export const SHINE = PALETTE.map((_, i) => (i > 1 ? GLOW[Math.floor((i - 2) / TONES)] * (0.35 + ((i - 2) % TONES) * 0.13) : 0.02));
const rad = d => d * Math.PI / 180;

// A wing from its root: the arm rises at `arm` degrees and bends to the wrist; feathers fan from it, those nearest her
// pointing along `inner`, the longest along `outer` (degrees: 0 ahead, 90 up, 180 behind, 270 down).
function wing([rx, rh], [arm, outer, inner, size], z, g) {
  const a = rad(arm), mid = [rx + Math.cos(a) * 15 * size, rh + Math.sin(a) * 15 * size], b = rad(arm + (outer - arm) * 0.35), wrist = [mid[0] + Math.cos(b) * 15 * size, mid[1] + Math.sin(b) * 15 * size];
  const at = t => (t < 0.5 ? [mix(rx, mid[0], t * 2), mix(rh, mid[1], t * 2)] : [mix(mid[0], wrist[0], t * 2 - 1), mix(mid[1], wrist[1], t * 2 - 1)]);
  // The long flight feathers, then two shorter rows of coverts over them.
  for (const [row, n, short, wide, lift] of [[0, 13, 1, 2.9, 0], [1, 11, 0.56, 2.6, 2.6], [2, 9, 0.3, 2.3, 5.2]]) for (let i = 0; i < n; i++) {
    const t = i / (n - 1), [x, h] = at(0.06 + t * 0.94), d = rad(mix(inner, outer, t ** 1.15)), long = (24 + 27 * Math.sin(clamp(t * 1.12) * Math.PI * 0.55)) * size * short * (0.95 + hash(i, row) * 0.1), c = Math.cos(d), s = Math.sin(d);
    const curl = rad(8), ex = x + c * long * 0.6 + Math.cos(d + curl) * long * 0.4, eh = h + s * long * 0.6 + Math.sin(d + curl) * long * 0.4, tone = (i % 2 ? 0.07 : -0.07) - (z < -20 ? 0.16 : 0) + (row ? 0.05 : -0.05);
    tube([[x, h, wide * 0.8], [x + c * long * 0.6, h + s * long * 0.6, wide], [ex, eh, 1.1]], WING, g, z + lift + i * 0.12, tone, 0.6, (q, v) => (Math.abs(v) < 0.16 ? -0.1 : 0));
    if (!row && t > 0.25) tube([[mix(x, ex, 0.86), mix(h, eh, 0.86), 1.5], [ex, eh, 0.9]], GOLD, g, z + lift + i * 0.12 + 1.2, 0.05);
  }
  tube([[rx, rh, 3.4], [...mid, 3.6], [...wrist, 2.4]], WING, g, z + 7.5, 0.1);
}
// The gown along an axis from her hips to its hem, wherever that lies; heavy folds, a deep gold hem.
function gown([hx, hh], [fx, fh], w0, w1, z, sway) {
  const dx = fx - hx, dh = fh - hh, l = Math.hypot(dx, dh) || 1, ux = dx / l, uh = dh / l;
  for (let i = 0; i <= l * 2; i++) {
    const t = i / 2 / l, w = mix(w0, w1, t ** 1.25) + Math.sin(t * Math.PI) * 1.2;
    for (let j = -w; j <= w; j += 0.5) {
      const u = j / w, bend = sway * t * t, x = hx + ux * i / 2 - uh * j + bend, h = hh + uh * i / 2 + ux * j;
      if (h < 0) continue;
      const fold = Math.sin(u * 7.2 + t * 1.5 + 0.6) * t, hem = l * (1 - t);
      lay(x, h, z + Math.sqrt(Math.max(0, 1 - u * u)) * 7 + fold * 2.1, hem < 2.4 || (hem > 4.4 && hem < 5.4) ? GOLD : GOWN, 30, fold * 0.13 - 0.03);
    }
  }
}
function halo([x, h], tilt, broken) {
  // A round ring behind her head with short rays, never edge-on: two bare uprights over a head read as horns.
  for (let i = 0; i < 160; i++) {
    const a = i / 160 * Math.PI * 2, gone = (a > 0.95 && a < 1.75) || (a > 2.5 && a < 2.7); if (gone && !broken) continue;
    const ex = Math.cos(a) * 11, eh = Math.sin(a) * 11.5, c = Math.cos(tilt), s = Math.sin(tilt), out = i % 16 === 0;
    for (const r of out ? [0.93, 1, 1.09, 1.18, 1.27] : [0.93, 1, 1.07]) lay(x + (ex * c - eh * s) * r, h + (ex * s + eh * c) * r, 2, GOLD, 90, r < 1 ? -0.05 : 0.16);
  }
  // Shards adrift where it is broken.
  for (const [dx, dh] of [[3, 15], [6, 12], [5, 18], [-1, 16], [9, 15]]) { lay(x + dx, h + dh, 3, GOLD, 91, 0.2); lay(x + dx + 1, h + dh, 3, GOLD, 91, 0.1); }
}
export function sword([x, h], deg, z) {
  const c = Math.cos(rad(deg)), s = Math.sin(rad(deg)), on = (u, v = 0) => [x + c * u - s * v, h + s * u + c * v];
  for (let u = 4; u <= 48; u += 0.5) { const r = u > 43 ? (48 - u) * 0.36 : 1.9; for (let v = -r; v <= r; v += 0.5) lay(...on(u, v), z, STEEL, 70, Math.abs(v) < 0.4 ? -0.2 : v > 0 ? 0.24 : 0.04); }
  line(on(3.5, -5.5), on(3.5, 5.5), 1, GOLD, 71, z + 1); line(on(-5), on(3), 1, GOLD, 71, z + 1, -0.12); ball(...on(-6), 1.6, 1.6, GOLD, 72, z + 1, 0.1);
}
export function lance([x, h], deg, z, back = 22, fore = 40) {
  const c = Math.cos(rad(deg)), s = Math.sin(rad(deg)), on = (u, v = 0) => [x + c * u - s * v, h + s * u + c * v];
  line(on(-back), on(fore - 12), 0.9, GOLD, 74, z);
  for (let u = 0; u <= 14; u += 0.5) { const r = u < 3 ? 1 + u * 0.6 : 2.8 * (1 - (u - 3) / 11.5); for (let v = -r; v <= r; v += 0.5) lay(...on(fore - 13 + u, v), z + 1, STEEL, 75, Math.abs(v) < 0.4 ? 0.2 : v > 0 ? 0.22 : -0.1); }
  line(on(fore - 14, -3.4), on(fore - 14, 3.4), 0.9, GOLD, 74, z + 1); ball(...on(-back), 1.4, 1.4, GOLD, 74, z, 0.1);
}
function arm(sh, hand, z, g, d) {
  const dx = hand[0] - sh[0], dh = hand[1] - sh[1], l = Math.hypot(dx, dh) || 1, k = Math.sqrt(Math.max(0, 210 - l * l / 4)) * 0.75, el = [(sh[0] + hand[0]) / 2 + dh / l * k, (sh[1] + hand[1]) / 2 - dx / l * k];
  tube([[...sh, 3.3], [...el, 2.6]], GOWN, g, z, d); tube([[...el, 2.9], [...hand, 1.9]], PLATE, g + 1, z + 1, d + 0.03, 0.9, q => (q < 1.6 ? -0.2 : 0));
  ball(...el, 2.6, 2.4, GOLD, g + 2, z + 2, d); ball(...hand, 2.2, 2, SKIN, g + 3, z + 3, d + 0.05);
}

let kept = "";
// p: hip, chest, head, foot (the hem's middle), hem (its half width), near, far (hands), wn, wf (wings), sway,
// sword and lance (degrees in the near hand, or null), nod (degrees the head is bent), whole (the halo mended).
export function sculpt(p) {
  const key = JSON.stringify(p, (_, v) => (typeof v === "number" ? Math.round(v * 10) / 10 : v)); if (key === kept) return; kept = key; clear();
  const [cx, ch] = p.chest, [hx, hh] = p.hip, up = Math.atan2(ch - hh, cx - hx), ux = Math.cos(up), uh = Math.sin(up), back = [cx - uh * 4 - ux * 2, ch + ux * 4 - uh * 2], sh = [cx + ux * 1, ch + uh * 1], nod = rad(p.nod ?? 0), c = Math.cos(up - Math.PI / 2 - nod), s = Math.sin(up - Math.PI / 2 - nod);
  const on = (x, h) => [p.head[0] + x * c - h * s, p.head[1] + x * s + h * c];   // px about her head
  if (p.wf) wing([back[0] + 2, back[1] + 1], p.wf, -40, 1);
  if (p.wn) wing(back, p.wn, -18, 2);
  arm([sh[0] + 1, sh[1]], p.far, -6, 10, -0.16);
  if (p.farLance != null) lance(p.far, p.farLance, -2, 40, 46);
  gown(p.hip, p.foot, 6.2, p.hem, 0, p.sway ?? 0);
  // Breastplate, a gold belt and tassets.
  tube([[hx - ux, hh - uh, 6.2], [mix(hx, cx, 0.4), mix(hh, ch, 0.4), 5], [cx, ch, 6.6]], PLATE, 40, 6, 0, 0.95, (q, v) => (Math.abs(v) < 0.09 && q > 6 ? 0.1 : q > 9 && q < 10.2 ? -0.2 : 0));
  line([hx - uh * 6, hh + ux * 6], [hx + uh * 6, hh - ux * 6], 1.3, GOLD, 41, 12);
  for (const v of [-3, 2.5]) tube([[hx + uh * v - ux * 2, hh - ux * v - uh * 2, 3.2], [hx + uh * v * 1.5 - ux * 9, hh - ux * v * 1.5 - uh * 9, 2.4]], PLATE, 42 + (v > 0 ? 1 : 0), 9, 0.02);
  halo(on(-2, 2), Math.atan2(s, c), p.whole);
  // Hair: over the crown and long down her back.
  const fall = p.hair ?? [cx - uh * 7 - ux * 20, ch + ux * 7 - uh * 20];
  for (const [i, o] of [[-1.6, -0.12], [0.4, 0.08], [2, -0.02]].entries()) tube([[...on(-3, 2), 4.4], [...on(-6 + o[0], -5), 3.4], [mix(on(-6, -5)[0], fall[0], 0.55) + o[0], mix(on(-6, -5)[1], fall[1], 0.55), 3], [fall[0] + o[0] * 1.6, fall[1] - i * 2, 0.8]], HAIR, 50, 15 + i, o[1], 0.9, q => (Math.floor(q / 3 + i) % 3 === 0 ? -0.13 : 0));
  // The neck in its iron collar, the light in the seam.
  tube([[...sh, 3], [...on(-0.5, -4), 2.6]], SKIN, 44, 13, -0.1);
  tube([[...on(-5, -8), 3.2], [...on(4, -7), 3.2]], IRON, 45, 22, 0.05); if (!p.free) for (let x = -3; x <= 3; x += 1) lay(...on(x, -7.4), 30, COLD, 46, p.dim ? -0.6 : 0.2);
  // Face and fringe, in profile.
  ball(...on(0.6, 0), 4.6, 5.4, SKIN, 47, 18, 0.06); lay(...on(5.6, -0.6), 26, SKIN, 47, 0.1); lay(...on(5, -3), 26, SKIN, 47, -0.3);
  for (const [x, h] of [[3, 0.6], [4, 0.6]]) lay(...on(x, h), 28, IRON, 48, 0.1); lay(...on(3.4, 1.8), 28, HAIR, 48, -0.3);
  tube([[...on(-3, 3.4), 3.8], [...on(0, 5.2), 3], [...on(3.4, 3.8), 1.4]], HAIR, 51, 22, 0.1, 0.8); tube([[...on(0.4, 4.6), 1.8], [...on(-0.6, -2), 1.7], [...on(-1.4, -7), 0.8]], HAIR, 52, 25, 0.06);
  // Pauldron, then the near arm over all.
  arm(sh, p.near, 26, 60, 0.04); ball(sh[0] - ux, sh[1] - uh, 5.6, 5, PLATE, 64, 30, 0.08, 0.9); line([sh[0] - 4.4, sh[1] - 3.6], [sh[0] + 4, sh[1] - 3.8], 0.8, GOLD, 65, 36);
  if (p.sword != null) sword(p.near, p.sword, 25); if (p.lance != null) lance(p.near, p.lance, 25);
  CLAY.shade();
}
// Where the chain is made fast: the back of her collar, px ahead and up.
export function collarOf(p) { const [cx, ch] = p.chest, [x, h] = p.head; return [mix(cx, x, 0.45) - 3, mix(ch, h, 0.45)]; }
