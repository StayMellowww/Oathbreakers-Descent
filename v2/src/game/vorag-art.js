// Vorag, drawn in code from his lock (refs/locked/vorag-turn.png, with its notes) and the four pose studies
// (docs/reviews/m04/maw/vorag/refs; 4.10d): a long, low, soot-dark beast, one blunt heavy head, two arms and
// no hind legs. Tomb lids of uneven height stand along his spine, one gone and one broken; pale rib tips run
// beside them. Dull ochre wax on his shoulders, a frayed stole, a thin broken chain. His mouth is one shut
// line unless he is biting, and his teeth are wide, worn blocks.
import { ARENA, V, isDry, isLying, isReared, lashLive, lashReach, lashedFor, reachOf, thick, upBy, voragHidden } from "./vorag.js";
import { hash } from "./materials.js";

const F = ARENA.floor, FLASH = [0.95, 0.93, 1.0], DULL = [0.36, 0.34, 0.47];
const COL = [null,
  /* 1 ink */ [0.035, 0.03, 0.06], /* 2 hide */ [0.165, 0.145, 0.235], /* 3 hide lit */ [0.30, 0.275, 0.41], /* 4 hide dark */ [0.10, 0.085, 0.155],
  /* 5 rim */ [0.47, 0.45, 0.58], /* 6 belly */ [0.215, 0.185, 0.27], /* 7 belly dark */ [0.12, 0.10, 0.17],
  /* 8 stone */ [0.34, 0.33, 0.46], /* 9 stone lit */ [0.56, 0.55, 0.70], /* 10 stone dark */ [0.20, 0.19, 0.31],
  /* 11 bone */ [0.80, 0.75, 0.66], /* 12 bone dark */ [0.47, 0.43, 0.44], /* 13 throat */ [0.022, 0.016, 0.035],
  /* 14 wax */ [0.50, 0.39, 0.22], /* 15 wax lit */ [0.70, 0.57, 0.33], /* 16 wax dark */ [0.31, 0.235, 0.19],
  /* 17 stole */ [0.62, 0.58, 0.62], /* 18 stole dark */ [0.38, 0.35, 0.44], /* 19 iron */ [0.42, 0.40, 0.52]];
const GLOW = { 5: 0.14, 9: 0.16, 11: 0.2, 15: 0.08 };
const WATER = [0.12, 0.13, 0.25], SHEEN = [0.50, 0.52, 0.76], FOAM = [0.76, 0.78, 0.95], DUST = [0.48, 0.46, 0.62], BONE = COL[11];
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
      for (const s of p.spine) s[1] -= low; p.head[1] -= low; if (t > 6) p.gape = mix(0.75, 0, clamp((t - 6) / 3)); return p;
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

// ---- The raster ----------------------------------------------------------------------------------
const W = 400, H = 150, OX = 190, OH = 30, grid = new Uint8Array(W * H);
const set = (x, h, k) => { x = Math.round(x) + OX; h = Math.round(h) + OH; if (x > 0 && x < W - 1 && h > 0 && h < H - 1) grid[h * W + x] = k; };
const curve = (pts, n = 12) => {
  const out = [];
  for (let i = 0; i + 1 < pts.length; i++) {
    const p = pts[Math.max(0, i - 1)], q = pts[i], r = pts[i + 1], s = pts[Math.min(pts.length - 1, i + 2)];
    for (let j = 0; j < n; j++) { const t = j / n, f = k => 0.5 * (2 * q[k] + (r[k] - p[k]) * t + (2 * p[k] - 5 * q[k] + 4 * r[k] - s[k]) * t * t + (3 * q[k] - p[k] - 3 * r[k] + s[k]) * t ** 3); out.push([f(0), f(1), Math.max(1, mix(q[2], r[2], t))]); }
  }
  out.push(pts.at(-1)); return out;
};
const limb = (p, q, r0, r1, lit) => {
  const n = Math.ceil(Math.hypot(q[0] - p[0], q[1] - p[1]) * 1.3) + 1;
  for (let i = 0; i <= n; i++) { const t = i / n, x = mix(p[0], q[0], t), h = mix(p[1], q[1], t), r = mix(r0, r1, t); for (let j = -Math.ceil(r); j <= r; j++) for (let k = -Math.ceil(r); k <= r; k++) if (k * k + j * j <= r * r + 0.4) { const l = (j - k * 0.4) / r; set(x + k, h + j, lit ? (l > 0.62 ? 3 : l < -0.45 ? 4 : 2) : l > 0.7 ? 2 : 4); } }
};
// One arm from the shoulder over a bent elbow to a broad hand of blunt claws.
function arm(sh, hand, lit) {
  // The elbow stands up and back, out of the line from shoulder to hand.
  const dx = hand[0] - sh[0], dh = hand[1] - sh[1], l = Math.hypot(dx, dh) || 1, out = Math.max(3, 13 - l * 0.12);
  const el = [sh[0] + dx * 0.5 - dh / l * out * 0.4, Math.max(hand[1] + 8, sh[1] + dh * 0.5 + Math.abs(dx) / l * out)];
  limb(sh, el, 9, 6.5, lit); limb(el, [hand[0] - 3, hand[1] + 2], 5.8, 4, lit);
  for (let k = -3; k <= 3; k++) set(el[0] + k * 0.6, el[1] - 2 - Math.abs(k) * 0.7, 4);
  for (let i = 0; i < 4; i++) { const x = hand[0] - 5 + i * 4; limb([x - 1, hand[1] + 2], [x + 2, hand[1] + 0.6], 2, 1.4, lit); for (let k = 0; k < 4; k++) { set(x + 3 + k, hand[1] - (k > 1 ? 1 : 0), lit ? 11 : 12); if (k < 2) set(x + 3 + k, hand[1] + 1, 12); } }
}
// The lids along his spine: how far along (0 the tail, 1 the nape), how tall, how wide, lean; one is broken off.
const LIDS = [[0.27, 5, 6, 0.3], [0.36, 8, 8, -0.1], [0.45, 7, 8, 0.35], [0.54, 14, 11, 0.05], [0.72, 17, 13, -0.12], [0.82, 9, 12, 0.2, 1], [0.93, 19, 13, 0.1]];
function lid(x, h, nx, nh, [, tall, wide, lean, broken], i) {
  const g = Math.atan2(nx, nh) + lean, ux = Math.sin(g), uh = Math.cos(g), hw = wide / 2;
  for (let v = -4; v <= tall; v += 0.5) for (let u = -hw; u <= hw; u += 0.5) {
    const round = v > tall - hw ? Math.sqrt(Math.max(0, hw * hw - (v - tall + hw) ** 2)) : hw;
    if (Math.abs(u) > round || (broken && v > tall - 4 - 3 * hash(Math.round(u * 2) >> 2, i))) continue;
    const edge = u > round - 1.3 || v > tall - 1.3 - (hw - round) * 0.2, back = u < -round + 1.6;
    // Shallow marks cut in the stone: a ring, and two worn lines of a name.
    const cut = !broken && tall > 12 && (Math.abs(Math.hypot(u, v - tall + hw + 0.5) - hw * 0.48) < 0.5 || ((Math.abs(v - tall * 0.42) < 0.4 || Math.abs(v - tall * 0.24) < 0.4) && Math.abs(u) < hw * 0.55)), crack = Math.abs(u - 1.5 * Math.sin(v * 0.7 + i * 2)) < 0.4 && hash(i, Math.round(v) >> 1) > 0.55;
    set(x + ux * v + uh * u, h + uh * v - ux * u, cut || crack ? 10 : edge ? 9 : back ? 10 : 8);
  }
}
// The head: a heavy rounded skull and a deep jaw hung from (x, h), looking along g.
function skull(x, h, g, gape) {
  const up = g + gape * 0.42, low = g - gape * 0.62, open = gape > 0.04;
  const put = (u, v, r, k) => set(x + u * Math.cos(r) - v * Math.sin(r), h + u * Math.sin(r) + v * Math.cos(r), k);
  // Black between the jaws first.
  if (open) for (let r = low; r <= up; r += 0.02) for (let d = 0; d < 26; d += 0.6) set(x + d * Math.cos(r), h + d * Math.sin(r), 13);
  // The jaw: deep and round at the hinge, blunt at the chin.
  for (let u = -9; u <= 27; u += 0.5) {
    const deep = 9.5 * Math.sqrt(Math.max(0, 1 - ((u - 5) / 23) ** 4)), top = open ? 0 : -0.4 + 1.4 * Math.max(0, (6 - u) / 14);
    for (let v = -deep; v <= top; v += 0.5) put(u, v, low, v < -deep + 1.6 ? 4 : v > top - 1 ? 7 : v < -deep * 0.55 ? 6 : 2);
  }
  // The skull: high at the back, a heavy brow, a broad blunt nose.
  for (let u = -13; u <= 29; u += 0.5) {
    const k = (u - 6) / 23.5, high = 14.5 * Math.pow(Math.max(0, 1 - Math.abs(k) ** 3.2), 0.6) * (1 - 0.18 * Math.max(0, k)) + (Math.abs(u - 6) < 5 ? 1.2 * (1 - Math.abs(u - 6) / 5) : 0), base = 3 * Math.max(0, (4 - u) / 16);
    for (let v = -base; v <= high; v += 0.5) put(u, v, up, v > high - 1.2 ? 5 : v > high - 4.5 ? 3 : v < 2.2 ? 4 : hash(Math.round(u) >> 1, Math.round(v) >> 1) > 0.9 ? 4 : 2);
  }
  // The eye: an empty hollow under a brow that slopes down behind; no light in it.
  for (let v = -3; v <= 3; v += 0.5) for (let u = -3.4; u <= 3.4; u += 0.5) if ((u / 3.4) ** 2 + (v / 2.8) ** 2 <= 1) put(8 + u, 7.4 + v, up, 13);
  for (let u = -5; u <= 5; u += 0.5) { put(8 + u, 10.4 + u * 0.22, up, 3); put(8 + u, 4.2 + 0.08 * u * u, up, 4); }
  for (const [u, v] of [[26, 7], [26.5, 6.5], [25.5, 7.4]]) put(u, v, up, 13);
  // Folds of skin behind the jaw.
  for (const d of [-6, -9.5]) for (let v = -6; v < 9; v += 0.5) put(d - 0.03 * v * v + 1, v, g, 4);
  if (!open) {
    for (let u = -7; u <= 28; u += 0.5) put(u, u < 4 ? -0.22 * (4 - u) : 0.1 * Math.sin(u * 0.4), g, 1);
    for (const [u, n] of [[12, 2], [19, 3], [24, 2]]) for (let j = 0; j < n; j++) { put(u, -j, g, 11); put(u + 1, -j, g, 12); }
    return;
  }
  // Worn blocks, no two alike, some gone.
  for (const [u, w, n] of [[4, 4, 3], [11, 5, 4], [22, 6, 5]]) for (let i = 0; i < w; i += 0.5) for (let j = 0; j < n; j += 0.5) put(u + i, 0.5 - j, up, i > w - 1.2 || j > n - 1 ? 12 : 11);
  for (const [u, w, n] of [[7, 5, 3], [16, 5, 4], [23, 4, 3]]) for (let i = 0; i < w; i += 0.5) for (let j = 0; j < n; j += 0.5) put(u + i, -0.5 + j, low, i > w - 1.2 ? 12 : 11);
}
function raster(p, { tail = false } = {}) {
  grid.fill(0);
  const pts = curve(p.spine), n = pts.length - 1;
  const normal = i => { const a = pts[Math.max(0, i - 1)], b = pts[Math.min(n, i + 1)], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1; return [-(b[1] - a[1]) / l, (b[0] - a[0]) / l]; };
  const at = t => { const i = Math.round(t * n); return [pts[i], normal(i)]; };
  if (!tail && p.far) { const [[x, h]] = at(0.86); arm([x + 2, h - 2], p.far, false); }
  // Lids first: they stand up behind the ridge.
  LIDS.forEach((l, i) => { if (tail && i > 3) return; const [q, m] = at(tail ? [0.2, 0.36, 0.52, 0.66][i] : l[0]); lid(q[0] + m[0] * q[2] * 0.86, q[1] + m[1] * q[2] * 0.86, m[0], m[1], tail ? [0, 5, 6, 0.1] : l, i); });
  // The body: a thick tube, lit along the back, ringed under the belly.
  let run = 0;
  for (let i = 0; i <= n; i++) {
    const [x, h, r] = pts[i], [nx, nh] = normal(i), next = pts[Math.min(n, i + 1)], step = Math.hypot(next[0] - x, next[1] - h);
    for (let s = 0; s < Math.max(1, step); s += 0.6) {
      const cx = mix(x, next[0], s / (step || 1)), ch = mix(h, next[1], s / (step || 1)), ring = (run + s) % 7 < 1.1;
      for (let v = -r; v <= r; v += 0.55) { const l = v / r; set(cx + nx * v, ch + nh * v, l > (tail ? 0.72 : 0.93) ? 5 : l > (tail ? 0.3 : 0.66) ? 3 : l < -0.4 ? (ring ? 7 : l < -0.86 ? 4 : 6) : hash(Math.round(cx) >> 1, Math.round(v) >> 1) > 0.93 ? 4 : 2); }
    }
    run += step;
  }
  // Rib tips down the flank, beside the lids.
  for (let i = 0; i < (tail ? 6 : 13); i++) {
    const [q, m] = at(tail ? 0.12 + i * 0.13 : 0.2 + i * 0.056), len = q[2] * (0.34 + 0.16 * hash(i, 4)), b = q[2] * 0.72;
    for (let j = 0; j < len; j += 0.5) { const bend = (j / len) ** 2 * 3, x = q[0] + m[0] * (b - j) - m[1] * bend, h = q[1] + m[1] * (b - j) + m[0] * bend; set(x, h, j < 1.2 || j > len - 1.4 ? 12 : 11); if (j < len * 0.6) set(x - m[1], h + m[0], 12); }
  }
  if (tail) return;
  skull(p.head[0], p.head[1], p.aim, p.gape);
  // The wax poured on his shoulders, a stole under it and a broken chain: three separate things.
  const [q, m] = at(0.9), on = d => [q[0] + m[0] * q[2] * d, q[1] + m[1] * q[2] * d];
  // Run down in fat tongues of any length, thickest over the ridge, a drop at the end of each.
  for (let k = -8; k <= 9; k += 0.5) {
    const lobe = Math.floor((k + 20) / 3.2), mid = Math.abs(((k + 20) / 3.2) % 1 - 0.45), len = q[2] * (0.34 + 1.15 * hash(lobe, 6) ** 1.4 * (1 - Math.abs(k) / 13)) - mid * mid * 22;
    for (let j = -1.6 + Math.abs(k) * 0.12; j < len; j += 0.5) set(q[0] + m[0] * (q[2] - j) + m[1] * k, q[1] + m[1] * (q[2] - j) - m[0] * k, j < 0.6 || (j > len - 2 && mid < 0.24) ? 15 : mid > 0.4 ? 16 : 14);
  }
  if (p.near) { const [[x, h, r]] = at(0.84); arm([x + 1, h - r * 0.35], p.near, true); }
  const [bx, bh] = on(-0.1), low = Math.max(2, bh - 17);
  for (let h = bh; h > low; h--) { const s = Math.sin(h * 0.3) * 0.8, w = h - low < 4 ? (Math.round(h) % 2 ? 1 : 3) : 4; for (let k = 0; k < w; k++) set(bx + 7 + s + k, h, k === 0 || Math.round(bh - h) % 6 === 3 ? 18 : 17); }
  const [cx, ch] = on(-0.35);
  for (let k = 0; k < 13; k++) set(cx - 4 + k, ch - Math.sin(k / 12 * Math.PI) * 5, k % 2 ? 19 : 10);
  for (let j = 0; j < 5; j++) set(cx + 9, ch - 1 - j, j % 2 ? 19 : 10);
}
// Lay it down at world x `ox`, facing f, over the stone and out of the water.
function emit(rect, a, ox, f, { flash = false, drop = 0, z = 0.15 } = {}) {
  ox = Math.round(ox); drop = Math.round(drop);
  const line = Math.round(waterLine(a)), cold = a.cold ? 1 : clamp((a.drained ?? 0) * 1.3), tone = COL.map(c => c && c.map(v => mix(v, (c[0] * 0.3 + c[1] * 0.35 + c[2] * 0.35) * 0.82, cold * 0.8)));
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
      if (k === was) continue;
      if (was) rect(f > 0 ? ox + from - OX : ox - (i - 1 - OX), y, i - from, 1, flash && was !== 13 ? (thick(a) ? DULL : FLASH) : tone[was], { z, e: (GLOW[was] ?? 0.03) * (1 - 0.6 * cold) });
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
    for (let j = 0; j < tall; j++) { const hw = Math.max(1, Math.round(w / 2 * Math.sqrt(1 - (j / (tall + 1)) ** 2))); bits(rect, x - hw - 1, line - j - 1, hw * 2 + 2, 1, COL[1], 0, 0.1505); bits(rect, x - hw, line - j - 1, hw * 2, 1, j > tall - 3 ? COL[9] : COL[8], j > tall - 3 ? 0.3 : 0.1, 0.15); bits(rect, x - hw, line - j - 1, 1, 1, COL[10], 0.05, 0.1495); }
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
  if (a.chip && thick(a) && tick - a.chip.at < 12) for (let i = 0; i < 4; i++) { const u = tick - a.chip.at; bits(rect, a.chip.x + (hash(i, a.chip.at) - 0.5) * (6 + u * 2), a.chip.y - 1.6 * u * hash(a.chip.at, i) + 0.12 * u * u, 2, 2, i % 2 ? DUST : COL[8], 0.4); }
}
export function drawVoragEffects(rect, a, tick = 0) { if (!FRONT.has(a.state)) about(rect, a, tick); }
function beast(rect, a, tick) {
  if (a.state === "dormant") return;
  const flash = a.flash > 0, wet = !isDry(a);
  if (voragHidden(a) || (a.state === "reveal" && a.timer < V.reveal.circle)) { wake(rect, a, tick); return; }
  if (a.state === "tide") {
    // Head down, he beats the bed of the pool with his tail until it breaks: up slowly, and down.
    const b = V.tide.beats.find(b => a.timer < b);
    if (b) { const p = tailPose({ ...a, state: "lashTell", timer: 18, lashFeet: F }), k = ease(clamp(Math.min((a.timer - b + 24) / 12, (b - a.timer) / 3))); p.spine.forEach((q, i) => { q[1] = mix(-22, q[1], k); }); for (const q of p.spine) { q[0] *= 1.25; if (q[1] > 0) q[1] *= 1.3; } raster(p, { tail: true }); emit(rect, a, a.wx, 1); }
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
      if (round < 0.5) { raster(turned(p, 1 - round * 2)); emit(rect, a, a.cx + a.dir * V.inset, a.dir, { flash }); return; }
      p.spine[0] = [-128, -13, 8]; raster(turned(p, round * 2 - 1)); emit(rect, a, clamp(a.base + was * 122, ARENA.west + 34, ARENA.east - 34), was, { flash, z: 0.152 });
      if (round < 1) return;
    }
    raster(tailPose(a), { tail: true }); emit(rect, a, a.base, a.dir, { flash });
    return;
  }
  const inPool = ["lie", "crawl", "swell", "spill"].includes(a.state), down = isLying(a) || a.state === "breach";
  const ox = inPool ? a.wx + a.face * V.inset : down ? a.from : a.cx + a.face * V.inset;
  if (a.state === "defeated" && a.fellAs?.startsWith("lash") && a.timer < 12) { raster(tailPose(a), { tail: true }); emit(rect, a, a.base, a.dir); }
  let pose = voragPose(a, tick), face = a.face, at = ox;
  if (a.state === "lie" && a.was === "lashed" && a.timer < 10) { const k = a.timer / 5 - 1; pose = turned(pose, Math.abs(k)); if (k < 0) { face = -a.face; at = a.wx - a.face * (V.inset + 52); } }
  // From where he was struck down to where he lies.
  if (a.state === "defeated" && a.fellWait === 14 && !a.spent) at = mix(a.fellX + a.fellFace * V.inset, ox, ease(clamp(a.timer / 22)));
  if (a.state === "kneel" && a.timer < 9 && REAR.has(a.was)) at = mix(a.cx + a.face * V.inset, ox, ease(a.timer / 9));
  if (a.state === "defeated" && a.fellWait > 20 && a.timer < 22 && wet) { wake(rect, { ...a, wx: a.cx }, tick, clamp(a.timer / 30)); splash(rect, a.cx, waterLine(a), a.timer, 18, 60, 1.8, 11); }
  raster(pose);
  // Along the bed he floats a little, his head on the water; with the hall dry he is on the stone.
  const deep = down && a.lowFeet === ARENA.bed ? (wet ? Math.round(waterLine(a)) - F + 6 : a.lowFeet - F) : 0;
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
    if (y === F && stone(m)) for (const [d, j, w] of [[-14, 0, 22], [-4, 1, 9], [6, 1, 6], [2, 2, 5]]) put(m - (f > 0 ? 0 : w) + f * d * 0.6, y + j, w, 1, COL[1], 0, 0.149);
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
    if (m.t <= R.fly) for (let j = 0; j < 5; j++) { const u = clamp((m.t - j * 0.8) / (R.fly - 3)), g = tick * 0.4 + j, x = mix((a.from === a.lip ? a.lip : a.cx) + f * 14, m.x + (j - 2) * 4, u), y = mix(F - 66, m.feet - 5, u) - Math.sin(u * Math.PI) * (m.feet < 250 ? 40 : 30); put(x - 2, y - 1, 5, 2, j % 2 ? COL[8] : BONE, 0.3); put(x + Math.cos(g) * 2 - 1, y + Math.sin(g) * 2 - 1, 3, 3, j % 2 ? COL[9] : BONE, 0.3); }
    else {
      const u = m.t - R.fly, live = u <= R.live, fade = clamp(1 - (u - R.live - 20) / 34);
      for (let x = m.x0; x < m.x1; x += 2) {
        if (live) { const h = R.tall * (0.74 + 0.3 * hash(x, u)); put(x, m.feet - h, 2, h, hash(x, u, 3) > 0.6 ? DUST : COL[8], 0.25); if (hash(x, 3) > 0.35) put(x, m.feet - h * hash(x, u, 5) - 2, 2, 4, BONE, 0.35, 0.1458); }
        else if (hash(x, i, 2) < fade) { const h = 1 + 4 * hash(x, i) * fade; put(x, m.feet - h, 2, h, hash(x, 3) > 0.5 ? BONE : COL[8], 0.2); }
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
  if (a.ward > 4) for (let i = 0; i < 8; i++) { const g = i * 0.8, r = (11 - a.ward) * 3; put((a.crownAnchor?.x ?? a.x) + Math.cos(g) * r, a.b.y - 6 - Math.abs(Math.sin(g)) * r, 2, 2, COL[9], 1); }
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
