// Obediah, drawn in code: his second look, "The Long Case" (4.11, the owner's pick of 2026-12-21), after his lock
// (refs/locked/obediah-turn.png). A stooped horologist in strict side profile, a slate hood over a black hollow
// with a dull brass loupe and no lit eyes, a leather apron hung with tools, the great key held as a staff, and a
// whole long-case clock on his back in place of the lock's open frame. About 84 px tall, 105 to the clock's top.
//
// obediahPose turns his state into a pose; obediah-sculpt.js lays it down. drawObediahEffects draws the
// Counterweight, the Hour Hand's line and the Key Sweep's arc; the Great Pendulum is the Dormitory's (cloister-art.js).
import { ARENA, V, bob, pace, sweepReach, weightAt } from "./obediah.js";
import { CLAY, CRANK, GLOW as SHINE, PALETTE, sculpt } from "./obediah-sculpt.js";

const FLASH = [0.95, 0.93, 1.0];
const BRASS = [0.66, 0.50, 0.24], BRASS_LIT = [0.92, 0.76, 0.42], BRASS_DARK = [0.34, 0.24, 0.10];
const IRON_LIT = [0.46, 0.44, 0.56];
const STEEL_LIT = [0.86, 0.88, 0.96], GLOW = [1.0, 0.86, 0.52], ZED = [0.78, 0.82, 1.0], SPARK = [1.0, 0.82, 0.48];

const clamp01 = t => Math.max(0, Math.min(1, t)), ease = t => { t = clamp01(t); return t * t * (3 - 2 * t); }, mix = (a, b, t) => a + (b - a) * t, to = (a, b, t) => a.map((v, i) => mix(v, b[i], t));

// ---- His poses -----------------------------------------------------------------------------------
// Standing at rest, both hands on the key; and on his knees, sunk over it.
const REST = [28, 39], SUNK = [34, 26], CHAIN_KEY = [21, 36];
// How long each open recovery lasts (obediah.js, punishOf), so he gathers himself only at its end.
const lasts = (a, n) => Math.max(24, Math.round(n * pace(a) * (a.phase === 2 ? 0.8 : 1)));
const gather = (a, end, over = 10) => ease((a.timer - (end - over)) / over);

// Fallen, he no longer thinks, so his fall is timed from its tick.
const age = (a, tick) => (a.state === "defeated" ? (Number.isFinite(a.defeatedAt) ? Math.max(0, tick - a.defeatedAt) : 999) : a.timer);

// How low he is: 0 standing, 1 on his knees (the wind, the stagger, the sleep, the fall, dormant).
function slump(a, tick) {
  const st = a.state, t = age(a, tick);
  if (st === "dormant" || a.spent) return 1;
  if (st === "wind") return 0.3 + 0.7 * ease(t / 7);   // from the drag
  if (["kneel", "sleep", "defeated"].includes(st)) return ease(t / 7);
  if (st === "reveal") return t < V.reveal.lift ? 1 : 1 - ease((t - V.reveal.lift) / 16);
  if (st === "rise") return 1 - ease(t / V.rise);
  if (st === "sweep") return 0.24 * ease(t / 4) * (1 - gather(a, V.sweep.active + lasts(a, V.sweep.punish)));
  if (st === "weight") return 0.2 * ease((t - V.weight.arc + 4) / 4);
  if (st === "slack") return 0.2;
  if (st === "drag") return 0.2 + 0.1 * ease(t / V.weight.drag);
  if (st === "spent") return 0.4 * ease(t / 6) * (1 - gather(a, lasts(a, V.stopped.punish), 14));
  if (st === "lowering") return 0.22 * ease(t / 14);
  return 0;
}

// The hand that works the Counterweight's chain: back over his shoulder, thrown, then hauling. The chain is drawn from it.
export function chainHand(a) {
  const t = a.timer, W = V.weight;
  if (a.state === "weightTell") return to(REST, [-3, 88], ease(t / 20));
  if (a.state === "weight") return t < W.arc ? to([-3, 88], [31, 56], ease(t / W.arc)) : to([31, 56], [32, 46], ease((t - W.arc) / 4));
  if (a.state === "slack") return [32, 46];
  if (a.state === "drag") return to([32, 46], [9, 37], ease(t / W.drag));
  return null;
}

// Everything the sculpture needs to know, on whole pixels, so that a held pose is laid down only once.
export function obediahPose(a, tick = 0) {
  const st = a.state, t = age(a, tick), s = slump(a, tick), run = ["sleep", "defeated", "dormant"].includes(st);
  const p = { s: Math.round(s * 24) / 24, hand: to(REST, SUNK, s), ang: 0, shaft: 0, bit: -1, stride: 0, nod: 0, lift: 0 };
  let planted = true;
  if (st === "ready" && a.stepLeft > 0) { const k = Math.floor(t / 5) % 2; p.stride = k ? 1 : -1; p.hand[0] += k ? 2 : 0; p.lift = k; }
  else if (["ready", "handStuck", "turn", "sleep", "dormant"].includes(st)) p.lift = Math.sin(tick * (run ? 0.045 : 0.07)) > 0.2 ? 1 : 0;
  if (st === "sweepTell") { const r = ease(t / 14); planted = false; p.hand = to(REST, [-4, 90], r); p.ang = 2.8 * r; p.shaft = 40; p.glint = t > a.tell - 12; }
  else if (st === "sweep") {
    // Round and low along the floor; it carries him half about, and he stands over the spent key until he can lift it.
    const r = ease(t / 4), end = V.sweep.active + lasts(a, V.sweep.punish), g = gather(a, end); planted = false;
    p.hand = to(to([-4, 90], [27, 13], r), REST, g); p.ang = mix(mix(2.8, 1.62, r), 0, g); p.shaft = mix(mix(40, 58, r), 38, g); p.glint = t <= V.sweep.active; p.bit = g > 0.5 ? -1 : 1; p.nod = 0.12 * r * (1 - g);
  } else if (st === "stoppedTell" || st === "stopped") { const r = st === "stopped" ? 1 : ease(t / 12); planted = false; p.hand = to(REST, [24, 80], r); p.ang = Math.PI * 0.8 * r; p.shaft = 38; p.glint = st === "stopped" || t > a.tell - 12; p.nod = -0.2 * r; if (st === "stoppedTell" && r === 1) p.hand[0] += Math.floor(t / 2) % 2; }
  else if (chainHand(a)) { p.near = chainHand(a); p.hand = to(REST, CHAIN_KEY, st === "weightTell" ? ease(t / 12) : 1); p.nod = st === "weightTell" ? -0.12 * ease(t / 20) : 0; }
  else if (st === "wind") { if (t > 8) { const w = t * 0.4; p.near = [CRANK[0] + Math.cos(w) * 5, CRANK[1] + Math.sin(w) * 5]; p.crank = 1; } p.nod = 0.1; }
  else if (st === "lowering") { p.hand = to(p.hand, [30, 33], ease(t / 14)); p.bit = -Math.cos(t * 0.07); p.nod = 0.15 * ease(t / 14); }   // the key driven into the floor, and turned
  else if (st === "spent") { p.nod = 0.3 * Math.min(1, s * 3); if (t < 8) { const r = ease(t / 8); planted = false; p.hand = to([24, 80], p.hand, r); p.ang = Math.PI * 0.8 * (1 - r); p.shaft = 38; } }
  else if (st === "kneel") { p.nod = 0.12; if (t < 14) p.hand[0] += Math.floor(t / 3) % 2; }
  if (run) p.nod = 0.3 * s;
  if (st === "reveal") p.nod = t < V.reveal.lift ? 0.3 * (1 - ease(t / V.reveal.lift)) : -0.18 * ease((t - V.reveal.turn) / 10) * (1 - ease((t - V.reveal.glare + 10) / 10));
  if (planted) p.shaft = p.hand[1] - (st === "lowering" ? 0 : 2);
  // The dial: its long hand steps a mark on each of his beats, so it runs as the clock does. Run down, both hands fall to six.
  const fall = run ? (st === "dormant" || a.spent ? 1 : ease(t / 16)) : st === "rise" || st === "reveal" ? 1 - ease(t / (st === "rise" ? V.rise : V.reveal.glare)) : 0, turn = Math.PI * 2;
  p.time = [((a.beats ?? 0) * Math.PI / 6) % turn, 0.9 + ((a.beats ?? 0) * Math.PI / 72) % turn].map(v => mix(v, Math.PI, fall));
  p.bob = run ? 0 : Math.round(Math.sin(a.phi ?? 0) * 3) / 14 * 0.7;
  // The Hour Hand comes out of the dial, swings to the Vessel, and is shot; until it is back the dial has one hand.
  if (st === "handTell") {
    const want = Math.atan2(Math.cos(a.aim) * a.face, -Math.sin(a.aim)), r = ease(t / 12); p.bare = 1; p.aim = mix(0, want, r); p.reach = 7 + 17 * r; p.hot = t >= a.tell - Math.round(V.hand.lock * pace(a));
    p.near = to(REST, [8 + Math.sin(want) * 27, 56 + Math.cos(want) * 27], r); p.nod = -0.1 * r;   // and his own hand points with it
  } else if (st === "hand" || st === "handStuck") {
    const want = Math.atan2(Math.cos(a.aim) * a.face, -Math.sin(a.aim)); p.bare = 1;
    p.near = to([8 + Math.sin(want) * 27, 56 + Math.cos(want) * 27], REST, st === "hand" ? 0 : gather(a, lasts(a, V.hand.punish)));
  }
  const snap = v => v && v.map(Math.round), fine = v => Math.round(v * 40) / 40;
  p.hand = snap(p.hand); if (p.near) p.near = snap(p.near); p.shaft = Math.round(p.shaft); p.ang = fine(p.ang); p.nod = fine(p.nod); p.time = p.time.map(fine); if (p.aim !== undefined) { p.aim = fine(p.aim); p.reach = Math.round(p.reach); } p.bit = Math.round(p.bit * 7) / 7;
  return p;
}
// Turning about, he narrows and widens again: in the turn, and as the Key Sweep carries him round.
function squeeze(a) {
  const mid = a.state === "turn" ? V.turn / 2 : a.state === "sweep" ? V.sweep.active : null;
  if (mid === null) return 1;
  const d = Math.abs(a.timer - mid + 0.5); return d < 2 ? 0.55 : d < 4 ? 0.8 : 1;
}

// After the claim his colour is gone out of him.
const ashen = (col, gone) => { if (!gone) return col; const g = (col[0] * 0.4 + col[1] * 0.4 + col[2] * 0.2) * 0.7, w = 0.8 * gone; return [col[0] + (g - col[0]) * w, col[1] + (g * 0.97 - col[1]) * w, col[2] + (g * 1.08 - col[2]) * w]; };
const STRUCK = PALETTE.map((c, i) => (i > 1 ? FLASH : c));
export function drawObediah(rect, a, tick = 0) {
  if (!a.alive && !Number.isFinite(a.dying) && Math.floor(a.dying / 3) % 2) return;
  const gone = a.cold ? 1 : a.drained ?? 0, tones = a.flash > 0 ? STRUCK : gone ? PALETTE.map(c => c && ashen(c, gone)) : PALETTE;
  sculpt(obediahPose(a, tick));
  CLAY.emit(rect, a.x, a.face, ARENA.floor, tones, SHINE, 0.16, squeeze(a));
  // Asleep: slow z's of breath rising off the hood (pale, unmistakable).
  if (a.state === "sleep" || a.state === "dormant") for (let n = 0; n < 3; n++) {
    const t = (tick * 0.5 + n * 20) % 60, w = 4 + (t > 30 ? 1 : 0), e = 0.7 - t / 120, x = Math.round(a.x + a.face * (32 + t * 0.2 + n * 2)) - (a.face < 0 ? w : 0), y = ARENA.floor - Math.round(52 + t * 0.5);
    for (let k = 0; k < w; k++) rect(x + w - 1 - k, y + k, 1, 1, ZED, { z: 0.159, e });
    for (const q of [0, w - 1]) rect(x, y + q, w, 1, ZED, { z: 0.159, e });
  }
}

// The Counterweight is wound up clear behind the clock, px behind his middle.
const BACK = 40;
export function drawObediahEffects(rect, a, tick) {
  if (!a.alive && a.state !== "defeated") return;
  const F = ARENA.floor, W = V.weight;
  const flat = (x, y, w, h, col, e) => rect(Math.round(x), Math.round(y), w, h, col, { z: 0.15, e });
  const front = a.x + a.face * V.w / 2;
  // The Hour Hand: the lit line in the tell's last ticks, the hand itself shot out along it.
  if (a.state === "handTell" || a.state === "hand" || a.state === "handStuck") {
    const ox = a.x - a.face * 12, oy = F - V.frame + 8, c = Math.cos(a.aim), s = Math.sin(a.aim);
    const locked = a.state === "handTell" && a.timer >= a.tell - Math.round(V.hand.lock * pace(a));
    if (locked) for (let d = 10; d < 640; d += 6) { const x = ox + c * d, y = oy + s * d; if (y > F || x < ARENA.left || x > ARENA.right) break; flat(x, y, 2, 2, GLOW, 0.35 + 0.3 * ((d + a.timer * 4) % 30 < 6)); }
    if (a.state !== "handTell") {
      const len = a.handLen;
      for (let d = 0; d < len; d += 1) flat(ox + c * d - 2, oy + s * d - 2, 4, 4, d > len - 10 ? BRASS_LIT : BRASS, d > len - 10 ? 0.7 : 0.35);
      if (a.state === "handStuck") for (const k of [-4, 4]) flat(ox + c * len + k, oy + s * len - 2, 2, 2, SPARK, 0.6);
    }
  }
  // The Counterweight: wound high behind in the tell, over his head, on the floor, dragged home.
  let wx = null, wh = null;
  const at = weightAt(a);
  if (a.state === "weightTell") { const r = Math.min(1, a.timer / 20); wx = a.x - a.face * (20 + (BACK - 20) * r); wh = 30 + 66 * r; }
  else if (a.state === "weight" && a.timer < W.arc) { const k = a.timer / W.arc, ang = Math.PI * (1 - k), far = V.w / 2 + W.inner; wx = a.x + a.face * ((far - BACK) / 2 + Math.cos(ang) * (far + BACK) / 2); wh = W.size / 2 + (96 - W.size / 2) * (1 - k) + Math.sin(ang) * 30; }
  else if (at !== null) { wx = front + a.face * at; wh = W.size / 2; }
  if (wx !== null) {
    // Chain from his hand.
    const [cx, hh] = chainHand(a) ?? [12, 50], hx = a.x + a.face * cx, n = Math.ceil(Math.hypot(wx - hx, wh - hh) / 4);
    const taut = a.state === "slack" && a.timer >= W.slack - W.warn;
    for (let i = 1; i < n; i++) { const k = i / n; flat(hx + (wx - hx) * k, F - (hh + (wh - hh) * k) + (a.state === "slack" && !taut ? Math.sin(Math.PI * k) * 8 : 0), 2, 2, taut && Math.abs(i - ((a.timer * 2) % n)) < 2 ? GLOW : IRON_LIT, taut ? 0.6 : 0.2); }
    // The weight: a heavy bronze bell, 24 wide.
    for (let r = 0; r < W.size; r++) { const w = Math.round(8 + 16 * (r / W.size) ** 0.6); flat(wx - w / 2, F - wh - W.size / 2 + r, w, 1, r > W.size - 3 ? BRASS_LIT : BRASS, r > W.size - 3 ? 0.4 : 0.15); }
    flat(wx - 2, F - wh - W.size / 2 - 3, 5, 3, IRON_LIT, 0.3);
    if (a.state === "weight" && a.timer >= W.arc) {
      if (a.timer < W.arc + 3) for (const [dx, dy] of [[-16, -4], [16, -4], [-20, -10], [20, -10], [-10, -20], [10, -20]]) flat(wx + dx, F + dy, 3, 3, FLASH, 1.0);
      for (let d = W.inner; d < at - 12; d += 4) flat(front + a.face * d - 1, F - 1 - (d % 8 ? 0 : 1), 3, 1, SPARK, 0.8);
    }
    if (a.state === "drag" && a.timer % 2 === 0) flat(wx - a.face * 14, F - 2, 3, 2, SPARK, 0.8);
  }
  // The Counterweight's landing strip glints at its tell's end.
  if (a.state === "weightTell" && a.timer >= a.tell - 16) {
    const room = a.face > 0 ? ARENA.right - front : front - ARENA.left, far = Math.max(W.inner + 8, Math.min(W.far, room - W.size / 2)) + W.size / 2;
    for (let d = W.inner; d < far; d += 5) flat(front + a.face * d - 1, F - 1, 3, 1, SPARK, 0.45);
  }
  // The Key Sweep's arc: a pale band along the floor on its live ticks.
  if (a.state === "sweep" && a.timer <= V.sweep.active) {
    const reach = sweepReach(a);
    for (let d = 0; d < reach; d += 2) {
      const lift = Math.round(Math.sin(d / V.sweep.reach * Math.PI) * 8);
      flat(front + a.face * d - 1, F - 4 - lift, 2, 3, d > reach - 8 ? FLASH : STEEL_LIT, d > reach - 8 ? 1.0 : 0.7);
      if (d % 6 === 0) flat(front + a.face * d, F - 1, 2, 1, STEEL_LIT, 0.5);
    }
  }
}

// The lowered Great Pendulum, drawn in front of the play (after him and the Vessel) once it is a
// hazard: its bob, quivering while he holds it for the Stopped Hour, a second bob's afterimage
// trailing it as it is let go, and its low path lit faintly at the end of each swing.
export function drawObediahFront(rect, a, tick) {
  if (a.phase !== 2 || a.state === "defeated" || !a.alive) return;
  const z = { z: 0.12 }, b = bob(a);
  const quiver = a.state === "stoppedTell" ? (Math.floor(tick / 2) % 2 ? 1 : -1) : 0;
  const disc = (cx, cy, r, base, lit, dark, e) => { for (let y = -r; y <= r; y++) { const hw = Math.round(Math.sqrt(r * r - y * y)); rect(Math.round(cx) - hw, Math.round(cy) + y, hw * 2 + 1, 1, y < -r * 0.4 ? lit : y > r * 0.45 ? dark : base, { ...z, e: y < -r * 0.4 ? e : e * 0.3 }); } };
  if (a.state === "stopped") {
    const ghost = bob({ ...a, phi: Math.max(a.stopFrom, a.phi - 0.5), len: a.len, swing: a.swing, r: b.r });
    disc(ghost.x, ghost.y, b.r - 2, BRASS_DARK, BRASS_DARK, BRASS_DARK, 0.12);
  }
  // Its path, at the end of each swing: the span it will sweep low, marked on the floor.
  if (Math.abs(Math.sin(a.phi)) > 0.93 && a.state !== "lowering") {
    const reach = Math.sin(a.swing) * a.len;
    for (let x = ARENA.pivot.x - reach; x <= ARENA.pivot.x + reach; x += 8) {
      const ang = Math.asin((x - ARENA.pivot.x) / a.len), y = ARENA.pivot.y + Math.cos(ang) * a.len;
      if (y + b.r > ARENA.floor - 24) rect(Math.round(x), Math.round(y + b.r) - 1, 3, 1, GLOW, { ...z, e: 0.25 });
    }
  }
  disc(b.x + quiver, b.y, b.r, BRASS, BRASS_LIT, BRASS_DARK, a.state === "stoppedTell" ? 0.6 : 0.25);
  rect(Math.round(b.x) - 1 + quiver, Math.round(b.y) - b.r - 3, 3, 3, IRON_LIT, { ...z, e: 0.2 });
}

// The Great Pendulum's lights: a warm glint on its bob, brighter as it falls low in phase two.
export function obediahLights(a) {
  const out = [];
  if (!a.alive && a.state !== "defeated") return out;
  const b = bob(a);
  out.push({ x: b.x, y: b.y, radius: a.phase === 2 ? 60 : 36, color: [1.0, 0.82, 0.52], intensity: a.phase === 2 ? 0.9 : 0.4, shadow: false });
  out.push({ x: a.x, y: ARENA.floor - 60, radius: 70, color: [0.80, 0.78, 0.94], intensity: 0.5, shadow: false });
  if (a.state === "weightTell") out.push({ x: a.x - a.face * BACK, y: ARENA.floor - 96, radius: 30, color: [1.0, 0.86, 0.56], intensity: Math.min(1, a.timer / a.tell) * 1.2, shadow: false });
  if (a.state === "handTell") out.push({ x: a.x - a.face * 12, y: ARENA.floor - V.frame, radius: 26, color: [1.0, 0.86, 0.56], intensity: Math.min(1, a.timer / a.tell), shadow: false });
  if (a.state === "sleep") out.push({ x: a.x, y: ARENA.floor - 40, radius: 40, color: [0.70, 0.74, 1.0], intensity: 0.6, shadow: false });
  return out;
}
