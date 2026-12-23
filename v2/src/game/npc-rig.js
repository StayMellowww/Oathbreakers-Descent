// The four Narthex NPCs, drawn by code every frame with the Vessel's raster method (vessel-rig.js):
// shapes are filled into a key grid, sculpted (lit tops, shaded undersides and trailing edges)
// and wrapped in an ink outline. Local space faces right, y grows down, the feet rest on y = 0.
//
//   Cassian   a stout old smith, hood thrown back, white beard, leather apron; hammers the anvil
//   Maelis    a small blind confessor in a black habit, white wimple and a cloth over the eyes
//   Vespera   a tall, bowed seraph in an ash-lilac gown, drooping wings and a broken halo
//   Roland    a knight in dulled gilt with a red tabard and crest; writes at the muster desk
//
// Each stands at its station mark (rooms.js) plus an offset, faces its work, and turns to the
// Vessel when it comes within NOTICE px. Animation runs on the simulation tick.
import { ellipse, polygon, segment } from "./vessel-rig.js";

const NOTICE = 64;
// Where each figure stands relative to its station mark, and which way it faces at work.
export const FIGURES = {
  cassian: { dx: -6, work: 1, height: 22 },
  maelis: { dx: 0, work: 1, height: 19 },
  vespera: { dx: 0, rise: 6, work: -1, height: 29 },
  roland: { dx: 4, work: 1, height: 25 },
};

// Tones: [light, mid, shade] for sculpted keys, one colour for flat keys. e: emissive floor so
// the figures never crush into the dark (as the Vessel's hood and cape).
const TONES = {
  k: [0.035, 0.03, 0.05],
  // Cassian
  cr: [[0.22, 0.19, 0.22], [0.14, 0.12, 0.15], [0.08, 0.07, 0.09]],
  ca: [[0.40, 0.25, 0.16], [0.28, 0.17, 0.11], [0.17, 0.10, 0.08]],
  cs: [[0.70, 0.58, 0.50], [0.58, 0.46, 0.40], [0.42, 0.33, 0.30]],
  cw: [[0.94, 0.92, 0.94], [0.82, 0.80, 0.84], [0.62, 0.60, 0.68]],
  cb: [0.12, 0.10, 0.11],
  wd: [0.40, 0.27, 0.17], ir: [[0.80, 0.80, 0.88], [0.54, 0.54, 0.62], [0.34, 0.34, 0.42]], ey: [0.06, 0.04, 0.05],
  // Maelis
  mr: [[0.15, 0.14, 0.21], [0.09, 0.085, 0.13], [0.05, 0.05, 0.08]],
  mq: [[0.32, 0.30, 0.40], [0.25, 0.23, 0.32], [0.18, 0.17, 0.24]],
  mv: [[0.10, 0.09, 0.15], [0.06, 0.055, 0.09], [0.035, 0.03, 0.05]],
  mw: [[0.96, 0.94, 0.90], [0.86, 0.84, 0.80], [0.66, 0.64, 0.66]],
  ms: [[0.80, 0.70, 0.66], [0.70, 0.60, 0.57], [0.55, 0.46, 0.45]],
  mc: [0.12, 0.10, 0.14], mt: [0.62, 0.58, 0.64], bead: [0.78, 0.74, 0.62],
  // Vespera
  // Bright white and gold, blonde, her golden halo broken, a black iron collar (owner, 2026-12-22; 5.4).
  vf: [[0.95, 0.94, 0.95], [0.80, 0.79, 0.84], [0.56, 0.54, 0.66]],
  vl: [0.38, 0.36, 0.54], vg: [0.80, 0.54, 0.16],
  vr: [[0.92, 0.90, 0.91], [0.76, 0.74, 0.79], [0.50, 0.48, 0.60]],
  vs: [[0.86, 0.72, 0.64], [0.74, 0.59, 0.54], [0.56, 0.42, 0.43]],
  vh: [[0.88, 0.75, 0.40], [0.72, 0.57, 0.26], [0.50, 0.37, 0.18]],
  vi: [0.045, 0.04, 0.07], vc: [0.66, 0.80, 1.0], vk: [0.20, 0.20, 0.30],
  halo: [0.96, 0.70, 0.22], haloDim: [0.66, 0.44, 0.14], ve: [0.24, 0.17, 0.22],
  // Roland
  ri: [[0.40, 0.42, 0.52], [0.25, 0.26, 0.33], [0.14, 0.14, 0.19]],
  rg: [[0.80, 0.66, 0.36], [0.62, 0.49, 0.26], [0.42, 0.32, 0.18]],
  rc: [[0.66, 0.18, 0.20], [0.50, 0.12, 0.15], [0.33, 0.07, 0.10]],
  rC: [[0.26, 0.06, 0.09], [0.18, 0.04, 0.07], [0.11, 0.03, 0.05]],
  rv: [0.04, 0.035, 0.05], rb: [0.14, 0.10, 0.09], quill: [0.90, 0.88, 0.84], rE: [0.95, 0.80, 0.52],
};
const EMISSIVE = {
  cr: 0.08, ca: 0.20, cs: 0.50, cw: 0.70, mr: 0.06, mq: 0.08, mv: 0.04, mw: 0.60, ms: 0.35, mc: 0.02, mt: 0.45, bead: 0.5,
  vf: 0.26, vl: 0.12, vg: 0.32, vr: 0.20, vs: 0.18, vh: 0.20, vc: 0.9, vk: 0.12, halo: 0.6, haloDim: 0.35,
  ri: 0.18, rg: 0.45, rc: 0.50, rC: 0.06, quill: 0.4, rE: 0.9, wd: 0.08, ir: 0.25,
};
const SCULPT = new Set(Object.entries(TONES).filter(([, v]) => Array.isArray(v[0])).map(([k]) => k));
// Keys that float free of the outline (glows, the halo).
const FREE = new Set(["halo", "haloDim"]);

const GW = 64, GH = 56, GX = 32, GY = 48;

function grid() {
  const cells = new Array(GW * GH).fill(null), body = new Set(), layer = new Array(GW * GH).fill(0);
  let order = 0;
  const at = (x, y) => (x + GX < 0 || x + GX >= GW || y + GY < 0 || y + GY >= GH) ? -1 : (y + GY) * GW + x + GX;
  const put = key => (x, y) => {
    const i = at(x, y);
    if (i < 0) return;
    cells[i] = key;
    layer[i] = order;
    if (FREE.has(key)) body.delete(i); else body.add(i);
  };
  // Paint only over cells already filled (face details).
  const over = key => (x, y) => { const i = at(x, y); if (i >= 0 && body.has(i)) cells[i] = key; };
  return {
    cells, body, at, layer,
    e: (c, rx, ry, key) => { order++; ellipse(c, rx, ry, put(key)); },
    p: (pts, key) => { order++; polygon(pts, put(key)); },
    s: (a, b, key, w = 1) => { segment(a, b, put(key)); if (w > 1) segment([a[0], a[1] + 1], [b[0], b[1] + 1], put(key)); },
    d: (x, y, key) => put(key)(Math.floor(x), Math.floor(y)),
    o: (x, y, key) => over(key)(Math.floor(x), Math.floor(y)),
    oe: (c, rx, ry, key) => ellipse(c, rx, ry, over(key)),
  };
}

const ease = u => u < 0 ? 0 : u > 1 ? 1 : u * u * (3 - 2 * u);
const mix = (a, b, u) => a + (b - a) * u;

// ---- Walking (Ending B; the owner's playtest) ----
// `n.step` is the ground covered and `n.gait` how much of the walk is on them, so that they start and stop smoothly. A
// foot is planted while the ground goes by under it, then lifted and swung on; the body dips as the weight comes down.
// Each has their own stride: Cassian short and rolling, Maelis quick small steps, Roland long, Vespera slow and level.
const STRIDE = { cassian: 13, maelis: 9, vespera: 15, roland: 15 };
function walkOf(npc) {
  const k = npc.gait ?? 0; if (k <= 0) return null;
  const len = STRIDE[npc.id], at = ((npc.step ?? 0) / (len * 2)) % 1;
  const foot = half => { const u = (at + half) % 1; return u < 0.5 ? [len * (0.5 - u * 2) * 0.5 * k, 0] : [len * (-0.5 + ease((u - 0.5) * 2)) * 0.5 * k, -Math.sin((u - 0.5) * 2 * Math.PI) * 2.4 * k]; };
  return { k, at, near: foot(0), far: foot(0.5), dip: (0.5 + 0.5 * Math.cos(at * 4 * Math.PI)) * 0.9 * k, swing: Math.sin(at * 2 * Math.PI) * k, trail: k };
}
// A leg from the hip to its foot, the knee bending forward as it lifts; and the boot.
function stepLeg(g, hipX, hipY, foot, key, boot, w = 2) {
  const [fx, fy] = foot, kx = (hipX + fx) / 2 + (fy < -0.3 ? 1.6 : 0.5), ky = (hipY + fy) / 2 - 0.6;
  g.s([hipX, hipY], [kx, ky], key, w); g.s([kx, ky], [fx, fy - 1.4], key, w); g.p([[fx - 1.6, fy - 2], [fx + 1, fy - 2], [fx + 2.8, fy - 0.8], [fx + 2.8, fy], [fx - 1.6, fy]], boot);
}

// ---- Figures ----

// Cassian's hammer cycle (100 ticks): rest, raise, slam, hold, return. Returns the arm angle and
// whether this tick shows the strike (for sparks).
export const HAMMER_CYCLE = 100, HAMMER_IMPACT = 68;
// True on the tick Cassian's hammer meets the anvil: he works only while the Vessel is not beside
// him and he is not talking. The clang (audio.js) is played on this tick.
export function hammerLands(npc, player, tick, talking = false) {
  return npc.id === "cassian" && tick % HAMMER_CYCLE === HAMMER_IMPACT && !talking && !figurePlace(npc, player).near;
}
// Roland's writing cycle (160 ticks): the quill scratches for the first 110, then rests. The
// scratch (audio.js) starts on each cycle's first tick while he is at his desk.
export const WRITE_CYCLE = 160, WRITE_TICKS = 110;
export function quillStarts(npc, player, tick, talking = false) {
  return npc.id === "roland" && tick % WRITE_CYCLE === 0 && !talking && !figurePlace(npc, player).near;
}
function hammer(tick, working) {
  if (!working) return { a: 0.9, strike: false };
  const t = tick % 100;
  const REST = 0.5, UP = -2.0, HIT = -0.35;
  if (t < 40) return { a: REST, strike: false };
  if (t < 64) return { a: mix(REST, UP, ease((t - 40) / 24)), strike: false };
  if (t < 68) return { a: mix(UP, HIT, (t - 64) / 4), strike: false };
  if (t < 80) return { a: HIT, strike: t < 76, impact: t - 68 };
  return { a: mix(HIT, REST, ease((t - 80) / 20)), strike: false };
}

// Proportions follow the Vessel's: a head about half the body's height, a short squat body, and
// a few large value shapes (a pale face or beard against dark cloth) that survive the warm light.

function cassian(g, { tick, working, walk, free }) {
  const breathe = Math.sin(tick / 40) * 0.4 + (walk ? walk.dip : 0), roll = walk ? walk.swing * 0.7 : 0;
  if (walk) { stepLeg(g, -0.6, -5, [walk.far[0] - 0.6, walk.far[1]], "cb", "cb", 3); stepLeg(g, 0.6, -5, [walk.near[0] + 0.6, walk.near[1]], "cb", "cb", 3); } else {
  g.p([[-4, -5], [-1.2, -5], [-1, 0], [-4.4, 0]], "cb");
  g.p([[1.2, -5], [4, -5], [4.4, 0], [1, 0]], "cb"); }
  if (free) { g.s([4, -11 + breathe], [-6, -19.5 + breathe], "wd"); for (const q of [0, 1, 2]) g.s([-8.6 + q * 0.8, -17.6 + breathe - q * 0.9], [-5 + q * 0.8, -21.4 + breathe - q * 0.9 + 0.6], "ir"); } // his hammer, over the shoulder
  g.e([roll * 0.4, -8.4 + breathe * 0.5 - (walk ? walk.k * 0.9 : 0)], 6.8, 5.6 - (walk ? walk.k * 0.4 : 0), "cr");                     // broad robe
  g.p([[0.4, -12 + breathe], [5.6, -11], [6.4 + roll, -3.4], [0.6 + roll, -3]], "ca"); // leather apron
  const head = [1.2 + roll * 0.5, -16.4 + breathe];
  g.e([head[0] - 3.4, head[1] + 1.4], 3.4, 3, "cr");                // hood, thrown back
  g.e(head, 4.4, 4.2, "cs");                                         // bald crown
  // A great white beard from the cheeks to the chest.
  g.p([[head[0] - 2, head[1] + 0.6], [head[0] + 4.6, head[1] + 0.2], [head[0] + 4.2, head[1] + 5.4], [head[0] + 1.6, head[1] + 8.4], [head[0] - 1.2, head[1] + 5]], "cw");
  // Heavy white brow over one small dark eye.
  for (const dx of [0.6, 1.6, 2.6, 3.4]) g.o(head[0] + dx, head[1] - 1.6, "cw");
  g.o(head[0] + 2.2, head[1] - 0.6, "ey"); g.o(head[0] + 3.2, head[1] - 0.6, "ey");
  // Hammer arm from the front shoulder.
  const { a, strike, impact } = free ? { a: 0.15 + (walk ? walk.swing * 0.08 : 0), strike: false } : hammer(tick, working);
  const S = [3, -11.6 + breathe];
  const hand = [S[0] + Math.cos(a) * 5, S[1] + Math.sin(a) * 5];
  g.s(S, hand, "cr", 2);
  const h = a + 0.6, end = [hand[0] + Math.cos(h) * 6.5, hand[1] + Math.sin(h) * 6.5];
  if (!free) g.s(hand, end, "wd");
  const px = -Math.sin(h), py = Math.cos(h);
  if (!free) for (const k of [-1, 0, 1]) g.s([end[0] - px * 2 + Math.cos(h) * k, end[1] - py * 2 + Math.sin(h) * k], [end[0] + px * 2 + Math.cos(h) * k, end[1] + py * 2 + Math.sin(h) * k], "ir");
  g.d(hand[0], hand[1], "cs"); g.d(hand[0] + 0.6, hand[1] + 0.4, "cs");
  return { strike, impact, end };
}

function maelis(g, { tick, near, walk }) {
  const breathe = Math.sin(tick / 46) * 0.35 + (walk ? walk.dip * 0.6 : 0), sw = walk ? walk.swing : 0, lag = walk ? walk.trail : 0;
  // She tilts her head to listen; when the Vessel is near she leans toward it.
  const tilt = near ? 0.8 : Math.sin(tick / 110) * 0.6;
  if (walk) for (const f of [walk.far, walk.near]) g.p([[f[0] - 1, f[1] - 2.4], [f[0] + 2, f[1] - 2.4], [f[0] + 3.4, f[1] - 0.8], [f[0] + 3.4, f[1]], [f[0] - 1, f[1]]], "mq"); // shoes, under the hem
  g.p([[-3.4, -10 + breathe], [3.4, -10 + breathe], [5.2 + sw * 0.9, walk ? -1.2 : 0], [0.4 + sw * 1.4, walk ? -0.6 : 0], [-6 - lag * 1.2 + sw * 0.8, walk ? -0.8 - lag * 0.4 : 0]], "mr");         // habit
  const head = [0.8 + tilt * 0.5, -13.4 + breathe];
  // Black veil falling behind to the hem, then the white wimple framing the face.
  g.p([[head[0] - 4.6, head[1] - 2], [head[0] - 1, head[1] - 5.6], [head[0] + 3.4, head[1] - 4.4], [head[0] + 4.8, head[1] - 1], [head[0] - 2, head[1] + 3], [head[0] - 4.4 - lag * 0.8, head[1] + 9], [head[0] - 6.6 - lag * 2 + sw * 0.7, head[1] + 13 - lag * 1.4]], "mv");
  g.e(head, 4.2, 4.3, "mw");
  g.oe([head[0] + 1.2, head[1] + 0.6], 2.3, 2.6, "ms");
  // The cloth over her eyes: a dark band two rows deep, knotted behind with pale tails that fall
  // across the black veil, so her blindness reads in silhouette.
  for (let x = head[0] - 1.2; x <= head[0] + 4; x++) { g.o(x, head[1] - 0.8, "mc"); g.o(x, head[1] + 0.2, "mc"); }
  g.p([[head[0] - 0.6, head[1] - 4.4], [head[0] + 3.6, head[1] - 3], [head[0] + 4.6, head[1] - 0.6], [head[0] + 2.4, head[1] - 2.6], [head[0] - 1.2, head[1] - 3.4]], "mv"); // veil brim
  // White collar, then the hands folded over a rosary.
  for (const [tx, ty] of [[-4, -0.6], [-5, 0.4], [-5, 1.4], [-6, 2.4], [-4.6, 1.2], [-5, 2.6]]) g.d(head[0] + tx - (ty > 0.6 ? lag : 0), head[1] + ty - (ty > 1.3 ? lag * (1 + sw * 0.5) : 0), "mt");
  g.p([[-1.6, -9.6 + breathe], [3.2, -9.6 + breathe], [2.6, -7.6 + breathe], [-1, -7.6 + breathe]], "mw");
  g.d(3.4, -6 + breathe, "ms"); g.d(4.4, -6 + breathe, "ms");
  for (const [bx, by] of [[4.4, -5], [4.6, -4], [4.2, -3]]) g.d(bx - sw * (by + 6) * 0.35, by + breathe, "bead");
}

// `bare`: on the road (5.10), her wings gone and the collar off.
function vespera(g, { tick, loss, bare = false, walk }) {
  const sway = Math.sin(tick / 70), sw = walk ? walk.swing : 0, lag = walk ? walk.trail : 0, dip = walk ? walk.dip * 0.5 : 0;
  const droop = sway * 0.8;
  // Back wing: a long fold drooping to her heels, its lower edge scalloped into feathers.
  const wing = [[-1, -21], [-4.6, -25 + droop * 0.3], [-9, -24 + droop * 0.5], [-11.6, -17 + droop], [-12, -9 + droop], [-11, -3], [-9.6, -5.4 + droop], [-8.4, -2.6], [-7, -6], [-5.6, -4], [-4.4, -9], [-2.6, -14]];
  if (!bare) g.p(wing, "vf"); else for (const y of [-19, -17]) g.s([-2.4, y], [-4.6, y - 1.4], "vf"); // what is left of them
  if (!bare) for (const [a, b] of [[[-3.6, -20], [-10.6, -8 + droop]], [[-6, -23], [-11.4, -15 + droop]]]) g.s(a, b, "vl");
  if (!bare) for (const [x, y] of [[-12, -9 + droop], [-11.6, -7 + droop], [-11, -3], [-10.6, -4], [-8.4, -3], [-7.8, -4], [-5.6, -4], [-5.2, -5.4]]) g.o(x, y, "vg"); // gold feather tips
  if (walk) for (const f of [walk.far, walk.near]) { g.p([[f[0] - 1.4, f[1] - 2.2], [f[0] + 1.2, f[1] - 2.2], [f[0] + 3, f[1] - 0.8], [f[0] + 3, f[1]], [f[0] - 1.4, f[1]]], "vs"); } // bare feet, under the hem
  if (walk) { // the gown follows her knees and trails behind
    const hem = [[5 + Math.max(0, walk.near[0], walk.far[0]) * 0.5, -1], [1.6 + sw * 1.2, -1.8], [-2 + sw, -0.8], [-6.4 - lag * 2.4 + sw * 0.8, -0.6 - lag * 0.6]];
    g.p([[-2.6, -19 + dip], [2.6, -19 + dip], [4 + sw * 0.5, -6], ...hem, [-4 - lag * 0.6, -6]], "vr"); g.s([1.4, -12], [2.4 + sw * 1.6, -3], "vl"); g.s([-1, -10], [-2.4 - lag + sw * 1.2, -2.6], "vl");
    for (let i = 0; i < hem.length - 1; i++) for (let q = 0; q < 8; q++) { const u = q / 8; g.o(mix(hem[i][0], hem[i + 1][0], u), mix(hem[i][1], hem[i + 1][1], u) - 0.6, "vg"); }
  } else g.p([[-2.6, -19], [2.6, -19], [4.4, -6], [5.6, 0], [-6, 0], [-4, -6]], "vr");         // gown
  if (!walk) for (let x = -6; x <= 5; x++) { g.o(x, -1, "vg"); if ((x + 7) % 3) g.o(x, -2, "vg"); } // the gold hem
  const shake = loss >= 5 ? (Math.floor(tick / 3) % 2 ? 0.4 : -0.4) : 0;
  const ax = walk ? 2.4 - sw * 2.6 : 3; g.s([1.4, -17.6 + dip], [ax, -10.6 + shake * 0.5], "vr", 2);
  g.d(ax + 0.2 + shake, -10, "vs");
  // Bowed head: blonde hair falling down the back, a pale face turned down.
  const head = [1.4 + lag * 0.4, -22.4 + dip];
  g.p([[head[0] - 3.6, head[1] - 1.4], [head[0] - 1, head[1] - 4.2], [head[0] + 2.6, head[1] - 3.4], [head[0] + 3.4, head[1] - 0.8], [head[0] + 0.4, head[1] - 1.6], [head[0] - 2, head[1] + 4], [head[0] - 3.2, head[1] + 10], [head[0] - 5, head[1] + 3]], "vh");
  g.e([head[0] + 0.8, head[1] + 0.6], 2.8, 3, "vs");
  g.p([[head[0] - 1.6, head[1] - 2.4], [head[0] + 3.6, head[1] - 2.2], [head[0] + 1.6, head[1] - 0.6], [head[0] - 1, head[1] + 1.4]], "vh"); // fringe
  g.o(head[0] + 2, head[1] + 1, "ve"); g.o(head[0] + 3, head[1] + 1, "ve");
  // The black iron collar, a cold light in its seam, a short length of its chain hanging down her front.
  if (!bare) for (let x = -1; x <= 3; x++) { g.o(x, -18.6, "vi"); g.o(x, -17.6, "vi"); }
  if (!bare) { g.o(1, -17.6, "vc"); g.o(2, -17.6, "vc"); for (let k = 0; k < 4; k++) g.o(3, -16.6 + k * 1.6, k % 2 ? "vc" : "vk"); }
  // A broken halo, tilted, behind the head.
  const hc = [head[0] - 1.8, head[1] - 4.4 + sway * 0.4];
  for (let a = 0; a < Math.PI * 2; a += 0.12) {
    if ((a > 0.4 && a < 1.5) || (a > 3.0 && a < 3.4)) continue; // the breaks
    g.d(hc[0] + Math.cos(a) * 4.4, hc[1] + Math.sin(a) * 1.5 + Math.cos(a) * 0.8, a > 3.4 && a < 5.6 ? "halo" : "haloDim");
  }
}

function roland(g, { tick, working, walk }) {
  const breathe = Math.sin(tick / 44) * 0.3 + (walk ? walk.dip : 0), sw = walk ? walk.swing : 0, lag = walk ? walk.trail : 0;
  if (walk) { stepLeg(g, -0.8, -5.4, walk.far, "ri", "ri"); stepLeg(g, 0.8, -5.4, walk.near, "ri", "ri"); } else {
  g.p([[-3.4, -5], [-1, -5], [-0.8, 0], [-3.8, 0]], "ri");
  g.p([[1, -5], [3.4, -5], [3.8, 0], [0.8, 0]], "ri"); }
  g.p([[-1, -14 + breathe], [-5, -12.6 + breathe], [-6.6 - lag * 2.6 + sw * 0.8, -1.6 - lag * 1.6], [-4 - lag * 1.6 + sw * 1.2, -2.8 - lag * 0.6], [-2 - lag * 0.8, -2.6]], "rC");             // cape
  g.e([0, -9 + breathe * 0.5], 5, 4.8, "rg");                                         // gilt cuirass
  g.p([[0.6, -11 + breathe], [3.8, -11 + breathe], [4.2 + sw * 0.8, -3.2], [0.6 + sw * 0.8, -3.2]], "rc");   // tabard
  g.o(2.2, -8, "rg"); g.o(2.2, -7, "rg");
  for (let x = -4; x <= 4; x++) g.o(x, -5, "rb");
  g.e([-0.8, -12.2 + breathe], 3.4, 2.2, "rg");                                       // pauldron
  const head = [0.8, -17 + breathe];
  // Tall red crest trailing back from the helm.
  g.p([[head[0] - 0.4, head[1] - 3.4], [head[0] - 2.4, head[1] - 7], [head[0] - 6 - lag * 0.6, head[1] - 6.4 + sw * 0.4], [head[0] - 8 - lag, head[1] - 3 - lag + sw * 0.8], [head[0] - 4, head[1] - 4]], "rc");
  g.e(head, 4.2, 4.2, "ri");
  // T-shaped visor slit with one warm glint.
  for (let x = head[0] + 0.4; x <= head[0] + 4.2; x++) g.o(x, head[1] - 0.4, "rv");
  g.o(head[0] + 2.6, head[1] + 0.6, "rv"); g.o(head[0] + 2.6, head[1] + 1.6, "rv");
  g.o(head[0] + 3.4, head[1] - 0.4, "rE");
  const S = [2.4, -11.4 + breathe];
  if (working) {
    // Writing: the hand scratches across the roll on the desk.
    const scratch = (tick % WRITE_CYCLE) < WRITE_TICKS ? Math.sin(tick * 0.35) * 0.8 + ((tick % WRITE_CYCLE) / WRITE_TICKS) * 2 : 0;
    const elbow = [5.4, -8.4], hand = [8.4 + scratch, -13];
    g.s(S, elbow, "rg"); g.s(elbow, hand, "rg");
    g.s([hand[0] + 0.4, hand[1] - 0.6], [hand[0] + 1.8, hand[1] - 3.6], "quill");
  } else if (walk) {
    // Walking: the arm swings against the step, the sword rides at his hip.
    g.s([-0.6, -6 + walk.dip], [-5 - sw * 0.6, -1.2 + walk.dip], "ri"); g.d(0, -6.6 + walk.dip, "rg");
    const hand = [2.4 - sw * 2.8, -6.4 + Math.abs(sw) * -0.5]; g.s(S, [2.9 - sw * 1.1, -8.6 + breathe], "rg"); g.s([2.9 - sw * 1.1, -8.6 + breathe], hand, "rg"); g.d(hand[0], hand[1], "ri");
  } else {
    // Facing the Vessel: the hand rests on the sword hilt at his hip.
    g.s(S, [3, -6.6], "rg");
    g.s([-0.6, -6], [-5, -0.6], "ri");
    g.d(0, -6.6, "rg"); g.d(3, -6.2, "rg");
  }
}

const DRAW = { cassian, maelis, vespera, roland };

// Lit tops, shaded undersides and back edges; a part that passes behind a nearer shape of another
// material falls into shade along that seam, so overlapping shapes stay separate.
function sculpt(cells, body, at, layer) {
  const changes = [];
  for (const i of body) {
    const key = cells[i];
    if (!SCULPT.has(key)) continue;
    const x = i % GW - GX, y = Math.floor(i / GW) - GY;
    const same = (dx, dy) => cells[at(x + dx, y + dy)] === key;
    const behind = [[1, 0], [-1, 0], [0, 1], [0, -1]].some(([dx, dy]) => {
      const j = at(x + dx, y + dy);
      return j >= 0 && body.has(j) && cells[j] !== key && SCULPT.has(cells[j]) && layer[j] > layer[i];
    });
    if (behind) changes.push([i, 2]);
    else if (!same(0, -1)) changes.push([i, 0]);
    else if (!same(0, 1) || !same(-1, 0)) changes.push([i, 2]);
    else changes.push([i, 1]);
  }
  return changes;
}

function outline(cells, body) {
  const ring = [];
  for (const i of body) {
    const x = i % GW, y = Math.floor(i / GW);
    for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
      const nx = x + dx, ny = y + dy, j = ny * GW + nx;
      if (nx >= 0 && nx < GW && ny >= 0 && ny < GY && !body.has(j) && !FREE.has(cells[j])) ring.push(j);
    }
  }
  for (const j of ring) cells[j] = "k";
}

// The figure's world position and facing for this tick.
export function figurePlace(npc, player) {
  const f = FIGURES[npc.id] ?? { dx: 0, work: npc.face ?? 1 };
  const x = npc.x + f.dx, feet = npc.feet - (npc.free ? 0 : f.rise ?? 0);
  const near = player && Math.abs(player.x - x) < NOTICE && Math.abs(player.feet - npc.feet) < 40;
  const face = npc.look ?? (near ? (player.x >= x ? 1 : -1) : f.work);
  return { x, feet, face, near: near || Boolean(npc.free), top: feet - (f.height ?? 20) };
}

// Figures sit on the actor layer (depth 0.15) with the Vessel, so its personal light, which never
// lights its bearer, does not wash over an NPC it stands beside either.
export function drawNpc(rect, npc, { tick, player, talking = false, loss = 0, z = 0.15 }) {
  const place = figurePlace(npc, player);
  if (npc.away) return place;
  const near = place.near || talking;
  const working = !near;
  const g = grid();
  const info = DRAW[npc.id]?.(g, { tick, near, working, loss, bare: npc.bare, toward: place.face, walk: walkOf(npc), free: npc.free }) ?? {};
  const shade = sculpt(g.cells, g.body, g.at, g.layer);
  for (const [i, tone] of shade) g.cells[i] = [g.cells[i], tone];
  outline(g.cells, g.body);
  const ox = Math.round(place.x), oy = Math.round(place.feet);
  for (let row = 0; row < GH; row++) {
    let run = null;
    for (let col = 0; col <= GW; col++) {
      const cell = col < GW ? g.cells[row * GW + col] : null;
      const key = cell ? (Array.isArray(cell) ? cell.join(":") : cell) : null;
      if (run && key === run.key) continue;
      if (run) {
        const [base, tone] = run.key.split(":");
        const colour = tone !== undefined ? TONES[base][Number(tone)] : TONES[base];
        const left = place.face > 0 ? ox + run.start - GX : ox - (col - GX);
        rect(left, oy + row - GY, col - run.start, 1, colour, { z, e: EMISSIVE[base] ?? 0 });
      }
      run = key ? { key, start: col } : null;
    }
  }
  // Sparks off the anvil when the hammer lands.
  if (npc.id === "cassian" && info.strike) {
    const sx = ox + place.face * Math.round(info.end[0]), sy = oy + Math.round(info.end[1]);
    for (let i = 0; i < 6; i++) {
      const life = info.impact + 1, ang = -0.4 - i * 0.45;
      const px = sx + Math.round(Math.cos(ang) * life * (1 + i % 3) * 0.7) * (i % 2 ? 1 : -1);
      const py = sy + Math.round(Math.sin(ang) * life * 0.9 + life * life * 0.04);
      rect(px, py, 1, 1, [1.0, 0.70, 0.30], { z: z - 0.01, e: Math.max(0, 1 - life / 9) });
    }
  }
  // A shed feather drifting down from Vespera's wing now and then.
  if (npc.id === "vespera" && !npc.away && !npc.bare) {
    const t = tick % 420;
    if (t < 200) {
      const fx = ox - place.face * (9 + Math.round(Math.sin(t / 14) * 3)), fy = oy - 18 + Math.round(t * 0.11);
      if (fy < npc.feet - 1) rect(fx, fy, 2, 1, TONES.vf[1], { z: z - 0.01, e: 0.3 });
    }
  }
  return { ...place, strike: info.strike && info.impact === 0 };
}

// The talk cue: a small dark tab with three pale dots over the head while the Vessel can talk.
export function drawTalkCue(rect, npc, tick, player) {
  const place = figurePlace(npc, player);
  const bob = Math.round(Math.sin(tick * 0.12));
  const x = Math.round(place.x), y = Math.round(place.top) - 10 + bob;
  rect(x - 6, y, 13, 7, [0.03, 0.03, 0.05], { z: 0.1 });
  rect(x - 1, y + 7, 3, 1, [0.03, 0.03, 0.05], { z: 0.1 });
  rect(x, y + 8, 1, 1, [0.03, 0.03, 0.05], { z: 0.1 });
  for (let i = 0; i < 3; i++) rect(x - 3 + i * 3, y + 3, 1, 1, [0.92, 0.88, 1.0], { z: 0.1, e: 0.8 });
}

// Lights the figures carry: Vespera's halo.
export function npcLights(room, tick) {
  return room.npcs.filter(n => n.id === "vespera" && !n.away).map(n => {
    const place = figurePlace(n, null);
    return { x: place.x, y: place.top - 2, radius: 54, color: [1.0, 0.88, 0.70], intensity: 0.5 + 0.08 * Math.sin(tick / 50), shadow: false };
  });
}
