// Vorag, drawn in code from his lock (refs/locked/vorag-turn.png, with its notes) and the four pose studies
// (docs/reviews/m04/maw/vorag/refs; 4.10d): a long, low, heavy beast with a blunt head, two arms and no hind
// legs. This file poses him, lays him over the stone and out of the water, and draws what flies about him;
// vorag-sculpt.js gives him his body.
import { ARENA, V, isDry, isLying, isReared, lashLive, lashReach, lashedFor, reachOf, thick, upBy, voragHidden } from "./vorag.js";
import { GLUT } from "./gluttony-art.js";
import { hash } from "./materials.js";
import { GLOW, H, OH, OX, PALETTE, W, grid, sculpt } from "./vorag-sculpt.js";

const F = ARENA.floor, FLASH = [0.95, 0.93, 1.0], DULL = [0.36, 0.34, 0.47];
const INK = [0.035, 0.03, 0.06], STONE = [0.34, 0.33, 0.46], STONE_LIT = [0.56, 0.55, 0.70], STONE_DARK = [0.20, 0.19, 0.31], BONE = [0.80, 0.75, 0.66];
const WATER = [0.12, 0.13, 0.25], SHEEN = [0.50, 0.52, 0.76], FOAM = [0.76, 0.78, 0.95], DUST = [0.48, 0.46, 0.62];
const clamp = (t, lo = 0, hi = 1) => Math.max(lo, Math.min(hi, t)), mix = (a, b, t) => a + (b - a) * t, ease = t => t * t * (3 - 2 * t);
const mixAll = (a, b, t) => (a === null || b === null ? a ?? b : Array.isArray(a) ? a.map((v, i) => mixAll(v, b[i], t)) : typeof a === "object" ? Object.fromEntries(Object.keys(a).map(k => [k, mixAll(a[k], b[k], t)])) : mix(a, b, t));

// Where the water stands (a world row), by how far the tide is in or out.
export const waterLine = a => (a.level >= 0 ? ARENA.water - 9 * a.level : ARENA.water - 11 * a.level);

// ---- Poses ---------------------------------------------------------------------------------------
// px ahead of an origin and px above the floor. `spine` runs from the tail to the nape, with the body's
// half-thickness at each point; `head` is the hinge of the jaw, `aim` which way it looks (radians up),
// `gape` how far the jaw stands open; `near`/`far` the two hands.
const QUIET = { spine: [[-122, -18, 5], [-98, -15, 9], [-76, -6, 14], [-54, 14, 20], [-36, 30, 20], [-20, 40, 16]], head: [-10, 46], aim: -0.12, gape: 0, near: [9, 2], far: [16, 2] };
const DRAWN = { spine: [[-118, -18, 5], [-96, -15, 10], [-78, -4, 16], [-60, 20, 21], [-46, 40, 19], [-36, 52, 15]], head: [-28, 58], aim: 0.22, gape: 0.62, near: [6, 2], far: [12, 2] };
const HEAVE = { spine: [[-118, -18, 5], [-96, -15, 10], [-76, -4, 17], [-56, 18, 24], [-38, 34, 21], [-22, 40, 17]], head: [-12, 44], aim: -0.5, gape: 0.08, near: [8, 2], far: [15, 2] };
const THROWUP = { spine: [[-118, -18, 5], [-96, -15, 9], [-76, -4, 14], [-56, 18, 19], [-38, 38, 17], [-24, 48, 15]], head: [-14, 54], aim: 0.55, gape: 0.8, near: [8, 2], far: [15, 2] };
const DRINK = { spine: [[-120, -18, 5], [-98, -14, 10], [-78, 0, 18], [-56, 13, 23], [-36, 20, 20], [-18, 21, 16]], head: [-8, 21], aim: 0.06, gape: 1.3, near: [22, 1], far: [-2, 2] };
const FLYING = { spine: [[-110, -16, 6], [-84, -6, 11], [-58, 14, 15], [-32, 32, 17], [-6, 42, 16], [16, 44, 14]], head: [28, 42], aim: -0.35, gape: 0.7, near: [20, 22], far: [30, 26] };
const FULL = { spine: [[-150, -14, 5], [-124, -11, 9], [-100, -4, 15], [-72, 8, 25], [-44, 9, 25], [-20, 8, 17]], head: [-9, 11], aim: 0.02, gape: 0, near: [10, 2], far: [-34, -13] };
// Straight up through the water, jaws first.
const breach = h => ({ spine: [[-6, -22, 16], [-4, h * 0.08, 20], [2, h * 0.26, 21], [3, h * 0.44, 19], [1, h * 0.58, 16], [0, h * 0.66, 15]], head: [0, h * 0.7], aim: Math.PI / 2, gape: 0.75, near: [21, h * 0.42], far: [-20, h * 0.4] });
// Flat along the stone with his jaw at x: long when he was baited far, humped on the lip when he was not.
function lying(x, gape = 0, deep = -16) {
  const h = d => (d > -2 ? 0 : Math.max(deep - 2, (d + 2) * 0.45)), hx = x - 25, at = (d, up, r) => [hx - d, up + h(hx - d), r];
  return { spine: [at(128, 4, 4), at(100, 6, 7), at(74, 10, 11), at(48, 15, 15), at(24, 15, 15), at(9, 12, 13)], head: [hx + 1, 10 + Math.min(4, Math.max(0, -h(hx)))], aim: 0, gape, near: [hx - 12, 2 + h(hx - 12) * 0.4], far: [hx - 46, 2 + h(hx - 46) * 0.4] };
}

export function voragPose(a, tick = 0) {
  const t = a.timer, up = ease(upBy(a)), breath = Math.sin(tick * 0.05), full = isDry(a);
  const sunk = p => { const q = mixAll(p, p, 0); for (const s of q.spine) s[1] -= 74 * (1 - up); q.head[1] -= 74 * (1 - up); if (up < 0.8) { q.near = null; q.far = null; } return q; };
  const copy = p => mixAll(p, p, 0), lower = (p, d) => { const q = copy(p); for (const s of q.spine) s[1] -= d; q.head[1] -= d; if (d > 12) q.near = q.far = null; return q; };
  switch (a.state) {
    case "reveal": { const k = ease(clamp((t - V.reveal.circle) / V.reveal.up)), p = copy(QUIET), d = 62 * (1 - k); for (const s of p.spine) s[1] -= d; p.head[1] -= d; if (k < 0.9) p.near = p.far = null; if (t > 118) p.aim -= 0.12 * clamp((t - 118) / 10); return t > V.reveal.ticks - 14 ? lower(p, 74 * ease((t - V.reveal.ticks + 14) / 14)) : p; }
    case "biteTell": {
      const from = full ? mixAll(FULL, QUIET, ease(clamp(t / 12))) : QUIET, p = mixAll(from, DRAWN, ease(clamp((t - 8) / 22)));
      p.gape = 0.62 * ease(clamp((t - 10) / 24));
      if (t > V.bite.tell - 6) { p.head[0] -= 2; p.aim += 0.05; } else p.head[1] += Math.sin(t * 0.5) * 0.7;
      return full ? p : sunk(p);
    }
    case "bite": {
      if (t <= V.bite.fly) { const k = t / V.bite.fly; return mixAll(mixAll(DRAWN, FLYING, clamp(k * 1.6)), lying(a.reach, 0.7), clamp(k * 1.6 - 0.6)); }
      return lying(a.reach, 0.5 * (1 - clamp((t - V.bite.fly) / 2)));
    }
    case "stranded": case "fallen": {
      // He heaves at the stone with both arms, and pants; the jaw stays shut in it.
      // The further out he is, the harder.
      const p = lying(a.reach), hard = 0.35 + 0.65 * clamp(a.reach / 120), g = Math.max(0, t - 8) * (0.13 + 0.05 * hard), push = Math.max(0, Math.sin(g)) ** 1.5 * hard, other = Math.max(0, -Math.sin(g)) ** 1.5 * hard;
      p.spine[4][1] += push * 13; p.spine[3][1] += push * 8 + other * 2; p.spine[5][1] += push * 10; p.spine[2][1] += other * 3; p.spine[3][2] += other * 2.5; p.spine[4][2] += other * 1.5;
      p.spine[0][1] += Math.max(0, Math.sin(g * 1.5)) * 7 * hard; p.spine[1][1] += Math.max(0, Math.sin(g * 1.5 - 0.6)) * 4 * hard;
      p.head[1] += push * 7; p.aim = -0.24 * push + 0.05 * other; p.near[0] += push * 6 - other * 7; p.near[1] += other * 3; p.far[0] += other * 6 - push * 7; p.far[1] += push * 3; return p;
    }
    case "kneel": {
      const p = lying(a.reach, 0.05);
      // Struck down out of whatever he was doing: his head falls, or he heaves up from under the water.
      if (t < 9 && REAR.has(a.was)) return mixAll(voragPose({ ...a, state: a.was, timer: a.wasAt }, tick), p, ease(t / 9));
      if (t < 9 && a.was.startsWith("lash")) return lower(p, 44 * (1 - ease(t / 9))); p.spine.forEach((s, i) => { s[1] += Math.sin(t * 0.13 + i) * 0.8; }); p.aim = -0.03; return p; }
    case "slide": if (full) return mixAll(lying(a.reach), FULL, ease(t / V.slide)); return lower(lying(reachOf(a)), 46 * ease(clamp((t - 8) / 8)));
    case "cough": { const k = Math.max(0, Math.sin(t * 0.5)), p = lying(a.reach, t < 26 ? 0.22 * k : 0); p.spine[4][1] += k * 2; return p; }
    case "sink": return lying(a.reach);
    case "breach": {
      const b = breach(a.high);
      if (t > V.rising.active) return mixAll({ ...b, gape: 0 }, lying(a.reach), ease(clamp((t - V.rising.active) / V.rising.fall)));
      const low = a.high * 0.75 * (1 - clamp(0.55 + t / 9)), p = copy(b);
      for (const s of p.spine) s[1] -= low; p.head[1] -= low; if (t > 5) p.gape = mix(0.75, 0, ease(clamp((t - 5) / 5))); return p;
    }
    case "retchTell": {
      if (a.wading && !full) return sunk(wade(mixAll(QUIET, HEAVE, ease(clamp((t - 6) / 10))), t > 10 ? Math.abs(Math.sin((t - 10) / 10 * Math.PI)) : 0));
      const p = mixAll(full ? mixAll(FULL, QUIET, ease(clamp(t / 12))) : QUIET, HEAVE, ease(clamp((t - 6) / 10))), n = Math.floor(clamp((t - 10) / 10, 0, 2.99)), k = t > 10 ? Math.abs(Math.sin((t - 10) / 10 * Math.PI)) : 0;
      // Three dry heaves, the swelling higher in his throat each time.
      for (let i = 2; i < 6; i++) p.spine[i][2] += k * (4 + n) * Math.max(0, 1 - Math.abs(i - 2.6 - n) * 0.45);
      p.head[1] += k * 4; p.aim += k * 0.25; return full ? p : sunk(p);
    }
    case "retch": if (a.wading && !full) return t < 10 ? wade(mixAll(HEAVE, THROWUP, clamp(t / 2)), 0) : mixAll(wade(THROWUP, 0), { ...lying(50), near: [0, 0], far: [0, 0] }, ease((t - 10) / 4));
      return t < 10 ? mixAll(HEAVE, THROWUP, clamp(t / 2)) : mixAll(THROWUP, lying(26), ease((t - 10) / 4));
    case "draughtTell": { const p = mixAll(QUIET, DRINK, ease(clamp((t - 6) / 22))); p.gape = ease(clamp((t - 8) / 26)); return sunk(p); }
    case "draught": { const k = t / V.draught.active, p = copy(DRINK); p.spine[2][2] += 6 * k; p.spine[3][2] += 5 * k; p.spine[4][2] += 3 * k + Math.sin(t * 0.4) * 1.2; p.head[0] += Math.sin(t * 0.7) * 0.8; return p; }
    case "gulp": { const p = mixAll(DRINK, QUIET, ease(clamp(t / 6))), k = (t % 13) / 13; p.gape = mix(1, 0, clamp(t / 3)); p.spine[5][2] += 5 * Math.max(0, 1 - Math.abs(k * 4 - 1)); p.spine[4][2] += 5 * Math.max(0, 1 - Math.abs(k * 4 - 2)) + 4; p.spine[3][2] += 5; return p; }
    case "spit": { const p = mixAll(QUIET, THROWUP, clamp(t / 3)); p.gape = 0.9 * clamp(1 - (t - 6) / 10); p.aim = 0.2; p.spine[3][2] += 5; p.spine[4][2] += 3; return p; }
    case "swell": return mixAll({ ...DRINK, gape: 0.2 }, FULL, ease(clamp(t / 18)));
    case "lie": case "crawl": case "spill": {
      const p = copy(FULL);
      p.spine[3][2] += breath * 0.8; p.spine[4][2] += breath * 0.6;
      if (a.state === "crawl") { const haul = Math.sin(t * 0.14); p.head[1] = -1; p.spine[5][1] = 2; p.near = [2 + haul * 9, -13]; p.far = [-30 - haul * 9, -13]; p.spine[4][1] += Math.max(0, haul) * 2; }
      if (a.state === "spill") { const k = ease(clamp((t - 8) / 10)); p.gape = 0.9 * k * clamp((V.dry.spill - t) / 6); p.aim = -0.15 * k; for (const i of [2, 3, 4]) p.spine[i][2] -= clamp((t - 14) / 30) * [3, 7, 7][i - 2]; p.spine[5][1] += 6 * k; p.head[1] += 8 * k; }
      return p;
    }
    case "defeated": {
      if (a.spent) return lying(reachOf(a));
      if (a.drained > 0 && t >= downAt(a)) return claimed(a, lying(a.fellWait ? Math.max(26, reachOf(a)) : reachOf(a)));
      if (a.fellAs === "breach" && t < 12) return mixAll(voragPose({ ...a, state: "breach", timer: a.fellAt }, tick), lying(a.reach), ease(t / 12));
      if (!a.fellWait) return lying(reachOf(a));
      // Killed under the water, he comes up once more before he lies down.
      if (a.fellWait > 20) return t < 24 ? lower(QUIET, 74 * (1 - ease(clamp((t - 10) / 14)))) : mixAll(QUIET, lying(Math.max(26, reachOf(a))), ease(clamp((t - 24) / 22)));
      return mixAll(REAR.has(a.fellAs) ? voragPose({ ...a, state: a.fellAs, timer: a.fellAt }, tick) : FULL, lying(Math.max(26, reachOf(a))), ease(clamp(t / 22)));
    }
    default: return copy(QUIET);
  }
}

const REAR = new Set(["biteTell", "retchTell", "retch", "draughtTell", "draught", "gulp", "spit"]);
// Chest deep in the pool, no stone under his hands: his arms are down in the water.
function wade(p, k) { const q = mixAll(p, p, 0); for (const s of q.spine) s[1] -= 12; q.head[1] -= 12; q.spine[4][2] += k * 6; q.spine[3][2] += k * 3; q.near = [-2, -14]; q.far = [6, -14]; return q; }
// Turned about on the bed, squashed as he comes round.
const turned = (p, k) => { const q = mixAll(p, p, 0), s = Math.max(0.35, k); for (const v of q.spine) v[0] = -60 + (v[0] + 60) * s; q.head[0] = -60 + (q.head[0] + 60) * s; for (const h of [q.near, q.far]) if (h) h[0] = -60 + (h[0] + 60) * s; return q; };

// ---- His claim (4.10e) ---------------------------------------------------------------------------
// It waits until he lies on the stone (it may begin as he falls). Then everything he swallowed goes back up
// him, a gulp at a time, and out of his mouth. He lies still a moment; then his jaw opens once more, for a small tin
// token, and shuts for good.
export const GULPS = 4, GULP = { up: 24, out: 36 };
const downAt = a => (!a.fellWait ? 6 : a.fellWait > 20 ? 46 : 24);
export function voragBeats(age, a) { const from = clamp(age - (a.timer - downAt(a)), 0, 46); return { sin: [from, Math.max(104, from + 72)], link: [Math.max(97, from + 54), 150] }; }
// Gulp i at claim age t: how far up him it has come, and how far it has run once out (0 to 1 while it does).
export function voragGulp(t, beats, i) { const [s0, s1] = beats.sin, at = s0 + i / (GULPS - 1) * (s1 - s0 - GULP.up - GULP.out); return { up: (t - at) / GULP.up, out: (t - at - GULP.up) / GULP.out }; }
const claimAge = a => (a.drained > 0 && !a.spent ? a.drained * 150 : -1);
// On the bed he floats a little as the water comes back, and never lies under it.
const layAt = a => (a.lowFeet === ARENA.bed ? Math.min(ARENA.bed - F, Math.round(waterLine(a)) - F + 6) : 0);
export const voragMouth = a => ({ x: clamp(a.from + a.face * (reachOf(a) + 9), ARENA.left + 6, ARENA.right - 6), y: F - 9 + layAt(a) });
export const voragGround = (a, x) => (x >= ARENA.west && x < ARENA.east ? Math.round(waterLine(a)) : F);
// The jaw: it opens as each gulp leaves him, widest for the token, and is shut before the end.
function jaw(a) {
  const t = claimAge(a); if (t < 0) return 0;
  const b = voragBeats(t, a); let g = 0.55 * Math.min(clamp((t - b.link[0] + 6) / 6), clamp((b.link[0] + 24 - t) / 12));
  for (let i = 0; i < GULPS; i++) { const u = voragGulp(t, b, i); g = Math.max(g, 0.34 * clamp((u.up - 0.8) / 0.2) * clamp(1 - (u.out - 0.14) / 0.14)); }
  return t > 136 ? 0 : g;
}
// Where along him each gulp is, px ahead of his origin, for the swelling and the light under his hide.
function lumps(a) {
  const t = claimAge(a); if (t < 0) return [];
  const b = voragBeats(t, a), x = reachOf(a) - 25;
  return Array.from({ length: GULPS }, (_, i) => voragGulp(t, b, i).up).filter(u => u > 0 && u < 1).map(u => x - 104 + 122 * u);
}
function claimed(a, p) {
  const l = lumps(a); if (!l.length && !jaw(a)) return p;
  for (const s of p.spine) for (const x of l) s[2] += 4.5 * clamp(1 - Math.abs(s[0] - x) / 24);
  p.gape = jaw(a); p.aim += p.gape * 0.62; p.head[1] += p.gape * 5; return p;
}

// ---- Laying him down -----------------------------------------------------------------------------
// Lay it down at world x `ox`, facing f, over the stone and out of the water.
function emit(rect, a, ox, f, { flash = false, drop = 0, z = 0.15 } = {}) {
  ox = Math.round(ox); drop = Math.round(drop);
  const line = Math.round(waterLine(a)), cold = a.cold ? 1 : clamp((a.drained ?? 0) * 1.3), tone = PALETTE.map(c => c && c.map(v => mix(v, (c[0] * 0.3 + c[1] * 0.35 + c[2] * 0.35) * 0.82, cold * 0.8)));
  // The light of a gulp going up him, seen through his hide.
  const glow = lumps(a).map(x => [x, x > reachOf(a) - 34 ? 12 : 13]), under = glow.length > 0;
  const lit = (i, h) => { let k = 0; for (const [gx, gh] of glow) k = Math.max(k, 1 - Math.hypot((i - OX - gx) / 17, (h - OH - gh) / 15)); return Math.max(0, Math.min(3, Math.floor(k * 3.4 + ((i + h) & 1) * 0.5))); };
  const sick = under && [0, 1, 2, 3].map(n => tone.map((c, k) => (c && k > 1 && k < 16 && n ? c.map((v, q) => mix(v, GLUT[q] * (0.35 + 0.6 * ((k - 2) % 7) / 6), 0.26 * n)) : c)));
  for (let h = 1; h < H - 1; h++) {
    const y = F - (h - OH) + drop;
    if (y >= ARENA.bed) continue;
    let was = 0, from = 0;
    for (let i = 1; i < W; i++) {
      let k = 0;
      if (i < W - 1) {
        const n = h * W + i; k = grid[n] || (grid[n - 1] || grid[n + 1] || grid[n - W] || grid[n + W] ? 1 : 0);
        if (k) { const px = f > 0 ? ox + i - OX : ox - (i - OX), pool = px >= ARENA.west && px < ARENA.east; if (px < ARENA.left || px >= ARENA.right || y >= (pool ? Math.min(ARENA.bed, line) : F)) k = 0; }
      }
      if (under && k > 1 && k < 16) k += lit(i, h) << 8;
      if (k === was) continue;
      if (was) { const n = was >> 8, q = was & 255; rect(f > 0 ? ox + from - OX : ox - (i - 1 - OX), y, i - from, 1, flash && was !== 1 ? (thick(a) ? DULL : FLASH) : n ? sick[n][q] : tone[q], { z, e: GLOW[q] * (1 - 0.6 * cold) + n * 0.16 }); }
      was = k; from = i;
    }
  }
}

// ---- Drawing -------------------------------------------------------------------------------------
// His tail alone, standing up out of the water and coming over: he is head down under it.
function tailPose(a) {
  const t = a.timer, st = a.state === "defeated" ? "lashed" : a.state, low = a.lashFeet === F ? 5 : -11, L = V.lash, all = L.back + L.tail + 16;
  const upright = k => [[0, -20, 10], [1, mix(-24, 8, k), 9], [-3, mix(-26, 26, k), 7.5], [-10, mix(-28, 42, k), 6], [-15, mix(-29, 53, k), 4], [-12, mix(-30, 58, k), 2.8], [-7, mix(-30, 62, k), 1.4]];
  const flat = d => [[0, low - 12, 9], [d * 0.18, low + 3, 8], [d * 0.4, low + 1, 6.5], [d * 0.6, low, 5.5], [d * 0.8, low, 4], [d * 0.92, low + 1, 2.6], [d, low + 4, 1.2]];
  if (st === "lashTell") { const p = upright(ease(clamp((t - 3) / 14))), s = Math.sin(t * 0.35) * 1.5, c = t > L.tell - 8 ? (t - L.tell + 8) * 1.1 : 0; p.forEach((q, i) => { q[0] += (s - c) * i / 3; }); return { spine: t > L.tell - 3 ? mixAll(p, flat(34), ease((t - L.tell + 3) / 3.5)) : p }; }
  if (st === "lash" && t === a.lashFrom) return { spine: flat(L.back + 8) };
  if (st === "lash" && a.lashes > 1 && t > L.active + L.again - 3) return { spine: mixAll(upright(1), flat(34), ease((t - L.active - L.again + 3) / 3.5)) };
  if (st === "lash" && lashLive(a)) return { spine: flat(Math.min(all, lashReach(a))) };
  if (st === "lash") return { spine: mixAll(flat(all), upright(1), ease(clamp((t - a.lashFrom - L.active) / 14))) };
  const p = flat(all), away = a.state === "defeated" ? ease(clamp(t / 12)) : ease(clamp((t - lashedFor(a) + 12) / 12));
  p.forEach((q, i) => { if (i > 1) q[1] += Math.max(0, Math.sin(t * 0.18 - i)) * 1.2; q[0] -= away * all; if (q[0] < L.back) q[1] -= away * 34; });   // drawn back over the lip, and under
  return { spine: p };
}
const bits = (rect, x, y, w, h, c, e = 0.3, z = 0.146) => { x = Math.round(x); y = Math.round(y); const l = Math.max(ARENA.left, x), r = Math.min(ARENA.right, x + w); h = Math.min(Math.round(h), ARENA.bed - y); if (r > l && h > 0 && y > 16) rect(l, y, r - l, h, c, { z, e }); };
// A row of lid tips cutting the water, and the wake they leave: where he is.
function wake(rect, a, tick, calm = 0) {
  const line = Math.round(waterLine(a)), f = a.way || 1, dry = a.level < 0.5, lo = dry ? ARENA.west : ARENA.left, hi = dry ? ARENA.east : ARENA.right;
  for (const [i, [d, h, w]] of [[22, 5, 5], [11, 9, 7], [-1, 7, 6], [-14, 11, 8], [-27, 5, 5]].entries()) {
    const x = Math.round(a.wx + f * d), tall = Math.round(h * (1 - calm) + Math.sin(tick * 0.09 + i) * 0.8);
    for (let j = 0; j < tall; j++) { const hw = i === 3 ? (tall - j === 4 || tall - j === 5 ? 4 : 1) : Math.max(1, Math.round(w / 2 * Math.sqrt(1 - (j / (tall + 1)) ** 2))); bits(rect, x - hw - 1, line - j - 1, hw * 2 + 2, 1, INK, 0, 0.1505); bits(rect, x - hw, line - j - 1, hw * 2, 1, j > tall - 3 ? STONE_LIT : STONE, j > tall - 3 ? 0.3 : 0.1, 0.15); bits(rect, x - hw, line - j - 1, 1, 1, STONE_DARK, 0.05, 0.1495); }
  }
  for (let i = 0; i < 9; i++) { const d = 30 - i * 12, w = 7 + i * 2, s = Math.sin(tick * 0.12 + i); const x0 = Math.round(Math.max(lo, a.wx + f * d - w / 2 + s)), x1 = Math.round(Math.min(hi, a.wx + f * d + w / 2 + s)); if (x1 > x0) bits(rect, x0, line + (i % 2), x1 - x0, 1, i < 2 ? FOAM : SHEEN, i < 2 ? 0.6 : 0.34 - i * 0.02); }
}
const splash = (rect, x, y, t, n, wide, high, seed = 0) => { for (let i = 0; i < n; i++) { const v = high * (0.4 + 0.6 * hash(i, seed)), py = y - v * t + 0.11 * t * t; if (py < y) bits(rect, x + (hash(seed, i) - 0.5) * wide + (hash(i, seed, 3) - 0.5) * t * 1.8, py, hash(i, 9) > 0.6 ? 2 : 1, 2, hash(i, 5) > 0.4 ? FOAM : SHEEN, 0.5); } };

// The picture is painted back to front: what flies about him goes behind him, but water at his mouth and the
// stone he breaks go in front.
const FRONT = new Set(["bite", "stranded", "kneel", "draught", "gulp", "spit", "spill"]);
export function drawVorag(rect, a, tick = 0) { 
  beast(rect, a, tick); if (FRONT.has(a.state)) about(rect, a, tick);
  // A blow his hide half swallows: a few grey chips, no more.
  if (a.chip && thick(a) && tick - a.chip.at < 12) for (let i = 0; i < 4; i++) { const u = tick - a.chip.at; bits(rect, a.chip.x + (hash(i, a.chip.at) - 0.5) * (6 + u * 2), a.chip.y - 1.6 * u * hash(a.chip.at, i) + 0.12 * u * u, 2, 2, i % 2 ? DUST : STONE, 0.4); }
}
export function drawVoragEffects(rect, a, tick = 0) { if (!FRONT.has(a.state)) about(rect, a, tick); }
function beast(rect, a, tick) {
  if (a.state === "dormant") return;
  const flash = a.flash > 0, wet = !isDry(a);
  if (voragHidden(a) || (a.state === "reveal" && a.timer < V.reveal.circle)) { wake(rect, a, tick); return; }
  if (a.state === "tide") {
    // Head down, he beats the bed of the pool with his tail until it breaks: up slowly, and down.
    const b = V.tide.beats.find(b => a.timer < b);
    if (b) { const p = tailPose({ ...a, state: "lashTell", timer: 18, lashFeet: F }), k = ease(clamp(Math.min((a.timer - b + 24) / 12, (b - a.timer) / 3))); p.spine.forEach((q, i) => { q[1] = mix(-22, q[1], k); }); for (const q of p.spine) { q[0] *= 1.25; if (q[1] > 0) q[1] *= 1.3; } sculpt(p, { tail: true }); emit(rect, a, a.wx, 1); }
    wake(rect, a, tick, 0.2);
    for (const q of V.tide.beats) if (a.timer >= q && a.timer < q + 30) splash(rect, a.wx, waterLine(a), a.timer - q, 34, 90, 3.4, q);
    return;
  }
  if (["lashTell", "lash", "lashed"].includes(a.state)) {
    // The hump of his back behind it, head down; with the hall dry, all of him.
    if (wet) wake(rect, { ...a, wx: a.base - a.dir * 44, way: -a.dir }, tick);
    else {
      // Too full to turn over in the empty pool, he hauls himself round, head to the middle, and his tail is at the lip.
      const p = voragPose({ ...a, state: "lie" }, tick), round = a.state === "lashTell" ? Math.min(1, a.timer / 10) : 1, was = -a.dir;
      if (round < 0.5) { sculpt(turned(p, 1 - round * 2)); emit(rect, a, a.cx + a.dir * V.inset, a.dir, { flash }); return; }
      p.spine[0] = [-128, -13, 8]; sculpt(turned(p, round * 2 - 1)); emit(rect, a, clamp(a.base + was * 122, ARENA.west + 34, ARENA.east - 34), was, { flash, z: 0.152 });
      if (round < 1) return;
    }
    sculpt(tailPose(a.state === "lashTell" && a.timer > 14 && a.timer < V.lash.tell - 8 ? { ...a, timer: a.timer & ~1 } : a), { tail: true }); emit(rect, a, a.base, a.dir, { flash });
    return;
  }
  const inPool = ["lie", "crawl", "swell", "spill"].includes(a.state), down = isLying(a) || a.state === "breach";
  const ox = inPool ? a.wx + a.face * V.inset : down ? a.from : a.cx + a.face * V.inset;
  if (a.state === "defeated" && a.fellAs?.startsWith("lash") && a.timer < 12) { sculpt(tailPose(a), { tail: true }); emit(rect, a, a.base, a.dir); }
  // The slow heave, and a tell once he is up, are drawn on every second tick.
  const slow = (["stranded", "fallen", "cough"].includes(a.state) && a.timer > 3) || (["biteTell", "retchTell", "draughtTell"].includes(a.state) && a.timer > 11) || a.state === "swell";
  let pose = voragPose(slow ? { ...a, timer: a.timer & ~1 } : a, tick), face = a.face, at = ox;
  if (a.state === "lie" && a.was === "lashed" && a.timer < 10) { const k = a.timer / 5 - 1; pose = turned(pose, Math.abs(k)); if (k < 0) { face = -a.face; at = a.wx - a.face * (V.inset + 52); } }
  // From where he was struck down to where he lies.
  if (a.state === "defeated" && a.fellWait === 14 && !a.spent) at = mix(a.fellX + a.fellFace * V.inset, ox, ease(clamp(a.timer / 22)));
  if (a.state === "kneel" && a.timer < 9 && REAR.has(a.was)) at = mix(a.cx + a.face * V.inset, ox, ease(a.timer / 9));
  if (a.state === "defeated" && a.fellWait > 20 && a.timer < 22 && wet) { wake(rect, { ...a, wx: a.cx }, tick, clamp(a.timer / 30)); splash(rect, a.cx, waterLine(a), a.timer, 18, 60, 1.8, 11); }
  sculpt(pose);
  // Along the bed he floats a little, his head on the water; with the hall dry he is on the stone.
  const deep = down ? layAt(a) : 0;
  emit(rect, a, at, face, { flash, drop: deep + (a.state === "sink" ? ease(a.timer / V.slide) * 60 : 0) });
  // His wake is there before the last of him has gone under.
  if (wet && ((a.state === "slide" && a.timer > 10) || (a.state === "sink" && a.timer > 6))) wake(rect, { ...a, wx: a.from === a.lip ? a.cx : a.from }, tick, 0.5);
  // Where he comes through the water it breaks white along him.
  if (wet && a.alive) { const l = Math.round(waterLine(a)), bx = isReared(a) ? a.cx : a.from - a.face * 34; for (let i = 0; i < 7; i++) { const x = bx - a.face * (i * 13 - 26) + Math.sin(tick * 0.1 + i) * 2; if (x > ARENA.west && x < ARENA.east - 9) bits(rect, x, l + (i % 2), 9, 1, i % 3 ? SHEEN : FOAM, 0.4); } }
}

function about(rect, a, tick) {
  const t = a.timer, f = a.face, line = Math.round(waterLine(a)), put = (x, y, w, h, c, e, z) => bits(rect, x, y, w, h, c, e, z), stone = x => x < ARENA.west || x >= ARENA.east;
  if (!a.alive) return;
  if (["biteTell", "lashTell", "retchTell", "draughtTell"].includes(a.state) && t < 20 && !isDry(a)) splash(rect, a.state === "lashTell" ? a.base : a.cx, line, t, 26, 60, 3.0, a.moves.length);
  if (a.state === "slide" && t > 8) splash(rect, a.lip - f * 20, line, t - 8, 18, 50, 2.2, 5);
  // The Long Bite: the place he has his eye on, wet and shivering, and the air drawn in to him.
  if (a.state === "biteTell" || (a.state === "bite" && t <= V.bite.fly)) {
    const m = a.lip + f * (a.reach - V.bite.half), k = a.state === "bite" ? 1 : clamp(t / V.bite.tell), l = m - V.bite.half, r = m + V.bite.half;
    for (let x = l; x < r; x += 4) if (stone(x)) put(x, F - 1 - (k > 0.7 && hash(x, tick >> 2) > 0.6 ? 1 : 0), 2, 1, k > 0.7 ? FOAM : SHEEN, 0.35 + 0.5 * k);
    for (const x of [l, r - 1]) if (stone(x)) put(x, F - 5, 1, 5, k > 0.7 ? FOAM : SHEEN, 0.35 + 0.5 * k);
    if (a.state === "biteTell" && t > 8) for (let i = 0; i < 9; i++) { const u = ((tick * 1.6 + i * 17) % 70) / 70; put(mix(m + f * 30, a.lip - f * 8, u), mix(F - 4 - i * 2.4, F - 54, u * u), 4, 1, SHEEN, 0.45 * Math.sin(u * Math.PI)); }
  }
  if ((a.state === "bite" && t > V.bite.fly) || (a.state === "stranded" && t < 16)) {
    const u = a.state === "bite" ? t - V.bite.fly : t + V.bite.active, m = a.lip + f * (a.reach - V.bite.half);
    for (let i = 0; i < 16; i++) { const y = F - (1 + 2.2 * hash(i, 4)) * u + 0.13 * u * u; if (y < F) put(m + (hash(i, 2) - 0.5) * 50 + (hash(i, 3) - 0.5) * u * 2, y, hash(i, 6) > 0.6 ? 3 : 2, 2, i % 3 ? DUST : BONE, 0.25); }
    if (a.state === "bite") for (let i = 0; i < 24; i++) put(m - V.bite.half + i * 2, F - 2 - hash(i, t) * (V.bite.tall - 2), 2, 2, i % 2 ? FOAM : DUST, 0.4);
  }
  if (["stranded", "fallen", "kneel"].includes(a.state)) {
    // The stone it cracked, and water running off him.
    const m = a.from + f * a.reach, y = a.lowFeet;
    if (y === F && stone(m)) for (const [d, j, w] of [[-14, 0, 22], [-4, 1, 9], [6, 1, 6], [2, 2, 5]]) put(m - (f > 0 ? 0 : w) + f * d * 0.6, y + j, w, 1, INK, 0, 0.149);
    for (let i = 0; i < 6; i++) { const u = (tick * 0.5 + i * 7) % 18; put(a.from + f * (a.reach * (0.15 + i * 0.13)), y - 18 + u, 1, 2, SHEEN, 0.4 * (1 - u / 18)); }
    if (a.state === "kneel") for (let i = 0; i < 3; i++) { const g = tick * 0.08 + i * 2.1; put(m - f * 16 + Math.cos(g) * 13, y - 32 + Math.sin(g) * 3, 2, 2, BONE, 0.8); }
  }
  // The Tail Lash: the whole bank is marked; the wash off his tail runs on to the wall as high as the tail.
  if (a.state === "lashTell") { const k = clamp(t / V.lash.tell), lo = Math.min(a.base, a.end), hi = Math.max(a.base, a.end); for (let x = lo; x < hi; x += 10) if (Math.abs(x - a.base) / (hi - lo) < k * 1.25) put(x, a.lashFeet - 2, 4, 1, k > 0.75 ? FOAM : SHEEN, 0.3 + 0.55 * k); }
  if (lashLive(a)) {
    const n = lashReach(a), u = t - a.lashFrom;
    for (let d = 0; d < n; d += 2) { const x = a.base + a.dir * d - (a.dir < 0 ? 2 : 0), crest = V.lash.tall * (0.74 + 0.26 * hash(d >> 2, u)); put(x, a.lashFeet - crest, 2, d > 88 || d > n - 14 ? crest : 3, hash(d, u) > 0.8 ? SHEEN : WATER, 0.35, 0.1455); if (d > 88 && hash(d, u, 7) > 0.5) put(x, a.lashFeet - crest * hash(u, d, 3), 2, 2, SHEEN, 0.5, 0.1454); put(x, a.lashFeet - crest - 1, 2, 2, FOAM, 0.7, 0.1452); }
  }
  // The Retch: three marks, dust shaken down on them, then old bones and lid shards.
  for (const [i, m] of (a.marks ?? []).entries()) {
    const R = V.retch, told = !(m.t >= 0), k = told ? clamp(t / R.tell) : 1;
    if (told || m.t <= R.fly) { for (let x = m.x0; x < m.x1; x += 3) put(x, m.feet - 1, 2, 1, k > 0.7 ? BONE : DUST, 0.35 + 0.5 * k); for (const x of [m.x0, m.x1 - 1]) put(x, m.feet - 6, 1, 6, k > 0.7 ? BONE : DUST, 0.35 + 0.5 * k); continue; }
  }
  for (const [i, m] of (a.marks ?? []).entries()) {
    const R = V.retch; if (!(m.t >= 0)) continue;
    if (m.t <= R.fly) for (let j = 0; j < 5; j++) { const u = clamp((m.t - j * 0.8) / (R.fly - 3)), g = tick * 0.4 + j, x = mix((a.from === a.lip ? a.lip : a.cx) + f * 14, m.x + (j - 2) * 4, u), y = mix(F - 66, m.feet - 5, u) - Math.sin(u * Math.PI) * (m.feet < 250 ? 40 : 30); put(x - 2, y - 1, 5, 2, j % 2 ? STONE : BONE, 0.3); put(x + Math.cos(g) * 2 - 1, y + Math.sin(g) * 2 - 1, 3, 3, j % 2 ? STONE_LIT : BONE, 0.3); }
    else {
      const u = m.t - R.fly, live = u <= R.live, fade = clamp(1 - (u - R.live - 20) / 34);
      for (let x = m.x0; x < m.x1; x += 2) {
        if (live) { const h = R.tall * (0.74 + 0.3 * hash(x, u)); put(x, m.feet - h, 2, h, hash(x, u, 3) > 0.6 ? DUST : STONE, 0.25); if (hash(x, 3) > 0.35) put(x, m.feet - h * hash(x, u, 5) - 2, 2, 4, BONE, 0.35, 0.1458); }
        else if (hash(x, i, 2) < fade) { const h = 1 + 4 * hash(x, i) * fade; put(x, m.feet - h, 2, h, hash(x, 3) > 0.5 ? BONE : STONE, 0.2); }
      }
      if (u < 20) for (let j = 0; j < 5; j++) put(m.x + (hash(j, i) - 0.5) * (14 + u * 2), m.feet - 14 * Math.sin(u / 20 * Math.PI) * hash(i, j) - 2, 2, 2, BONE, 0.3);
    }
  }
  // The Rising: his wake shut into a ring, bubbles in it; then the water goes up with him.
  if (a.state === "ring") {
    const k = clamp(t / a.ring), R = V.rising.half, y = Math.min(a.lowFeet, line);
    for (let i = 0; i < 30; i++) { const g = i / 30 * Math.PI * 2 + tick * 0.05; put(a.from + Math.cos(g) * R - 1, y - 1 + Math.sin(g) * 2, 3, 1, k > 0.6 ? FOAM : SHEEN, 0.4 + 0.5 * k); }
    for (let i = 0; i < 5 + k * 12; i++) { const u = (tick * (0.6 + 0.4 * hash(i, 1)) + i * 5) % 16; put(a.from + (hash(i, 2) - 0.5) * R * 1.9, y - 1 - u * (0.4 + k * 0.7), k > 0.6 && i % 3 === 0 ? 3 : 2, 2, FOAM, 0.6 * (1 - u / 16)); }
    for (const x of [a.from - R, a.from + R - 1]) put(x, y - 8, 1, 8, k > 0.6 ? FOAM : SHEEN, 0.35 + 0.5 * k);
  }
  if (a.state === "breach" || (a.state === "fallen" && t < 14)) {
    const u = a.state === "breach" ? t : t + V.rising.active + V.rising.fall, R = V.rising.half;
    if (u <= V.rising.active) for (let x = -R; x < R; x += 2) { const h = a.high * (0.68 + 0.34 * hash(x + 60, u >> 1)) * (1 - 0.14 * Math.abs(x) / R); if (Math.abs(x) > 12 || hash(x + 60, u) > 0.7) { put(a.from + x, a.lowFeet - h, 2, h, hash(x + 60, u, 2) > 0.5 ? SHEEN : WATER, 0.3, 0.1492); put(a.from + x, a.lowFeet - h - 2, 2, 4, FOAM, 0.6, 0.149); } }
    splash(rect, a.from, a.lowFeet, u, 44, 60, 5.2, 7);
  }
  // The Great Draught: the hall's water runs to his mouth along the floor, and the air with it.
  if (a.state === "draught" || a.state === "draughtTell") {
    const k = a.state === "draught" ? 1 : 0.4 * clamp((t - 10) / 20), end = f > 0 ? ARENA.right : ARENA.left, mouth = a.lip + f * 16;
    for (let i = 0; i < 34 * k; i++) { const u = ((tick * 2.4 + i * 37) % 200) / 200, lift = u > 0.82 ? (u - 0.82) * 110 * hash(i, 1) : 0; put(mix(end, mouth, u), F - 2 - (i % 4) * 2 - lift, 10 + 8 * u, 1, i % 3 ? SHEEN : FOAM, 0.55 * k); }
    if (a.state === "draught") for (let d = 0; d < Math.abs(end - mouth); d += 4) { const h = 2 + Math.round(2.5 * Math.abs(Math.sin(d * 0.09 + tick * 0.35))) + (d < 26 ? Math.round((26 - d) * 0.5) : 0), x = mouth + f * d - (f < 0 ? 4 : 0); put(x, F - h, 4, h, WATER, 0.12, 0.1462); put(x, F - h, 4, 1, SHEEN, 0.5, 0.146); }
  }
  if (a.state === "gulp" && t < 8) splash(rect, a.lip + f * 14, F, t, 14, 26, 2, 3);
  if (a.state === "spit") for (let i = 0; i < 12; i++) put(a.lip + f * (10 + (t * 5 + i * 5) % 70), F - 24 + hash(i, t) * 18, 3, 2, i % 2 ? FOAM : SHEEN, 0.5);
  if (a.state === "spill" && t > 10) { for (let i = 0; i < 40; i++) { const u = hash(i, t >> 1); const x = a.wx + f * (V.inset + 4 + u * 16); put(x, Math.min(F - 24 + u * u * 24 + hash(i, 2) * 6, F - 2), 3, 3, i % 3 ? SHEEN : FOAM, 0.45, 0.1455); }
    // It runs back over the lip into the pool.
    for (let i = 0; i < 12; i++) { const u = ((t * 1.5 + i * 9) % 60) / 60; put(a.wx + f * (V.inset + 22 - u * 26), F - 2 - (i % 2), 5, 1, i % 3 ? SHEEN : FOAM, 0.5, 0.1452); }
    splash(rect, a.wx + f * (V.inset + 14), F, t % 14, 12, 26, 1.6, t); }
  // A blow turned on the lids.
  if (a.ward > 4) for (let i = 0; i < 8; i++) { const g = i * 0.8, r = (11 - a.ward) * 3; put((a.crownAnchor?.x ?? a.x) + Math.cos(g) * r, a.b.y - 6 - Math.abs(Math.sin(g)) * r, 2, 2, STONE_LIT, 1); }
}

export function voragLights(a) {
  const out = [], cool = [0.66, 0.66, 0.98], add = (x, y, radius, intensity) => out.push({ x: clamp(x, 40, 600), y, radius, color: cool, intensity, shadow: false });
  if (a.state === "dormant") return out;
  if (voragHidden(a) || a.state === "tide") { add(a.wx, 300, 60, 0.6); return out; }
  if (["lashTell", "lash", "lashed"].includes(a.state)) { add(a.base + a.dir * 20, F - 40, 90, 0.9); return out; }
  // So near black a beast needs some light on him wherever he is: off the water, low and cool.
  const lie = isLying(a), mid = a.b.x + a.b.w / 2;
  add(lie ? a.from + a.face * (reachOf(a) - 26) : mid + a.face * 20, lie ? a.lowFeet - 34 : F - 60, 96, a.cold ? 0.6 : 1.0);
  add(lie ? a.from + a.face * (reachOf(a) - 90) : mid - a.face * 40, F - 40, 90, a.cold ? 0.4 : 0.7);
  return out;
}
