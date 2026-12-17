// Obediah, drawn in code from his lock (refs/locked/obediah-turn.png, obediah-turn-a, with its notes;
// 4.7d). A stooped horologist in strict side profile: a slate hood over a shadowed face with a dull
// brass loupe and no lit eyes; a leather apron hung with tools over a slate robe; a plain dark-iron
// clock frame on his back with a bronze bob inside it and a long hour hand at its crest (no spiked
// ring); the great key held as a staff, bit down. About 84 px tall, 100 to the frame's top.
//
// drawObediah draws the figure in every pose; drawObediahEffects draws the Counterweight, the Hour
// Hand's line and the Key Sweep's arc; the Great Pendulum is drawn by the Dormitory (cloister-art.js).
import { ARENA, V, bob, pace, sweepReach, weightAt } from "./obediah.js";

const FLASH = [0.95, 0.93, 1.0];
const INK = [0.06, 0.05, 0.09], ROBE = [0.17, 0.16, 0.24], ROBE_LIT = [0.29, 0.27, 0.38], ROBE_DARK = [0.10, 0.09, 0.15];
const HOOD = [0.22, 0.20, 0.30], HOOD_LIT = [0.36, 0.33, 0.46], HOOD_RIM = [0.56, 0.54, 0.74];
const APRON = [0.32, 0.22, 0.14], APRON_LIT = [0.46, 0.33, 0.21], APRON_DARK = [0.20, 0.13, 0.08];
const BRASS = [0.66, 0.50, 0.24], BRASS_LIT = [0.92, 0.76, 0.42], BRASS_DARK = [0.34, 0.24, 0.10];
const IRON = [0.24, 0.23, 0.30], IRON_LIT = [0.46, 0.44, 0.56], IRON_DARK = [0.12, 0.11, 0.16];
const STEEL = [0.56, 0.56, 0.62], STEEL_LIT = [0.86, 0.88, 0.96], SKIN = [0.50, 0.46, 0.50], GLOW = [1.0, 0.86, 0.52], ZED = [0.78, 0.82, 1.0], SPARK = [1.0, 0.82, 0.48];

const ashen = (col, gone) => { if (!gone) return col; const g = (col[0] * 0.4 + col[1] * 0.4 + col[2] * 0.2) * 0.7, w = 0.8 * gone; return [col[0] + (g - col[0]) * w, col[1] + (g * 0.97 - col[1]) * w, col[2] + (g * 1.08 - col[2]) * w]; };
function pen(rect, a, flash) {
  const gone = a.cold ? 1 : a.drained ?? 0;
  const f = a.face, x = Math.round(a.x), F = ARENA.floor, c = col => (flash ? FLASH : ashen(col, gone));
  const px = (dx, h, w, col, mat, rows = 1) => { dx = Math.round(dx); h = Math.round(h); rect(f > 0 ? x + dx : x - dx - w + 1, F - h, w, rows, c(col), mat); };
  const line = (x0, h0, x1, h1, col, mat, w = 1) => {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(h1 - h0))));
    for (let i = 0; i <= n; i++) px(x0 + (x1 - x0) * i / n, h0 + (h1 - h0) * i / n, w, col, mat);
  };
  const disc = (cx, ch, r, col, mat) => { for (let y = -r; y <= r; y++) { const w = Math.round(Math.sqrt(r * r - y * y)); px(cx - w, ch + y, w * 2 + 1, col, mat); } };
  return { px, line, disc };
}

// How low he is: 0 standing, 1 on his knees (the wind, the stagger, the sleep, the fall, dormant).
function slump(a) {
  const st = a.state, t = a.timer;
  if (["wind", "kneel", "sleep", "defeated", "dormant"].includes(st)) return 1;
  if (st === "reveal") return t < V.reveal.lift ? 1 : Math.max(0, 1 - (t - V.reveal.lift) / 16);
  if (st === "rise") return Math.max(0, 1 - t / V.rise);
  return 0;
}

// The key's hand and angle for each pose: hand (dx, h) on the figure; ang is the shaft's direction
// from the hand (0 straight down, +pi/2 forward, pi straight up); the bow sits just past the hand.
function keyPose(a) {
  const st = a.state, t = a.timer;
  if (st === "sweepTell") { const r = Math.min(1, t / 14); return { hand: [14 - 18 * r, 44 + 26 * r], ang: 0.1 + 2.7 * r, glint: t > a.tell - 12 }; }
  if (st === "sweep") { const r = Math.min(1, t / 4); return { hand: [-4 + 24 * r, 70 - 46 * r], ang: 2.8 - 1.2 * r, glint: true }; }
  if (st === "stoppedTell" || st === "stopped") return { hand: [14, 60], ang: Math.PI * 0.8 };
  if (["wind", "lowering", "kneel", "sleep", "dormant", "defeated"].includes(st)) return { hand: [16, 46], ang: 0.05, planted: true };
  return { hand: [16, 44], ang: 0.08 };
}

export function drawObediah(rect, a, tick) {
  if (!a.alive && !Number.isFinite(a.dying) && Math.floor(a.dying / 3) % 2) return;
  const flash = a.flash > 0, P = pen(rect, a, flash);
  const st = a.state, s = slump(a);
  // Kneeling folds him down: every height is squashed towards the floor and leaned forward.
  const k = 1 - 0.46 * s, lean = h => Math.round(s * 10 * Math.max(0, h - 20) / 70);
  const px = (dx, h, w, col, mat, rows = 1) => P.px(dx + lean(h), Math.round(h * k), w, col, mat, Math.max(1, Math.round(rows * k)));
  const line = (x0, h0, x1, h1, col, mat, w = 1) => { const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(h1 - h0) * k))); for (let i = 0; i <= n; i++) px(x0 + (x1 - x0) * i / n, h0 + (h1 - h0) * i / n, w, col, mat); };
  const disc = (cx, ch, r, col, mat) => { for (let y = -r; y <= r; y++) { const w = Math.round(Math.sqrt(r * r - y * y)); P.px(cx - w + lean(ch), Math.round(ch * k) + y, w * 2 + 1, col, mat); } };
  const m = { z: 0.16 }, E = e => ({ z: 0.16, e }), back = { z: 0.17 }, BE = e => ({ z: 0.17, e });
  const walking = st === "ready" && a.stepLeft > 0, stride = walking ? (Math.floor(a.timer / 5) % 2 ? 1 : -1) : 0;

  // ---- The clock frame on his back: dark iron uprights, a plain crest with a short finial, the
  // bronze bob swinging in time inside it.
  const L = -17, R = -5, bot = 22, top = V.frame - 4;
  for (const x of [L, R]) { px(x, top, 2, IRON, back, top - bot); px(x + 1, top, 1, IRON_LIT, BE(0.3), top - bot); }
  px(L - 1, top + 2, R - L + 4, IRON_DARK, back, 3); px(L - 1, top + 2, R - L + 4, IRON_LIT, BE(0.18));
  px((L + R) / 2, top + 6, 2, IRON_LIT, BE(0.18), 4);
  px(L - 1, bot + 1, R - L + 4, IRON_DARK, back, 3);
  for (const h of [top - 18, bot + 22]) px(L + 1, h, R - L - 1, IRON_DARK, back);
  const sw = st === "sleep" || st === "defeated" ? 0 : Math.sin(a.phi ?? 0) * 0.1, pv = [(L + R) / 2 + 1, top - 2], bl = 46;
  const bx = pv[0] + Math.sin(sw) * bl, bh = pv[1] - Math.cos(sw) * bl;
  line(pv[0], pv[1], bx, bh + 4, BRASS_DARK, back);
  disc(bx, bh, 4, BRASS, BE(0.18)); P.px(Math.round(bx) - 2 + lean(bh), Math.round(bh * k) + 2, 3, BRASS_LIT, BE(0.4));
  // The hour hand at the crest: idle it stands up; in its tell it swings round to the aim.
  if (!["hand", "handStuck"].includes(st)) {
    const aiming = st === "handTell", hp = [(L + R) / 2 + 1, top + 1];
    const ang = aiming ? a.aim : -Math.PI / 2 - 0.2, len = aiming ? 22 : 16;
    line(hp[0], hp[1], hp[0] + Math.cos(ang) * a.face * len, hp[1] - Math.sin(ang) * len, aiming ? BRASS_LIT : BRASS, BE(aiming ? 0.6 : 0.2), 2);
    disc(hp[0], hp[1], 2, BRASS_DARK, back);
  }

  // ---- Feet and the robe, slate, long and full; the hem drags.
  for (const [fx, d] of [[-8, stride], [2, -stride]]) { px(fx + d * 2, 3, 8, INK, m, 3); }
  const shoulder = 64, neckLean = 11;
  for (let h = 3; h <= shoulder; h++) {
    const u = (h - 3) / (shoulder - 3), bow = Math.round(neckLean * u * u);
    const x0 = Math.round(-13 + 3 * u) + bow, x1 = Math.round(11 + 1 * u) + bow + (h < 12 ? 1 : 0);
    px(x0, h, x1 - x0, ROBE, m);
    px(x0, h, 2, ROBE_DARK, m);                                     // the back, away from the light
    px(x1 - 2, h, 2, ROBE_LIT, E(0.06));                            // the front, catching the window
    if (h % 9 === 0 && h < 50) px(x0 + 5, h, 1, ROBE_DARK, m, 6);   // folds
  }
  px(-13, 4, 25, ROBE_DARK, m, 2);
  // The apron: leather down the front from the chest to the shins, tools on its belt.
  for (let h = 12; h <= 60; h++) {
    const u = (h - 3) / (shoulder - 3), bow = Math.round(neckLean * u * u);
    const x0 = -1 + bow, x1 = 11 + bow + (h < 20 ? 1 : 0);
    px(x0, h, x1 - x0, APRON, m);
    px(x1 - 1, h, 1, APRON_LIT, E(0.08));
    if (h % 11 === 3) px(x0 + 3, h, 1, APRON_DARK, m, 8);
  }
  const belt = 40, bb = Math.round(neckLean * ((belt - 3) / 63) ** 2);
  px(-13 + bb, belt, 25, APRON_DARK, m, 2); px(8 + bb, belt, 3, BRASS, E(0.25), 2);
  for (const [tx, len, col] of [[1, 10, STEEL], [4, 14, STEEL], [7, 8, BRASS]]) {
    px(tx + bb, belt - 2, 1, col, E(0.25), len); px(tx + bb - 1, belt - 2 - len + 2, 3, col, E(0.3), 2);
  }
  px(1 + bb, 54, 6, APRON_DARK, m, 5); px(2 + bb, 52, 2, BRASS_DARK, E(0.03));    // the bib pocket, a dull gauge
  line(-10 + neckLean, 64, -4, 50, APRON_DARK, m, 2);                       // the frame's strap

  // ---- The hood in profile: rounded over the crown, a point falling down his back, the face a
  // black hollow with the dull brass loupe at its rim.
  const hx = neckLean + 1, hb = shoulder - 2;
  for (let r = 0; r <= 20; r++) {
    const h = hb + r, u = r / 20;
    const x0 = Math.round(hx - 11 + 4 * u * u), x1 = Math.round(hx + 8 - (u > 0.6 ? (u - 0.6) * 20 : 0) + (u < 0.2 ? 2 : 0));
    if (x1 > x0) { px(x0, h, x1 - x0, r > 15 ? HOOD_LIT : HOOD, E(r > 15 ? 0.1 : 0.03)); px(x1 - 1, h, 1, HOOD_LIT, E(0.1)); }
  }
  for (let r = 0; r < 8; r++) px(hx - 12 - Math.round(r * 0.3), hb + 12 - r, 3, HOOD, m);  // the point, down the back
  px(hx + 2, hb + 4, 7, INK, m, 11);                                        // the hollow
  px(hx + 8, hb + 4, 2, HOOD, m, 11);                                       // the hood's front edge
  // The loupe: a dull brass ring, its glass dark (no light in it), set at the hollow's front.
  disc(hx + 8, hb + 10, 3, BRASS_DARK, E(0.05)); disc(hx + 8, hb + 10, 1, IRON_DARK, m);
  P.px(hx + 6 + lean(hb + 12), Math.round((hb + 12) * k), 2, BRASS, E(0.08));
  // A cool rim of window light along the hood's crown and back, so its shape holds off the wall.
  for (let r = 0; r <= 20; r += 1) { const u = r / 20; px(Math.round(hx - 11 + 4 * u * u), hb + r, 1, HOOD_RIM, E(0.22)); }
  px(hx - 7, hb + 20, 12, HOOD_RIM, E(0.22));
  // Asleep: his head sunk on the key, and slow z's of breath rising off the hood (pale, unmistakable).
  if (st === "sleep" || st === "dormant") for (let n = 0; n < 3; n++) {
    const t = ((tick ?? 0) * 0.5 + n * 20) % 60, zx = hx + 10 + t * 0.2 + n * 2, zh = Math.round(hb * k) + 10 + t * 0.5, sz = 3 + (t > 30 ? 1 : 0);
    P.px(zx, zh, sz, ZED, E(0.7 - t / 120)); P.px(zx + Math.floor(sz / 2), zh - Math.floor(sz / 2), 1, ZED, E(0.6)); P.px(zx, zh - sz + 1, sz, ZED, E(0.7 - t / 120));
  }

  // ---- The arm and the great key: steel shaft, a ring bow at the hand, a toothed brass bit.
  const kp = keyPose(a), [hxp, hhp] = kp.hand;
  line(neckLean + 2, shoulder - 4, hxp, hhp, ROBE_LIT, E(0.04), 3);
  const dx = Math.sin(kp.ang), dh = -Math.cos(kp.ang), shaft = kp.planted ? Math.max(8, hhp * k - 2) / k : st === "sweep" ? 52 : 42;
  line(hxp - dx * 7, hhp - dh * 7, hxp + dx * shaft, hhp + dh * shaft, st === "sweep" ? STEEL_LIT : STEEL, E(kp.glint ? 0.6 : 0.2), st === "sweep" ? 3 : 2);
  disc(Math.round(hxp - dx * 9), hhp - dh * 9, 4, BRASS, E(0.3)); disc(Math.round(hxp - dx * 9), hhp - dh * 9, 2, INK, m);
  const tx = hxp + dx * shaft, th = hhp + dh * shaft, nx = dh, nh = -dx;              // the bit, off the shaft's side
  for (const off of [0, 3, 6]) line(tx - dx * off, th - dh * off, tx - dx * off + nx * 5, th - dh * off + nh * 5, BRASS, E(kp.glint ? 0.8 : 0.3), 2);
  if (kp.glint) px(Math.round(tx), th, 2, GLOW, E(1.0), 2);
  disc(hxp, hhp, 2, SKIN, E(0.08));
  // Winding: his free hand turns a crank at his chest, a brass key-glint going round.
  if (st === "wind") {
    const t = a.timer * 0.4, cx = neckLean + 6, ch = 44;
    line(neckLean, shoulder - 6, cx + Math.cos(t) * 4, ch + Math.sin(t) * 4, ROBE_LIT, E(0.05), 2);
    disc(cx, ch, 3, BRASS_DARK, E(0.1)); disc(cx, ch, 1, BRASS, E(0.2)); px(Math.round(cx + Math.cos(t) * 5), ch + Math.round(Math.sin(t) * 5), 3, BRASS_LIT, E(0.35), 3);
  }
}

// The Hour Hand's aim in world space (radians, y down), for drawing.
function worldAngle(a) { return a.aim ?? Math.PI; }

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
  if (a.state === "weightTell") { const r = Math.min(1, a.timer / 20); wx = a.x - a.face * (14 + 10 * r); wh = 30 + 70 * r; }
  else if (a.state === "weight" && a.timer < W.arc) { const k = a.timer / W.arc, ang = Math.PI * (1 - k), far = V.w / 2 + W.inner; wx = a.x + a.face * ((far - 24) / 2 + Math.cos(ang) * (far + 24) / 2); wh = W.size / 2 + (100 - W.size / 2) * (1 - k) + Math.sin(ang) * 30; }
  else if (at !== null) { wx = front + a.face * at; wh = W.size / 2; }
  if (wx !== null) {
    // Chain from his hand.
    const hx = a.x + a.face * 12, hh = 50, n = Math.ceil(Math.hypot(wx - hx, wh - hh) / 4);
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
  if (a.state === "weightTell") out.push({ x: a.x - a.face * 24, y: ARENA.floor - 100, radius: 30, color: [1.0, 0.86, 0.56], intensity: Math.min(1, a.timer / a.tell) * 1.2, shadow: false });
  if (a.state === "handTell") out.push({ x: a.x - a.face * 12, y: ARENA.floor - V.frame, radius: 26, color: [1.0, 0.86, 0.56], intensity: Math.min(1, a.timer / a.tell), shadow: false });
  if (a.state === "sleep") out.push({ x: a.x, y: ARENA.floor - 40, radius: 40, color: [0.70, 0.74, 1.0], intensity: 0.6, shadow: false });
  return out;
}
