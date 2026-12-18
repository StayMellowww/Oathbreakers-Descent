// Syrinx, drawn in code from her lock (refs/locked/syrinx-turn.png, syrinx-turn-a, with its notes;
// 4.8d). A dancer in strict side profile, about 66 px to the hood: a dark hood with a small cracked
// silver mask sunk in it, a long braid, fitted dark leathers, a torn silver cape, flat mirror shards
// on one shoulder, and a spear with a blade at both ends, carried low and level.
//
// Each pose is a handful of joints; she is rastered from them into a small grid (so every pose keeps
// a clean dark edge), then drawn in runs. Her empty outlines (the echo, Through the Glass) are the
// same raster's border alone. The reflections are the Vessel's own rig in flat black glass.
import { ARENA, V, arcAt, echoAt, frameOf, reflectionBlade, reflectionGlint } from "./syrinx.js";
import { VESSEL_PALETTE, VesselRig } from "./vessel-rig.js";
import { hash } from "./materials.js";

const C = {
  ink: [0.045, 0.04, 0.07], leather: [0.22, 0.21, 0.32], lit: [0.42, 0.41, 0.58], dark: [0.16, 0.15, 0.24], limbLit: [0.32, 0.31, 0.46],
  hood: [0.24, 0.23, 0.34], hoodLit: [0.46, 0.45, 0.62], hoodDark: [0.15, 0.14, 0.23], hollow: [0.03, 0.028, 0.05], braid: [0.09, 0.08, 0.14], braidLit: [0.36, 0.34, 0.50],
  cape: [0.42, 0.44, 0.56], capeLit: [0.66, 0.69, 0.83], capeDark: [0.25, 0.26, 0.38],
  mask: [0.72, 0.75, 0.86], maskDim: [0.44, 0.47, 0.60], crack: [0.07, 0.06, 0.11],
  shard: [0.74, 0.79, 0.94], shardDim: [0.40, 0.44, 0.60], shaft: [0.26, 0.25, 0.36], steel: [0.62, 0.65, 0.78], steelLit: [0.93, 0.95, 1.0],
};
const E = { mask: 0.36, maskDim: 0.16, shard: 0.4, shardDim: 0.12, capeLit: 0.16, cape: 0.08, hoodLit: 0.16, lit: 0.2, limbLit: 0.12, leather: 0.05, hood: 0.05, braidLit: 0.1, steel: 0.22, steelLit: 0.55 };
const FLASH = [0.95, 0.94, 1.0], GLINT = [0.96, 0.98, 1.0], PALE = [0.62, 0.68, 0.88], BLACK = [0.035, 0.04, 0.075];
const clamp = v => Math.max(0, Math.min(1, v)), ease = t => t * t * (3 - 2 * t), mix = (a, b, t) => a + (b - a) * t;

// ---- Poses: joints as [x forward, h up] from her centre and her feet ------------------------------
// hip, neck, head (the hood's centre); f1/k1 the leading foot and knee, f2/k2 the trailing; hand and
// the spear's angle (0 level and forward, + up), reach ahead of and behind the hand; tail: the cape's end.
// sp: where the spear lies when it is not in that hand.
const P = (hip, neck, head, f1, k1, f2, k2, hand, ang, fore, aft, tail, sp = hand) => ({ hip, neck, head, f1, k1, f2, k2, hand, ang, fore, aft, tail, sp });
const POSE = {
  stand: P([0, 32], [2, 51], [4, 58], [8, 1], [8, 17], [-7, 2], [-3, 17], [11, 33], -0.2, 32, 42, [-15, 12]),
  coil: P([-8, 21], [-3, 39], [3, 45], [15, 1], [11, 16], [-17, 1], [-15, 14], [-9, 27], -0.16, 46, 22, [-23, 12]),
  lunge: P([-10, 14], [7, 19], [14, 22], [16, 1], [17, 11], [-28, 2], [-17, 8], [27, 12], 0, 37, 30, [-34, 18]),
  skid: P([-6, 12], [6, 20], [12, 23], [17, 1], [13, 12], [-19, 1], [-13, 10], [15, 9], -0.1, 36, 30, [-22, 8]),
  crouch: P([-4, 17], [2, 34], [7, 40], [9, 1], [10, 15], [-11, 1], [-9, 13], [8, 30], 0.75, 32, 30, [-18, 6]),
  fly: P([-6, 22], [4, 36], [10, 40], [6, 12], [10, 22], [-14, 16], [-10, 26], [12, 24], -0.95, 30, 28, [-24, 40]),
  stuck: P([-6, 13], [1, 27], [7, 32], [10, 1], [10, 14], [-16, 1], [-9, 2], [14, 24], -1.42, 25, 32, [-20, 4]),
  knee: P([-6, 13], [1, 27], [8, 31], [9, 1], [10, 14], [-16, 1], [-9, 2], [15, 30], 0, 32, 32, [-20, 4], [6, 4]),
  wind: P([-3, 27], [2, 44], [8, 49], [9, 1], [9, 16], [-9, 4], [-6, 16], [6, 30], 0.14, 24, 36, [-19, 14]),
  spin: P([-1, 20], [5, 34], [11, 39], [13, 1], [12, 13], [-14, 1], [-11, 12], [8, 13], 0, 32, 32, [-19, 26]),
  flinch: P([-6, 25], [-2, 40], [3, 40], [8, 1], [5, 15], [-10, 1], [-5, 14], [4, 27], -0.75, 28, 26, [-19, 12], [9, 22]),
  raise: P([0, 32], [0, 51], [2, 58], [9, 1], [8, 17], [-8, 1], [-5, 16], [6, 56], 0.95, 34, 28, [-14, 14]),
  strike: P([4, 29], [10, 45], [14, 51], [14, 1], [13, 16], [-12, 1], [-7, 15], [20, 50], 0.5, 34, 28, [-16, 26]),
};
const blend = (p, q, t) => Object.fromEntries(Object.keys(p).map(k => [k, Array.isArray(p[k]) ? p[k].map((v, i) => mix(v, q[k][i], t)) : mix(p[k], q[k], t)]));

export function poseOf(a, tick = 0) {
  const st = a.state, t = a.timer, b = (p, q, n) => blend(POSE[p], POSE[q], ease(clamp(t / n)));
  switch (st) {
    case "thrustTell": return b("stand", "coil", 12);
    case "thrust": return b("coil", "lunge", 3);
    case "skid": return b("lunge", "skid", 8);
    case "vaultTell": return b("stand", "crouch", 14);
    case "vault": return t < 5 ? b("crouch", "fly", 5) : POSE.fly;
    case "land": case "drop": case "stuck": return POSE.stuck;
    case "bladesTell": return b("stand", "wind", 10);
    case "blades": return t <= V.blades.active ? b("wind", "spin", 2) : blend(POSE.spin, POSE.stand, ease(clamp((t - V.blades.active) / 20)));
    case "knee": case "kneel": case "defeated": return POSE.knee;
    case "slip": return t < 5 ? b("stand", "skid", 5) : blend(POSE.skid, POSE.crouch, ease(clamp((t - 8) / 8)));
    case "rise": return blend(POSE[a.riseFrom <= V.low ? "skid" : "knee"], POSE.stand, ease(clamp(t / V.rise)));
    case "flinch": return t < 8 ? b("stand", "flinch", 8) : blend(POSE.flinch, POSE.stand, ease(clamp((t - 22) / 18)));
    case "burst": return t < V.burst.strike - 5 ? b("stand", "raise", 20) : t < V.burst.strike + 20 ? blend(POSE.raise, POSE.strike, clamp((t - V.burst.strike + 5) / 5)) : blend(POSE.strike, POSE.stand, ease(clamp((t - V.burst.strike - 20) / 18)));
    case "shown": return a.mask === "high" ? b("stand", "crouch", 20) : b("stand", "coil", 20);
    case "ready": case "turn": {
      // Light steps on the balls of her feet; standing, she sways a hair.
      const p = blend(POSE.stand, POSE.stand, 0), w = a.pace ? t * 0.32 * a.pace : 0, s = Math.sin(w), c = Math.cos(w);
      if (a.pace) { p.f1 = [s * 11, 1 + Math.max(0, c) * 4]; p.k1 = [4 + s * 6, 17]; p.f2 = [-s * 11, 1 + Math.max(0, -c) * 4]; p.k2 = [2 - s * 6, 17]; p.tail = [-15 - 3 * a.pace, 14 + s * 2]; }
      const sway = a.pace ? Math.abs(s) : Math.sin(tick / 26) * 0.7;
      for (const k of ["hip", "neck", "head", "hand", "sp"]) p[k] = [p[k][0], p[k][1] + sway];
      if (st === "turn") { const k = 1 - Math.abs(t / V.turn * 2 - 1); p.tail = [-14 + 22 * k, 16 + 6 * k]; p.neck = [2 - k * 2, p.neck[1]]; }
      return p;
    }
    default: return POSE.stand;
  }
}

// The mask by rows from the brow down: where it begins and ends, from the hood's centre.
const MASK = [[3, 4], [2, 5], [2, 5], [2, 6], [2, 6], [2, 6], [2, 5], [2, 5], [3, 5], [3, 4]];
// ---- The raster ----------------------------------------------------------------------------------
const W = 176, H = 116, OX = 88, OH = 8;                 // grid, its centre column and the rows kept under her feet
const grid = new Array(W * H);
function raster(p, { masked = true, seed = 0, tick = 0, spear = true } = {}) {
  grid.fill(null);
  const set = (x, h, k) => { x = Math.round(x) + OX; h = Math.round(h) + OH; if (x > 0 && x < W - 1 && h > 0 && h < H - 1) grid[h * W + x] = k; };
  const disc = (x, h, r, k) => { for (let j = -Math.ceil(r); j <= r; j++) for (let i = -Math.ceil(r); i <= r; i++) if (i * i + j * j <= r * r + 0.3) set(x + i, h + j, k); };
  // A limb that narrows, lit along its upper, forward side.
  const limb = ([x0, h0], [x1, h1], r0, r1, k, lit) => {
    const n = Math.max(2, Math.ceil(Math.hypot(x1 - x0, h1 - h0) * 1.5)), dx = x1 - x0, dh = h1 - h0, len = Math.hypot(dx, dh) || 1;
    let nx = dh / len, nh = -dx / len; if (nx * 0.8 + nh * 0.6 < 0) { nx = -nx; nh = -nh; }
    for (let i = 0; i <= n; i++) { const t = i / n, r = mix(r0, r1, t); disc(mix(x0, x1, t), mix(h0, h1, t), r, k); }
    if (lit) for (let i = 0; i <= n; i++) { const t = i / n, r = mix(r0, r1, t) - 0.5; set(mix(x0, x1, t) + nx * r, mix(h0, h1, t) + nh * r, lit); }
  };
  const [hx, hh] = p.hip, [nx, nh] = p.neck, [cx, ch] = p.head, [tx, th] = p.tail;
  const along = Math.atan2(nh - hh, nx - hx), ux = Math.cos(along), uh = Math.sin(along);

  // The spear: a shaft with a leaf blade at each end, on her near side.
  const ca = Math.cos(p.ang), sa = Math.sin(p.ang), [gx, gh] = p.sp;
  const blade = (x, h, s) => {                            // a leaf blade, 12 long, pointing along s
    for (let i = 0; i <= 12; i++) { const r = i < 3 ? i * 0.8 : 2.4 * (1 - (i - 3) / 9.5); for (let j = -Math.round(r); j <= Math.round(r); j++) set(x + s * ca * i - sa * j, h + s * sa * i + ca * j, j > 0 || i > 9 ? "steelLit" : "steel"); }
    for (const j of [-3, 3]) set(x - sa * j, h + ca * j, "steel");   // the guard
  };
  const shaft = (from, to) => { for (let i = from; i <= to; i += 0.5) set(gx + ca * i, gh + sa * i, "shaft"); };
  // The cape: torn silver from the shoulders to its tail, folds running down it.
  const top = [nx - 1, nh + 1], steps = Math.ceil(Math.hypot(tx - top[0], th - top[1])) + 2;
  for (let i = 0; i <= steps; i++) {
    const t = i / steps, x = mix(top[0], tx, t) - Math.sin(t * Math.PI) * 2.5, h = mix(top[1], th, t), wide = mix(4.5, 12.5, Math.sqrt(t));
    const px = -(th - top[1]) / steps, ph = (tx - top[0]) / steps, pl = Math.hypot(px, ph) || 1;
    for (let j = -wide; j <= wide; j += 0.7) {
      const fold = Math.floor((j / wide + 1) * 4.9), rag = t > 0.66 && hash(fold * 7 + seed, 3) * 0.34 + 0.66 < t;
      if (rag) continue;
      set(x + px / pl * j, h + ph / pl * j, hash(fold, seed, 8) > 0.62 && t > 0.15 + 0.5 * hash(fold, 5) ? "capeLit" : fold % 4 === 3 ? "capeDark" : "cape");
    }
  }
  // The trailing leg, then the trunk: a slim waist, a fitted corselet.
  limb(p.hip, p.k2, 4, 2.8, "dark", "limbLit"); limb(p.k2, p.f2, 2.7, 1.5, "dark", "limbLit"); limb(p.f2, [p.f2[0] + 4, p.f2[1]], 1.3, 0.7, "dark");
  limb(p.hip, p.k1, 4.6, 3, "leather", "lit"); limb(p.k1, p.f1, 2.8, 1.6, "leather", "lit"); limb(p.f1, [p.f1[0] + 4.5, p.f1[1]], 1.4, 0.7, "leather");
  const waist = [mix(hx, nx, 0.42), mix(hh, nh, 0.42)], chest = [mix(hx, nx, 0.8), mix(hh, nh, 0.8)];
  limb(p.hip, waist, 4.8, 3.4, "leather", "lit"); limb(waist, chest, 3.4, 5, "leather", "lit"); limb(chest, p.neck, 5, 2.4, "leather", "lit");
  for (const t of [0.18, 0.5, 0.66]) { const x = mix(hx, nx, t), h = mix(hh, nh, t); for (let j = -3; j <= 4; j++) set(x - uh * -j, h + -ux * j, "dark"); }  // belt and seams
  // The far arm on the shaft, then the near one.
  const sh = [chest[0] + ux * 2, chest[1] + uh * 2];
  const bend = (a, b, d) => { const mx = (a[0] + b[0]) / 2, mh = (a[1] + b[1]) / 2, l = Math.hypot(b[0] - a[0], b[1] - a[1]), k = Math.sqrt(Math.max(0, 13 * 13 - l * l / 4)); return [mx + (b[1] - a[1]) / (l || 1) * k * d, mh - (b[0] - a[0]) / (l || 1) * k * d]; };
  if (spear) { shaft(-p.aft + 11, p.fore - 11); blade(gx - ca * (p.aft - 12), gh - sa * (p.aft - 12), -1); blade(gx + ca * (p.fore - 12), gh + sa * (p.fore - 12), 1); }
  const el = bend(sh, p.hand, 0.8);
  limb(sh, el, 2.6, 2, "leather", "lit"); limb(el, p.hand, 2, 1.5, "leather", "lit"); disc(p.hand[0], p.hand[1], 1.6, "lit");
  // The shards: flat facets of mirror packed on the near shoulder and down the upper arm.
  for (const [dx, dh, w, h2, lean] of [[-6, 5, 4, 7, -0.5], [-2, 7, 5, 8, -0.1], [3, 5, 4, 6, 0.4], [-6, 0, 4, 5, -0.3], [-1, 1, 5, 6, 0.2], [3, 0, 3, 5, 0.1], [-3, -5, 4, 5, -0.2], [0, -9, 3, 5, 0.1]])
    for (let j = 0; j < h2; j++) {
      // Each is a flat pane: one corner snapped off, a lit face and one dark edge.
      const cut = Math.max(0, j - h2 + 3);
      for (let i = 0; i < w - cut; i++) set(sh[0] + dx + lean * j + i, sh[1] + dh + j - 3, i === 0 || j === 0 ? "ink" : i + j >= w && i + j < w + 2 ? "shard" : (dx + dh) % 2 ? "shardDim" : "shard");
    }
  // The braid, from the nape down her back, swinging with the cape.
  const bx = cx - 5, bh = ch - 3, ex = mix(bx - 3, tx, 0.5), eh = mix(bh - 30, th + 8, 0.45);
  for (let i = 0; i <= 34; i++) {                            // plaited: lit knots with a dark twist between
    const t = i / 34, x = mix(bx, ex, t) - Math.sin(t * 3) * 2.4, h = mix(bh, eh, t);
    const side = Math.floor(i / 4) % 2 ? 1 : -1, w = t > 0.9 ? 1 : 2;
    for (let j = -w - 1; j <= w + 1; j++) set(x + j, h, Math.abs(j) > w ? "braid" : Math.round((j * side + i % 4) / 1.5) === 1 ? "braid" : j * side > 0 ? "braidLit" : "hood");
  }
  // The hood: a tall cowl, its crown drawn back to a soft point, its cloth gathered on the shoulders.
  limb([cx - 2, ch - 3], p.neck, 5, 4.4, "hood"); limb([p.neck[0] - 4, p.neck[1] + 1], [p.neck[0] + 4, p.neck[1] + 2], 2.2, 1.8, "hood");
  disc(cx - 1, ch + 1, 6, "hood"); disc(cx - 1, ch - 3, 5.4, "hood"); limb([cx - 2, ch + 5], [cx - 8, ch + 1], 2.4, 0.8, "hood");
  for (let i = -6; i <= 5; i++) set(cx - 1 + i, ch + 1 + Math.round(Math.sqrt(Math.max(0, 36.3 - i * i))), "hoodLit");
  for (const [x0, h0, x1, h1] of [[-3, 5, -6, -3], [0, 5, -3, -6], [-1, -7, 2, -10]]) for (let i = 0; i <= 8; i++) set(cx + mix(x0, x1, i / 8), ch + mix(h0, h1, i / 8), "hoodDark");
  for (let j = -7; j <= 4; j++) for (let i = 1; i <= 5; i++) if (i * i + (j + 1.5) * (j + 1.5) * 0.8 <= 30) set(cx + i, ch + j, "hollow");
  if (masked) {
    // The mask in profile: a smooth pale oval narrowing to the chin, shaded toward the hood, one dark
    // crack wandering down it and no eyes.
    MASK.forEach(([from, to], n) => { for (let i = from; i <= to; i++) set(cx + i, ch + 4 - n, i === from ? "maskDim" : n > 6 && i === from + 1 ? "maskDim" : "mask"); });
    for (const [i, j] of [[4, 4], [4, 3], [5, 2], [4, 1], [4, 0], [3, -1], [4, -2]]) set(cx + i, ch + j, "crack");
  }
  return grid;
}

// Draw the raster at (x, feet), facing f. `edge` draws only its border, broken: an empty outline.
function emit(rect, x, feet, f, { z = 0.15, flash = false, gone = 0, edge = null, alpha = 1, floor = ARENA.floor, clip = null, dim = 1 } = {}) {
  x = Math.round(x); feet = Math.round(feet);
  const ash = c => { if (!gone) return c; const g = (c[0] * 0.4 + c[1] * 0.4 + c[2] * 0.2) * 0.75; return c.map(v => v + (g - v) * 0.75 * gone); };
  for (let h = 1; h < H - 1; h++) {
    const y = feet - (h - OH); if (y >= floor) continue;
    let run = null, from = 0;
    for (let i = 1; i < W; i++) {
      let k = null;
      if (i < W - 1) {
        const n = h * W + i, me = grid[n], by = !me && (grid[n - 1] || grid[n + 1] || grid[n - W] || grid[n + W]);
        if (edge) k = by && hash(i >> 2, h >> 2, edge.seed ?? 5) > (edge.gaps ?? 0.16) ? "edge" : null;
        else k = me ?? (by ? "ink" : null);
        if (edge?.fill && me) k = "fill";
        if (clip && k) { const px = f > 0 ? x + i - OX : x - (i - OX); if (px < clip[0] || px >= clip[1]) k = null; }
      }
      if (k === run) continue;
      if (run) {
        const w = i - from, left = f > 0 ? x + from - OX : x - (i - 1 - OX);
        if (run === "fill") rect(left, y, w, 1, BLACK, { z: z + 0.0005, e: 0 });
        else if (run === "edge") rect(left, y, w, 1, PALE, { z, e: 0.55 * alpha });
        else rect(left, y, w, 1, flash ? FLASH : dim < 1 ? C[run].map((v, i) => v * dim + [0.02, 0.025, 0.05][i]) : ash(C[run]), { z, e: (E[run] ?? 0.02) * (1 - 0.8 * gone) });
      }
      run = k; from = i;
    }
  }
}

// The mask held in her hand, its face toward her.
function heldMask(rect, x, y, face) {
  MASK.forEach(([from, to], n) => rect(face > 0 ? x + from - 4 : x - to + 4, y + n, to - from + 1, 1, n < 2 ? C.maskDim : C.mask, { z: 0.148, e: 0.4 }));
  for (const [i, j] of [[0, 0], [0, 1], [1, 2], [0, 3], [0, 4], [-1, 5], [0, 6]]) rect(x + i * face, y + j, 1, 1, C.crack, { z: 0.147 });
}

export function drawSyrinx(rect, a, tick = 0) {
  if (a.state === "dormant" || a.state === "gone" || a.state === "shown") return;
  if (a.state === "reveal" && a.timer < V.reveal.step) return;
  const end = a.state === "defeated", down = end || a.state === "knee", grounded = !end || a.sinkFrom === null;
  const p = a.state === "blades" && a.timer <= V.blades.active ? { ...poseOf(a, tick), fore: 20 + 12 * Math.abs(Math.cos(a.timer * 0.9)), aft: 20 + 12 * Math.abs(Math.cos(a.timer * 0.9)) } : poseOf(a, tick);
  if (end && grounded) endScene(rect, a);
  // Beaten, she keeps the mask on until the last glass stands before her; then it comes off.
  const off = a.state === "knee" || (end && grounded && a.timer >= 50);
  raster(p, { masked: !off, tick, spear: !end });
  // Her Envy drawn out of her (4.8e), her silver dulls.
  emit(rect, a.x, a.feet, a.face, { flash: a.flash > 0, gone: end ? 0.8 * emptied(a) : 0 });
  if (down && off) heldMask(rect, Math.round(a.x + a.face * 17), a.feet - 36, a.face);
}

// The end: her shards stand up as one last glass in front of her, and it shows her alone. Her spear
// lies behind her, the shaft broken in two (4.8e's altar beat takes the pieces).
export const PANE_INK = [0.11, 0.13, 0.22]; // the last glass (tools/envy-routes.mjs looks for it)
const PANE = { out: 26, w: 36, h: 62 };
const paneAt = (d, w, a) => Math.round(Math.max(ARENA.left + 2, Math.min(ARENA.right - 2 - w, a.face > 0 ? a.x + d : a.x - d - w)));
// How many ticks the last glass has stood whole (negative while it is still to come).
export const glassStood = a => a.sinkFrom !== null ? -Infinity : a.timer - 48;
// When her claim's beats run, given its age. She may be struck down in the air, or over a ledge, with
// the claim begun at once: both beats then wait for the last glass, the Sin for it to be rising and the
// Remembrance for it to stand whole. While she falls neither has begun (Infinity).
export function syrinxBeats(age, a) {
  const whole = age - glassStood(a), sin = Math.max(0, whole - 20);
  return { sin: [sin, Math.max(104, Math.min(150, sin + 70))], link: [Math.max(56, whole), 150] };
}
// How far her Envy has left her, 0 to 1.
const emptied = a => { if (a.cold) return 1; if (!a.drained) return 0; const age = a.drained * 150, [s0, s1] = syrinxBeats(age, a).sin; return age > s0 ? clamp((age - s0) / (s1 - s0)) : 0; };
const paneUp = a => a.sinkFrom !== null ? 0 : a.spent ? 1 : ease(clamp((a.timer - 14) / 34));
// The middle of the last glass as far as it has risen: her Remembrance comes out of it (altar-art.js).
export const lastGlass = a => ({ x: paneAt(PANE.out, PANE.w, a) + PANE.w / 2, y: ARENA.floor - Math.max(4, PANE.h * 0.5 * paneUp(a)) });
export function endScene(rect, a) {
  const F = ARENA.floor, f = a.face, t = a.spent ? 999 : a.timer, up = paneUp(a);
  const at = (d, w) => paneAt(d, w, a);
  const piece = (d, len, tip, lift) => {
    const x = at(d, len);
    for (let i = 0; i < len; i++) rect(x + i, F - 2 - Math.round(lift * (f > 0 ? i : len - i) / len), 1, 2, i % 6 === 1 ? C.steel : C.lit, { z: 0.142, e: 0.16 });
    const bx = tip < 0 ? x - 11 : x + len, s = tip < 0 ? -1 : 1;
    for (let i = 0; i < 12; i++) { const h = i < 2 ? 2 : Math.max(1, Math.round(4 * (1 - i / 12))), px = s < 0 ? bx + 11 - i : bx + i; if (px > ARENA.left && px < ARENA.right) rect(px, F - 1 - h, 1, h, i % 3 ? C.steel : C.steelLit, { z: 0.141, e: 0.34 }); }
  };
  piece(-62, 24, -f, 0); piece(-36, 15, f, 3);
  if (up <= 0) return;
  // The glass: a tall pane on the floor, its head snapped aslant, a silver edge down each side.
  const w = PANE.w, H2 = PANE.h, x0 = at(PANE.out, w), rows = Math.round(H2 * up);
  const spanAt = j => { const k = j / H2, cut = Math.max(0, k - 0.72) * 46; return [x0 + (f > 0 ? Math.round(cut) : 0), x0 + w - (f > 0 ? 0 : Math.round(cut))]; };
  for (let j = 0; j < rows; j++) {
    const [l, q] = spanAt(j), y = F - 1 - j;
    rect(l, y, q - l, 1, PANE_INK, { z: 0.19, e: 0.05 });
    const sheen = l + ((j * 2 + 9) % 74); if (sheen < q - 6) rect(sheen, y, 5, 1, [0.17, 0.20, 0.32], { z: 0.189, e: 0.08 });
    rect(l, y, 1, 1, GLINT, { z: 0.187, e: 0.6 }); rect(q - 1, y, 1, 1, PALE, { z: 0.187, e: 0.4 });
  }
  // Its head is ragged as it rises, and closes to a clean snapped edge.
  if (rows > 4) { const [l, q] = spanAt(rows - 1); for (let x = l; x < q; x += 3) { const h = Math.round((1 - up) * 14 * hash(x - x0, 4)); rect(x, F - rows - h, Math.min(3, q - x), h + 1, h > 1 ? PALE : GLINT, { z: 0.187, e: 0.55 }); } }
  // One figure in it, hers, facing her, and nothing on its face.
  if (t < 40) return;
  raster(POSE.knee, { masked: false, spear: false });
  emit(rect, x0 + w / 2 + f * 5, F, -f, { z: 0.188, dim: clamp((t - 40) / 30) * 0.95 * (1 - 0.45 * emptied(a)), gone: 0.8 * emptied(a), clip: [x0 + 1, x0 + w - 1] });
}

// ---- The reflections: the Vessel's rig, flat black glass with a broken pale edge, no halo ---------
const rigs = new WeakMap();
const NONE = { wings: false, aegis: false, lantern: false };
function glassVessel(rect, r, tick, grow = 1) {
  const f = r.frames && r.state !== "form" ? frameOf(r) : r.first;
  let rig = rigs.get(r);
  if (!rig) rigs.set(r, rig = new VesselRig());
  rig.sync(f, tick);
  const cells = new Map(), key = (x, y) => (x + 64) * 1024 + y, face = f.action?.face ?? f.b.facing, K = VESSEL_PALETTE, HALO = new Set([K.x, K.X, K.z]);
  rig.draw((x, y, w, h, c) => { if (!HALO.has(c)) for (let i = 0; i < w; i++) for (let j = 0; j < h; j++) cells.set(key(x + i, y + j), c); }, f, face, NONE);
  const top = f.feet - 18 * grow;                                       // forming, it stands up out of the floor's glass
  for (const [c, col] of cells) {
    const x = Math.floor(c / 1024) - 64, y = c % 1024;
    if (y < top) continue;
    const open = (dx, dy) => !cells.has(key(x + dx, y + dy)) && !cells.has(key(x + 2 * dx, y + 2 * dy)) && !cells.has(key(x + 3 * dx, y + 3 * dy)), rim = open(-1, 0) || open(1, 0) || open(0, -1) || open(0, 1);
    // Whole round the hood and broken below it: the hood's point and the brow must read.
    const broken = y > f.feet - 8 && hash(x - Math.round(f.x) + 40, (y - Math.round(f.feet)) + 40, r.born % 97) < 0.22;
    if (rim && !broken) rect(x, y, 1, 1, r.held ? [0.46, 0.51, 0.70] : PALE, { z: 0.146, e: r.held ? 0.3 : 0.6 });
    else if (col === K.E) rect(x, y, 1, 1, r.held ? PALE : GLINT, { z: 0.1455, e: r.held ? 0.35 : 0.75 });      // the eye, a gap the light comes through
    else rect(x, y, 1, 1, col === K.v ? [0.01, 0.01, 0.025] : col === K.H || col === K.c ? [0.13, 0.15, 0.26] : BLACK, { z: 0.1465, e: 0.03 });
  }
  // Its head catches the light: the place to land.
  if (r.state !== "form") { const hx = Math.round(f.x), hy = Math.round(f.feet) - 18; rect(hx - 2, hy, 5, 1, GLINT, { z: 0.145, e: 0.55 + 0.35 * Math.sin(tick * 0.12) }); }
  return { f, face };
}

export function drawSyrinxEffects(rect, a, tick = 0) {
  const spark = (x, y, w, h, col, e) => rect(Math.round(x), Math.round(y), w, h, col, { z: 0.144, e });
  const F = ARENA.floor;
  for (const r of a.reflections ?? []) {
    const grow = r.state === "form" ? clamp((V.split.form - r.left) / 24) : 1, { f, face } = glassVessel(rect, r, tick, grow);
    if (r.state === "form") for (let i = 0; i < 6; i++) { const t = clamp((V.split.form - r.left) / 18), ang = i * 1.05 + r.born; spark(f.x + Math.cos(ang) * 16 * (1 - t), f.feet - 9 + Math.sin(ang) * 14 * (1 - t), 2, 2, GLINT, 0.8 * (1 - t * 0.6)); }
    // Before it strikes a glint grows at its blade's side.
    const g = reflectionGlint(r);
    if (g > 0) {
      const next = r.frames[r.blows.find(i => i >= r.at) ?? r.blows[0]], sx = next.x + next.action.face * 11, sy = next.centerY - (next.action.up ? 12 : 1), l = 1 + Math.round(g * 5);
      spark(sx - l, sy, l * 2 + 1, 1, GLINT, 0.5 + 0.5 * g); spark(sx, sy - l, 1, l * 2 + 1, GLINT, 0.5 + 0.5 * g);
    }
    // Its blade, live: a pale crescent that fills what can hurt.
    const s = reflectionBlade(r);
    if (s) for (const c of Array.isArray(s) ? s : [s]) if (c.kind === "sector") {
      for (let n = 0; n <= 22; n++) { const ang = c.start + (c.end - c.start) * n / 22; for (const q of [1, 0.88, 0.76]) spark(c.x + Math.cos(ang) * (c.r - 1) * q, c.y + Math.sin(ang) * (c.r - 1) * q, 2, 2, q === 1 ? GLINT : PALE, q === 1 ? 0.95 : 0.5); }
    }
    if (r.ward > 0) spark(f.x + face * 2, f.feet - 14 + (r.ward % 3), 3, 3, GLINT, 1);
  }
  // A broken reflection's shards fly home to her.
  for (const s of a.shards ?? []) {
    const t = (tick - s.born) / 34; if (t < 0 || t > 1) continue;
    for (let i = 0; i < 10; i++) {
      const ang = i * 0.63 + s.x, burst = Math.sin(Math.min(1, t * 2) * Math.PI / 2) * (10 + 6 * hash(i, 3)), k = ease(clamp((t - 0.35) / 0.65));
      spark(mix(s.x + Math.cos(ang) * burst, a.x, k), mix(s.y + Math.sin(ang) * burst, a.feet - 40, k), 2 + (i & 1), 2, i % 3 ? PALE : GLINT, 0.9 * (1 - t * 0.4));
    }
  }
  if (!a.alive) return;
  // Silver Thrust: a glint runs to the point as she draws back, then the blade's own level streak.
  if (a.state === "thrustTell") {
    const p = poseOf(a, tick), k = clamp((a.timer - 6) / (V.thrust.tell - 8)), d = mix(-p.aft, p.fore, k), gx = a.x + a.face * (p.hand[0] + Math.cos(p.ang) * d), gy = F - p.hand[1] - Math.sin(p.ang) * d, l = 1 + Math.round(4 * k);
    spark(gx - l, gy, l * 2 + 1, 1, GLINT, 0.95); spark(gx, gy - l, 1, l * 2 + 1, GLINT, 0.95);
  }
  if (a.state === "thrust") { const x0 = a.x + a.face * V.lowW / 2; for (const [dy, l, e] of [[9, 20, 0.35], [12, 40, 0.9], [15, 26, 0.45]]) { const from = x0 + a.face * (V.thrust.blade - l); spark(Math.min(from, from + a.face * l), F - dy, l, 1, dy === 12 ? GLINT : PALE, e); } }
  // Its echo, 44 ticks behind: a line laid along the floor first, then her empty outline and the blade.
  if (a.echo) {
    const e = a.echo, tip = e.x1 + e.dir * V.thrust.blade, at = echoAt(a), wait = clamp(e.age / V.echo.delay);
    if (at === null) { const [lo, hi] = [Math.min(e.x0, tip), Math.max(e.x0, tip)]; for (let x = lo + 2; x < hi - 2; x += 8) if ((x - lo) / (hi - lo) < wait * 1.3 || e.dir < 0) spark(x, F - 12, 3, 1, PALE, 0.2 + 0.5 * wait); }
    raster(POSE.lunge, { masked: false });
    emit(rect, (at ?? e.x0) - e.dir * V.lowW / 2, F, e.dir, { z: 0.147, edge: { seed: 9, gaps: at === null ? 0.5 - 0.3 * wait : 0.15 }, alpha: at === null ? 0.35 + 0.35 * wait : 1.2 });
    if (at !== null) { spark(Math.min(at, at + e.dir * V.thrust.blade), F - 12, V.thrust.blade, 1, GLINT, 0.9); spark(Math.min(at, at + e.dir * 30), F - 15, 30, 1, PALE, 0.4); spark(Math.min(at, at + e.dir * 30), F - 9, 30, 1, PALE, 0.4); }
  }
  // The Crescent Vault's arc: silver dashes over all of it, a bright head running, the landing marked.
  if (a.arc && (a.state === "vaultTell" || (a.state === "shown" && a.mask === "high" && a.timer >= 8) || a.state === "vault")) {
    const len = a.state === "vaultTell" ? V.vault.tell : V.glass.shown - 8, t = a.state === "vault" ? 1 : clamp((a.state === "vaultTell" ? a.timer : a.timer - 8) / (len * 0.45));
    const gone = a.state === "vault" ? a.timer / V.vault.flight : 0, n = 64, head = (tick % 22) / 22;
    for (let i = 0; i < n * t; i++) { const k = i / n; if (k < gone || i % 4 > 1) continue; const q = arcAt(a.arc, k), on = Math.abs(k - head) < 0.05; spark(q.x, q.feet - 4, on ? 3 : 2, on ? 3 : 2, on ? GLINT : PALE, on ? 1 : 0.5); }
    const [lo, hi] = a.arc.ledge ?? [ARENA.left, ARENA.right], x0 = Math.max(lo, a.arc.x1 - V.vault.wide / 2), x1 = Math.min(hi, a.arc.x1 + V.vault.wide / 2);
    if (t >= 1) { spark(x0, a.arc.f1 - 2, x1 - x0, 1, PALE, 0.5); for (const x of [x0, x1 - 2]) spark(x, a.arc.f1 - 7, 2, 6, GLINT, 0.75); }
  }
  if (a.state === "land") {
    const [lo, hi] = a.arc.ledge ?? [ARENA.left, ARENA.right], x0 = Math.max(lo, a.arc.x1 - V.vault.wide / 2), x1 = Math.min(hi, a.arc.x1 + V.vault.wide / 2);
    for (let x = x0; x < x1; x += 4) { const h = 13 + Math.round(7 * (1 - Math.abs(x - a.arc.x1) / (V.vault.wide / 2 + 4))); spark(x, a.arc.f1 - h, 2, h, x % 8 ? PALE : GLINT, 0.9 - 0.1 * a.timer); }
  }
  // Turning Blades: both blades' low sweep, out to its whole reach.
  if (a.state === "bladesTell") { const p = poseOf(a, tick); for (const d of [p.fore, -p.aft]) { const l = Math.round(1 + 3 * clamp(a.timer / V.blades.tell)), gx = a.x + a.face * (p.hand[0] + Math.cos(p.ang) * d), gy = F - p.hand[1] - Math.sin(p.ang) * d; spark(gx - l, gy, l * 2 + 1, 1, GLINT, 0.9); spark(gx, gy - l, 1, l * 2 + 1, GLINT, 0.9); } }
  // The wheel of the two blades seen edge on: a flat ring as wide and as tall as what can cut.
  if (a.state === "blades" && a.timer <= V.blades.active) {
    const R = V.blades.reach, H2 = V.blades.tall / 2, turn = a.timer * 0.9;
    for (let i = 0; i < 150; i++) {
      const ang = i / 150 * Math.PI * 2, x = Math.cos(ang) * R, near = Math.sin(ang) > 0, lag = ((turn - ang) % Math.PI + Math.PI) % Math.PI;
      if (a.x + x < ARENA.left || a.x + x > ARENA.right) continue;
      const hot = lag < 0.9; if (!near && !hot && i & 1) continue;
      spark(a.x + x, F - H2 - 1 + Math.sin(ang) * (H2 - 1), hot ? 3 : 2, hot ? 2 : 1, hot ? GLINT : PALE, hot ? 1 : near ? 0.6 : 0.35);
      if (hot && i % 2) spark(a.x + x * 0.82, F - H2 - 1 + Math.sin(ang) * (H2 - 2) * 0.8, 2, 1, PALE, 0.5);
    }
  }
  // Through the Glass: three empty outlines; after 20 ticks one wears the mask.
  if (a.state === "gone" || a.state === "shown") {
    for (const [k, g] of Object.entries(ARENA.glass)) {
      const real = a.state === "shown" && k === a.mask, f = k === "west" ? 1 : k === "east" ? -1 : Math.sign(320 - 1 - a.x) || 1;
      const p = a.state === "shown" ? blend(POSE.stand, POSE[k === "high" ? "crouch" : "coil"], ease(clamp(a.timer / 20))) : POSE.stand;
      raster(p, { masked: false });
      const t = a.state === "gone" ? clamp(a.timer / 12) : 1;
      emit(rect, g.x, g.feet, k === "high" ? (a.face || 1) : f, { z: 0.147, edge: { seed: k.length, gaps: 0.7 - 0.5 * t, fill: k === "high" }, alpha: t });
      if (real) {
        const face = k === "high" ? (a.face || 1) : f, mx = Math.round(g.x + face * (p.head[0] + 4)), my = Math.round(g.feet - p.head[1]), l = a.timer < 12 ? 12 - a.timer : 0;
        MASK.forEach(([from, to], n) => { const w = to - from + 2, left = face > 0 ? mx + from - 5 : mx - to + 3; rect(left, my - 5 + n, w, 1, C.mask, { z: 0.143, e: 0.95 }); });
        for (const [i, j] of [[0, -5], [0, -4], [1, -3], [1, -2], [0, -1], [0, 0], [0, 1], [0, 2]]) rect(mx + i * face, my + j, 1, 1, C.crack, { z: 0.142 });
        if (l) { spark(mx - 5 - l, my, 10 + l * 2, 1, GLINT, 1); spark(mx, my - 6 - l, 1, 12 + l * 2, GLINT, 1); }
      }
    }
  }
  // The empty two fall to pieces as she comes out of the third.
  if (((a.state === "thrust" && a.run?.glass) || (a.state === "vault" && a.arc?.glass)) && a.timer < 24) for (const [k, g] of Object.entries(ARENA.glass)) if (k !== a.mask) for (let i = 0; i < 16; i++) { const x = g.x - 10 + 20 * hash(i, 1), y = g.feet - 62 * hash(i, 2) + a.timer * a.timer * 0.12; if (y < g.feet) spark(x, y, 2, 3, PALE, 0.7 * (1 - a.timer / 24)); }
  // The burst: the great mirror's glass thrown out and falling.
  if (a.state === "burst" && a.timer >= V.burst.strike) { const t = a.timer - V.burst.strike; for (let i = 0; i < 70; i++) { const ang = hash(i, 5) * 6.28, r0 = 100 * Math.sqrt(hash(i, 6)), x = 312 + Math.cos(ang) * (r0 + t * 1.6), y = 144 + Math.sin(ang) * r0 + t * t * 0.1 * (0.6 + hash(i, 7)); if (y < F) spark(x, y, 2 + (i % 3), 2 + (i % 4), i % 4 ? PALE : GLINT, 0.8 * clamp(1.3 - t / 44)); } }
}

// The reveal, in the great mirror: the Vessel's own reflection on the mirrored floor, then a second
// figure standing behind it.
let glassRig = null;
export function drawSyrinxInGlass(rect, a, tick = 0) {
  if (a.state !== "reveal" || a.timer >= V.reveal.step) { glassRig = null; return; }
  const t = a.timer, me = a.trail?.at(-1), G = 236;
  for (let y = G; y < 247; y++) { const hw = Math.floor(Math.sqrt(103 * 103 - (y - 144) ** 2)); rect(312 - hw, y, hw * 2, 1, y === G ? PALE : [0.12, 0.14, 0.23], { z: 0.404, e: y === G ? 0.22 * clamp(t / 10) : 0.03 }); }
  if (me) {
    glassRig ??= new VesselRig();
    const x = 300, f = { ...me, x, feet: G, centerY: G - 8, action: null, b: { ...me.b, grounded: true, vx: 0, vy: 0 } };
    glassRig.sync(f, tick);
    glassRig.draw((l, y, w, h, c, m) => rect(l, y, w, h, c.map((v, i) => (v * 0.75 + [0.06, 0.07, 0.12][i]) * clamp(t / 10)), { z: 0.398, e: (m?.e ?? 0.05) * clamp(t / 10) }), f, 1, NONE);
  }
  if (t >= 14) { raster(POSE.stand, { masked: true }); emit(rect, 328, G, -1, { z: 0.4, dim: 0.35 + 0.6 * clamp((t - 14) / 14), edge: t < 18 ? { seed: 3, gaps: 1 - (t - 13) / 6 } : null }); }
}

export function syrinxLights(a) {
  const out = [], here = !["dormant", "gone", "shown"].includes(a.state) && !(a.state === "reveal" && a.timer < V.reveal.step);
  const cold = [0.78, 0.83, 1.0];
  if (here) out.push({ x: a.x + a.face * 6, y: a.feet - (a.b.h - 8), radius: 54, color: cold, intensity: a.state === "defeated" ? 0.35 : 0.75, shadow: false });
  if (!a.alive) { const t = a.spent ? 1 : a.sinkFrom === null ? clamp((a.timer - 20) / 40) : 0; if (t > 0) out.push({ x: Math.max(50, Math.min(590, a.x + a.face * 44)), y: ARENA.floor - 34, radius: 78, color: cold, intensity: 1.1 * t, shadow: false }); return out; }
  for (const r of a.reflections) { const g = reflectionGlint(r); out.push({ x: r.x, y: r.feet - 10, radius: 26, color: cold, intensity: 0.3 + 0.7 * g, shadow: false }); }
  if (a.state === "shown") { const g = ARENA.glass[a.mask]; out.push({ x: g.x, y: g.feet - 46, radius: 46, color: cold, intensity: 1.3, shadow: false }); }
  const e = echoAt(a); if (e !== null) out.push({ x: e, y: ARENA.floor - 12, radius: 44, color: cold, intensity: 0.9, shadow: false });
  if (a.state === "burst") out.push({ x: 312, y: 144, radius: 150, color: cold, intensity: a.timer >= V.burst.strike ? 1.8 * clamp(1 - (a.timer - V.burst.strike) / 44) : 0.4 * clamp(a.timer / 30), shadow: false });
  if (a.state === "reveal") out.push({ x: 316, y: 190, radius: 60, color: cold, intensity: clamp(a.timer / 14) * 0.9, shadow: false });
  return out;
}
