// Nehushtar drawn (5.9a): his poses, his seven attacks each in its Sin's light with a dark edge, and the tearing-out in
// the gate hall; from 5.9b the seven hands of light, the ray, and his end. White always means that it is about to hurt. Guides: refs/locked/nehushtar-*.png.
import { GATE } from "./ending.js";
import { hash } from "./materials.js";
import { H as UP } from "./nehushtar-heights.js";
import { N, STAGE, areaOf, bladeAt, brandsAt, haloAt, rayOf, rays, wallParts } from "./nehushtar.js";
import { PALETTE, SHINE, emit, eyesOf, sculpt } from "./nehushtar-sculpt.js";
import { TEAR, tearingAt } from "./tearing.js";

const { left: L, right: R, floor: F } = STAGE, TAU = Math.PI * 2, HEM = F - N.up;
// Wrath, Pride, Gluttony, Sloth, Greed, Envy, Lust: as Ending A's, the Door's and the altars'.
export const SINS = [[1.0, 0.34, 0.12], [1.0, 0.82, 0.42], [0.62, 0.82, 0.36], [0.46, 0.66, 1.0], [1.0, 0.66, 0.20], [0.66, 0.78, 0.98], [1.0, 0.36, 0.52]];
const [WRATH, PRIDE, GLUT, SLOTH, GREED, ENVY, LUST] = SINS, WHITE = [1, 0.99, 0.96], EDGE = [0.06, 0.04, 0.10], BLACK = [0.012, 0.010, 0.022], RIM = [0.24, 0.20, 0.33], PALE = [0.95, 0.96, 1.0], FEATHER = [0.97, 0.95, 0.96], GOLD = [1.0, 0.82, 0.42];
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
function broken(rect, x, y, r, c, e, turn = 0) { for (let i = 0; i < 72; i++) { const a = i / 72 * TAU; if ((a > 0.4 && a < 0.8) || (a > 3.6 && a < 3.9)) continue; rect(Math.round(x + Math.cos(a + turn) * r), Math.round(y - Math.sin(a + turn) * r), 2, 2, c, { z: 0.147, e }); } }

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

// ---- His attacks ---------------------------------------------------------------------------------
let view = 0;   // the top of the frame, in the room's px
// A line of light as a run of short blocks, dark at both sides.
function beam(rect, s, w, c, e, edge = true) {
  const dx = s.ex - s.x, dy = s.ey - s.y, n = Math.max(Math.abs(dx), Math.abs(dy)), step = 3;
  for (const [grow, col, glow, z] of edge ? [[2, EDGE, 0, 0.1435], [0, c, e, 0.143]] : [[0, c, e, 0.143]]) for (let i = 0; i < n; i += step) { const x = s.x + dx * i / n, y = s.y + dy * i / n; if (y < view - 20 || y > view + 380 || x < -20 || x > 660) break; if (Math.abs(dx) > Math.abs(dy)) rect(Math.round(x), Math.round(y - w / 2 - grow / 2), step, w + grow, col, { z, e: glow }); else rect(Math.round(x - w / 2 - grow / 2), Math.round(y), w + grow, step, col, { z, e: glow }); }
}
// A burning ray: a frayed sheath of its colour, a white heart that breathes, and motes running outward along it. The
// sheath stays inside the 9 px that hurt, but for single loose sparks.
function blaze(rect, r, c, tick) {
  beam(rect, r, 9, [c[0], c[1] * 0.84, c[2] * 0.7], 0.5); beam(rect, r, 3 + (tick >> 1) % 2, WHITE, 1.1, false);
  const dx = r.ex - r.x, dy = r.ey - r.y, n = Math.hypot(dx, dy) || 1, ux = dx / n, uy = dy / n, pale = tint(c, WHITE, 0.5);
  for (let i = 0; i < 34; i++) {
    const d = (hash(i, 91) * n + tick * (5 + hash(i, 92) * 4)) % n, side = (hash(i, 93) - 0.5) * (i % 4 ? 8 : 16), x = r.x + ux * d - uy * side, y = r.y + uy * d + ux * side; if (y < view - 4 || y > view + 364) continue;
    rect(Math.round(x), Math.round(y), i % 4 ? 2 : 1, i % 4 ? 2 : 1, i % 3 ? pale : WHITE, { z: 0.1425, e: 0.7 });
  }
}
// Sparks thrown up from (x, y): `u` 0 to 1 is their life.
function sparks(rect, x, y, c, u, n = 8, wide = 16, high = 14, seed = 0) { if (u <= 0 || u >= 1) return; for (let i = 0; i < n; i++) { const g = (hash(seed, i, 94) - 0.5) * 2, k = 0.5 + hash(seed, i, 95) * 0.5; rect(Math.round(x + g * wide * u), Math.round(y - Math.sin(u * Math.PI * k) * high * k), u < 0.5 ? 2 : 1, u < 0.5 ? 2 : 1, i % 3 ? c : WHITE, { z: 0.1422, e: 1 - u }); } }
const ART = {
  halo(rect, s, a, tick) {
    const n = Math.floor(s.t / 40), t = s.t % 40; if (n >= s.bursts) return;
    broken(rect, s.x, s.y, 24, GOLD, 0.8, s.t / 14);
    for (const r of rays(s, n)) if (t >= N.halo.tell) { blaze(rect, r, PRIDE, tick); if (r.ey > F && !a.high) { const X = r.x + (r.ex - r.x) * (F - r.y) / (r.ey - r.y); if (X > L && X < R) sparks(rect, X, F - 2, PRIDE, ((tick * 1.7) % 16) / 16, 7, 14, 12, Math.round(X)); } } else if (t > 2) beam(rect, r, t > 22 ? 2 : 1, t > 22 ? WHITE : PRIDE, 0.4 + t / 50, t > 10);
  },
  host(rect, s) {
    for (const r of s.rings) {
      const t = s.t - r.at; if (t < 0) continue;
      for (const b of r.blades) {
        const show = clamp(t / 10 - (b.g / TAU) * 0.6), hot = t > N.host.tell - 10, p = bladeAt(r, b), c = Math.cos(b.g), v = Math.sin(b.g); if (show <= 0) continue;
        for (let u = -8; u <= 9; u++) { const w = u > 5 ? 1 : u < -5 ? 1 : 2; rect(Math.round(p.x + c * u) - 2 - (w >> 1), Math.round(p.y + v * u) - 2 - (w >> 1), w + 4, w + 4, EDGE, { z: 0.1435 }); }
        for (let u = -7; u <= 9; u++) { const w = u > 5 || u < -4 ? 1 : 2; rect(Math.round(p.x + c * u) - (w >> 1), Math.round(p.y + v * u) - (w >> 1), w, w, hot && u > -4 ? WHITE : u > 3 ? tint(ENVY, WHITE, 0.6) : ENVY, { z: 0.143, e: 0.5 + 0.5 * show }); }
        for (let q = 1; q < 4; q++) for (const s of [-1, 1]) rect(Math.round(p.x - c * (3 + q * 1.5) - v * q * s) - 1, Math.round(p.y - v * (3 + q * 1.5) + c * q * s) - 1, 2, 2, q === 3 ? GOLD : FEATHER, { z: 0.1428, e: 0.4 * show }); // a feather either side of the hilt
        if (t > N.host.tell) for (let q = 1; q < 6; q++) rect(Math.round(p.x - c * (9 + q * 4)), Math.round(p.y - v * (9 + q * 4)), q < 3 ? 2 : 1, q < 3 ? 2 : 1, ENVY, { z: 0.144, e: 0.6 - q * 0.1 });
      }
    }
  },
  brands(rect, s) {
    for (const b of brandsAt(s)) {
      const x = Math.round(b.x), B = N.brands, w = B.w;
      if (b.t <= B.tell) { const k = b.t / B.tell, on = b.t > 20; rect(x - w / 2 - 1, F - 2, w + 2, 3, EDGE, { z: 0.1445 }); rect(x - Math.round(w / 2 * k), F - 1, Math.max(2, Math.round(w * k)), 2, on ? WHITE : WRATH, { z: 0.144, e: 0.6 + k * 0.6 }); for (let y = 0; y < F - 6; y += 18) rect(x, y + (b.t * 3) % 18, 1, 5, WRATH, { z: 0.146, e: 0.2 + 0.3 * k }); continue; }
      const y = Math.round(b.y), fade = b.falling ? 1 : clamp(1 - (b.t - B.tell - B.fall) / 13); if (fade <= 0) continue;
      // An iron shaft with a burning head.
      rect(x - 2, y - B.tall - 26, 4, 30, EDGE, { z: 0.144 }); rect(x - w / 2 - 1, y - B.tall, w + 2, B.tall - 6, EDGE, { z: 0.1438 }); rect(x - w / 2 + 1, y - B.tall + 2, w - 2, B.tall - 10, b.falling ? WHITE : WRATH, { z: 0.143, e: fade }); rect(x - 3, y - 9, 6, 6, b.falling ? WHITE : WRATH, { z: 0.143, e: fade }); rect(x - 1, y - 4, 2, 4, WRATH, { z: 0.143, e: fade }); rect(x - 1, y - B.tall + 6, 2, B.tall - 18, WRATH, { z: 0.1428, e: fade });
      if (b.falling) for (let i = 0; i < 14; i++) { const d = hash(i, b.t >> 1, 96) * 44, n = Math.max(1, Math.round((1 - d / 48) * w * 0.7)); rect(x - (n >> 1) + Math.round((hash(i, b.t, 97) - 0.5) * 4), y - B.tall - d, n, 4, i % 3 ? WRATH : GREED, { z: 0.1445, e: 0.8 - d / 60 }); }
      else { const u = clamp((b.t - B.tell - B.fall) / 13); sparks(rect, x, F - 2, WRATH, u, 12, 26, 20, x); rect(x - w / 2 - u * 12, F - 1, w + u * 24, 2, u < 0.4 ? WHITE : WRATH, { z: 0.143, e: fade }); for (let i = 0; i < 5; i++) rect(x + (i - 2) * 3, y - B.tall - 6 - u * 16 - hash(i, x) * 6, 2, 3, EDGE, { z: 0.1446 }); }
    }
  },
  hours(rect, s, a, tick) {
    const { left: L, right: R, top, floor: F } = areaOf(a);
    for (const w of s.walls) {
      const t = s.t - w.at, H = N.hours;
      const [g0, g1] = w.gap ? w.gap : w.low ? [F - H.floorGap, F] : [F - H.gap[1], F - H.gap[0]];
      if (t < 0) { if (t < -H.tell) continue; const x = w.from < 0 ? L - 12 : R + 8, k = clamp((t + H.tell) / 20); for (let y = g0; y < g1; y += 4) rect(x, y, 4, 2, WHITE, { z: 0.143, e: k }); rect(x - 2, g0 - 2, 8, 2, SLOTH, { z: 0.143, e: k }); rect(x - 2, g1, 8, 2, SLOTH, { z: 0.143, e: k }); continue; }
      if (w.x === null) continue;
      const x = Math.round(w.x);
      for (const p of wallParts(w)) {
        for (let q = 1; q < 4; q++) for (let y = p.y + q * 3; y < p.y + p.h; y += 11) rect(x + w.from * (6 + q * 6), y, 1, 7 - q, SLOTH, { z: 0.1445, e: 0.7 - q * 0.18 }); // where the hands were a moment ago
        rect(x - 6, p.y, 12, p.h, EDGE, { z: 0.1438 });
        // Clock hands standing end to end, spade points toward the gap.
        for (let y = p.y; y < p.y + p.h; y += 22) { const h = Math.min(22, p.y + p.h - y); rect(x - 2, y, 4, h, SLOTH, { z: 0.143, e: 0.7 }); rect(x - 1, y, 2, h, WHITE, { z: 0.1428, e: 0.9 }); if (h > 12) { rect(x - 5, y + 8, 10, 3, SLOTH, { z: 0.1428, e: 0.8 }); rect(x - 3, y + 6, 6, 7, SLOTH, { z: 0.1428, e: 0.8 }); } }
      }
      for (const y of [g0, g1 - 2]) if (y > top && y < F - 2) { const up = y === g0 ? -1 : 1; rect(x - 7, y, 14, 2, WHITE, { z: 0.1425, e: 1 }); for (let q = 1; q < 6; q++) rect(x - 6 + q, y + up * (q + (up > 0 ? 1 : 0)), 12 - q * 2, 1, GOLD, { z: 0.1424, e: 0.6 }); }
    }
  },
  veil(rect, s, a, tick) {
    const { left: L, right: R, top, floor: F } = areaOf(a), tall = F - top;
    for (const w of s.sheets) {
      const t = s.t - w.at;
      if (t < 0) { if (t < -N.veil.tell) continue; const k = (t + N.veil.tell) / N.veil.tell, x = s.from < 0 ? L - 24 : R + 14; for (let y = top; y < F + 60; y += 6) { const n = 3 + k * 9 * hash(y, tick >> 2); rect(s.from < 0 ? x : x + 10 - n, y, n, 5, k > 0.7 ? WHITE : LUST, { z: 0.143, e: 0.3 + k * 0.8 }); } continue; }
      if (w.x === null) continue;
      const x = Math.round(w.x);
      rect(x - 9, top, 18, tall, EDGE, { z: 0.1438 }); for (let y = 0; y < tall; y += 4) { // cloth of fire: two folds winding round each other
        const f = Math.sin((y + tick * 3) / 19), b = Math.sin((y + tick * 4) / 11 + 2); rect(x - 8, top + y, 16, 4, tint(LUST, EDGE, 0.42 + b * 0.12), { z: 0.143, e: 0.8 });
        rect(Math.round(x - 3 + f * 4), top + y, 6, 4, LUST, { z: 0.1428, e: 1 }); rect(Math.round(x - 1 + f * 4), top + y, 3, 4, b > -0.4 ? WHITE : tint(LUST, WHITE, 0.5), { z: 0.1426, e: 0.9 });
      }
      for (let y = 0; y < tall; y += 7) { const n = 3 + hash(y, tick >> 2) * 10, up = (y * 3 - tick * 3) % tall; rect(x + s.from * 5 - (s.from < 0 ? n : 0), top + ((up % tall) + tall) % tall, n, hash(y, 98) > 0.5 ? 3 : 2, n > 9 ? tint(LUST, WHITE, 0.4) : LUST, { z: 0.1435, e: 0.6 }); }
      sparks(rect, x, F, LUST, (tick % 14) / 14, 8, 18, 16, tick / 14 | 0);
    }
  },
  tithe(rect, s, a, tick) {
    const wait = s.t < N.tithe.tell, old = s.t > N.tithe.tell + s.life - 40;
    for (const c of s.coins) {
      const x = Math.round(c.x), y = Math.round(c.y), k = wait ? clamp(s.t / 16) : 1, r = Math.max(1, Math.round(N.tithe.r * k)), turn = Math.abs(Math.sin(tick / 9 + c.x / 50)); if (old && tick % 6 < 3) continue;
      for (let j = -r - 1; j <= r + 1; j++) { const w = Math.sqrt(Math.max(0, (r + 1.4) ** 2 - j * j)) * (0.35 + 0.65 * turn); rect(Math.round(x - w - 1), y + j, Math.round(w * 2) + 2, 1, EDGE, { z: 0.1435 }); }
      for (let j = -r + 1; j <= r - 1; j++) { const w = Math.sqrt(Math.max(0, r * r - j * j)) * (0.35 + 0.65 * turn); rect(Math.round(x - w), y + j, Math.max(1, Math.round(w * 2)), 1, wait ? GREED : j < -r * 0.4 ? tint(GREED, WHITE, 0.55) : j > r * 0.5 ? tint(GREED, EDGE, 0.3) : GREED, { z: 0.143, e: 0.9 }); }
      if (r > 3 && turn > 0.4) { rect(x - 1, y - r + 3, 2, r * 2 - 5, EDGE, { z: 0.1428 }); rect(Math.round(x - r * 0.4 * turn), y - 1, Math.max(2, Math.round(r * 0.8 * turn)), 2, EDGE, { z: 0.1428 }); rect(Math.round(x - r * 0.6 * turn), y - r + 2, 2, 2, WHITE, { z: 0.1426, e: 1 }); } // the Church struck on it
      if (wait) broken(rect, x, y, Math.round(r + 12 * (1 - k)), GREED, 0.5 * k);
      if (!wait) for (let i = 1; i < 9; i++) { const d = 6 + i * 4, wob = Math.sin(tick / 4 + i) * i * 0.4; rect(Math.round(x - Math.cos(c.g) * d - Math.sin(c.g) * wob), Math.round(y - Math.sin(c.g) * d + Math.cos(c.g) * wob), i < 4 ? 3 : i < 7 ? 2 : 1, i < 4 ? 2 : 1, i % 3 ? GREED : WHITE, { z: 0.144, e: 0.7 - i * 0.07 }); }
    }
  },
  table(rect, s, a, tick) {
    const t = s.t, T = { ...N.table, tell: s.tell, life: s.life };
    for (const [x0, x1, F = STAGE.floor] of s.spans) {
      if (t < T.tell) { const k = t / T.tell, hot = t > T.tell - 24; rect(x0, F - 1, x1 - x0, 2, hot && tick % 6 < 3 ? WHITE : GLUT, { z: 0.144, e: 0.4 + k * 0.7 }); for (let x = x0 + 4; x < x1; x += 8) rect(x - 1, F - 2 - k * 3, 2, 1 + k * 3, GLUT, { z: 0.1438, e: 0.5 }); continue; }
      const up = clamp((t - T.tell) / 6) * (s.stays ? 1 : clamp((T.tell + T.life - t) / 14));
      for (let x = x0 + 4; x < x1; x += 8) { const n = Math.round((T.tall + 2 + hash(x, 2) * 4) * up), sway = Math.round(Math.sin(tick / 16 + x) * 0.8); for (let j = 0; j < n; j++) { const w = Math.max(1, Math.round(6 * (1 - j / n))); rect(x - (w >> 1) - 1 + (j > n / 2 ? sway : 0), F - j - 1, w + 2, 1, EDGE, { z: 0.144 }); rect(x - (w >> 1) + (j > n / 2 ? sway : 0), F - j - 1, w, 1, j > n * 0.72 ? WHITE : j > n * 0.3 ? tint(GLUT, FEATHER, 0.62) : tint(GLUT, EDGE, 0.25), { z: 0.143, e: j > n * 0.72 ? 0.5 : 0.6 }); } if (n > 6) rect(x + 1 + (n > 12 ? sway : 0), F - Math.round(n * 0.6), 1, Math.round(n * 0.5), tint(GLUT, EDGE, 0.45), { z: 0.1428 }); }
      for (let x = x0; x < x1; x += 4) { const g = 1 + Math.round(hash(x, 99) * 3); rect(x, F - g, 4, g + 3, tint(GLUT, EDGE, 0.55), { z: 0.1427 }); rect(x, F - g, 4, 1, GLUT, { z: 0.1426, e: 0.6 }); } // the gums of the table
      if (!s.stays && t < T.tell + 12) for (let x = x0 + 10; x < x1; x += 26) sparks(rect, x, F - 4, GLUT, (t - T.tell) / 12, 5, 12, 26, x);
    }
  },
  // The climb's ray: a thin line that follows, then stops and whitens, then burns.
  ray(rect, s, a, tick) {
    const k = UP.climb.ray, t = s.t, r = rayOf(s), stop = t > k.aim;
    if (t < k.aim + k.hold) { if (!stop && t % 6 > 3) return; beam(rect, r, stop ? 2 : 1, stop ? WHITE : PRIDE, stop ? 1 : 0.5, stop); broken(rect, s.x, s.y, 24, stop ? WHITE : GOLD, 0.9, t / 9); }
    else if (t < k.aim + k.hold + k.burn) blaze(rect, r, PRIDE, tick);
  },
};
// Seven hands, one for each fallen Keeper, in the colours of the Sins they carried: up out of the void, and closed on him.
const GRIPS = [[-17, 18], [16, 26], [-46, 64], [15, 50], [48, 70], [-15, 46], [-2, 8]];
function lightHands(rect, a, k, from, tick) {
  for (let i = 0; i < 7; i++) {
    const c = SINS[i], pale = tint(c, WHITE, 0.62), [dx, up] = GRIPS[i], reach = ease(clamp(k * 1.5 - i * 0.07)); if (reach <= 0) continue;
    const X0 = a.x0 + (i - 3) * 44, X1 = a.x0 + dx, Y1 = a.y0 - up, side = Math.sign(dx) || 1, tall = Math.max(8, from - Y1), at = u => mix(X0, X1, u) + Math.sin(u * Math.PI) * side * 24 + Math.sin(tick / 26 + i + u * 5) * 1.6;
    // The arm: a pale bone of light in a frayed sleeve of its Sin's colour, thinner toward the void it comes from.
    for (let y = 0; y < tall * reach; y += 2) {
      const u = y / tall, x = Math.round(at(u)), Y = Math.round(from - y), w = 5 + Math.sin(clamp(u * 1.15) * Math.PI) * 5 + (u > 0.86 ? 0 : 1), drift = (Y + (tick >> 1)) >> 1;
      for (let d = -Math.ceil(w); d <= w; d += 2) if (hash(x + d + i * 9, drift) < 0.75 * u + 0.12 - Math.abs(d) / w * 0.35) rect(x + d, Y, 2, 2, tint(c, EDGE, 0.25), { z: 0.1424, e: 0.05 + u * 0.12 });
      if (hash(i, drift) < 0.25 + u) rect(x - 1, Y, u > 0.5 ? 4 : 2, 2, pale, { z: 0.142, e: 0.15 + u * 0.2 });
      const run = ((y - tick * 2.4 + i * 31) % 70 + 70) % 70; if (run < 8) { rect(x - 2, Y, 5, 2, WHITE, { z: 0.1419, e: 0.9 }); rect(x - 5, Y, 11, 1, c, { z: 0.1423, e: 0.2 }); } // each arm still pulses with what it carried
    }
    if (reach < 1) continue;
    // A long palm turned in, four jointed fingers closed over him, and the thumb beneath.
    for (let r = -7; r <= 7; r++) { const w = Math.round(Math.sqrt(Math.max(0, 1 - (r / 7.6) ** 2)) * 6); rect(X1 - w - 1, Y1 + r, w * 2 + 2, 1, EDGE, { z: 0.1418 }); rect(X1 - w, Y1 + r, w * 2, 1, r < -2 ? pale : tint(c, WHITE, 0.3), { z: 0.1414, e: 0.2 }); }
    for (let f = 0; f < 5; f++) {
      const thumb = f === 4, n = thumb ? 9 : [13, 17, 16, 12][f], y0 = thumb ? Y1 + 7 : Y1 - 7 + f * 4.2, bend = thumb ? 0.55 : -0.5 + f * 0.22;
      for (const [grow, col, z] of [[1, tint(c, EDGE, 0.68), 0.1416], [0, null, 0.1412]]) for (let q = 0; q <= n; q++) { const v = q / n, x = X1 - side * (4 + q * (1 - v * 0.25)), y = y0 + bend * q * 0.45 + v * v * (thumb ? -2 : 5), w = v > 0.75 ? 1 : 2; rect(Math.round(x) - grow, Math.round(y) - grow, 1 + grow * 2, w + grow * 2, col ?? (Math.abs(v - 0.5) < 0.06 ? WHITE : pale), { z, e: col ? 0 : 0.25 }); }
    }
  }
}
// The end of him: the wings go white and let go, feather by feather, and what is left is small and black, and then not.
function drawLetting(rect, a, x, HEM) {
  const t = a.timer, k = clamp(1 - (t - 50) / 110), hands = clamp(1 - (t - 20) / 60);
  if (hands > 0) lightHands(rect, a, hands, HEM + 150, t);
  if (k > 0) figure(rect, x, HEM, a.face, nehushtarPose(a), { flashing: t < 6 || t > 30, k: t < 50 ? 1 : k });
  for (let i = 0; i < 70; i++) { const u = t - 46 - i * 1.4; if (u < 0 || u > 130) continue; const g = i * 2.4, d = 30 + (i * 37) % 90; rect(x + Math.cos(g) * d + Math.sin(u / 18 + i) * 7, HEM - 74 + Math.sin(g) * d * 0.6 - u * (0.5 + (i % 5) * 0.12), 5, 2, i % 4 ? WHITE : GOLD, { z: 0.144, e: clamp(1.2 - u / 110) }); }
  const s = clamp((t - 90) / 40) * clamp(1 - (t - 210) / 60); if (s > 0) { const h = Math.max(1, Math.round(18 * s)); rect(x - 4, HEM - 40 - h, 8, h, BLACK, { z: 0.1436 }); rect(x - 3, HEM - 42 - h, 6, 4, BLACK, { z: 0.1436 }); for (const e of [-2, 1]) rect(x + e, HEM - 40 - h, 1, 1, PALE, { z: 0.1432, e: s }); }
}
// The open sky already lights everything here, so a coloured light keeps its hue and only the white of it burns.
const lit = rect => (x, y, w, h, c, m) => rect(x, y, w, h, c, m?.e && c !== WHITE ? { ...m, e: m.e * 0.3 } : m);
export function drawNehushtarEffects(rect, a, tick = 0, top = 0) { view = top; const own = lit(rect); for (const s of a.spells ?? []) ART[s.kind](own, s, a, tick); }
// The stage at the last of the third phase: it splits along the lines his brands have burned.
export function drawBreaking(rect, a) {
  if (a.state !== "broken") return; const k = clamp(a.timer / 90);
  if (a.timer > 60) lightHands(rect, a, clamp((a.timer - 60) / 70), 380, a.timer);
  for (let c = 0; c < 6; c++) { let x = L + 32 + c * 60; for (let y = F; y < F + 40 * k; y += 3) { x += (hash(y, c) - 0.5) * 7; rect(x, y, 3, 3, WHITE, { z: 0.14, e: 1 }); rect(x - 1, y, 5, 3, WRATH, { z: 0.141, e: 0.2 }); if (hash(y, c, 5) > 0.7) { const n = 4 + hash(y, c, 6) * 12 * k, s = hash(y, c, 7) > 0.5 ? 1 : -1; rect(s > 0 ? x : x - n, y + 1, n, 1, WRATH, { z: 0.141, e: 0.2 }); } } }
  for (let c = 0; c < 6; c++) { const X = L + 32 + c * 60; for (let i = 0; i < 3; i++) sparks(rect, X, F - 1, i ? GOLD : WRATH, ((a.timer + i * 13 + c * 7) % 40) / 40 * (k > 0.1 ? 1 : 0), 6, 22, 34 * k + 6, c * 9 + i); }
  for (let i = 0; i < 40; i++) { const u = ((a.timer + hash(i, 1) * 80) % 80) / 80; if (a.timer < 20 + hash(i, 1) * 60) continue; const n = 2 + Math.round(hash(i, 2) * 4); rect(L + 4 + hash(i, 3) * (R - L - 8) + (hash(i, 4) - 0.5) * 10 * u, F + 40 + u * u * 46, n, n, i % 3 ? [0.13, 0.13, 0.17] : [0.24, 0.23, 0.31], { z: 0.139 }); } // what falls from under it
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
