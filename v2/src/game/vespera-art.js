// Vespera drawn (5.5): her poses, the one chain from her collar to the gate, and the light of what she does. The chain
// is iron wrapped in pale light, bright enough to read the fight from: slack on the floor, straight when it is tight,
// level and white before it burns. Guides: refs/locked/vespera-pose-*.png with their corrections.
import { ARENA, V, isTight } from "./vespera.js";
import { PALETTE, SHINE, collarOf, emit, sculpt } from "./vespera-sculpt.js";
import { hash } from "./materials.js";

const F = ARENA.floor, RING = { x: 548, y: 262 };
const clamp = (v, lo = 0, hi = 1) => Math.max(lo, Math.min(hi, v)), ease = t => t * t * (3 - 2 * t), mix = (a, b, t) => a + (b - a) * t;
const COLD = [0.70, 0.90, 1.0], WHITE = [0.97, 0.99, 1.0], GOLD = [1.0, 0.82, 0.42], IRON = [0.17, 0.17, 0.25], IRON_LIT = [0.46, 0.50, 0.64], FEATHER = [0.95, 0.94, 0.98], ASH = [0.42, 0.40, 0.47];

// ---- Poses -------------------------------------------------------------------------------------
const FOLD = [112, 262, 278, 0.92], FOLDF = [100, 254, 272, 0.92], OPENW = [128, 168, 244, 1.05], OPENF = [104, 138, 226, 1.05];
const P = o => ({ hip: [0, 40], chest: [1, 61], head: [3, 75], foot: [-3, 0], hem: 15, near: [10, 40], far: [8, 42], wn: FOLD, wf: FOLDF, sway: 0, sword: null, lance: null, farLance: null, nod: 0, ...o });
const POSE = {
  stand: P({ sword: -58, near: [11, 41] }),
  bars: P({ chest: [3, 60], head: [6, 73], near: [16, 62], far: [15, 56], nod: 14 }),
  plead: P({ near: [15, 50], far: [14, 54], head: [5, 74], nod: 6 }),
  // The wind-up: the lance drawn far back at the shoulder, the free hand pointing where it will go.
  draw: P({ hip: [-3, 37], chest: [-6, 57], head: [-3, 71], foot: [-2, 0], hem: 18, near: [-20, 60], far: [16, 56], lance: -6, wn: OPENW, wf: OPENF }),
  thrown: P({ hip: [4, 34], chest: [12, 52], head: [18, 63], foot: [-6, 0], hem: 20, near: [33, 52], far: [2, 40], sway: -5, wn: [140, 176, 238, 1.05], wf: [122, 152, 226, 1.05], nod: 8 }),
  empty: P({ hip: [1, 38], chest: [5, 58], head: [9, 71], near: [18, 48], far: [-3, 40], sway: -4, nod: 8 }),
  // Sword raised in salute, one tall upright blade.
  salute: P({ hip: [2, 39], chest: [2, 60], head: [4, 74], near: [14, 60], far: [13, 55], sword: 90, foot: [0, 0], hem: 17 }),
  wind: P({ hip: [-4, 33], chest: [-3, 51], head: [3, 63], near: [-13, 42], far: [6, 42], sword: 196, foot: [-2, 0], hem: 20 }),
  cut: P({ hip: [6, 28], chest: [14, 42], head: [22, 51], near: [26, 20], far: [10, 32], sword: -12, foot: [-3, 0], hem: 23, sway: -4, wn: [146, 186, 246, 1], wf: [128, 164, 236, 1], nod: 6 }),
  crouch: P({ hip: [-3, 24], chest: [1, 41], head: [7, 52], near: [-4, 28], far: [8, 30], sword: 214, foot: [-2, 0], hem: 22, wn: [120, 232, 262, 1.02], wf: [104, 214, 252, 1.02], nod: 8 }),
  fly: P({ hip: [0, 42], chest: [5, 62], head: [10, 75], near: [6, 90], far: [10, 86], sword: 118, foot: [-15, 8], hem: 12, sway: -6, wn: [104, 150, 214, 1.12], wf: [82, 118, 196, 1.12] }),
  stuck: P({ hip: [-5, 24], chest: [4, 38], head: [11, 46], near: [18, 34], far: [17, 31], sword: -84, foot: [-5, 0], hem: 21, wn: [136, 222, 254, 0.98], wf: [120, 204, 246, 0.98], nod: 22 }),
  // Both wings folded forward and down to the floor in front of her.
  gather: P({ hip: [-3, 24], chest: [1, 40], head: [6, 50], near: [9, 24], far: [11, 26], foot: [-4, 0], hem: 21, wn: [64, 286, 266, 1.02], wf: [88, 296, 274, 1.06], nod: 12 }),
  sweep: P({ hip: [-3, 23], chest: [1, 38], head: [6, 47], near: [10, 22], far: [12, 24], foot: [-4, 0], hem: 21, wn: [190, 182, 214, 1.32], wf: [-14, -3, -28, 1.32], nod: 16 }),
  folded: P({ hip: [-4, 22], chest: [2, 35], head: [9, 42], near: [12, 12], far: [9, 14], foot: [-5, 0], hem: 21, wn: [176, 196, 226, 1.1], wf: [16, -8, -36, 0.95], nod: 28 }),
  // On one knee, bent over it, a hand to the collar.
  kneel: P({ hip: [-5, 20], chest: [1, 35], head: [8, 43], near: [8, 34], far: [14, 12], foot: [-5, 0], hem: 22, wn: [140, 236, 262, 0.98], wf: [124, 222, 252, 0.98], nod: 28 }),
  choke: P({ hip: [1, 38], chest: [-4, 58], head: [-6, 72], near: [-1, 65], far: [0, 63], foot: [4, 0], hem: 16, wn: [150, 196, 236, 1.05], wf: [58, 24, -20, 0.95], nod: -22 }),
  // On her back, her head to the gate; she is hauled that way.
  hauled: P({ hip: [3, 8], chest: [-15, 9], head: [-28, 9], near: [-23, 14], far: [-26, 16], foot: [40, 5], hem: 10, sway: 0, hair: [-8, 2], wn: [30, 12, 24, 1.05], wf: [62, 38, 44, 1.0], nod: 8 }),
  hung: P({ hip: [0, 42], chest: [-2, 62], head: [-2, 75], near: [-14, 58], far: [16, 60], foot: [-2, 5], hem: 12, wn: [128, 158, 222, 1.15], wf: [52, 24, -40, 1.15], nod: -14 }),
  hover: P({ sword: null, near: [11, 44], far: [12, 48], foot: [-9, 3], hem: 12, sway: -4, wn: [116, 172, 232, 1.08], wf: [92, 140, 214, 1.08] }),
  refuse: P({ hip: [0, 38], chest: [-3, 57], head: [-2, 71], near: [4, 80], far: [1, 74], lance: 214, foot: [-2, 0], hem: 17, wn: OPENW, wf: OPENF, nod: -8 }),
  free: P({ near: [12, 48], far: [10, 42], whole: false, wn: [108, 150, 220, 1.12], wf: [84, 118, 200, 1.12], free: true }),
  fallen: P({ hip: [2, 8], chest: [16, 10], head: [27, 7], near: [34, 3], far: [30, 5], foot: [-32, 3], hem: 9, hair: [16, 3], wn: [150, 184, 206, 0.95], wf: [120, 158, 190, 0.95], nod: 60, dim: true }),
};
const blend = (p, q, t) => Object.fromEntries(Object.keys({ ...p, ...q }).map(k => {
  const x = p[k], y = q[k]; if (Array.isArray(x) && Array.isArray(y)) return [k, x.map((v, i) => mix(v, y[i], t))];
  return [k, typeof x === "number" && typeof y === "number" ? mix(x, y, t) : t < 0.5 ? x : y];
}));

export function vesperaPose(a, tick = 0) {
  const t = a.timer, st = a.state, base = a.phase === 2 ? "hover" : "stand", b = (p, q, n) => blend(POSE[p], POSE[q], ease(clamp(t / n)));
  const live = (p, k = 1) => { p = blend(p, p, 0); const s = Math.sin(tick / (a.phase === 2 ? 15 : 32)) * k; p.chest[1] += s * 0.5; p.head[1] += s * 0.7; p.wn = [p.wn[0] + s * 4, p.wn[1] + s * 6, p.wn[2] + s * 3, p.wn[3]]; p.wf = [p.wf[0] + s * 4, p.wf[1] + s * 6, p.wf[2] + s * 3, p.wf[3]]; p.sway += s * 0.8; return p; };
  switch (st) {
    case "dormant": return live(POSE.bars, 0.7);
    // The tearing-out (5.9a): she turns on him, and he takes her wings.
    case "braced": return live(b("free", "stand", 40));
    case "strike": return t < 24 ? b("stand", "wind", 16) : blend(POSE.wind, POSE.cut, ease(clamp((t - 24) / 5)));
    case "taken": { const p = live(b("cut", "choke", 14), 2); p.sword = null; return p; }
    case "wingless": { const p = blend(POSE.choke, POSE.kneel, ease(clamp(t / 22))); return { ...p, wn: null, wf: null, sword: null, lance: null, farLance: null }; }
    case "reveal": { const r = V.reveal; return t < r.turn ? POSE.bars : t < r.step ? live(blend(POSE.bars, POSE.plead, ease(clamp((t - r.turn) / 14))), 0.7) : t < r.snap ? live(POSE.plead) : blend(POSE.choke, POSE.stand, ease(clamp((t - r.snap - 18) / 24))); }
    case "guard": { const p = live(blend(POSE[a.was === "spent" ? "empty" : a.was === "refuse" ? "refuse" : base], POSE[base], ease(clamp(t / 12)))); if (a.phase === 1) { p.foot = [p.foot[0] + Math.sin(t / 7) * 1.4, 0]; } if (a.say) { p.near = [15, 52]; p.sword = null; } return p; }
    case "lanceTell": { const p = b(base, "draw", 12); if (t > 12) p.near[0] -= Math.min(4, (t - 12) * 0.2); return p; }
    case "lance": return a.throws > 1 && t > 12 ? blend(POSE.thrown, POSE.draw, ease(clamp((t - 12) / 14))) : b("draw", "thrown", 4);
    case "spent": { const p = b("thrown", "empty", 10); p.foot = [p.foot[0] + Math.sin(t / 5) * 3, 0]; return p; }
    case "vowTell": return t < 22 ? b(base, "salute", 9) : blend(POSE.salute, POSE.wind, ease(clamp((t - 22) / 8)));
    case "cut": return t < 5 ? blend(POSE.wind, POSE.cut, ease(clamp(t / 5))) : t < V.vow.beat - 8 ? POSE.cut : blend(POSE.cut, POSE.wind, ease(clamp((t - V.vow.beat + 8) / 8)));
    case "leapTell": return b("wind", "crouch", 8);
    case "leap": { const n = V.vow.leap[a.phase - 1]; return t < 6 ? b("crouch", "fly", 6) : t < n - 6 ? POSE.fly : blend(POSE.fly, POSE.stuck, ease(clamp((t - n + 6) / 6))); }
    case "stuck": { const p = t > V.vow.punish - 10 ? blend(POSE.stuck, POSE[base], ease((t - V.vow.punish + 10) / 10)) : blend(POSE.stuck, POSE.stuck, 0); p.near[0] += Math.sin(t * 0.8) * 0.8; return p; }
    case "barTell": return b(base, "gather", 14);
    case "bar": return b("gather", "sweep", 3);
    case "folded": return t > V.bar.punish - 8 ? blend(POSE.folded, POSE[base], ease((t - V.bar.punish + 8) / 8)) : b("sweep", "folded", 10);
    case "flyOut": return live(blend(POSE[base], POSE.hung, ease(clamp(t / 14))), 2);
    case "burnTell": return live(b("hung", "choke", 14), 1.5);
    case "burn": return b("choke", "kneel", 10);
    case "knee": case "stagger": { const n = st === "knee" ? V.burn.punish : V.stagger.kneel, p = t > n - 10 ? blend(POSE.kneel, POSE[base], ease((t - n + 10) / 10)) : b(st === "knee" ? "kneel" : base, "kneel", 8); p.chest[1] += Math.sin(t * 0.18) * 0.7; return p; }
    case "tight": { const p = t < 8 ? b(base, "choke", 8) : blend(POSE.choke, POSE.hauled, ease(clamp((t - 15) / 9))); if (t > 8) p.head[0] += Math.sin(t * 1.7) * 0.8; return p; }
    case "haul": { const p = blend(POSE.hauled, POSE.hauled, 0); p.near[1] += Math.sin(t * 0.9) * 2; p.foot[1] += Math.abs(Math.sin(t * 0.7)) * 3; return p; }
    case "kneel": { const p = b("hauled", "kneel", 10); if (t > 10) p.chest[1] += Math.sin(t * 0.2) * 0.8; return p; }
    case "held": { const p = b("hauled", "kneel", 10); if (t > 10) { p.chest[1] += Math.sin(t * 0.2) * 0.8; p.head[0] += Math.sin(t * 1.4) * 0.5; } return p; }
    case "rise": return b("kneel", base, V.leash.rise);
    case "refuse": { const p = b(base, "refuse", 12), jab = Math.max(0, Math.sin((t - 14) * 0.3)); if (t > 14) { p.near[1] -= jab * 9; p.near[0] -= jab * 5; } return p; }
    case "beat": { const k = V.beat; if (t < k.note) return b("stand", "stuck", 14); const p = t < k.rise ? blend(POSE.stuck, POSE.choke, ease(clamp((t - k.note) / 14))) : blend(POSE.choke, POSE.hung, ease(clamp((t - k.rise) / 24))); p.head[0] += Math.sin(t * 1.6) * 0.6; return t > k.ticks - 14 ? blend(p, POSE.hover, ease((t - k.ticks + 14) / 14)) : p; }
    case "freeing": { const f = V.free; if (t < f.snap) return blend(POSE.kneel, POSE.kneel, 0); return live(blend({ ...POSE.kneel, free: true }, POSE.free, ease(clamp((t - f.snap - 14) / 40))), 0.6); }
    case "freed": return live(POSE.free, 0.6);
    case "defeated": { if (a.spent) return POSE.fallen; const p = t < 8 ? b("choke", "hauled", 8) : POSE.hauled; return t > V.die.drag ? blend(p, POSE.kneel, 0) && blend(p, { ...POSE.hauled, near: [-20, 6], dim: true }, ease(clamp((t - V.die.drag) / 20))) : p; }
    default: return POSE.stand;
  }
}

const palettes = { flash: PALETTE.map((c, i) => c && (i === 1 ? c : c.map(v => mix(v, 1, 0.75)))), grey: PALETTE.map(c => c && c.map(v => mix(v, (c[0] + c[1] + c[2]) / 3, 0.7) * 0.62)) };
const dull = SHINE.map(v => v * 0.35);
export function drawVespera(rect, a, tick = 0) {
  const D = V.die, dying = a.state === "defeated", z = 0.15;
  if (a.spent && dying) return remains(rect, a, tick);
  if (dying && a.timer > D.gone) return remains(rect, a, tick);
  sculpt(vesperaPose(a, tick));
  let to = rect, pal = a.flash > 0 && !dying ? palettes.flash : PALETTE, glow = SHINE;
  if (dying && a.timer > D.dark + 60) { pal = palettes.grey; glow = dull; }
  // Her wings, then all of her, go to ash from the far end in.
  if (dying && a.timer > D.wings) { const k = (a.timer - D.wings) / (D.gone - D.wings); to = (x, y, w, h, c, m) => { for (let i = 0; i < w; i += 2) if (hash((x + i) >> 1, y >> 1, 5) > k * 1.08) rect(x + i, y, Math.min(2, w - i), h, c, m); }; }
  if (a.state === "freeing" && a.timer > V.free.snap && a.timer < V.free.snap + 8) pal = palettes.flash;
  // Turning, she narrows about her middle for a few ticks.
  const turn = a.state === "guard" && a.turning ? 1 - Math.sin(Math.min(1, a.turning / V.turn) * Math.PI) * 0.45 : 1;
  emit(to, a.x0, a.face, F - Math.round(a.up), pal, glow, z, turn);
  if (dying && a.timer > D.wings) remains(rect, a, tick, clamp((a.timer - D.gone + 60) / 60));
}
// What is left on the step: the broken halo, and a little ash.
function remains(rect, a, tick, k = 1) {
  if (k <= 0) return;
  const x = 556, y = F - 3;
  for (let i = 0; i < 40; i++) { const g = i / 40 * Math.PI * 2; if ((g > 1.1 && g < 2.15) || (g > 3.5 && g < 3.75)) continue; const px = Math.round(x + Math.cos(g) * 12), py = Math.round(y + Math.sin(g) * 2.4); rect(px, py, 1, 1, GOLD, { z: 0.16, e: 0.45 * k }); if (i % 6 === 0) rect(px + Math.sign(Math.cos(g)), py, 2, 1, GOLD, { z: 0.16, e: 0.4 * k }); }
  for (const dx of [-19, -16, 17, 20, 23]) rect(x + dx, F - 1, 2, 1, GOLD, { z: 0.16, e: 0.3 * k });
  for (let i = 0; i < 16; i++) rect(x - 34 + hash(i, 4) * 66, F - 1, 2 + hash(i, 5) * 4, 1, ASH, { z: 0.165, e: 0.06 });
}

// ---- The chain and what she throws ---------------------------------------------------------------
function chainPath(a, tick) {
  const p = vesperaPose(a, tick), [cx, ch] = collarOf(p), from = [a.x0 + a.face * cx, F - a.up - ch], st = a.state, end = [RING.x, RING.y];
  const tight = st === "tight" ? ease(clamp(a.timer / 8)) : isTight(a) && !(st === "freeing" && a.timer > V.free.snap) ? 1 : st === "reveal" && a.timer >= V.reveal.snap - 6 && a.timer < V.reveal.snap + 12 ? 1 : st === "defeated" && a.timer < V.die.drag ? 1 : 0;
  if (st === "burnTell") { const k = ease(clamp(a.timer / 16)); return { from, end, line: k, y: F - V.burn.line, tight: 0 }; }
  if (st === "burn" || (st === "knee" && a.timer < 14)) return { from, end, line: 1, y: st === "burn" ? Math.min(F - 3, F - V.burn.line + a.timer * 24) : F - 3, tight: 0 };
  return { from, end, tight, line: 0 };
}
function drawChain(rect, a, tick) {
  if (a.state === "freed" || (a.state === "defeated" && a.timer > V.die.wings)) return;
  const { from, end, tight, line, y } = chainPath(a, tick), f = V.free, dist = Math.hypot(end[0] - from[0], end[1] - from[1]), n = Math.max(6, Math.round(Math.max(dist, 60) / 4)), burn = a.state === "burn";
  const flare = burn ? 1 : line ? 0.75 : tight ? 0.8 : a.phase === 2 ? 0.78 : 0.62, named = a.state === "freeing" ? clamp((a.timer - f.burn) / (f.snap - f.burn - 16)) : 0;
  const dark = a.state === "defeated" ? clamp((a.timer - V.die.drag) / (V.die.dark + 40)) : 0, loose = a.state === "freeing" && a.timer > f.snap ? (a.timer - f.snap) : 0;
  if (loose > 40) return;
  // The path, then its links laid along it at an even spacing.
  const at = t => {
    const sag = Math.min(1, Math.sin(t * Math.PI) * 1.7) * (1 - tight), u = t * n;
    let h = mix(mix(from[1], end[1], t), F - 3 - 3 * Math.abs(Math.sin(u * 0.7)) * (1 - Math.abs(2 * t - 1)), sag);
    if (line) h = mix(h, u < 4 ? mix(from[1], y, u / 4) : u > n - 4 ? mix(end[1], y, (n - u) / 4) : y, line);
    return [mix(from[0], end[0], t), h];
  };
  const links = [[...from, 0]]; let last = from;
  for (let k = 1; k <= n * 6; k++) { const q = at(k / (n * 6)); if (Math.hypot(q[0] - last[0], q[1] - last[1]) >= 4) { links.push([...q, k / (n * 6)]); last = q; } }
  rect(RING.x - 3, RING.y - 4, 7, 8, IRON, { z: 0.148 }); rect(RING.x - 2, RING.y - 3, 5, 6, IRON_LIT, { z: 0.1475, e: 0.2 }); rect(RING.x - 1, RING.y - 2, 3, 4, IRON, { z: 0.1472 });
  for (let i = 0; i < links.length; i++) {
    let [x, h, t] = links[i];
    if (tight) h += Math.sin(i * 1.9 + tick * 1.3) * 0.8 * tight;
    if (loose) h = Math.min(F - 2, h + loose * loose * 0.12 * (0.6 + hash(i, 2)));
    // Link by link the light goes out, from the gate back to her collar.
    const lit = dark ? (1 - t > dark ? 0 : 0) || (t < 1 - dark ? 1 : 0) : 1, e = flare * lit, name = named > t, m = { z: 0.146, e: (name ? 0.9 : e) * 0.7 }, c = name ? GOLD : e ? [mix(IRON_LIT[0], COLD[0], e), mix(IRON_LIT[1], COLD[1], e), mix(IRON_LIT[2], COLD[2], e)] : IRON_LIT;
    x = Math.round(x); h = Math.round(h);
    if (i % 2) { rect(x - 2, h - 1, 5, 3, IRON, { z: 0.147 }); rect(x - 1, h, 3, 1, c, m); } else { rect(x - 2, h - 2, 5, 4, IRON, { z: 0.147 }); rect(x - 2, h - 2, 5, 1, c, m); rect(x - 2, h + 1, 5, 1, c, m); rect(x - 2, h - 1, 1, 2, c, m); rect(x + 2, h - 1, 1, 2, c, m); }
    if ((burn || line === 1) && !dark) { rect(x - 2, h, 5, 1, WHITE, { z: 0.145, e: burn ? 1.5 : 0.9 }); if (burn) { const k = 4 + hash(i, tick >> 1) * 8; rect(x - 1, h - k, 2, k, COLD, { z: 0.1455, e: 0.9 }); rect(x, h - k - 3, 1, 3, COLD, { z: 0.1455, e: 0.5 }); } }
    if (name && Math.abs(named - t) < 0.03) rect(x - 1, h - 4, 3, 8, [1, 0.95, 0.75], { z: 0.145, e: 1.4 });
  }
}
function drawLance(rect, s, tick) {
  const x = Math.round(s.x), y = F - 13, d = s.dir, at = (u, w) => (d > 0 ? x - u - w : x + u), fade = s.stuck ? clamp(1 - (tick - s.stuck - 26) / 16) : 1; if (fade <= 0) return;
  const shake = s.stuck && tick - s.stuck < 10 ? ((tick - s.stuck) % 2 ? 1 : -1) : 0, m = e => ({ z: 0.142, e: e * fade });
  rect(at(12, 46), y + shake, 46, 2, GOLD, m(0.55)); rect(at(0, 4), y, 4, 1, WHITE, m(1)); rect(at(3, 9), y - 1, 9, 3, [0.86, 0.90, 1.0], m(0.8)); rect(at(5, 5), y - 2, 5, 5, WHITE, m(0.7)); rect(at(12, 2), y - 4, 2, 9, GOLD, m(0.7)); rect(at(56, 3), y - 1 + shake, 3, 4, GOLD, m(0.5));
  if (!s.stuck) for (let i = 0; i < 5; i++) rect(at(60 + i * 14, 12 - i * 2), y - 3 + (i * 5) % 8, 12 - i * 2, 1, COLD, m(0.5 - i * 0.08));
}
export function drawVesperaEffects(rect, a, tick = 0) {
  drawChain(rect, a, tick);
  for (const s of a.lances ?? []) drawLance(rect, s, tick);
  const x = Math.round(a.x0), t = a.timer, f = a.face;
  if (a.state === "cut" && t >= 4 && t <= V.vow.to + 3) { const k = clamp((t - 4) / 4), fade = clamp((V.vow.to + 4 - t) / 5); for (let i = 0; i < 26; i++) { const g = mix(-1.0, 0.16, i / 25 * k), r = V.vow.reach; const px = x + f * Math.cos(g) * r, py = F - 14 + Math.sin(g) * 20; rect(px - (f > 0 ? 9 : 0), py, 9, 1, i > 19 ? WHITE : COLD, { z: 0.143, e: (0.3 + 0.7 * i / 25) * fade }); } }
  if (a.state === "leap" || (a.state === "stuck" && t < 14)) { const k = a.state === "leap" ? 0.35 + 0.4 * clamp(t / V.vow.leap[a.phase - 1]) : 1 - t / 14; for (let d = -V.vow.half; d < V.vow.half; d += 6) rect(a.aim + d, F - 1, 4, 1, COLD, { z: 0.16, e: k }); }
  if (a.state === "stuck" && t < 18) for (let i = 0; i < 12; i++) { const s = i % 2 ? 1 : -1, d = 8 + t * (1 + hash(i, 1) * 1.4); rect(a.aim + s * d, F - 2 - Math.max(0, Math.sin(t / 18 * Math.PI)) * (4 + hash(i, 3) * 14), 2, 2, WHITE, { z: 0.142, e: 1 - t / 18 }); }
  if (a.state === "bar") for (const s of [-1, 1]) for (let i = 0; i < 12; i++) { const d = 14 + ((i * 13 + t * 9) % 66); rect(x + s * d, F - 3 - hash(i, t >> 1) * 13, 7, 1, i % 3 ? FEATHER : GOLD, { z: 0.142, e: 0.7 }); }
  if (a.state === "barTell") for (const s of [-1, 1]) for (let d = 6; d < V.bar.reach * clamp(t / 18); d += 8) rect(x + s * d - (s < 0 ? 4 : 0), F - 1, 4, 1, FEATHER, { z: 0.16, e: 0.5 });
  if (a.state === "haul") for (let i = 0; i < 9; i++) rect(x - 30 - hash(i, tick) * 46, F - 1 - hash(tick, i) * 9, 3, 1, i % 2 ? WHITE : GOLD, { z: 0.142, e: 0.8 });
  // Feathers shed as she is thrown about, and as she dies.
  if ((a.state === "kneel" || a.state === "held") && t < 60) for (let i = 0; i < 8; i++) { const g = t * 0.6; rect(x - 40 + hash(i, a.hauls) * 80 + Math.sin(t / 9 + i) * 4, Math.min(F - 1, F - 44 + hash(i, 7) * 20 + g), 4, 1, FEATHER, { z: 0.142, e: 0.4 * (1 - t / 60) }); }
  if (a.state === "defeated" && !a.spent && t > V.die.wings && t < V.die.gone + 60) for (let i = 0; i < 36; i++) { const age = (t + i * 23) % 90, u = age / 90; rect(x - 50 + hash(i, 1) * 100 - u * 16 + Math.sin(u * 6 + i) * 4, F - 6 - u * 70 * hash(i, 2), 2, 1, i % 4 ? ASH : FEATHER, { z: 0.142, e: 0.25 * (1 - u) }); }
  // The seal, warning and then burning the step.
  if (a.seal > 0) { const hot = a.seal > V.seal.warn, k = clamp(a.seal / V.seal.warn); for (let i = ARENA.step; i < ARENA.right; i += 4) { rect(i, F - 1, 3, 1, COLD, { z: 0.16, e: hot ? 1.3 : 0.2 + 0.7 * k * (0.6 + 0.4 * Math.sin(a.seal * 0.7)) }); if (hot) { const h = 5 + hash(i, tick >> 1) * V.seal.tall; rect(i, F - h, 2, h, WHITE, { z: 0.142, e: 1 }); } } }
  pages(rect, a, tick);
}
// The pages shown to the chain: seven leaves, drawn from the Vessel's breast to it.
function pages(rect, a, tick) {
  if (a.state !== "freeing" || a.timer > V.free.snap + 20) return;
  const t = a.timer, k = ease(clamp(t / V.free.burn));
  for (let i = 0; i < 7; i++) { const g = i / 7 * Math.PI * 2 + tick / 60, x = Math.round(mix(a.pages.x, (a.x0 + RING.x) / 2, k * 0.6) + Math.cos(g) * 16 * k), y = Math.round(mix(a.pages.y, F - 62, k) + Math.sin(g) * 8 * k), e = clamp((V.free.snap + 20 - t) / 20) * 0.8; rect(x - 3, y - 4, 6, 8, [0.98, 0.93, 0.80], { z: 0.141, e }); for (let r = 0; r < 3; r++) rect(x - 2, y - 2 + r * 2, 4, 1, [0.45, 0.30, 0.28], { z: 0.1405 }); }
}
// The glow at the Vessel's breast while the chain is tight and all seven pages are signed; and the way to show them.
export function drawTestimony(rect, a, player, tick) {
  if (!a.testimony || !a.alive || a.state === "freeing" || !isTight(a)) return;
  const e = 0.6 + 0.4 * Math.sin(tick / 6); for (const [dx, dy, w, h] of [[-1, -10, 3, 3], [-2, -9, 5, 1], [0, -11, 1, 5]]) rect(player.x + dx, player.feet + dy, w, h, GOLD, { z: 0.13, e });
}
export function vesperaLights(a) {
  if (a.state === "defeated" && (a.spent || a.timer > V.die.gone)) return [{ x: 556, y: F - 6, radius: 40, color: GOLD, intensity: 0.5, shadow: false }];
  const y = F - a.up - 50, k = a.state === "defeated" ? clamp(1 - (a.timer - V.die.drag) / V.die.wings) : 1, out = [{ x: a.x0, y, radius: 108, color: [1.0, 0.95, 0.88], intensity: (a.x0 > 520 ? 0.18 : 0.8) * k, shadow: false }];
  if (a.state === "burnTell" || a.state === "burn") for (const u of [0.15, 0.4, 0.65, 0.9]) out.push({ x: mix(a.x0, RING.x, u), y: a.state === "burn" ? F - 8 : F - V.burn.line, radius: a.state === "burn" ? 90 : 60, color: COLD, intensity: a.state === "burn" ? 1.6 : 0.8, shadow: false });
  else if (isTight(a) && a.x0 < 480) for (const u of [0.3, 0.7]) out.push({ x: mix(a.x0, RING.x, u), y: F - 40, radius: 70, color: COLD, intensity: 0.8, shadow: false });
  if (a.seal > 0) out.push({ x: 562, y: F - 8, radius: 70, color: COLD, intensity: a.seal > V.seal.warn ? 2 : a.seal / V.seal.warn, shadow: false });
  for (const s of a.lances ?? []) if (!s.stuck) out.push({ x: s.x, y: F - 14, radius: 50, color: GOLD, intensity: 1.1, shadow: false });
  return out;
}
