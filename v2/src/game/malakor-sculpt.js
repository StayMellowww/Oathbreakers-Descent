// Malakor sculpted in the Keepers' clay (4.11): the Executioner in slate plate under a blood-red hood, whose
// chestplate bursts at half his strength and leaves him a walking furnace. A pose (malakor-art.js) is plain
// numbers, in px ahead of him and over the floor:
//   hip, lean, bow: the height of his hips, how far he tips forward, how far his head does
//   lead, trail: his hands; the leading one has the hammer, the trailing one the chain. He stands three-quarters
//     on: his shoulders are at the two edges of him, under the pauldrons, and no arm starts at his chest
//   twist: 0 square, 1 wheeled about, his shoulders changed over; look: -1 when he looks behind him
//   hammer { x, h, a, grip }: the fist, the haft's angle (0 ahead, up is negative), and from fist to head
//   feet, lift, kneel, ram (bent double), open (0 to 1, the furnace), heat (0 to 4), brand, chain, hot
import { clay, ramp, clamp, mix, INK, TONES } from "./keeper-clay.js";
import { hash } from "./materials.js";
const PLATE = 0, HOOD = 1, CLOTH = 2, MAIL = 3, IRON = 4, WOOD = 5, EMBER = 6, CHAIN = 7, SLIT = 8;
export const CLAY = clay({ W: 264, H: 170, OX: 132, OH: 6, thin: [CHAIN, EMBER, SLIT] });
const { clear, lay, tube, line, ball, ring } = CLAY;
export const PALETTE = [null, [0.018, 0.015, 0.028],
  ...ramp([0.07, 0.07, 0.11], [0.30, 0.30, 0.41], [0.74, 0.72, 0.86]), ...ramp([0.13, 0.02, 0.04], [0.42, 0.09, 0.11], [0.80, 0.30, 0.25]), ...ramp([0.15, 0.03, 0.05], [0.40, 0.09, 0.11], [0.70, 0.26, 0.22]),
  ...ramp([0.06, 0.06, 0.09], [0.21, 0.21, 0.29], [0.48, 0.47, 0.60]), ...ramp([0.11, 0.11, 0.15], [0.45, 0.44, 0.54], [0.92, 0.90, 1.0]), ...ramp([0.08, 0.05, 0.04], [0.30, 0.19, 0.13], [0.58, 0.41, 0.28]),
  ...ramp([0.50, 0.15, 0.04], [1.0, 0.55, 0.16], [1.0, 0.92, 0.70]), ...ramp([0.12, 0.12, 0.17], [0.42, 0.41, 0.52], [0.86, 0.84, 0.96]), ...ramp([0.62, 0.26, 0.07], [1.0, 0.60, 0.20], [1.0, 0.90, 0.66])];
const of = (i, m) => i > 1 && Math.floor((i - 2) / TONES) === m;
export const LIT = PALETTE.map((_, i) => of(i, EMBER) || of(i, SLIT)), EYES = PALETTE.map((_, i) => of(i, SLIT));
export const SHINE = PALETTE.map((_, i) => (LIT[i] ? 0.5 + ((i - 2) % TONES) * 0.14 : i > 1 ? 0.05 : 0));
// What he carries, by colour: the hammer and the chain are not his body (tools/malakor-extent.mjs).
export const GEAR = PALETTE.filter((_, i) => i === 1 || of(i, IRON) || of(i, WOOD) || of(i, CHAIN) || LIT[i]);

const torso = p => { const c = Math.cos(p.lean), s = Math.sin(p.lean); return (u, h) => [u * c + h * s, p.hip + h * c - u * s]; };
export function shoulders(p) {
  if (p.ram) return { lead: [22, 16], trail: [13, 24] };
  const T = torso(p); return { lead: T(mix(12, -10, p.twist), 23), trail: T(mix(-11, 13, p.twist), 23) };
}
// The joint between a and b, bones l each, bent out to side q; a hanging arm is seen nearly end on, so it bends less.
function joint(a, b, l, q, k = 1) { const dx = b[0] - a[0], dh = b[1] - a[1], d = Math.hypot(dx, dh) || 1, up = Math.sqrt(Math.max(0, l * l - d * d / 4)) * q * k; return [(a[0] + b[0]) / 2 - dh / d * up, (a[1] + b[1]) / 2 + dx / d * up]; }

let kept = "";
export function sculpt(p) {
  const key = JSON.stringify(p); if (key === kept) return; kept = key; clear();
  const T = torso(p), sh = shoulders(p), wide = p.open * 1.5;
  leg(p, T, 1, true); leg(p, T, 0, false); body(p, T, wide); skirt(p, T, wide);
  const turned = p.twist > 0.5, up = p.trail[1] > sh.trail[1] + 6;
  arm(sh.trail, p.trail, p.over ? 0 : p.trail[0] > 2 ? 20 : 6, 110, p.trail[0] > sh.trail[0] + 12 ? -1 : up ? 1 : -1);
  arm(sh.lead, p.lead, p.over ? -5 : 20, 100, turned ? -1 : 1);
  pauldron(sh.trail, p.trail[0] > 2 && !p.over ? 27 : 13, 120, turned ? 10 : 9, turned ? 1 : -1, p.open); pauldron(sh.lead, p.over ? 14 : 27, 126, turned ? 9 : 10, turned ? -1 : 1, p.open);
  hood(p, T); hammer(p); if (p.brand) brand(p, T);
  chain(p.chain, p.hot, p.chainZ); if (p.loop) chain(p.loop, p.hot, 26);
  CLAY.shade();
}

function leg(p, T, i, far) {
  const hip = T(far ? -6 : 6, -1), down = p.kneel; let ft = [p.feet[i], p.lift[i] + 3], knee;
  if (down && far) { knee = [-9, 6]; ft = [-26, 4]; } else if (down) { ft = [17, 3]; knee = [16, 24]; } else { knee = joint(hip, ft, 21, 1); knee[1] = Math.max(knee[1], 7); }
  const z = far ? -14 : -2, g = far ? 10 : 20, d = far ? -0.12 : 0, s = down && far ? -1 : 1;
  tube([[...hip, 7], [...knee, 6]], MAIL, g, z, d); tube([[...knee, 5.2], [ft[0], ft[1] + 2, 5.8]], PLATE, g + 1, z + 1, d); ball(knee[0] + 1, knee[1], 5.6, 5.2, PLATE, g + 2, z + 5, d + 0.05);
  for (let k = 0; k <= 12; k++) { const u = -6 + k, top = u < 1 ? 6 : 6 - (u - 1) * 0.55; for (let j = 0; j <= top; j++) lay(ft[0] + u * s, Math.max(0, ft[1] - 3) + j, z + 6 + Math.min(2, top - j), PLATE, g + 3, d - (j < 1 ? 0.2 : 0) - (k === 8 ? 0.18 : 0)); }
}

function body(p, T, wide) {
  const r = p.ram ? 11 : 12;
  // The cuirass, lames over the belly.
  tube([[...T(1, 2), r - 0.5 + wide], [...T(1, 11), r + 0.5 + wide], [...T(1, 20), r + 1.5]], PLATE, 30, 2, 0, 0.7, q => (q < 13 && q % 5 < 1.2 ? -0.25 : q < 13 && q % 5 > 4 ? 0.14 : 0));
  // Ember cracks, hotter as he is hurt, until the plate bursts.
  const crack = pts => pts.slice(1).forEach((q, i) => line(T(...pts[i]), T(...q), 0.5, EMBER, 90, 17, -0.2 + p.heat * 0.12));
  crack([[4, 24], [6, 19], [3, 14], [7, 9]]); crack([[6, 19], [10, 17], [12, 12]]);
  if (p.heat > 1 || p.open) { crack([[3, 14], [-5, 12], [-8, 7]]); crack([[-6, 21], [-4, 17]]); }
  if (!p.open) return;
  // The furnace: the hole the burst leaves, its fire behind a grate, a torn lip of plate round it.
  const R = 9 * p.open, H = 8.5 * p.open;
  for (let j = -10; j <= 10; j++) for (let i = -11; i <= 11; i++) {
    const q = Math.hypot(i / R, j / H), torn = 1.12 + (hash(Math.round(Math.atan2(j, i) * 2.5), 7) - 0.5) * 0.24; if (q > torn) continue;
    const bar = p.open > 0.8 && (i + 10) % 5 === 0, lip = q > 0.84, [a, b] = T(1 + i, 11 + j);
    lay(a, b, lip ? 19 : bar ? 18 : 15, lip || bar ? IRON : EMBER, lip ? 93 : bar ? 91 : 92, lip ? 0.05 : bar ? -0.12 : -j * 0.045 + 0.13 * Math.sin(p.fire * 1.6 + i * 1.3 + j * 0.4));
  }
  // Two flues pushed up through his back.
  if (!p.ram) for (const [u, h] of [[-15, 39], [-9, 43]]) { const top = mix(22, h, p.open); tube([[...T(u + 3, 20), 3.2], [...T(u, top), 3.2]], PLATE, 94 + h, -8); ball(...T(u, top), 4, 1.7, IRON, 95 + h, -4); ball(...T(u, top + 1), 2.4, 1, EMBER, 96 + h, -1); }
}

function skirt(p, T, wide) {
  const w = 13 + Math.round(wide), sway = p.sway - p.lean * 7;
  for (let u = -w; u <= w + 1; u++) for (let j = -3; j <= 2; j++) { const [a, b] = T(u, j), mid = Math.abs(u - 1) < 4; lay(a, b, 13 - Math.abs(u) * 0.2, mid ? IRON : WOOD, mid ? 41 : 40, j === 2 ? 0.1 : 0); }
  for (let u = -w; u <= w + 1; u += 0.6) {
    const i = Math.round(u) + 40, len = 25 - hash(i >> 2, 3) * 9 - (i % 4 === 0 ? 5 : i % 4 === 3 ? 2 : 0), [a, b] = T(u, -3);
    for (let j = 0; j < len && b - j > 3; j += 0.7) lay(a + sway * j / 25, b - j, 9 + 1.7 * Math.sin(u * 0.75 + j * 0.05) - Math.abs(u) * 0.12, CLOTH, 42, j > len - 3 ? -0.14 : 0);
  }
}

function arm(a, b, z, g, q) {
  const hang = Math.abs(b[0] - a[0]) < 9 && b[1] < a[1], el = joint(a, b, 18.5, q, hang ? 0.22 : 1), w = [mix(el[0], b[0], 0.82), mix(el[1], b[1], 0.82)];
  tube([[...a, 6.2], [...el, 5.2]], MAIL, g, z); tube([[...el, 5.2], [...w, 4.7]], PLATE, g + 1, z + 1.5, 0, 0.9, r => (r > 11 && r < 13 ? -0.25 : 0));
  ball(...el, 4.8, 4.8, PLATE, g + 2, z + 5); ball(...b, 5.2, 4.8, PLATE, g + 3, z + 7); for (let k = -1; k <= 1; k++) lay(b[0] + k * 3 + 1, b[1] - 1, z + 12, PLATE, g + 3, -0.3);
}
// A flat-bottomed dome with a ridge, over two straight lames, riveted along its brim.
function pauldron([x, y], z, g, r, up, open) {
  const a = x + up, h = y + 2;
  for (const [k, w, dz] of [[-9, r - 3, -3], [-5, r - 1.5, -1.5]]) for (let i = -w; i <= w; i++) for (let j = 0; j < 5; j++) lay(a + i, h + k + j - Math.abs(i) * 0.12, z + dz + Math.sqrt(Math.max(0, 1 - (i / w) ** 2)) * 4 - j * 0.35, PLATE, g + (k < -6 ? 0 : 1), j === 4 ? -0.16 : j === 0 ? 0.12 : 0);
  for (let j = 0; j <= r; j++) for (let i = -r; i <= r; i++) { const q = 1 - (i / r) ** 2 - (j / (r - 1)) ** 2; if (q < 0) continue; const crest = Math.abs(i - up * 2) < 1; lay(a + i, h - 1 + j, z + Math.sqrt(q) * 7 + (crest ? 1.4 : 0) + (j < 2 ? 1.2 : 0), PLATE, g + 2, j < 2 ? 0.1 : j === 2 ? -0.22 : crest ? 0.14 : 0); }
  for (let k = -3; k <= 3; k++) lay(a + k * (r - 1) / 3.6, h - 1, z + 12, IRON, g + 3, 0.45);
  if (open > 0.6) for (const k of [-4, 0, 4]) line([a + k - 1, h + 2], [a + k + 1, h + 5], 0.6, EMBER, g + 4, z + 9);
}

function hood(p, T) {
  const neck = p.ram ? [25, 19] : T(1, 27), g = p.ram ? 1.15 : clamp(p.lean + p.bow, -0.5, 0.85), c = Math.cos(g), s = Math.sin(g), H = (u, h) => { const v = u * p.look; return [neck[0] + v * c + h * s, neck[1] + h * c - v * s]; };
  if (!p.ram) ball(...T(0.5, 27), 14, 6.5, HOOD, 50, 23);   // the mantle, over his shoulders
  tube([[...H(0, 3), p.ram ? 9 : 10.3], [...H(0, 12), 10.8], [...H(-3, 21), 7.4], [...H(-6, 28), 3.8], [...H(-9, 35), 1.2]], HOOD, 51, 26, 0, 0.85, r => (r > 13 && r % 6 < 1 ? -0.14 : 0));
  for (let j = -9; j <= 11; j++) for (let i = -8; i <= 8; i++) { const q = j > 0 ? Math.abs(i) / 7.5 + (j / 10.5) ** 1.6 : Math.hypot(i / 7.5, j / 8.5); if (q > 1.05) continue; const [a, b] = H(4 + i, 9 + j); if (q > 0.76) lay(a, b, 41, HOOD, 52, 0.16); else { lay(a, b, 42, INK, 53); lay(a + 1, b, 41.9, INK, 53); } }
  const e = H(4, 11); for (let i = -4; i <= 4; i++) for (let j = 0; j < 2; j++) lay(e[0] + i, e[1] + j, 48, SLIT, 54, i * p.look > 1 ? 0.3 : 0.05);   // level, whatever the hood's tilt
}

// The head never goes under the floor: laid down or driven in, it stops on it and the haft leans.
export function hammerHead(k) {
  if (k.flat) return [k.x + 34, 11];
  const x = k.x + Math.cos(k.a) * k.grip, h = k.h - Math.sin(k.a) * k.grip; return [x, Math.max(k.low ?? 14, h)];
}
function hammer(p) {
  const k = p.hammer, head = hammerHead(k), hand = [k.x, k.flat ? 5 : k.h], l = Math.hypot(head[0] - hand[0], head[1] - hand[1]) || 1, d = k.flat ? [1, 0] : [(head[0] - hand[0]) / l, (head[1] - hand[1]) / l], butt = [hand[0] - d[0] * (47 - l), Math.max(3, hand[1] - d[1] * (47 - l))], z = k.z ?? 24, hz = k.haft ?? 3;
  tube([[...butt, 1.9], [...head, 1.9]], WOOD, 60, hz);
  for (const t of [0.04, 0.5, 0.66]) { const x = mix(butt[0], head[0], t), h = mix(butt[1], head[1], t); line([x - d[0] * 1.5, h - d[1] * 1.5], [x + d[0] * 1.5, h + d[1] * 1.5], 2.8, IRON, 61, hz); }
  for (let j = -18; j <= 18; j++) for (let i = -18; i <= 18; i++) {
    const u = i * d[0] + j * d[1], v = -i * d[1] + j * d[0], U = 9.5, V = 13; if (Math.abs(u) > U || Math.abs(v) > V || head[1] + j < 0) continue;
    const e = Math.min(U - Math.abs(u), V - Math.abs(v)), face = Math.abs(v) > V - 4, pit = hash(Math.round(u) * 3, Math.round(v) * 5) > 0.93 && e > 3, split = p.open > 0.8 && Math.abs(u - 2.5 * Math.sin(v * 0.6)) < 0.8 && Math.abs(v) < 9;
    lay(head[0] + i, head[1] + j, z + Math.min(3, e) + (face ? 1.6 : 0) + (split ? 3 : 0), split ? EMBER : IRON, 62, (face ? 0.08 : 0) - (pit ? 0.22 : 0) + (Math.abs(Math.abs(v) - (V - 4.5)) < 0.6 ? -0.2 : 0));
  }
  for (const [u, v] of [[-6, -6], [6, -6], [-6, 6], [6, 6]]) lay(head[0] + u * d[0] - v * d[1], head[1] + u * d[1] + v * d[0], z + 8, IRON, 63, 0.4);
}

// The branding iron: cold at his hip, or white-hot in his fist for the charge.
function brand(p, T) {
  const [a, b] = p.brand === "hand" ? [p.lead, [p.lead[0] + 15, p.lead[1] - (p.ram ? 4 : 9)]] : [T(9, -3), T(12, -15)], hot = p.brand === "hand" ? p.glow * 0.8 - 0.3 : p.heat * 0.08 - 0.45, z = p.brand === "hand" ? 30 : 16;
  line(a, b, 1.1, IRON, 70, z);
  if (p.brand === "hip") { ring(...b, 1.4, 2.8, IRON, 71, z + 1, 0.05); lay(b[0], b[1], z + 3, EMBER, 72, hot); return; }
  ring(...b, 1.6, 3.4, EMBER, 71, z + 1, hot); line([b[0] - 3, b[1]], [b[0] + 3, b[1]], 0.6, EMBER, 72, z + 3, hot + 0.1);
}

// Real links, turn about flat and edge on.
function chain(pts, hot, z) {
  let k = 0; const m = hot > 0.4 ? EMBER : CHAIN, d = hot > 0.4 ? (hot - 0.7) * 0.8 : 0;
  for (let i = 0; i + 1 < pts.length; i++) {
    const [ax, ah] = pts[i], [bx, bh] = pts[i + 1], l = Math.hypot(bx - ax, bh - ah), n = Math.max(1, Math.round(l / 4)), ux = (bx - ax) / (l || 1), uh = (bh - ah) / (l || 1);
    for (let j = 0; j < n; j++, k++) {
      const x = mix(ax, bx, j / n), h = Math.max(2, mix(ah, bh, j / n)), g = 130 + k % 60;
      if (k % 2) line([x - ux * 2, h - uh * 2], [x + ux * 2, h + uh * 2], 0.9, m, g, z + 1.5, d + 0.1);
      else for (const q of [-1.7, 1.7]) line([x - ux * 1.6 - uh * q, h - uh * 1.6 + ux * q], [x + ux * 1.6 - uh * q, h + uh * 1.6 + ux * q], 0.7, m, g, z, d + (q > 0 ? 0.1 : -0.1));
    }
  }
}
