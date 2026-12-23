// Nehushtar drawn (5.9a): his poses, his coming and going and his end, and the tearing-out in the gate hall. His attacks
// and the seven hands are in nehushtar-fx.js. White always means that it is about to hurt. Guides: refs/locked/nehushtar-*.png.
import { GATE } from "./ending.js";
import { hash } from "./materials.js";
import { SINS, broken, drawBreaking, drawNehushtarEffects, lightHands } from "./nehushtar-fx.js";
import { N, STAGE, haloAt } from "./nehushtar.js";
import { PALETTE, SHINE, emit, eyesOf, sculpt } from "./nehushtar-sculpt.js";
import { TEAR, tearingAt } from "./tearing.js";

export { drawBreaking, drawNehushtarEffects };
const { floor: F } = STAGE, TAU = Math.PI * 2, HEM = F - N.up;
const WHITE = [1, 0.99, 0.96], EDGE = [0.06, 0.04, 0.10], BLACK = [0.012, 0.010, 0.022], RIM = [0.24, 0.20, 0.33], PALE = [0.95, 0.96, 1.0], FEATHER = [0.97, 0.95, 0.96], GOLD = [1.0, 0.82, 0.42];
const clamp = (v, lo = 0, hi = 1) => Math.max(lo, Math.min(hi, v)), ease = t => t * t * (3 - 2 * t), mix = (a, b, t) => a + (b - a) * t, tint = (a, b, t) => a.map((v, i) => mix(v, b[i], t));

// ---- Poses -------------------------------------------------------------------------------------
const P = o => ({ wt: [38, 16, -48, 1.12], wm: [8, -10, -66, 1.0], wl: [-26, -46, -82, 0.86], near: [20, 58], far: [20, 58], lean: 0, bow: 0, open: false, front: false, slip: 0, sway: 0, ...o });
const CLOSED = { wt: [58, -84, -98, 1.0], wm: [30, -88, -99, 0.94], wl: [-8, -90, -100, 0.84] };
const POSE = {
  hang: P(), shut: P({ ...CLOSED, front: true, near: [7, 66], far: [7, 66], bow: 3 }),
  part: P({ wt: [50, -40, -84, 1.06], wm: [20, -58, -90, 0.98], wl: [-16, -72, -94, 0.86], near: [10, 64], far: [10, 64], bow: 2 }),
  cast: P({ near: [46, 80], far: [7, 74], lean: 3, bow: 3, open: true, wt: [44, 20, -46, 1.14] }),
  spread: P({ near: [36, 104], far: [36, 104], open: true, bow: -2, wt: [40, 22, -40, 1.24], wm: [10, -4, -60, 1.1], wl: [-22, -40, -80, 0.94] }),
  held: P({ near: [44, 96], far: [14, 46], open: true, lean: -8, bow: -5, wt: [24, -10, -70, 1.12], wm: [-6, -34, -82, 1.0], wl: [-36, -60, -92, 0.86] }),
  stagger: P({ near: [22, 44], far: [16, 40], lean: 9, bow: 7, slip: 0.35, wt: [16, -30, -74, 1.08], wm: [-12, -44, -84, 0.96], wl: [-40, -66, -92, 0.84] }),
};
const blend = (p, q, t) => Object.fromEntries(Object.keys(p).map(k => [k, Array.isArray(p[k]) ? p[k].map((v, i) => mix(v, q[k][i], t)) : typeof p[k] === "number" ? mix(p[k], q[k], t) : t < 0.5 ? p[k] : q[k]]));
const RAISED = new Set(["halo", "host", "brands", "hours"]);
export function nehushtarPose(a, tick = 0) {
  const t = a.timer, casting = a.phase === 3 || RAISED.has(a.last) ? "spread" : "cast", k = (from, to, n) => blend(POSE[from], POSE[to], ease(clamp(t / n)));
  // A slow beat of the wings; in steps, so that he is sculpted afresh only ten times a second.
  const live = p => { const s = Math.sin(Math.floor(tick / 6) * 6 / 34); p = { ...p, sway: Math.floor(tick / 6) * 0.22 % TAU }; for (const [w, by] of [["wt", 5], ["wm", 4], ["wl", 3]]) p[w] = [p[w][0] + s * by, p[w][1] + s * by * 1.3, p[w][2], p[w][3]]; return p; };
  switch (a.state) {
    case "gather": case "reveal": return t < 8 ? POSE.shut : t < N.gather ? blend(POSE.part, POSE.hang, ease(clamp((t - 8) / (N.gather - 8)))) : live(POSE.hang);
    case "cast": return live(t < 10 ? k("hang", casting, 10) : t > 78 && a.phase !== 3 ? blend(POSE[casting], POSE.hang, ease(clamp((t - 78) / 14))) : POSE[casting]);
    case "fold": return t < 7 ? k("hang", "part", 7) : POSE.shut;
    case "stagger": return live(k("hang", "stagger", 6));
    case "beat": return live(t < N.beat - 14 ? k("stagger", "spread", 26) : blend(POSE.spread, POSE.hang, ease(clamp((t - N.beat + 14) / 14))));
    case "broken": return live(t < 60 ? k("spread", "stagger", 60) : k("stagger", "held", 100));
    case "sink": return live(k("hang", "part", 40));
    case "held": return { ...live(k("hang", "held", 30)), slip: ease(clamp((t - 20) / 70)) * 2.4 };
    case "let": return { ...POSE.held, slip: 2.4 };
    case "dawn": return live(POSE.spread);
    default: return live(POSE.hang);
  }
}
const flash = PALETTE.map((c, i) => c && (i === 1 ? c : c.map(v => mix(v, 1, i < 16 ? 0.45 : 0.75))));
function figure(rect, x, hem, face, pose, { flashing = false, squeeze = 1, z = 0.15, k = 1, seed = 0 } = {}) {
  sculpt(pose);
  // Coming and going, he is feathers first and last.
  const to = k >= 1 ? rect : (X, Y, w, h, c, m) => { for (let i = 0; i < w; i += 2) if (hash((X + i) >> 1, Y >> 1, 3 + seed) < k) rect(X + i, Y, Math.min(2, w - i), h, c, m); };
  emit(to, x, face, hem, flashing ? flash : PALETTE, SHINE, z, squeeze);
  if (k > 0.4 && (!pose.front || k >= 1)) for (const [ex, eh] of eyesOf(pose)) rect(Math.round(x + (face > 0 ? ex : -ex - 1)), hem - Math.round(eh) - 1, 2, 2, PALE, { z: z - 0.004, e: 1 });
}
export function drawNehushtar(rect, a, tick = 0) {
  const t = a.timer, x = Math.round(a.x0), halo = haloAt(a), HEM = Math.round(a.y0);
  if (a.state === "dormant" || a.state === "gone" || a.state === "rise" || (a.state === "dawn" && t < 20)) return;
  if (a.state === "let") return drawLetting(rect, a, x, HEM);
  const coming = a.state === "gather" || (a.state === "reveal" && t < N.gather), k = coming ? clamp((t - 5) / 8) : a.state === "fold" ? clamp((N.fold - t) / 5) : 1;
  // His halo shows first, and goes last.
  if (coming) { const n = clamp(t / 8), c = tint(GOLD, WHITE, 0.4); broken(rect, halo.x, halo.y, 19 + (1 - n) * 16, EDGE, 0); broken(rect, halo.x, halo.y, 18 + (1 - n) * 16, c, n); for (let i = 0; i < 14; i++) { const g = i * 2.4, d = 90 * (1 - clamp(t / 14)) + 8; rect(x + Math.cos(g) * d, HEM - 70 + Math.sin(g) * d * 0.8, 4, 1, i % 3 ? FEATHER : GOLD, { z: 0.146, e: 0.6 }); } }
  if (k > 0) figure(rect, x, HEM, a.face, nehushtarPose(a, tick), { flashing: a.flash > 0, k, seed: a.moves.length, z: a.state === "follow" ? 0.152 : 0.15, squeeze: a.state === "fold" ? 1 - 0.7 * clamp((t - 7) / 7) : 1 });
  if (a.state === "held") lightHands(rect, a, clamp(t / 30), HEM + 150, tick);
  if (a.state === "fold" && t > 6) for (let i = 0; i < 12; i++) { const g = i * 2.1, d = (t - 6) * 5; rect(x + Math.cos(g) * d, HEM - 70 + Math.sin(g) * d, 4, 1, i % 3 ? FEATHER : GOLD, { z: 0.146, e: 0.5 }); }
}

// The end of him: the wings go white and let go, feather by feather, and what is left is small and black, and then not.
function drawLetting(rect, a, x, HEM) {
  const t = a.timer, k = clamp(1 - (t - 50) / 110), hands = clamp(1 - (t - 20) / 60);
  if (hands > 0) lightHands(rect, a, hands, HEM + 150, t);
  if (k > 0) figure(rect, x, HEM, a.face, nehushtarPose(a), { flashing: t < 6 || t > 30, k: t < 50 ? 1 : k });
  for (let i = 0; i < 70; i++) { const u = t - 46 - i * 1.4; if (u < 0 || u > 130) continue; const g = i * 2.4, d = 30 + (i * 37) % 90; rect(x + Math.cos(g) * d + Math.sin(u / 18 + i) * 7, HEM - 74 + Math.sin(g) * d * 0.6 - u * (0.5 + (i % 5) * 0.12), 5, 2, i % 4 ? WHITE : GOLD, { z: 0.144, e: clamp(1.2 - u / 110) }); }
  const s = clamp((t - 90) / 40) * clamp(1 - (t - 210) / 60); if (s > 0) { const h = Math.max(1, Math.round(18 * s)); rect(x - 4, HEM - 40 - h, 8, h, BLACK, { z: 0.1436 }); rect(x - 3, HEM - 42 - h, 6, 4, BLACK, { z: 0.1436 }); for (const e of [-2, 1]) rect(x + e, HEM - 40 - h, 1, 1, PALE, { z: 0.1432, e: s }); }
}

// ---- The tearing-out, in the gate hall -----------------------------------------------------------
const light = (rect, x, y, c, e, r = 2) => { x = Math.round(x); y = Math.round(y); rect(x - r, y - r, r * 2 + 1, r * 2 + 1, c, { z: 0.128, e }); rect(x - r - 2, y, r * 2 + 5, 1, c, { z: 0.128, e: e * 0.8 }); rect(x, y - r - 2, 1, r * 2 + 5, c, { z: 0.128, e: e * 0.8 }); };
// A hand as tall as the Vessel, on an arm out of the dark: palm at (x, y), fingers to the west, `grip` closed 0 to 1.
function hand(rect, x, y, grip, z) {
  const put = (X, Y, r, c, dz = 0) => { X = Math.round(X); Y = Math.round(Y); rect(X - r, Y - r, r * 2 + 1, r * 2 + 1, c, { z: z - dz, e: c === RIM ? 0.12 : 0 }); };
  const run = (x0, y0, x1, y1, r0, r1) => { const n = Math.ceil(Math.hypot(x1 - x0, y1 - y0)); for (let i = 0; i <= n; i++) { const t = i / n, X = mix(x0, x1, t), Y = mix(y0, y1, t), r = Math.round(mix(r0, r1, t)); put(X, Y, r, BLACK, 0.001); rect(Math.round(X) - r, Math.round(Y) - r - 1, r * 2, 1, RIM, { z: z - 0.0005, e: 0.12 }); } };
  const ex = mix(x, GATE.x, 0.5), ey = y - 16; run(GATE.x + 8, y + 26, ex, ey, 8, 5); run(ex, ey, x + 6, y + 2, 5, 4); run(x + 8, y + 2, x, y, 5, 5);
  for (let i = 0; i < 5; i++) { const base = i === 4 ? 1.9 : -0.75 + i * 0.42, g = Math.PI + base * (1 - grip * 0.45), len = i === 4 ? 9 : 13, kx = x + Math.cos(g) * len, ky = y + Math.sin(g) * len, h = g + (i === 4 ? -1 : 1) * grip * 1.3; run(x, y, kx, ky, 3, 2); run(kx, ky, kx + Math.cos(h) * len, ky + Math.sin(h) * len, 2, 1); }
}
export function drawTearing(rect, game) {
  const t = game.tearing; if (!t) return;
  const { tick, player: p } = game, T = TEAR, at = tearingAt(t), { x: X, feet, h, seal } = GATE, mouth = at.bend * 30 * (1 - at.fall * 0.5);
  // The bars bent outward from a mouth of dark, and the seal in two.
  if (at.bend > 0) {
    for (let y = feet - h + 26; y < feet; y += 2) { const u = (y - (feet - h + 26)) / (h - 26), w = Math.round(mouth * Math.sin(Math.PI * clamp(u * 1.02)) ** 0.6); if (w > 0) rect(X - w, y, w * 2, 2, BLACK, { z: 0.19 }); for (const s of [-1, 1]) for (const d of [0, 9]) if (w > 1) { rect(X + s * (w + d * (1 - at.bend * 0.6)) - 2, y, 4, 2, EDGE, { z: 0.186 }); rect(X + s * (w + d * (1 - at.bend * 0.6)) - 1, y, 1, 2, [0.34, 0.30, 0.48], { z: 0.185, e: 0.15 }); } }
    for (const s of [-1, 1]) for (let i = 0; i < 30; i++) { const g = Math.PI / 2 + s * i / 29 * Math.PI, d = at.bend * 24, sink = at.bend * at.bend * 14; rect(Math.round(X + s * d + Math.cos(g) * seal.r), Math.round(seal.y + sink + Math.sin(g) * seal.r), 2, 2, tint([0.84, 0.90, 1.0], EDGE, at.bend * 0.7), { z: 0.184, e: 1 - at.bend }); }
    for (let i = 0; i < 3; i++) if (t.age < T.good + 40) { const e = clamp((t.age - T.hand) / 60); for (const dx of [-6, 5]) rect(X + dx, feet - 128, 2, 2, PALE, { z: 0.183, e }); }
  }
  // Him, come through: over the gate, before anything there.
  if (at.body > 0) {
    const pose = t.age < T.take ? POSE.hang : at.open < 1 ? blend(POSE.shut, POSE.spread, at.open) : { ...POSE.spread, sway: Math.floor(tick / 6) * 0.22 }, wings = t.age >= T.taken;
    if (wings) figure(rect, X - 6, feet - 26, -1, t.age > T.card ? { ...POSE.cast, sway: pose.sway } : pose, { z: 0.145 });
    else dark(rect, X - 6, feet - 26, at.body);
  }
  if (at.hand > 0) hand(rect, mix(X, t.age < T.strike ? p.x + 19 : 526, ease(clamp((t.age - T.hand) / 60))), mix(feet - 60, t.age < T.strike ? p.feet - 9 : feet - 58, ease(clamp((t.age - T.lift + 30) / 70))), clamp((t.age - T.lift) / 24), 0.135);
  // The seven, from the Vessel's breast to him, one after another.
  for (let i = 0; i < 7; i++) { const u = at.sin(i); if (u <= 0) { if (t.age > T.lift + 30) light(rect, p.x + Math.cos(i / 7 * TAU + tick / 40) * 12, p.feet - 9 + Math.sin(i / 7 * TAU + tick / 40) * 10, SINS[i], 0.5, 0); continue; } if (u >= 1) continue; const k = ease(u); light(rect, mix(p.x, X - 4, k), mix(p.feet - 9, feet - 104, k) - Math.sin(u * Math.PI) * 26, SINS[i], 1); for (let j = 1; j < 6; j++) { const q = ease(clamp(u - j * 0.04)); rect(mix(p.x, X - 4, q), mix(p.feet - 9, feet - 104, q) - Math.sin(clamp(u - j * 0.04) * Math.PI) * 26, 2, 2, SINS[i], { z: 0.129, e: 0.7 - j * 0.1 }); } }
  // Her wings, gone from her as light.
  if (at.wings > 0 && at.open < 1) for (let i = 0; i < 90; i++) { const k = ease(clamp(at.wings * 1.5 - hash(i, 1) * 0.5)); if (k <= 0 || (k >= 1 && at.open > hash(i, 6))) continue; const s = i % 2 ? 1 : -1, x0 = 500 + s * (6 + hash(i, 2) * 40), y0 = feet - 84 + hash(i, 3) * 56, x1 = X - 6 + s * (8 + hash(i, 4) * 60), y1 = feet - 150 + hash(i, 5) * 80; rect(mix(x0, x1, k) + Math.sin(k * 6 + i) * 8, mix(y0, y1, k) - Math.sin(k * Math.PI) * 24, 5, 1, i % 4 ? FEATHER : GOLD, { z: 0.13, e: 0.9 }); }
  // The floor goes: it breaks into courses, and there is night under it.
  if (at.fall > 0 || t.age > T.drop - 40) { const k = clamp((t.age - T.drop + 40) / 80); for (let x = 32; x < 608; x += 16) { const own = clamp(k * 1.8 - hash(x, 1) * 0.6 - Math.abs(x - 470) / 900), y = feet + own * own * 90; if (own <= 0) continue; rect(x, feet, 16, 360 - feet, [0.07, 0.05, 0.16], { z: 0.134 }); if (y < 360) { rect(x + 1, y, 14, 14, [0.30, 0.27, 0.42], { z: 0.133 }); rect(x + 1, y, 14, 2, [0.56, 0.52, 0.72], { z: 0.132 }); } if (hash(x, 7) > 0.5) rect(x + 5, feet + 12 + hash(x, 8) * 30, 1, 1, PALE, { z: 0.133, e: 1 }); } }
}
// Before he has wings: the black shape alone, in the mouth of the gate.
function dark(rect, x, hem, k) {
  for (let y = -34; y < 104; y++) { const w = y < -26 ? 0 : y < 0 ? 10 : y < 16 ? 9 : y < 22 ? 12 : 9 + (y - 22) * 0.09; const cut = y > 92 ? Math.floor(hash(y, 2) * 6) : 0; if (w * k <= cut) continue; rect(x - w * k + cut, hem - 104 + y, w * 2 * k - cut * 2, 1, BLACK, { z: 0.15 }); rect(x - w * k + cut, hem - 104 + y, 1, 1, RIM, { z: 0.149, e: 0.2 * k }); }
  for (const dx of [-6, 4]) rect(x + dx, hem - 97, 2, 2, PALE, { z: 0.146, e: k });
}
export function tearingLights(game) {
  const t = game.tearing; if (!t) return []; const at = tearingAt(t), out = [{ x: game.player.x, y: game.player.feet - 9, radius: 70, color: PALE, intensity: 0.5, shadow: false }];
  if (at.open > 0) out.push({ x: GATE.x, y: GATE.feet - 110, radius: 170, color: [1, 0.94, 0.84], intensity: 0.7 * at.open, shadow: false });
  for (let i = 0; i < 7; i++) { const u = at.sin(i); if (u > 0 && u < 1) out.push({ x: mix(game.player.x, GATE.x, ease(u)), y: mix(game.player.feet, GATE.feet - 110, ease(u)), radius: 60, color: SINS[i], intensity: 1.4, shadow: false }); }
  return out;
}
