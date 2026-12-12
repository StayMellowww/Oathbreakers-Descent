// Aurelia drawn in code from her lock (refs/locked/aurelia-turn.png for body, gear and palette;
// aurelia-tells.png for poses only): a cream hood round a dark barred face with no eyes, a gold
// cuirass and pauldrons, wide sleeves, a long cream robe hemmed in gold, the arched-bell staff,
// great gold wings from the shoulders, and a cracked white ring of light. No generated pixels.
//
// She is a jointed figure painted into a small pixel buffer, part over part, then outlined and
// written out as runs. Every joint chases its pose instead of jumping to it, the robe trails her
// flight, and the wings beat harder the more lift she needs.
import { A } from "./aurelia.js";
import { aureliaEffectLights, drawAureliaEffects, drawAureliaTip } from "./aurelia-fx.js";

// ---- Palette: [base, lit, dark] and how much each glows on its own in the dim belfry -------------
const mat = (base, lit, dark, e = 0.2) => ({ base, lit, dark, e });
const ROBE = mat([0.80, 0.75, 0.66], [0.97, 0.93, 0.83], [0.50, 0.43, 0.47], 0.16);
const ROBE_IN = mat([0.30, 0.24, 0.34], [0.40, 0.33, 0.42], [0.18, 0.14, 0.23], 0.08);
const GOLD = mat([0.76, 0.58, 0.29], [0.98, 0.84, 0.52], [0.42, 0.28, 0.15], 0.17);
const PLUME = mat([0.72, 0.56, 0.30], [0.95, 0.81, 0.51], [0.42, 0.29, 0.18], 0.16);
const PLUME2 = mat([0.62, 0.46, 0.25], [0.84, 0.68, 0.41], [0.36, 0.24, 0.16], 0.18);
const FAR = mat([0.47, 0.35, 0.23], [0.64, 0.50, 0.32], [0.27, 0.18, 0.15], 0.12);
const FAR2 = mat([0.39, 0.28, 0.20], [0.52, 0.39, 0.26], [0.23, 0.15, 0.14], 0.10);
const GLOVE = mat([0.16, 0.13, 0.22], [0.30, 0.26, 0.38], [0.07, 0.05, 0.11], 0.04);
const VOID = [0.035, 0.025, 0.06], INK = [0.06, 0.045, 0.09], LIGHT = [1, 0.98, 0.94], FLASH = [0.97, 0.95, 1];

// ---- Small geometry: x forward, y down, the hem's centre at 0,0 ----------------------------------
const lerp = (a, b, k) => a + (b - a) * k, mix = (p, q, k) => [lerp(p[0], q[0], k), lerp(p[1], q[1], k)];
const add = (p, q) => [p[0] + q[0], p[1] + q[1]], clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const rot = ([x, y], a) => [x * Math.cos(a) - y * Math.sin(a), x * Math.sin(a) + y * Math.cos(a)];
const oval = (cx, cy, rx, ry, n = 18, a = 0) => Array.from({ length: n }, (_, i) => add([cx, cy], rot([Math.cos(i / n * 2 * Math.PI) * rx, Math.sin(i / n * 2 * Math.PI) * ry], a)));
function rod(p, q, w0, w1 = w0) {
  const dx = q[0] - p[0], dy = q[1] - p[1], l = Math.hypot(dx, dy) || 1, nx = -dy / l / 2, ny = dx / l / 2;
  return [[p[0] + nx * w0, p[1] + ny * w0], [q[0] + nx * w1, q[1] + ny * w1], [q[0] - nx * w1, q[1] - ny * w1], [p[0] - nx * w0, p[1] - ny * w0]];
}
function elbow(a, b, l1, l2, side) {
  const dx = b[0] - a[0], dy = b[1] - a[1], D = Math.hypot(dx, dy) || 1, d = Math.min(D, l1 + l2 - 0.01);
  const k = (d * d + l1 * l1 - l2 * l2) / (2 * d), h = Math.sqrt(Math.max(0, l1 * l1 - k * k));
  return [a[0] + dx / D * k - dy / D * h * side, a[1] + dy / D * k + dx / D * h * side];
}

// ---- The buffer -----------------------------------------------------------------------------------
const W = 224, H = 208, OX = 112, OY = 136;
const ink = new Int16Array(W * H), part = new Uint8Array(W * H);
let tones = [], ids = new Map();
const tone = (c, e) => {
  const key = `${c}|${e}`; let i = ids.get(key);
  if (i === undefined) { i = tones.push([c, e]); ids.set(key, i); }
  return i;
};
function sheet(face) {
  ink.fill(0); tones = []; ids = new Map();
  const dot = (x, y, c, e) => { const X = Math.round(x) + OX, Y = Math.round(y) + OY; if (X >= 0 && X < W && Y >= 0 && Y < H) ink[Y * W + X] = tone(c, e); };
  // Fill a polygon, lit along its upper and leading edges, dark along its lower and trailing ones.
  function fill(pts, m, { edge = true, glow = 0 } = {}) {
    let y0 = Infinity, y1 = -Infinity, x0 = Infinity, x1 = -Infinity;
    for (const [x, y] of pts) { y0 = Math.min(y0, y); y1 = Math.max(y1, y); x0 = Math.min(x0, x); x1 = Math.max(x1, x); }
    y0 = Math.max(-OY, Math.floor(y0)); y1 = Math.min(H - OY - 1, Math.ceil(y1)); x0 = Math.max(-OX, Math.floor(x0)); x1 = Math.min(W - OX - 1, Math.ceil(x1));
    const w = x1 - x0 + 3, h = y1 - y0 + 3;
    if (w * h > part.length || w < 3 || h < 3) return;
    part.fill(0, 0, w * h);
    for (let y = y0; y <= y1; y++) {
      const c = y + 0.01, xs = [];
      for (let i = 0; i < pts.length; i++) {
        const [ax, ay] = pts[i], [bx, by] = pts[(i + 1) % pts.length];
        if ((ay <= c && by > c) || (by <= c && ay > c)) xs.push(ax + (c - ay) / (by - ay) * (bx - ax));
      }
      xs.sort((p, q) => p - q);
      for (let i = 0; i + 1 < xs.length; i += 2) for (let x = Math.round(xs[i]); x <= Math.round(xs[i + 1]) - 1 || x === Math.round(xs[i]); x++) if (x >= x0 && x <= x1) part[(y - y0 + 1) * w + x - x0 + 1] = 1;
    }
    const base = tone(m.base, m.e + glow), lit = tone(m.lit, m.e * 1.7 + glow), dark = tone(m.dark, m.e * 0.5 + glow);
    for (let j = 1; j < h - 1; j++) for (let i = 1; i < w - 1; i++) {
      const at = j * w + i; if (!part[at]) continue;
      const t = !edge ? base : !part[at - w] ? lit : !part[at + w] ? dark : !part[at + 1] ? lit : !part[at - 1] ? dark : base;
      ink[(j - 1 + y0 + OY) * W + i - 1 + x0 + OX] = t;
    }
  }
  function line(p, q, c, e, step = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(q[0] - p[0]), Math.abs(q[1] - p[1]))));
    for (let i = 0; i <= n; i += step) dot(lerp(p[0], q[0], i / n), lerp(p[1], q[1], i / n), c, e);
  }
  // An ink line round everything painted so far, so she holds her edge against the pale windows.
  function outline() {
    const line = tone(INK, 0), was = ink.slice();
    for (let y = 1; y < H - 1; y++) for (let x = 1; x < W - 1; x++) {
      const i = y * W + x;
      if (!was[i] && (was[i - 1] || was[i + 1] || was[i - W] || was[i + W])) ink[i] = line;
    }
  }
  // below: rows under the hem that stone hides. cold: 0 to 1, as her Pride is drawn out of her the
  // gold goes to dull brass and the cloth to ash, and nothing on her glows.
  function flush(rect, x, y, white, below = H, cold = 0) {
    if (cold > 0) tones = tones.map(([c, e]) => { const g = (c[0] * 0.4 + c[1] * 0.4 + c[2] * 0.2) * 0.62, w = 0.8 * cold; return [[lerp(c[0], g, w), lerp(c[1], g, w), lerp(c[2], g * 1.12, w)], e * (1 - 0.85 * cold)]; });
    for (let j = 0; j < Math.min(H, OY + below); j++) for (let i = 0; i < W;) {
      const t = ink[j * W + i]; let n = 1;
      if (!t) { i++; continue; }
      while (i + n < W && ink[j * W + i + n] === t) n++;
      const [c, e] = tones[t - 1], lx = i - OX;
      rect(face > 0 ? x + lx : x - lx - n + 1, y + j - OY, n, 1, white && c !== INK && c !== VOID ? FLASH : c, e ? { z: 0.15, e } : { z: 0.15 });
      i += n;
    }
  }
  return { fill, line, dot, outline, flush };
}

// ---- Poses ----------------------------------------------------------------------------------------
// Angles in radians. lean: the body about the waist, forward positive. legs: the robe swung back.
// wing: how high the arm of the wing is held. open: how far the feathers fan. sweep: 1 spreads the
// wings to either side, -1 folds both behind her. beat: how deep they beat. hand/free: where the
// staff hand and the free hand are. staff: its angle from upright, forward positive.
const REST = { lean: 0.05, legs: 0.02, bow: 0.06, wing: 0.75, open: 1, sweep: 0.9, beat: 0.34, rate: 0.13, hx: 13, hy: -34, fx: -8, fy: -24, staff: 0.04, drop: 0, grip: 0.42, halo: 1 };
// The staff is already coming down in the last ticks of her Reply's warning.
const falling = a => a.move === "reply" && a.state === "tell" && a.timer > A.reply.tell[a.phase - 1] - 4;
function poseOf(a) {
  const p = { ...REST }, t = a.timer, speed = a.flown?.vx * a.face || 0, rise = -(a.flown?.vy ?? 0);
  const s = a.state === "build" ? "tell" : a.state;
  const set = o => Object.assign(p, o);
  if (s === "dormant") set({ lean: -0.02, bow: -0.12, wing: 0.95, open: 0.8, beat: 0.16, rate: 0.07, fx: 11, fy: -50, hx: 9, hy: -32 });
  else if (s === "approach" || s === "phaseApproach" || s === "ascent") {
    // She leans into her speed and trails her robe; climbing beats the wings hard, falling spreads them.
    const go = clamp(speed / 4.8, -1, 1), up = clamp(rise / 4.4, -1, 1);
    const caught = s === "ascent" && !a.missed && t < 12 ? 1 - t / 12 : 0; // the claim stops her voice in her throat
    set({ lean: 0.05 + go * 0.46 - caught * 0.3, legs: go * 0.62, bow: -go * 0.30 + caught * 0.9, sweep: 0.9 - Math.abs(go) * 1.5, wing: 0.62 + Math.max(0, -up) * 0.5,
      beat: 0.42 + Math.max(0, up) * 0.52 + Math.abs(go) * 0.12, rate: 0.17 + Math.max(0, up) * 0.17 + Math.abs(go) * 0.04,
      staff: 0.04 + go * 0.5, hx: 13 - go * 2, hy: -33, fx: -8 - go * 3, fy: -25 });
  } else if (s === "tell" || s === "active") {
    const live = s === "active";
    if (a.move === "wing") {
      if (!live) set({ lean: -0.16, wing: 1.25 + 0.15 * Math.min(1, t / 20), open: 1.25, sweep: 1, beat: 0, hx: 7, hy: -34, staff: 0, fx: 6, fy: -38, bow: -0.1 });
      else set({ lean: 0.34, wing: -0.75, open: 1.3, sweep: 1, beat: 0, hx: 8, hy: -32, staff: 0.1, fx: -10, fy: -30, snap: 0.5 });
    } else if (a.move === "dive") {
      set(live ? { lean: 1.5, legs: 0.9, bow: 0.2, wing: 1.5, open: 0.35, sweep: -0.9, beat: 0, hx: -2, hy: -13 - clamp(6 - (a.surface - a.feet), 0, 6), staff: 2.95, grip: 0.9, fx: 2, fy: -14, drop: 14, snap: 0.35 }
        : { lean: 1.15, legs: 0.75, bow: 0.2, wing: 1.35, open: 0.6, sweep: -0.7, beat: 0.05, hx: -2, hy: -13, staff: 2.95, grip: 0.9, fx: 6, fy: -18, drop: 14 });
    } else if (a.move === "hymn") set({ lean: -0.12, bow: -0.22, wing: 0.9, open: 1.1, beat: 0.22, rate: 0.09, hx: 14, hy: -50, staff: 0.0, grip: 0.45, fx: -15, fy: -58 });
    else if (a.move === "reply") set(live || falling(a) ? { lean: 0.26, wing: 0.5, hx: a.half ? 14 : 17, hy: a.half ? -13 : -19, staff: 2.0, grip: a.half ? 0.76 : 0.42, snap: 0.55 } : { lean: -0.1, wing: 1.0, hx: 12, hy: -40, staff: 0.9 + 0.25 * Math.min(1, t / 24), grip: 0.35, beat: 0.16, fx: 4, fy: -38 });
    else if (a.move === "descent") {
      const k = clamp((a.feet - A.descent.start) / (A.descent.skim - A.descent.start), 0, 1);
      set(live ? { lean: lerp(1.0, 1.35, 1 - k), legs: 1.15, bow: -0.35, wing: lerp(1.45, 0.45, k), open: lerp(0.6, 1.15, k), sweep: -0.75, beat: 0.06 + 0.2 * k, rate: 0.2, hx: -5, hy: -12 - clamp(6 - (A.floor - a.feet), 0, 6), staff: 2.7, grip: 0.92, fx: 8, fy: -14, drop: 12 }
        : { lean: 1.3, legs: 1.0, bow: -0.4, wing: 0, open: 0.7, sweep: -0.8, beat: 0.05, rate: 0.08, fx: 2, fy: -8, drop: 17,
          ...(t < A.descent.tell[a.phase - 1] - 22 ? { hx: 15, hy: -14, staff: 1.2, grip: 0.4 } : { hx: -5, hy: -12, staff: 2.7, grip: 0.92, snap: 0.3 }) });
    }
  } else if (s === "recover") {
    if (a.move === "wing") set({ lean: 0.2, bow: 0.3, wing: 0.05, open: 0.9, beat: 0.1, rate: 0.1, fx: -14, fy: -36, hx: 10, hy: -30 });
    else if (a.move === "dive" || a.move === "descent") set({ lean: 0.85, legs: 0.35, bow: 0.25, wing: 0.15, open: 0.8, sweep: -0.1, beat: 0.07, rate: 0.08, hx: 14, hy: -21, staff: 2.85, grip: 0.87, fx: 10, fy: -17, drop: 12 });
    else if (a.move === "hymn") set({ lean: -0.08, bow: -0.3, wing: 0.7, beat: 0.2, rate: 0.09, hx: 13, hy: -36, fx: 12 + Math.sin(t * 0.12) * 3, fy: -46 + Math.cos(t * 0.12) * 5 });
    else set({ lean: 0.12, hx: 13, hy: -32, staff: 0.5, beat: 0.2 });
  } else if (s === "phase") set(t < 16 ? { lean: 0.3, bow: 0.5, wing: -0.95, open: 0.45, sweep: 0.5, beat: 0, hx: 8, hy: -30, staff: 0, fx: 8, fy: -36, halo: 1.4, snap: 0.28 } // she folds over the missing note
    : { lean: -0.22, bow: -0.4, wing: 0.42, open: 1.45, sweep: 1, beat: 0.08, hx: 16, hy: -40, staff: 0.15, fx: -15, fy: -46, halo: 1.3, snap: 0.4 });
  else if (s === "stagger" || s === "defeated") {
    const down = s === "stagger" || a.feet >= A.floor - 0.5;
    if (down) set({ lean: 0.42, legs: -0.1, bow: 0.5, wing: -0.5, open: 0.5, sweep: 0.55, beat: 0.03, rate: 0.06, hx: 15, hy: -9, staff: 1.54, grip: 0.4, fx: 7, fy: -12, drop: 20, halo: s === "defeated" ? 0.35 : 0.6 });
    // Fallen for good, her weight goes out of her: the bell lies on the stone and the wings with it.
    if (s === "defeated" && down) set({ wing: -0.72, open: 0.42, beat: 0.015, hy: -8, staff: 1.64, grip: 0.4 });
    if (a.cold && down) set({ beat: 0 });
    if (!down) set({ lean: 0.12, bow: 0.35, wing: 1.1, open: 1.3, sweep: 0.9, beat: 0.1, rate: 0.12, halo: 0.6 });
  }
  // Under the vault she ducks: her body sinks and tips, and the wings level out, so the stone never
  // hides her face.
  const reply = a.move === "reply" && (s === "tell" || s === "active");
  if (reply) { p.sweep = -0.5; p.wing = Math.max(p.wing, 0.6); } // the near wing clears the half she names
  const squeeze = a.move === "descent" && (s === "tell" || s === "active") ? 0 : clamp((A.roof + 80 - a.feet) / 24, 0, 1);
  if (squeeze) for (const [key, to] of Object.entries(reply ? { drop: 12, lean: s === "active" ? 0.5 : 0.1, legs: 0.3, wing: 0.1, beat: 0.1, ...(s === "tell" && !falling(a) ? { hx: 14, hy: -30, staff: 1.15, grip: 0.45 } : {}) } : { drop: 16, lean: 0.5, legs: 0.55, bow: -0.1, wing: -0.1, beat: 0.16, hx: 15, hy: -18, staff: 1.25, grip: 0.5, fx: -2, fy: -14 })) p[key] = lerp(p[key], to, squeeze);
  return p;
}
// Every joint chases its target. The rig lives on the actor, advanced by the ticks since the last
// frame; a long gap (a fresh room, a staged capture) settles it at once.
function rigOf(a) {
  const want = poseOf(a);
  let r = a.rig;
  const gap = r ? a.age - r.age : Infinity;
  if (!(gap >= 0 && gap < 30)) r = a.rig = { ...want, age: a.age, phase: r?.phase ?? 0, tx: 0, ty: 0, yaw: a.face, lag: want.wing };
  for (let i = 0; i < gap && gap < 30; i++) {
    const k = want.snap ?? 0.16;
    for (const key of Object.keys(REST)) r[key] += (want[key] - r[key]) * k;
    r.phase += r.rate;
    const v = a.flown ?? { vx: 0, vy: 0 };
    r.tx += (clamp(-v.vx * a.face * 3.2, -13, 13) - r.tx) * 0.10;
    r.ty += (clamp(-v.vy * 2.0, -10, 6) - r.ty) * 0.10;
    r.yaw += clamp(a.face - r.yaw, -0.14, 0.14);
    r.lag += (r.wing + Math.cos(r.phase) * r.beat - r.lag) * 0.22;
  }
  r.age = a.age;
  return r;
}

// ---- The wings ------------------------------------------------------------------------------------
// One wing from its root: an arm in three bones, a fan of long primaries from the hand, shorter
// secondaries from the forearm, and two rows of coverts over their roots. s: which way it reaches.
function wing(S, root, r, s, far) {
  const [m1, m2] = far ? [FAR, FAR2] : [PLUME, PLUME2], size = far ? 0.9 : 1;
  const beat = Math.cos(r.phase) * r.beat, up = r.wing + beat, tip = r.lag + (r.wing - r.lag) * 0.2;
  const out = (p, e, l) => [p[0] + s * Math.cos(e) * l * size, p[1] - Math.sin(e) * l * size];
  const el = out(root, up * 0.75 + 0.05, 13), wr = out(el, up + 0.42, 15), hd = out(wr, tip + 0.28, 8);
  const fan = 1.5 * r.open, lead = tip + 0.42;
  const feather = (p, e, l, w, m) => {
    const q = out(p, e, l), k = mix(p, q, 0.72);
    S.fill([...rod(p, k, w * 0.8, w).slice(0, 2), q, ...rod(p, k, w * 0.8, w).slice(2)], m);
  };
  const N = 9, M = 8;
  // Innermost first, so each feather lies over the one behind it toward the tip.
  for (let i = M - 1; i >= 0; i--) { const k = i / (M - 1); feather(mix(wr, root, k * 0.92), lead - fan * (0.86 + 0.42 * k), lerp(21, 12, k), 4.4, i % 2 ? m2 : m1); }
  for (let i = N - 1; i >= 0; i--) { const k = i / (N - 1); feather(mix(hd, wr, k), lead - fan * 0.86 * k, lerp(31, 22, k) - (i === 0 ? 3 : 0), 4.2, i % 2 ? m2 : m1); }
  for (let i = 9; i >= 0; i--) { const k = i / 9; feather(mix(hd, root, k * 0.94), lead - fan * (0.25 + 0.95 * k), lerp(13, 8, k), 4, i % 2 ? m1 : m2); }
  for (let i = 9; i >= 0; i--) { const k = i / 9; feather(mix(hd, root, k * 0.94), lead - fan * (0.2 + 0.9 * k), lerp(7, 5, k), 3.6, m1); }
  S.fill(rod(root, el, 5, 4.4), m1); S.fill(rod(el, wr, 4.4, 3.8), m1); S.fill(rod(wr, hd, 3.8, 2.4), m1);
}

// ---- The figure -----------------------------------------------------------------------------------
export function drawAurelia(rect, a, tick) {
  const r = rigOf(a), turn = Math.abs(r.yaw) < 0.25 ? 0.25 : Math.abs(r.yaw), face = r.yaw >= 0 ? 1 : -1, S = sheet(face);
  const sq = ([x, y]) => [x * lerp(0.55, 1, turn), y];
  const bob = a.alive && a.state !== "stagger" ? -Math.sin(r.phase) * Math.min(3, r.beat * 5) : 0;
  const waist = [0, -30 + r.drop], T = p => sq(add(waist, rot(p, r.lean))), neck = T([1, -16]);
  const headTurn = clamp(r.lean * 0.55 + r.bow, -0.22, 1.1), Hd = p => sq(add(add(waist, rot([1, -16], r.lean)), rot(p, headTurn)));
  const handAt = sq([r.hx, r.hy]), freeAt = sq([r.fx, r.fy]);

  // The ring of light behind her head, broken; the crack opens at half health.
  const hc = Hd([-1.5, -8]), ring = 11, shards = a.phase === 2 ? 3 : 1, glow = r.halo;
  const gone = a.cold ? 1 : a.drained ?? 0;
  const halo = () => {
    for (let k = 0; k < 64; k++) {
      const w = k / 64 * Math.PI * 2, cut = [[0.75, 0.13 * shards], [2.6, 0.06 * shards], [4.3, 0.05 * shards]].some(([c, h]) => Math.abs(w - c) < h);
      if (cut) continue;
      if (k < gone * 84) continue; // as her Pride is drawn out, the ring goes out round its length
      const slip = a.phase === 2 && w > 0.75 && w < 2.6 ? 1.5 : 0;
      S.dot(hc[0] + Math.cos(w) * (ring + slip), hc[1] + Math.sin(w) * (ring + slip), LIGHT, 1.15 * glow);
    }
    // Hairline cracks run in from the break.
    if (gone < 0.1) { S.dot(hc[0] + Math.cos(0.5) * 9.6, hc[1] + Math.sin(0.5) * 9.6, LIGHT, 0.7 * glow); S.dot(hc[0] + Math.cos(2.85) * 9.6, hc[1] + Math.sin(2.85) * 9.6, LIGHT, 0.7 * glow); }
  };

  // Wings: the far one reaches forward when they spread and folds back with the other in flight.
  const farS = Math.abs(r.sweep) < 0.18 ? Math.sign(r.sweep || 1) * 0.18 : r.sweep;
  wing(S, T([1, -13]), r, farS * lerp(0.6, 1, turn), true);

  // The staff: a long gilt pole, an arch at its head, and the bell hung in the arch.
  const dir = [Math.sin(r.staff), -Math.cos(r.staff)], side = [Math.cos(r.staff), Math.sin(r.staff)], L = 58;
  const top = add(handAt, [dir[0] * L * (1 - r.grip), dir[1] * L * (1 - r.grip)]), foot = add(handAt, [-dir[0] * L * r.grip, -dir[1] * L * r.grip]);
  const O = (u, v) => [top[0] + side[0] * u + dir[0] * v, top[1] + side[1] * u + dir[1] * v];
  const staff = () => {
    S.fill(rod(foot, top, 2), GOLD, { edge: false }); S.line(foot, top, GOLD.lit, 0.5);
    S.fill(oval(...foot, 1.6, 1.6, 8), GOLD); S.fill(oval(...O(0, 0), 2.2, 1.6, 8, r.staff), GOLD);
    for (let k = 0; k <= 16; k++) { const w = Math.PI * (k / 16), q = O(Math.cos(w) * 5.4, 7 + Math.sin(w) * 5.4); S.dot(...q, GOLD.lit, 0.5); S.dot(...O(Math.cos(w) * 4.6, 7 + Math.sin(w) * 4.6), GOLD.base, 0.3); }
    for (const u of [-5, 5]) S.line(O(u, 1), O(u, 7), GOLD.base, 0.32); S.line(O(-5, 1), O(5, 1), GOLD.dark, 0.2);
    S.dot(...O(0, 13.4), GOLD.lit, 0.6);
    const swing = clamp(-r.tx * 0.05, -0.5, 0.5), B = ([u, v]) => { const q = rot([u, v], swing); return O(q[0], 11 - q[1]); };
    S.fill([[-1.4, 0], [1.4, 0], [2.4, 4], [4, 8], [-4, 8], [-2.4, 4]].map(B), GOLD, { glow: 0.15 }); S.dot(...B([0, 8.8]), GOLD.lit, 0.8);
    if (gone > 0.36) for (const [u, v] of [[2, 8], [3, 8], [4, 8], [2, 7], [3, 7], [3, 6], [1, 8]]) S.dot(...B([u, v]), INK, 0); // where the Low Note broke from it
  };

  // Robe: a skirt swung from the waist, its hem trailing her flight, gold at the hem and the
  // front opening, darker cloth inside.
  const sway = Math.sin(r.phase * 0.5) * 1.6, len = 30 - r.drop * 0.55;
  const spine = k => sq(add(waist, add(rot([0, len * k], r.legs * k), [(r.tx + sway) * k * k, r.ty * k * k * 0.6])));
  const front = k => lerp(4.6, 10 + r.drop * 0.25, k ** 1.15), rear = k => lerp(5, 15 + r.drop * 0.4, k ** 1.25);
  const ang = k => r.legs * k * 1.2 + r.tx * 0.03 * k;
  // Down on the stone the cloth pools on it instead of passing through.
  const down = a.state === "stagger" || a.state === "defeated" && a.feet >= A.floor - 0.5 || a.state === "recover" && (a.move === "dive" || a.move === "descent");
  const at = (k, u) => { const q = add(spine(k), rot([u * (down ? 1.25 : 1), 0], ang(k) * 0.8)); if (down) q[1] = Math.min(q[1], -0.5); else if (diving) q[1] = Math.min(q[1], deck); return q; };
  const diving = a.state === "active" && (a.move === "dive" || a.move === "descent"), deck = (a.move === "dive" ? a.surface : A.floor) - a.feet - 0.5;
  const K = [0, 0.15, 0.3, 0.45, 0.6, 0.75, 0.9, 1];
  const hem = u => 1 + 0.05 * Math.sin(u * 0.75 + r.phase * 0.6) + 0.13 * clamp(-u / 15, 0, 1) ** 2;
  const skirt = [...K.map(k => at(k, front(k))), ...[8, 5, 2, -1, -4, -7, -10, -13, -16, -19].map(u => at(hem(u), u)), ...[...K].reverse().slice(1).map(k => at(k, -rear(k)))];
  const under = [at(0.8, front(1) - 1), ...[7, 4, 1, -2, -5, -8, -11].map((u, i) => at(1.05 + (i % 2 ? 0.05 : 0), u)), at(0.8, -10)];

  // A sleeve from shoulder to wrist, opening wide, gold at the cuff, the dark hand beyond it.
  const sleeve = (sh, hand, bend, far) => {
    const el = elbow(sh, hand, 10, 11, bend), m = far ? mat(ROBE.dark, ROBE.base, ROBE_IN.base, 0.16) : ROBE;
    const wrist = mix(el, hand, 0.82), drop = [wrist[0] - 2 + r.tx * 0.25, wrist[1] + 8];
    S.fill([...rod(el, wrist, 5, 5).slice(0, 1), add(wrist, [2, -2.5]), add(wrist, [2, 3]), drop, add(el, [-2, 4])], m);
    S.fill(rod(sh, el, 6.5, 6), m); S.line(add(wrist, [2, -2]), add(wrist, [2, 3]), GOLD.lit, 0.4); S.line(add(wrist, [2, 3]), drop, GOLD.base, 0.3);
    S.fill(oval(hand[0], hand[1], 2.2, 2.2, 10), GLOVE);
  };

  halo();
  wing(S, T([-3, -13]), r, -lerp(0.6, 1, turn), false);
  const farArm = T([4, -13]), nearArm = T([-3, -13]);
  // The staff stays in her forward hand, on the far side of the body.
  const slung = r.grip > 0.7 && a.move !== "reply" && a.state !== "recover"; // diving, the bell hangs below her, in front of the robe
  if (!slung) staff();
  sleeve(farArm, handAt, -1, true);
  S.fill(under, ROBE_IN); S.fill(skirt, ROBE);
  for (const [f, from] of [[-0.66, 0.34], [-0.2, 0.2]]) for (let k = from; k < 0.97; k += 0.03) S.dot(...at(k, f * rear(k) + Math.sin(k * 5 + f * 9) * 0.7), ROBE.dark, 0.14);
  for (const f of [-0.4]) for (let k = 0.4; k < 0.9; k += 0.03) S.dot(...at(k, f * rear(k)), ROBE.lit, 0.42);
  for (let k = 0.05; k < 0.98; k += 0.025) { S.dot(...at(k, front(k) * 0.46), GOLD.base, 0.3); S.dot(...at(k, front(k) * 0.46 + 1), GOLD.lit, 0.4); }
  for (let u = -rear(1) + 2.5; u < front(1) - 0.5; u += 0.5) {
    const h = hem(u);
    S.dot(...at(h - 0.03, u), GOLD.base, 0.24); S.dot(...at(h - 0.065, u), GOLD.lit, 0.3);
    // Embroidery over the hem: a running scroll, as on the sheet.
    const w = Math.abs(Math.sin(u * 0.8)); S.dot(...at(h - 0.13 - 0.07 * w, u), GOLD.base, 0.24); if (w > 0.93) S.dot(...at(h - 0.27, u), GOLD.base, 0.24);
  }
  if (slung) staff();
  // Cuirass, belt and gorget.
  S.fill([[-6, 2], [0.5, 4.5], [6, 1], [4, -4], [6, -7], [7.6, -10], [6.6, -13], [4, -15.4], [-4, -15.4], [-6, -11], [-4.4, -4]].map(T), GOLD);
  S.fill(oval(...T([2.6, -10]), 3.6, 2.8, 14, r.lean), { ...GOLD, dark: [0.58, 0.41, 0.21] }); S.dot(...T([4, -11.4]), LIGHT, 0.5);
  S.line(T([-4, -3.8]), T([3.8, -3.8]), GOLD.dark, 0.12); S.line(T([-3.6, -2.8]), T([3.8, -2.8]), GOLD.lit, 0.36); S.fill([[-4, -14], [4.6, -14], [3.6, -17], [-3, -17]].map(T), ROBE);
  const raised = freeAt[1] < -44;
  if (raised) sleeve(nearArm, freeAt, 1, false); // a lifted arm passes behind the hood, never over her face
  // Hood: cream cloth, a gold rim, and in it a dark barred hollow with nothing looking out.
  S.fill([[-7, 2], [-7.2, -5], [-5, -11.5], [0, -14.5], [4.2, -13], [6.6, -8], [6.2, -2], [4, 2.5], [-2, 3.5]].map(Hd), ROBE);
  S.line(Hd([-5, -1]), Hd([-4.4, -9]), ROBE.dark, 0.14);
  S.fill([[0, 0.8], [-0.8, -5], [0.6, -10.2], [3.4, -11.6], [6.2, -8], [6.4, -3], [4.4, 1]].map(Hd), GOLD);
  S.fill([[1.2, -0.4], [0.6, -5], [1.6, -9], [3.6, -10], [5.5, -7.4], [5.6, -3], [4, -0.2]].map(Hd), { base: VOID, lit: VOID, dark: VOID, e: 0 }, { edge: false });
  for (const u of [2.1, 4.2]) S.line(Hd([u, -8.8]), Hd([u, -0.8]), GOLD.base, 0.34);
  if (!raised) sleeve(nearArm, freeAt, 1, false);
  S.fill(oval(...T([-3.4, -13.4]), 4.8, 4.2, 14, r.lean), GOLD); S.dot(...T([-4.6, -15.4]), LIGHT, 0.7); S.line(T([-7.4, -11.6]), T([0.4, -11.2]), GOLD.dark, 0.14);

  // Where the bell hangs in the room, for the sound that leaves it.
  const mouth = O(0, 7); r.bell = [Math.round(a.x) + face * mouth[0], Math.round(a.feet + bob) + mouth[1]];
  drawAureliaEffects(rect, a, r.bell, [Math.round(a.x) + face * hc[0], Math.round(a.feet + bob) + hc[1]]);
  S.outline();
  S.flush(rect, Math.round(a.x), Math.round(a.feet + bob), a.flash > 0 && a.alive, down ? 0 : undefined, a.cold ? 1 : a.drained ?? 0);
  drawAureliaTip(rect, a);
}

// Her ring lights the stone round her; the bell gathers light through a tell.
export function aureliaLights(a) {
  if (a.spent) return [];
  const halo = a.rig?.halo ?? 1;
  return [...aureliaEffectLights(a, a.rig?.bell), { x: a.x, y: a.feet - 70, radius: 88, color: [1, 0.95, 0.86], intensity: 0.5 * halo, shadow: false }];
}
