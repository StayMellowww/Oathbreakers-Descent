// Ignis, drawn in code from her lock (refs/locked/ignis-turn.png, ignis-turn-c, with its notes; 4.9d).
// A gaunt, severe old woman in strict side profile, 66 px to the crown of her head and about 84 with her
// candles: a wrapped blindfold with its ends hanging, a lined face, a black mantle over a heavy red robe
// whose hem is drowned in white wax, candles melted to one side on her head, and a heart-shaped iron
// censer on a long chain from each hand.
//
// Each pose is a handful of points; she is rastered from them into a small grid, outlined, then drawn in
// runs. Her light is level: a thin beam with a hot core, from the censer in her hand to the wall.
import { ARENA, V, beamDir, bellBox, handsSpan, hushed, swingAt } from "./ignis.js";
import { hash } from "./materials.js";

const C = {
  ink: [0.05, 0.03, 0.06], robe: [0.40, 0.11, 0.18], robeLit: [0.60, 0.19, 0.25], robeDark: [0.23, 0.06, 0.12],
  mantle: [0.16, 0.14, 0.20], mantleLit: [0.34, 0.31, 0.42], mantleDark: [0.10, 0.08, 0.13],
  wax: [0.72, 0.74, 0.76], waxLit: [0.90, 0.91, 0.90], waxDark: [0.46, 0.46, 0.54],
  linen: [0.74, 0.72, 0.72], linenLit: [0.92, 0.90, 0.88], linenDark: [0.46, 0.43, 0.49],
  tallow: [0.60, 0.55, 0.54], tallowLit: [0.80, 0.74, 0.68], tallowDark: [0.36, 0.31, 0.38],
  skin: [0.62, 0.57, 0.57], skinDark: [0.38, 0.32, 0.36], skinLit: [0.78, 0.73, 0.71], mouth: [0.13, 0.05, 0.08],
  iron: [0.25, 0.23, 0.31], ironLit: [0.56, 0.53, 0.66], ironDark: [0.13, 0.11, 0.17], ironHot: [0.80, 0.77, 0.90], coalHot: [1.0, 0.68, 0.28], coal: [1.0, 0.44, 0.13], coalDim: [0.58, 0.24, 0.12],
};
const E = { waxLit: 0.14, wax: 0.07, linenLit: 0.14, linen: 0.06, skinLit: 0.16, skin: 0.09, robeLit: 0.12, robe: 0.05, mantleLit: 0.12, ironLit: 0.2, ironHot: 0.3, coalHot: 0.75, coal: 0.5, coalDim: 0.4 };
const RIM = [0.72, 0.17, 0.18];
const FLASH = [0.97, 0.94, 0.92], GOLD = [1.0, 0.80, 0.40], HOT = [1.0, 0.94, 0.74], AMBER = [1.0, 0.56, 0.20], EMBER = [0.88, 0.34, 0.14], IRON = C.iron;
const clamp = v => Math.max(0, Math.min(1, v)), ease = t => t * t * (3 - 2 * t), mix = (a, b, t) => a + (b - a) * t;
const F = ARENA.floor;

// ---- Poses: px ahead of her middle and up from the floor ------------------------------------------
// hem: how wide the robe stands. hip, chest, head. near/far: the hands. c1/c2: the censers they hold
// mouth: open. tilt: her head, listening. lay: how far her candles sweep back along her spine (0-1).
const P = (hip, chest, head, near, far, o = {}) => ({ hem: [-12, 12], hip, chest, head, near, far, c1: [near[0] + 1, near[1] - 18], c2: [far[0], far[1] - 17], tilt: 0, mouth: 0, lay: 0, ...o });
const POSE = {
  stand: P([0, 27], [0, 45], [3, 57], [11, 35], [-9, 34]),
  listen: P([0, 27], [1, 45], [6, 56], [11, 35], [-9, 34], { tilt: 1 }),
  sing: P([-1, 27], [-2, 45], [0, 59], [13, 42], [-13, 41], { tilt: -1, mouth: 1 }),
  haul: P([-1, 26], [-3, 43], [1, 54], [-11, 52], [8, 36], { c1: [-26, 66], c2: [10, 18] }),
  swing: P([2, 25], [7, 41], [13, 51], [20, 26], [-10, 38], { c1: [60, 7], c2: [-14, 21] }),
  dragged: P([3, 23], [10, 36], [17, 43], [22, 18], [-8, 32], { c1: [40, 5], c2: [-11, 14], tilt: 1 }),
  beam: P([-6, 12], [2, 17], [12, 17], [18, 11], [-11, 17], { hem: [-19, 10], c1: [20, 9], c2: [-15, 7], lay: 1 }),
  cool: P([-6, 12], [1, 17], [11, 15], [15, 9], [-11, 17], { hem: [-19, 10], c1: [20, 6], c2: [-16, 6], tilt: 0.6, lay: 1 }),
  raise: P([0, 28], [-1, 45], [1, 57], [17, 68], [-14, 69], { c1: [19, 49], c2: [-17, 50], mouth: 1, tilt: -1 }),
  slam: P([-6, 12], [3, 17], [12, 16], [20, 3], [16, 3], { hem: [-19, 10], c1: [27, 6], c2: [-17, 5], tilt: 0.6, lay: 1 }),
  weep: P([-7, 12], [-4, 26], [3, 25], [9, 23], [7, 21], { hem: [-18, 13], c1: [19, 5], c2: [-20, 5], tilt: 1.6, lay: 0.55 }),
  // Staggered: sunk back on her heels, one hand flat to the floor, the other arm flung behind.
  reel: P([-7, 11], [-6, 19], [-1, 19], [13, 2], [-19, 13], { hem: [-18, 11], c1: [21, 5], c2: [-27, 5], tilt: -1.4, mouth: 1, lay: 0.9 }),
  hush: P([0, 27], [1, 44], [6, 54], [12, 27], [-9, 26], { c1: [13, 7], c2: [-10, 7], tilt: 1.4 }),
  wick: P([-6, 10], [-1, 19], [5, 21], [11, 15], [9, 14], { hem: [-18, 13], c1: [26, 5], c2: [-20, 5], tilt: 0.6, lay: 0.6 }),
};
const blend = (p, q, t) => Object.fromEntries(Object.keys(p).map(k => [k, Array.isArray(p[k]) ? p[k].map((v, i) => mix(v, q[k][i], t)) : mix(p[k], q[k], t)]));

export function ignisPose(a, tick = 0) {
  const st = a.state, t = a.timer, b = (p, q, n) => blend(POSE[p], POSE[q], ease(clamp(t / n)));
  const sway = (p, k = 1) => { const s = Math.sin(tick / 30) * k; p = blend(p, p, 0); p.c1[0] += s * 1.4; p.c2[0] -= s * 1.1; p.head[1] += s * 0.4; return p; };
  switch (st) {
    case "dormant": return sway(POSE.sing);
    case "reveal": return t < V.reveal.candles ? b("sing", "stand", 20) : blend(POSE.stand, POSE.listen, ease(clamp((t - V.reveal.candles) / 16)));
    case "swingTell": return b("stand", "haul", 14);
    case "swing": { const p = b("haul", "swing", 4); p.c1 = [V.w / 2 + swingAt(a), V.swing.size / 2]; p.near = [mix(12, 26, clamp(t / V.swing.active)), 25]; return p; }
    case "dragged": { const p = b("swing", "dragged", 10), end = V.w / 2 + V.swing.reach - V.swing.size / 2; p.c1 = [mix(end, 22, ease(clamp((t - 8) / 22))), 6]; return t > 26 ? blend(p, POSE.stand, ease(clamp((t - 26) / 10))) : p; }
    case "lightTell": return b("stand", "beam", 10);
    case "light": return POSE.beam;
    case "cool": return b("beam", "cool", 14);
    case "handsTell": { const p = b("stand", "raise", 16); if (t > 16) { p.near[0] += Math.sin(t * 1.1) * 0.7; p.far[0] -= Math.sin(t * 1.1) * 0.7; } return p; }
    case "burst": return b("raise", "slam", 3);
    case "stuck": return POSE.slam;
    case "callTell": return b("stand", "sing", 14);
    case "called": return blend(POSE.sing, POSE.stand, ease(clamp((t - 8) / 12)));
    case "open": return t < V.open.strike + 16 ? b("stand", "sing", 24) : blend(POSE.sing, POSE.listen, ease(clamp((t - V.open.strike - 16) / 20)));
    case "hushTell": return b("stand", "hush", 24);
    case "hush": { const p = blend(POSE.hush, POSE.hush, 0); p.head[0] += Math.sin(tick / 36) * 1.6; return p; }
    case "start": return blend(POSE.hush, POSE.listen, clamp(t / 4));
    case "weep": { const p = b("hush", "weep", 12); if (t > 14) { p.head[1] += Math.sin(t * 0.55) * 0.6; p.chest[1] += Math.sin(t * 0.55) * 0.5; } return p; }
    case "kneel": { const p = b("stand", "reel", 8); p.chest[1] += Math.sin(t * 0.2) * 0.6; return p; }
    case "cry": { const p = t < 14 ? b("listen", "sing", 4) : blend(POSE.sing, POSE.listen, ease(clamp((t - 14) / 8))); if (t < 14) p.head[0] += 3; return p; }
    case "rise": return blend(POSE.cool, POSE.stand, ease(clamp(t / V.rise)));
    case "defeated": return a.spent ? POSE.wick : b("stand", "wick", 22);
    case "ready": case "turn": {
      const w = a.pace ? Math.sin(t * 0.16) : 0, p = blend(POSE.stand, POSE.listen, a.pace ? 0.4 : ease(clamp(t / 12)));
      p.c1[0] += (a.pace ? -3 : 0) + w * 2; p.c2[0] += (a.pace ? -3 : 0) - w * 2;
      for (const k of ["hip", "chest", "head"]) p[k][1] += Math.abs(w) * 0.8;
      return sway(p, a.pace ? 0 : 1);
    }
    default: return POSE.stand;
  }
}

// ---- Her face and her censers, by hand (4.11) ------------------------------------------------------
const PAINT = { L: "skinLit", s: "skin", d: "skinDark", m: "mouth", n: "linenDark", l: "linen", W: "linenLit", H: "ironHot", I: "ironLit", i: "iron", k: "ironDark", O: "coalHot", o: "coal" };
// Each: the px ahead and up of its first cell from the head's (or the heart's) middle, then its rows downward.
const paint = (rows, i0, j0, put) => rows.forEach((row, n) => { for (let i = 0; i < row.length; i++) if (row[i] !== ".") put(i0 + i, j0 - n, PAINT[row[i]]); });
// In profile: a hooked nose, a high cheekbone over a sunk cheek, a creased mouth and a set jaw; singing, the jaw drops.
const FACE = ["nnldsssssLLLs..", "nnddsLLsdsLLLL.", ".nddsLLsddsLLLL", "..ddssdddsssLsd", "..dddsddsssd...", "...ddsddsdmmm..", "...ddssdssLs...", "....ddsssLLs...", ".....dddsss...."];
const SUNG = [...FACE.slice(0, 4), "..dddsddssLs...", "...ddsddsmmms..", "...ddsddmmmm...", "...ddssdmmmm...", "....ddsssmLL...", ".....ddssLLs...", "......dddss...."];
const LINEN = ["..nllllWWWl..", ".nllllWWWWWl.", ".nnnnnnnllWWl", "nllllWWWnnnnn", "nlllllllWWWWl", "nnnnnnnnlllWl", ".nnnnnnnnnnnn"];
// A heart of riveted iron, round to the light, its coals seen through a smaller heart cut in its face.
const HEART = ["......I......", "..IHI.k.IIi..", ".IHIiikiIIii.", "IHIiiiiiiiikk", "IIikkikikkikk", "IikoOkkkOokkk", "iikOOokoOOkkk", ".iikOOoOOkik.", ".iiikoOokikk.", "..iiikokikk..", "...iiikkkk...", "....ikkkk....", "......k......"];

// ---- The raster ----------------------------------------------------------------------------------
const W = 260, H = 112, OX = 110, OH = 6;
const grid = new Array(W * H);
// Her candles: px ahead of the middle of her head, how tall, how thick, how far each has slumped. The
// tallest and thickest is at the back, and they step down to the brow: never an even crown.
const CANDLES = [[-9, 19, 4, 0.22], [-4, 13, 3, 0.08], [1, 8, 3, 0.02], [5, 4, 3, 0]];
// Swept back they fan: the rear one lies along her spine, the front one half stands.
const lean = (p, slump, dx = 0) => slump * (1 - p.lay) + p.tilt * 0.06 + p.lay * (1.22 - (dx + 9) * 0.05);
const wick = (p, [dx, h, , slump]) => { const g = lean(p, slump, dx), x = p.head[0] + dx * (1 - p.lay * 0.35) - p.tilt * 0.6 - p.lay * 2, y = p.head[1] + 9 - p.tilt * (dx + 8) * 0.16 - p.lay * (5 - dx) * 0.3; return { x, y, sin: -Math.sin(g), cos: Math.cos(g), h }; };
export const candleTops = p => CANDLES.map(c => { const q = wick(p, c); return [q.x + q.sin * (q.h + 1), q.y + q.cos * (q.h + 1)]; });

function raster(p, { seed = 0, face = 1, heat = 0.4, bare = false } = {}) {
  grid.fill(null);
  const set = (x, h, k) => { x = Math.round(x) + OX; h = Math.round(h) + OH; if (x > 0 && x < W - 1 && h > 0 && h < H - 1) grid[h * W + x] = k; };
  const disc = (x, h, r, k) => { for (let j = -Math.ceil(r); j <= r; j++) for (let i = -Math.ceil(r); i <= r; i++) if (i * i + j * j <= r * r + 0.3) set(x + i, h + j, k); };
  const limb = ([x0, h0], [x1, h1], r0, r1, k, lit, dark) => {
    const n = Math.max(2, Math.ceil(Math.hypot(x1 - x0, h1 - h0) * 1.4));
    for (let i = 0; i <= n; i++) { const t = i / n; disc(mix(x0, x1, t), mix(h0, h1, t), mix(r0, r1, t), k); }
    for (let i = 0; i <= n; i++) { const t = i / n, r = mix(r0, r1, t) - 0.6, x = mix(x0, x1, t), h = mix(h0, h1, t); if (lit) set(x + r * 0.5, h + r * 0.8, lit); if (dark) set(x - r * 0.4, h - r * 0.8, dark); }
  };
  const { hip, chest, head, near, far, c1, c2 } = p, [hemL, hemR] = p.hem;
  // A chain, hanging a little slack, and the heart of iron on it.
  const censer = (hand, at) => {
    const [x1, h1] = at, len = Math.hypot(x1 - hand[0], h1 - hand[1]), n = Math.ceil(len), sag = Math.abs(x1 - hand[0]) * 0.12;
    for (let i = 0; i <= n; i++) { const t = i / n, x = mix(hand[0], x1, t), h = mix(hand[1], h1 + 5, t) - Math.sin(t * Math.PI) * sag; set(x, h, i % 3 === 2 ? "ironDark" : "ironLit"); if (i % 3 === 0) set(x + 1, h, "iron"); }
    paint(HEART, -6, 6, (i, j, k) => set(x1 + i, h1 + j, heat > 0.2 ? k : k === "coalHot" ? "coal" : k === "coal" ? "coalDim" : k));
  };
  // The far hand and its censer, behind her.
  const farSh = [chest[0] - 2, chest[1] - 1]; limb(farSh, [mix(farSh[0], far[0], 0.6), mix(farSh[1], far[1], 0.55) - 2], 3.4, 4.4, "robeDark"); limb([mix(farSh[0], far[0], 0.6), mix(farSh[1], far[1], 0.55) - 2], far, 3.6, 1.6, "robeDark"); disc(far[0], far[1], 1.5, "skinDark");
  censer(far, c2);
  // The robe: one heavy bell of cloth from the chest to the floor, folds down it, the hem in wax.
  const top = chest[1] - 2;
  for (let h = 1; h <= top; h++) {
    const t = h / top, mid = t < hip[1] / top ? mix((hemL + hemR) / 2, hip[0], t * top / hip[1]) : mix(hip[0], chest[0], (h - hip[1]) / Math.max(1, top - hip[1]));
    const wide = mix((hemR - hemL) / 2, 6.5, Math.min(1, Math.pow(t, 0.62) * 1.12)), l = mid - wide, r = mid + wide;
    for (let x = Math.round(l); x <= Math.round(r); x++) {
      const u = (x - l) / (r - l || 1), fold = Math.sin(u * 13 + seed + (1 - t) * 1.2);
      set(x, h, fold > 0.72 && u > 0.3 ? "robeLit" : fold < -0.62 || u < 0.16 ? "robeDark" : "robe");
    }
    // The wax has climbed the hem in uneven tongues.
    for (let x = Math.round(l); x <= Math.round(r); x++) { const n = (3 + 11 * hash(Math.floor((x + 40) / 2), 5) ** 2 + 2 * hash(x, 3)) * Math.min(1, 0.25 + top / 56); if (h <= n) set(x, h, h >= n - 1.2 ? "waxLit" : (x + 40) % 4 === 0 ? "waxDark" : "wax"); }
  }
  for (let x = hemL - 3; x <= hemR + 3; x++) { set(x, 1, "wax"); if (x > hemL - 2 && x < hemR + 2) set(x, 2, hash(x, 9) > 0.5 ? "waxLit" : "wax"); }
  // The mantle: black, over her shoulders and down her back to a ragged end.
  const nape = [head[0] - 4, head[1] - 7], back = mix(hemL, hip[0] - 8, 0.5), len = chest[1] - 8;
  for (let i = 0; i <= len; i++) {
    const t = i / len, h = chest[1] + 3 - i, x = mix(nape[0] - 2, back - 1, Math.pow(t, 0.6)), w = mix(5, 9, t);
    for (let j = -w / 2; j <= w; j++) { if (t > 0.72 && hash(Math.floor((x + j + 60) / 2), 4) * 0.28 + 0.72 < t) continue; set(x + j * 0.8, h, j > w - 2 ? "mantleLit" : Math.abs(Math.sin(j * 0.9 + t)) < 0.25 ? "mantleDark" : "mantle"); }
  }
  for (let j = -5; j <= 5; j++) { const w = 9 - Math.abs(j + 1) * 0.5; for (let i = -w; i <= w * 0.75; i++) set(chest[0] + i - 0.5, chest[1] + j, j > 3 || i > w * 0.75 - 1.5 ? "mantleLit" : (i + j) % 5 === 0 ? "mantleDark" : "mantle"); }
  // Her neck, long and corded, then the head in profile: brow, long nose, sunk cheek, set jaw.
  limb([chest[0] + 1, chest[1] + 4], [head[0] - 1, head[1] - 4], 2.4, 2.2, "skinDark", "skin");
  const [hx, hh] = head, tip = p.tilt * 0.16, at = (i, j, k) => set(hx + i + j * tip * 0.6, hh + j - i * tip, k);
  for (let j = -7; j <= 7; j++) for (let i = -6; i <= 5; i++) {
    if ((i / 6) ** 2 + (j / 7.4) ** 2 > 1 || (j < -3 && i < -2)) continue;
    at(i, j, j < 1 ? (i < -2 ? "linenDark" : "skinDark") : "linen");
  }
  paint(p.mouth > 0.4 ? SUNG : FACE, -6, 0, at);
  // The blindfold: turns of linen over the eyes and brow, sunk where her eyes would be, knotted behind, its ends hanging.
  paint(LINEN, -6, 7, at);
  for (const [dx, n] of [[-6, 21], [-8, 15]]) for (let i = 0; i < n; i++) { const x = hx + dx - Math.sin(i * 0.22) * 1.2 - i * 0.06, h = hh + 2 - i; set(x, h, i > n - 3 ? "waxLit" : "linen"); set(x - 1, h, "linenDark"); }
  // Her head tilts by whole pixels: close the pinholes that opens.
  for (let j = -12; j <= 9; j++) for (let i = -9; i <= 9; i++) { const n = (Math.round(hh) + OH + j) * W + Math.round(hx) + OX + i; if (n > W && n < W * (H - 1) && !grid[n] && [1, -1, W, -W].filter(d => grid[n + d]).length > 2) grid[n] = grid[n - W] ?? grid[n + W]; }
  // The candles on her head, in a spill of their own wax.
  if (!bare) {
    // One low shelf of run wax, heavy at the back, with tears of it down the linen.
    for (let i = -11; i <= 6; i++) { const up = i < -6 ? 8 : i < 2 ? 9 : 8; at(i, up - 1, "tallowDark"); at(i, up, hash(i, 3) > 0.5 ? "tallowLit" : "tallow"); }
    for (const [i, n] of [[-11, 8], [-10, 5], [-7, 4], [-2, 2], [6, 4]]) for (let j = 0; j < n; j++) at(i, 8 - j, j === n - 1 ? "tallowLit" : "tallow");
    for (const c of CANDLES) {
      const q = wick(p, c), w = c[2];
      for (let j = 0; j <= q.h; j += 0.5) for (let i = 0; i < w; i += 0.5) {
        const u = i - w / 2 + 0.25; set(q.x + q.sin * j + q.cos * u, q.y + q.cos * j - q.sin * u, i < 1 ? "tallowDark" : i >= w - 1 || j > q.h - 2 ? "tallowLit" : "tallow");
      }
      if (p.lay < 0.5) { set(q.x - 2 + q.sin * q.h * 0.5, q.y + q.h * 0.5, "tallow"); set(q.x - 2 + q.sin * q.h * 0.5, q.y + q.h * 0.5 - 1, "tallow"); }
    }
  }
  // The near sleeve, wide and wax-stiff at the cuff, the thin hand, and its censer.
  const sh = [chest[0] + 2, chest[1] - 1], el = [mix(sh[0], near[0], 0.5) - 2, mix(sh[1], near[1], 0.5) - 3];
  limb(sh, el, 4, 4.2, "robe", "robeLit", "robeDark"); limb(el, near, 4.2, 3.2, "robe", "robeLit", "robeDark");
  // The cuff hangs wide, its edge stiff with wax.
  const drop = near[1] > 12 ? 8 : 2;
  for (let i = 0; i < drop; i++) { const w = 3.4 - i * 0.3; for (let q = -w; q <= w; q++) set(near[0] - 4 + q, near[1] + 1 - i, i > drop - 3 ? (q > 0 ? "waxLit" : "wax") : q < -1 ? "robeDark" : "robe"); }
  disc(near[0], near[1], 1.8, "skin"); set(near[0] + 1, near[1] + 1, "skinLit"); for (const d of [0, 2]) set(near[0] + 2, near[1] - d, "skin");
  censer(near, c1);
}

function emit(rect, x, f, { z = 0.15, flash = false, dim = 1, cold = 0, rim = 0 } = {}) {
  x = Math.round(x);
  const tone = c => c.map((v, i) => { const g = (c[0] * 0.4 + c[1] * 0.4 + c[2] * 0.2) * 0.75; return mix(v, g, cold * 0.88) * dim + (1 - dim) * [0.02, 0.015, 0.03][i]; });
  for (let h = 1; h < H - 1; h++) {
    const y = F - (h - OH); if (y >= F) continue;
    let run = null, from = 0;
    for (let i = 1; i < W; i++) {
      let k = null;
      if (i < W - 1) {
        const n = h * W + i, me = grid[n]; k = me ?? (grid[n - 1] || grid[n + 1] || grid[n - W] || grid[n + W] ? "ink" : null);
        // In the Hush the great heart, high in the hall, edges her in red.
        if (rim && k === "ink" && !me && (grid[n - W] || grid[n + (x * 1 < 448 ? -f : f)])) k = "rim";
        if (k) { const px = f > 0 ? x + i - OX : x - (i - OX); if (px < ARENA.left || px >= ARENA.right) k = null; }
      }
      if (k === run) continue;
      if (run) { const w = i - from, left = f > 0 ? x + from - OX : x - (i - 1 - OX); rect(left, y, w, 1, flash ? FLASH : run === "rim" ? RIM.map(v => v * rim) : tone(C[run]), { z, e: run === "rim" ? 0.5 * rim : (E[run] ?? 0.02) * dim * (1 - 0.8 * cold) }); }
      run = k; from = i;
    }
  }
}

// How many of her candles burn: none while she sings with her back turned, lit one by one at the reveal,
// out in the Hush, and at the end going out one at a time until a single wick is left.
export function candlesLit(a) {
  const n = CANDLES.length;
  if (a.state === "dormant") return 0;
  if (a.state === "reveal") return Math.max(0, Math.min(n, Math.floor((a.timer - V.reveal.candles) / 12)));
  if (a.state === "defeated") return a.spent ? 0 : Math.max(0, n - Math.floor(Math.max(0, a.timer - 20) / 14));
  return hushed(a) > 0.5 ? 0 : n;
}
function flame(rect, x, y, tick, i, lean, z = 0.1455) {
  const s = Math.round(Math.sin(tick * 0.17 + i * 2.1) * 0.8 + lean), up = 4 + ((tick >> 3) + i) % 2;
  rect(x - 1, y - 2, 3, 2, AMBER, { z, e: 0.9 }); rect(x, y - 2, 1, 2, HOT, { z: z - 0.0005, e: 1.2 });
  rect(x + Math.sign(s) * (Math.abs(s) > 0.5 ? 1 : 0), y - up, 1, up - 2, AMBER, { z, e: 0.9 });
}

// Her claim (4.9e): the wick leaves her hands once every candle on her head is out (the claim may begin as
// she falls), and the flame in them gutters just before. Her Lust is unwound from her robe from the start.
const CANDLES_OUT = 20 + CANDLES.length * 14 + 8, GUTTER = 22;
export function ignisBeats(age, a) { const out = Math.max(56, Math.min(84, age - (a.timer - CANDLES_OUT))); return { sin: [0, 112], link: [out, 150] }; }
export const lastWick = a => ({ x: Math.round(a.x) + a.face * 12, y: F - 18 });
const claimAge = a => (a.drained ?? 0) * 150;
const wickTaken = a => a.drained > 0 && claimAge(a) >= ignisBeats(claimAge(a), a).link[0];
const wickBurns = a => (a.spent || a.cold ? 0 : !a.drained ? 1 : clamp((ignisBeats(claimAge(a), a).link[0] - claimAge(a)) / GUTTER));
// How far it has left her: her robe's red goes with the thread, to ash.
const emptied = a => (a.cold ? 1 : a.drained ? clamp(claimAge(a) / 118) : 0);

export function drawIgnis(rect, a, tick = 0) {
  const end = a.state === "defeated", p = ignisPose(a, tick), dark = hushed(a), x = Math.round(a.x);
  raster(p, { heat: dark > 0.5 || end ? 0.1 : 0.4, seed: 2 });
  emit(rect, x, a.face, { flash: a.flash > 0, dim: 1 - 0.12 * (a.state === "hush" || a.state === "hushTell" ? dark : 0), cold: end ? emptied(a) : 0, rim: a.alive && a.state !== "weep" ? dark : 0 });
  const lit = candlesLit(a), tops = candleTops(p), lean = a.state === "turn" || a.state === "start" ? 1 : a.heard && a.revealed ? Math.sign((a.heard.x - a.x) * a.face) * 0.8 : 0;
  for (let i = 0; i < lit; i++) { const [cx, ch] = tops[i]; flame(rect, x + Math.round(a.face * cx), F - Math.round(ch), tick, i, lean * a.face); }
  // Candles just gone out trail smoke.
  if (end && !a.spent || dark > 0 && a.state === "hushTell") for (let i = lit; i < tops.length; i++) { const [cx, ch] = tops[i]; for (let j = 0; j < 5; j++) rect(x + Math.round(a.face * cx + Math.sin(tick * 0.06 + j + i) * 2), F - Math.round(ch) - 2 - j * 3 - (tick >> 2) % 3, 1, 2, [0.46, 0.43, 0.55], { z: 0.146, e: 0.12 }); }
  // The last wick, held in both hands; as her claim takes it (4.9e) the flame gutters and goes out, and then her hands are empty.
  if (end && !a.cold && !wickTaken(a)) {
    const { x: hx, y: hy } = lastWick(a), k = wickBurns(a);
    rect(hx - 1, hy, 3, 4, C.waxLit, { z: 0.1445, e: 0.3 * k + 0.05 });
    if (k > 0.45 && (k === 1 || hash(tick >> 1, 3) < k)) flame(rect, hx, hy, tick, 9, 0, 0.144); else if (k > 0.1) rect(hx, hy - 2, 1, 2, AMBER, { z: 0.144, e: k * 2 });
  }
}

// The two bells: small iron censers on long chains, dark while they are spent, swinging as they ring.
function drawBell(rect, b, tick, faint) {
  const box = bellBox(b.x), since = tick - b.rungAt, live = b.ready <= tick, ringing = since < V.bell.deaf;
  const sway = ringing ? Math.sin(since * 0.32) * 7 * (1 - since / V.bell.deaf) : faint ? Math.sin(tick * 0.09) * 2 : Math.sin(tick * 0.025 + b.x) * 0.7;
  const top = b.x > 448 ? 160 : 16, foot = box.y + box.h;   // the east bell hangs from the great heart itself
  const at = y => Math.round(b.x + sway * (y - top) / (foot - top));
  for (let y = top; y < box.y; y++) rect(at(y), y, 1, 1, y % 4 === 3 ? C.ironDark : y % 4 === 0 ? C.ironLit : C.iron, { z: 0.178, e: y % 4 === 0 ? 0.12 : 0.03 });
  const iron = live || ringing ? C.iron : C.ironDark, lit = live || ringing ? C.ironLit : C.iron;
  // A dome with a flared lip, three slits with a coal behind them, and a clapper under it.
  for (let j = 0; j < 14; j++) {
    const hw = j < 2 ? 2 : j < 12 ? Math.round(3 + 4 * Math.sqrt((j - 1) / 11)) : 8, cx = at(box.y + j);
    rect(cx - hw - 1, box.y + j, hw * 2 + 3, 1, C.ink, { z: 0.1775 }); rect(cx - hw, box.y + j, hw * 2 + 1, 1, iron, { z: 0.177, e: 0.04 });
    rect(cx - hw, box.y + j, 2, 1, lit, { z: 0.1765, e: 0.2 }); if (j === 12) rect(cx - hw, box.y + j, hw * 2 + 1, 1, lit, { z: 0.1765, e: 0.2 });
    if (j > 3 && j < 10) for (const d of [-4, 0, 4]) if (Math.abs(d) < hw - 1) rect(cx + d, box.y + j, 1, 1, live || ringing ? GOLD : [0.12, 0.07, 0.10], { z: 0.176, e: ringing ? 1.2 : live ? 0.6 + 0.25 * Math.sin(tick * 0.07 + b.x) : 0 });
  }
  const c = at(foot - 2) + (ringing ? Math.round(Math.sin(since * 0.32 - 0.8) * 3) : 0); rect(c - 1, foot - 4, 3, 4, lit, { z: 0.1772, e: 0.15 });
  // Its sound: rings going out, thin.
  if (ringing) for (const lag of [0, 12, 24]) { const r = (since - lag) * 1.9; if (r < 4 || r > 60) continue; for (let k = 0; k < 40; k++) { const g = k / 40 * Math.PI * 2; if (k % 2) rect(Math.round(b.x + Math.cos(g) * r), Math.round(box.y + 9 + Math.sin(g) * r), 1, 1, GOLD, { z: 0.146, e: 0.7 * (1 - r / 60) }); } }
}

// A flat ring on the floor where she last heard something; brighter as a move is drawn to it.
function soundRing(rect, h, tick, hot) {
  const since = tick - h.tick, w = 11, pulse = since < 10 ? 1 + (10 - since) * 0.12 : 1, r = w * pulse;
  for (let k = 0; k < 44; k++) { const g = k / 44 * Math.PI * 2, y = h.feet - 1 + Math.sin(g) * 2.4; if (!hot && k % 4 === 3) continue; const x = Math.round(h.x + Math.cos(g) * r); if (x < ARENA.left || x >= ARENA.right) continue; rect(x, Math.round(y) - 1, 1, 1, hot ? HOT : GOLD, { z: 0.143, e: hot ? 1 : 0.62 }); }
}

export function drawIgnisEffects(rect, a, tick = 0) {
  const spark = (x, y, w, h, col, e, z = 0.144) => { x = Math.round(x); if (x + w > ARENA.left && x < ARENA.right) rect(Math.max(ARENA.left, x), Math.round(y), Math.min(w, ARENA.right - x, x + w - ARENA.left), h, col, { z, e }); };
  for (const b of a.bells) drawBell(rect, b, tick, a.state === "reveal");
  if (!a.alive) return;
  const told = ["swingTell", "lightTell", "handsTell", "swing", "light", "burst"].includes(a.state);
  if (a.revealed && a.heard && a.state !== "hushTell" && a.state !== "hush" && a.state !== "weep") soundRing(rect, told ? a.aim : a.heard, tick, told || a.state === "start");
  // A turned pogo rings a ring of sparks off her candles; a blow turned as the Hush falls, off her robe.
  if (a.ward > 5) for (let i = 0; i < 8; i++) { const g = i * 0.8, r = (11 - a.ward) * 3; if (["hushTell", "start"].includes(a.state)) spark(a.x + a.face * 14 + Math.cos(g) * r, F - 24 + Math.sin(g) * r, 2, 2, HOT, 1); else spark(a.x + Math.cos(g) * r, a.b.y - 8 - Math.abs(Math.sin(g)) * r, 2, 2, HOT, 1); }
  // Heart Swing: the coals flare as she hauls; the way along the floor is marked; then the censer's trail.
  if (a.state === "swingTell") {
    const k = clamp(a.timer / V.swing.tell), from = a.x + a.face * V.w / 2;
    for (let d = 4; d < V.swing.reach; d += 8) if (d / V.swing.reach < k * 1.3) spark(from + a.face * d - 1, F - 2, 3, 1, a.timer > V.swing.tell - 8 ? HOT : AMBER, 0.4 + 0.5 * k);
    const p = ignisPose(a, tick); for (let i = 0; i < 5; i++) spark(a.x + a.face * p.c1[0] + Math.sin(tick * 0.3 + i * 2) * 5, F - p.c1[1] - 4 - ((tick + i * 5) % 12), 1, 2, AMBER, k);
  }
  if (a.state === "swing") {
    const at = swingAt(a); for (let i = 0; i < 22; i++) { const d = at - i * 2.2; if (d < -8) break; spark(a.x + a.face * (V.w / 2 + d), F - 3 - hash(i, a.timer) * 11, 3, 2, i < 5 ? HOT : i < 12 ? AMBER : EMBER, 1 - i / 26); }
  }
  // The Long Light: a dim thread along its whole line, then the beam, level and thin, hot at the core.
  const d = beamDir(a), thread = a.state === "lightTell" ? a.face : a.state === "light" && a.twice && a.timer > V.light.active && a.timer < V.light.back ? (a.timer > V.light.active + 10 ? a.face : -a.face) : 0;
  const ends = dir => { const from = a.x + dir * (V.w / 2 + V.light.hand); return dir > 0 ? [from, ARENA.right] : [ARENA.left, from]; };
  if (thread) {
    const [l, r] = ends(thread), k = a.state === "lightTell" ? clamp(a.timer / V.light.tell) : clamp((a.timer - V.light.active) / (V.light.back - V.light.active));
    for (let x = l; x < r; x += 6) spark(x, F - 9, k > 0.75 ? 5 : 3, 1, k > 0.75 ? GOLD : AMBER, 0.25 + 0.6 * k);
    const hx = thread > 0 ? l : r; for (let i = 0; i < 4; i++) { const q = (1 - k) * 14 + 3; spark(hx + Math.cos(i * 1.57 + tick * 0.1) * q, F - 9 + Math.sin(i * 1.57 + tick * 0.1) * q * 0.6, 2, 1, HOT, 0.4 + 0.6 * k); }
  }
  if (d) {
    const [l, r] = ends(d), age = a.timer > V.light.active ? a.timer - V.light.back : a.timer, fade = age > V.light.active - 3 ? 0.8 : 1;
    spark(l, F - 12, r - l, 6, AMBER, 0.75 * fade, 0.1442); spark(l, F - 11, r - l, 4, GOLD, 1.0 * fade, 0.1438); spark(l, F - 10, r - l, 2, HOT, 1.5 * fade, 0.1434);
    for (let i = 0; i < 26; i++) { const x = l + (r - l) * hash(i, a.timer >> 1); spark(x, F - 14 + hash(i, 7) * 10, 3, 1, GOLD, 0.7); }
    const wall = d > 0 ? r - 4 : l; for (let i = 0; i < 6; i++) spark(wall, F - 16 + i * 2.4, 4, 1, HOT, 1);
  }
  // Votive Hands: embers over the whole place, fire running to it through the wax, then the burst.
  if (a.state === "handsTell" || a.state === "burst") {
    const [l, r] = handsSpan(a), y = a.aim.feet, k = a.state === "burst" ? 1 : clamp(a.timer / V.hands.tell);
    if (a.state === "handsTell") {
      for (let x = l; x < r; x += 4) { const on = hash(x, 2) < 0.35 + k; if (on) spark(x, y - 2 - (k > 0.7 && hash(x, tick >> 2) > 0.5 ? 2 : 0), 3, 1, k > 0.7 ? GOLD : AMBER, 0.35 + 0.6 * k); }
      spark(l, y - 6, 1, 6, GOLD, 0.3 + 0.6 * k); spark(r - 1, y - 6, 1, 6, GOLD, 0.3 + 0.6 * k);
    } else {
            for (let x = l; x < r; x += 2) {
        // Tongues of fire, as tall as they hurt on every tick, each with its own gold heart.
        const c = 1 - Math.abs(x + 1 - a.aim.x) / (V.hands.half + 6), n = hash(x >> 2, a.timer >> 1), h = Math.round(V.hands.tall * (0.74 + 0.24 * n + 0.2 * hash(x, a.timer)));
        spark(x, y - h, 2, h, EMBER, 0.6); spark(x, y - Math.round(h * 0.75), 2, Math.round(h * 0.75), AMBER, 0.7, 0.1438);
        if (n > 0.35) spark(x, y - Math.round(h * 0.45), 2, Math.round(h * 0.45), GOLD, 0.8, 0.1434);
        if (c > 0.55 && n > 0.6) spark(x, y - Math.round(h * 0.25), 1, Math.round(h * 0.25), HOT, 1.0, 0.143);
      }
      for (let i = 0; i < 8; i++) spark(mix(l, r, hash(i, 3)), y - 10 - a.timer * 2 * hash(i, 6) - 8 * hash(i, 4), 2, 2, C.waxLit, 0.6);
    }
  }
  for (const f of a.fires) for (let x = f.x0; x < f.x1; x += 2) {
    const n = hash(x, (tick + (x >> 1)) >> 3);
    // Burnt out it no longer hurts: only smoke is left.
    if (f.left <= V.hands.out) { if (n > 0.6) spark(x, f.feet - 4 - (V.hands.out - f.left) * n, 1, 2, [0.46, 0.43, 0.55], 0.12); continue; }
    const h = Math.round(V.hands.flame * (0.8 + 0.35 * n));
    spark(x, f.feet - h, 2, h, EMBER, 0.7); spark(x, f.feet - Math.round(h * 0.6), 2, Math.round(h * 0.6), AMBER, 0.8, 0.1438); if (n > 0.55) spark(x, f.feet - Math.round(h * 0.3), 1, Math.round(h * 0.3), GOLD, 0.9, 0.1434);
  }
  // Her outcry: short thick arcs of breath driving out from her mouth, on the Vessel's side only.
  if (a.state === "cry") { const p = ignisPose(a, tick); for (const lag of [0, 4, 8]) { const r = (a.timer - lag) * 8; if (r < 6 || r > 120) continue; for (let q = -9; q <= 9; q++) { const g = q * 0.085; spark(a.x + a.cryTo * (Math.abs(p.head[0]) + Math.cos(g) * r), Math.min(F - 2, F - p.head[1] * (1 - r / 200) + Math.sin(g) * r * 0.8), 2, 2, lag ? [0.86, 0.82, 1.0] : HOT, (lag ? 0.5 : 0.95) * (1 - r / 130)); } } }
  // The calling note: thin upright arcs of light going out along the hall, harmless.
  if (a.state === "callTell") { const p = ignisPose(a, tick), k = a.timer / V.call.tell; for (let i = 0; i < 3; i++) { const r = 4 + ((tick * 0.5 + i * 5) % 15); for (let q = -3; q <= 3; q++) spark(a.x + a.face * (p.head[0] + 5 + Math.cos(q * 0.3) * r), F - p.head[1] + 4 + Math.sin(q * 0.3) * r, 1, 1, GOLD, k * (1 - r / 20)); } }
  if (a.note) for (const s of [-1, 1]) for (const lag of [0, 10, 20]) { const r = a.note.r - lag; if (r < 6) continue; for (let q = -20; q <= 20; q++) { const x = a.note.x + s * (r - (q * q) * 0.05), y = F - 34 + q * 1.7; if (q % 2 === 0 || !lag) spark(x, y, 1, 2, [0.86, 0.82, 1.0], lag ? 0.28 : 0.7); } }
}

export function ignisLights(a) {
  const out = [], warm = [1.0, 0.72, 0.42], dark = hushed(a), lit = candlesLit(a) / CANDLES.length, high = a.b.h + 12;
  const add = (x, y, radius, intensity, color = warm) => { if (intensity > 0.02) out.push({ x: Math.max(40, Math.min(600, x)), y, radius, color, intensity, shadow: false }); };
  add(a.x + a.face * 16, a.feet - high + 14, 84, 0.8 * lit);
  if (a.alive) add(a.x + a.face * 12, a.feet - 20, 46, 0.6 * (1 - dark)); else if (!a.cold) add(a.x + a.face * 12, F - 20, 60, 0.9 * wickBurns(a)); else add(a.x, F - 24, 54, 0.4, [0.66, 0.62, 0.90]);
  if (a.state === "dormant") add(a.x, F - 46, 70, 0.55, [0.95, 0.5, 0.3]);
  for (const b of a.bells) add(b.x, F - 58, 34, b.ready <= a.defeatedAt || b.rungAt === -Infinity ? 0.5 : 0.25);
  if (!a.alive) return out;
  if (a.state === "swing") add(a.x + a.face * (V.w / 2 + swingAt(a)), F - 8, 54, 1.4);
  const d = beamDir(a); if (d) for (const k of [0.2, 0.6]) add(d > 0 ? mix(a.x, ARENA.right, k) : mix(a.x, ARENA.left, k), F - 12, 120, 1.3);
  if (a.aim && (a.state === "burst" || a.state === "handsTell")) add(a.aim.x, a.aim.feet - 10, 60, a.state === "burst" ? 1.8 : 0.6 * a.timer / V.hands.tell);
  for (const f of a.fires) add((f.x0 + f.x1) / 2, f.feet - 8, 50, 0.8 * Math.min(1, f.left / 20));
  if (a.state === "open" && a.timer >= V.open.strike) add(448, 140, 220, 2.2 * clamp(1 - (a.timer - V.open.strike) / 60));
  return out;
}
