// The Vessel, drawn by code every frame from a few spring-driven points, after the methods measured
// in docs/reference/emberwick.md. The design stays the owner's simplified concept
// (refs/owner-concepts/vessel-simplified.png): a grey-violet hood over a black void with one
// glowing eye, a spiked halo floating behind the head, a short cape and two stick legs, about
// 16 px tall on the 8×16 body. The hood point and the cape hem trail every motion; each leg is two
// bones; a sculpt pass lights the hood brow and shades the trailing edges; a black outline wraps
// the body. Local space faces right: x grows forward, y grows down, feet rest on y = 0.
import { WEAPONS, primaryShape } from "./armory.js";
import { shadowCells, spearCells } from "./envy-art.js";
import { BLADE, SCYTHE, THORNS, bladeCells } from "./lust-art.js";
import { GLUT, GLUT_DEEP, GLUT_HOT, lampreyCells } from "./gluttony-art.js";

export const VESSEL_PALETTE = {
  k: [0.035, 0.03, 0.05],   // outline
  v: [0.02, 0.016, 0.035],  // face void
  H: [0.34, 0.31, 0.40], h: [0.25, 0.23, 0.30], m: [0.17, 0.155, 0.21], // hood light, mid, shade
  c: [0.33, 0.31, 0.39], n: [0.25, 0.23, 0.30], N: [0.17, 0.155, 0.21],  // cape light, mid, shade
  b: [0.13, 0.12, 0.17],    // sleeve and legs
  E: [0.82, 0.72, 0.98],    // the eye
  x: [0.50, 0.40, 0.70], X: [0.62, 0.53, 0.82], // halo and its crown: always dimmer than the eye
  z: [0.22, 0.19, 0.30],    // stripped halo: an ash-dark broken ring
};
// Light-carrying keys glow in lit rooms. The hood and cape carry a faint emissive floor so they
// never crush into the void.
const MATERIAL = { E: { e: 1 }, x: { e: 0.45 }, X: { e: 0.6 }, H: { e: 0.32 }, h: { e: 0.22 }, m: { e: 0.12 }, c: { e: 0.24 }, n: { e: 0.16 }, N: { e: 0.08 } };
const GLOW = new Set(["x", "X", "z"]);

// ---- Pose targets ----
// Body space before lean and squash. tip: the hood point relative to the hood centre. hem: front,
// middle and back cape corners as offsets from the resting hem. arm: sleeve angle (0 forward,
// negative up) or null when tucked under the cape. legs: a foot placement mode. ground: both feet
// rest on the floor line.
const REST = {
  lean: 0, squash: 1, drop: 0, flare: 0, arm: null, legs: "stand", ground: true,
  tip: [-5.5, -3], hem: [[0, 0], [0, 0], [0, 0]],
};
export const POSES = Object.fromEntries(Object.entries({
  idle: {},
  // Leaning poses aim the point down-back in body space so it still trails backward once turned.
  run: { lean: 0.22, tip: [-6, -1], hem: [[-1, -1.5], [-1, -0.5], [-2, 0]], legs: "run", ground: false },
  skid: { lean: -0.3, tip: [-4.5, -4], hem: [[1.5, 0], [0.5, 0], [1, 0]], legs: "brace" },
  rise: { lean: 0.15, squash: 1.08, tip: [-5, 1], hem: [[0, 0.5], [0, 1], [-1, 1]], legs: "tuck", ground: false },
  apex: { tip: [-5.5, -4], hem: [[0.5, -1], [0, -0.5], [-1, -1]], flare: 1, legs: "split", ground: false },
  fall: { tip: [-5.5, -2], hem: [[0, 0], [0, 0], [-0.5, -0.5]], flare: 1, legs: "dangle", ground: false },
  land: { squash: 0.8, drop: 1, tip: [-5.5, -2], flare: 1, legs: "crouch" },
  dashStart: { lean: -0.3, squash: 0.82, drop: 1, tip: [-4.5, -4], legs: "crouch" },
  dash: { lean: 0.35, squash: 0.92, tip: [-2.5, 5], hem: [[-2, 1], [-2.5, 1], [-2.5, 0.5]], legs: "trail", ground: false },
  windup: { lean: -0.55, squash: 0.9, drop: 1, tip: [-6, -1], hem: [[1.5, 0], [1, 0], [1, -0.5]], legs: "brace" },
  strike: { lean: 0.42, drop: 2, tip: [-5.5, 0.5], hem: [[0.5, -0.5], [-0.5, 0], [-1.5, -0.5]], legs: "lunge" },
  upstrike: { lean: -0.12, squash: 1.06, tip: [-5, -2.5], legs: "stand" },
  air: { lean: 0.3, tip: [-5.5, 0.5], flare: 1, legs: "split", ground: false },
  pogo: { squash: 0.95, arm: 1.5, tip: [-4.5, -4.5], hem: [[0, -1], [0, -1], [0, -1.5]], legs: "tuck", ground: false },
  cast: { lean: 0.06, arm: -0.45, flare: 1, legs: "brace" },
  focus: { lean: -0.06, drop: 1, squash: 0.92, tip: [-5, -2.5], flare: 1, legs: "crouch" },
  // Hung in the air: the head bowed, the legs drawn up, the cape lifted all round.
  focusAir: { lean: 0.1, squash: 0.94, tip: [-4.5, -4], hem: [[1, -1.5], [0, -1], [-1.5, -1.5]], flare: 1, legs: "tuck", ground: false },
  // Wall cling: the back to the wall, braced legs, the cape pushed up by the slide.
  cling: { lean: -0.2, squash: 0.94, tip: [-4, -5], hem: [[0.5, -1.5], [0, -1.5], [-0.5, -2]], flare: 1, legs: "brace", ground: false },
  // On a ladder, seen from behind: hand over hand, the hood point hanging down the back (2026-12-22).
  climb: { back: true, tip: [-1.2, 4.4], hem: [[-0.9, -0.6], [-0.5, 0.4], [0.9, -0.6]], legs: "climb", ground: false },
  stagger: { lean: -0.45, squash: 0.9, tip: [-3.5, -4], hem: [[1.5, -1], [1, 0], [1.5, 0]], legs: "brace" },
}).map(([id, pose]) => [id, { ...REST, ...pose }]));

// Body landmarks (body space, facing right).
const HIP = [0, -4];
const NECK = [0.3, -9.6];
const HOOD = [0.8, -12.3];      // hood centre
const HOOD_R = 4.1;
const HEM = [[4.8, -2.4], [0.5, -2.9], [-5.2, -2.6]];
const BONE = 2.4;               // thigh and shin
export const RUN_CYCLE = 20;    // px of travel per full stride (two steps)

// How far a hand or boot has dropped behind the climbing body, 0 to 1: steadily while it holds, then quickly back up.
const reach = (phase, offset) => { const u = ((phase / (2 * Math.PI) + offset) % 1 + 1) % 1; return u < 0.6 ? u / 0.6 : 0.5 + 0.5 * Math.cos((u - 0.6) / 0.4 * Math.PI); };

// Feet for a leg mode, body space. Running feet plant and sweep back, then lift forward.
function feet(mode, phase) {
  if (mode === "run") return [0, 0.5].map(offset => {
    const u = ((phase / (2 * Math.PI) + offset) % 1 + 1) % 1;
    if (u < 0.5) return [3 - 12 * u, 0];
    const s = (u - 0.5) * 2;
    return [-3 + 6 * s, -2 * Math.sin(Math.PI * s)];
  });
  // Up a ladder: each boot stays on its rung while the body goes up past it, then steps to the next.
  if (mode === "climb") return [0.5, 0].map((offset, i) => [i ? 2 : -2, -5 + reach(phase, offset) * 5]);
  return {
    stand: [[-1.5, 0], [1.5, 0]], brace: [[-2.5, 0], [2, 0]], lunge: [[-3.5, 0], [3, 0]],
    crouch: [[-2.5, 0], [2.5, 0]], tuck: [[-1, -2.5], [1.5, -2]], split: [[-2.5, -1], [2.5, -1.5]],
    dangle: [[-2.2, -0.5], [2.2, -0.5]], trail: [[-4, -2], [-2, -1.5]],
  }[mode];
}

// ---- Springs ----
// One damped spring per value, stepped once per 60 Hz tick: f is its frequency in Hz, z its damping.
const DT = 1 / 60;
function spring(s, target, f, z) {
  const w = 2 * Math.PI * f;
  s.v += (w * w * (target - s.x) - 2 * z * w * s.v) * DT;
  s.x += s.v * DT;
}
const settled = x => ({ x, v: 0 });
const LOOK_AMOUNT = { side: 1, sideBack: 0.55, front: 0, backFwd: -0.55, back: -1 };

// Everything the raster needs, with every spring at rest on the pose.
function stateFor(pose) {
  const p = POSES[pose.id] ?? POSES.idle;
  const hem = HEM.map(([x, y], i) => [
    x + p.hem[i][0] + [1, 0, -1][i] * p.flare,
    y + p.hem[i][1] + (i === 1 ? 0.5 * p.flare : 0),
  ]);
  return {
    pose, p, lean: p.lean, squash: p.squash, drop: p.drop, arm: p.arm, tip: [...p.tip], hem,
    look: LOOK_AMOUNT[pose.look] ?? 1, bob: 0, phase: pose.phase ?? 0,
  };
}

// The live rig: springs chase the pose targets once per tick; the cape hem lags in world space.
export class VesselRig {
  constructor() { this.tick = null; }

  #snap(player, facing, pose) {
    const s = stateFor(pose);
    this.lean = settled(s.lean); this.squash = settled(s.squash); this.drop = settled(s.drop);
    this.arm = settled(s.arm ?? 0); this.look = settled(s.look); this.bob = settled(0);
    this.tipX = settled(s.tip[0]); this.tipY = settled(s.tip[1]);
    this.hem = s.hem.map(([hx, hy]) => ({ x: settled(player.x + facing * hx), y: settled(player.feet + hy) }));
  }

  // Advance the springs to `tick` (at most 8 ticks of catch-up) and return the tick's pose.
  sync(player, tick) {
    if (this.tick === tick) return this.pose;
    const pose = vesselPose(player, tick);
    const facing = player.action?.face ?? player.b.facing;
    const jumped = this.tick === null || tick < this.tick || Math.hypot(player.x - this.x, player.feet - this.feet) > 24;
    if (jumped) this.#snap(player, facing, pose);
    const steps = jumped ? 1 : Math.min(8, tick - this.tick);
    for (let i = 0; i < steps; i++) this.#step(player, facing, pose, tick - steps + 1 + i);
    Object.assign(this, { tick, pose, x: player.x, feet: player.feet });
    return pose;
  }

  #step(player, facing, pose, tick) {
    const t = stateFor(pose);
    spring(this.lean, t.lean, 5, 0.55);
    spring(this.squash, t.squash, 7, 0.35);
    spring(this.drop, t.drop, 8, 0.7);
    this.armOut = t.arm !== null;
    if (this.armOut) spring(this.arm, t.arm, 9, 0.6);
    spring(this.look, t.look, 6, 1);
    // The hood point is the slowest part; standing still it drifts so it never sits dead.
    const drift = pose.id === "idle" ? Math.sin(tick / 70) * 0.8 : 0;
    spring(this.tipX, t.tip[0] + drift, 3.2, 0.42);
    spring(this.tipY, t.tip[1] + drift * 0.4, 3.2, 0.42);
    spring(this.bob, pose.id === "idle" ? Math.sin(tick / 30) * 0.6 : 0, 2.5, 0.6);
    // Hem corners chase world-space targets: front fastest, back slowest. Sideways they may trail
    // 4 px; vertically only 1, so a jump flutters the hem without stretching the cape into a tube.
    [4.5, 3.6, 2.8].forEach((f, i) => {
      const tx = player.x + facing * t.hem[i][0], ty = player.feet + t.hem[i][1], h = this.hem[i];
      spring(h.x, tx, f, 0.5);
      spring(h.y, ty, f + 3, 0.55);
      h.x.x = tx + Math.max(-4, Math.min(4, h.x.x - tx));
      h.y.x = ty + Math.max(-1, Math.min(1, h.y.x - ty));
    });
  }

  draw(rect, player, facing, fit, tint = null) {
    const p = POSES[this.pose.id] ?? POSES.idle;
    paint(rect, player.x, player.feet, facing, {
      pose: this.pose, p, lean: this.lean.x, squash: this.squash.x, drop: this.drop.x,
      arm: this.armOut ? this.arm.x : null, tip: [this.tipX.x, this.tipY.x], look: this.look.x, bob: this.bob.x,
      hem: this.hem.map(h => [(h.x.x - player.x) * facing, h.y.x - player.feet]), phase: this.pose.phase ?? 0,
    }, fit, tint);
  }
}

// ---- Raster ----
const GW = 48, GH = 40, GX = 24, GY = 32; // key grid and the cell holding the feet centre

// Visit the cells whose centres fall inside a polygon or an ellipse.
export function polygon(pts, visit) {
  const ys = pts.map(p => p[1]);
  for (let y = Math.floor(Math.min(...ys)); y <= Math.ceil(Math.max(...ys)); y++) {
    const cy = y + 0.5, xs = [];
    for (let i = 0; i < pts.length; i++) {
      const [ax, ay] = pts[i], [bx, by] = pts[(i + 1) % pts.length];
      if ((ay <= cy) !== (by <= cy)) xs.push(ax + (cy - ay) / (by - ay) * (bx - ax));
    }
    xs.sort((a, b) => a - b);
    for (let i = 0; i + 1 < xs.length; i += 2)
      for (let x = Math.ceil(xs[i] - 0.5); x + 0.5 <= xs[i + 1]; x++) visit(x, y);
  }
}
export function ellipse([cx, cy], rx, ry, visit) {
  for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++)
    for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++)
      if (((x + 0.5 - cx) / rx) ** 2 + ((y + 0.5 - cy) / ry) ** 2 <= 1) visit(x, y);
}
export function segment([ax, ay], [bx, by], visit) {
  const n = Math.max(1, Math.ceil(Math.max(Math.abs(bx - ax), Math.abs(by - ay))));
  for (let i = 0; i <= n; i++) visit(Math.floor(ax + (bx - ax) * i / n), Math.floor(ay + (by - ay) * i / n));
}

function raster(s, fit) {
  const grid = new Array(GW * GH).fill(null);
  const at = (x, y) => (x + GX < 0 || x + GX >= GW || y + GY < 0 || y + GY >= GH) ? -1 : (y + GY) * GW + x + GX;
  const set = (x, y, key) => { const i = at(x, y); if (i >= 0) grid[i] = key; return i; };
  const body = new Set(), hood = new Set(), cape = new Set();
  const part = (key, ...sets) => (x, y) => { const i = set(x, y, key); if (i >= 0) { body.add(i); for (const s of sets) s.add(i); } };

  // Body space → raster space: lean turns the upper body about the hips; squash scales about the
  // feet and keeps the area.
  const sq = s.squash, wide = 1 / Math.sqrt(sq), cos = Math.cos(s.lean), sin = Math.sin(s.lean);
  const upper = ([x, y]) => {
    const rx = x - HIP[0], ry = y - HIP[1];
    return [(HIP[0] + rx * cos - ry * sin) * wide, (HIP[1] + rx * sin + ry * cos + s.drop) * sq];
  };
  const lower = ([x, y]) => [x * wide, y * sq];
  const C = upper([s.p.back ? 0 : HOOD[0], HOOD[1] - s.bob * 0.5]);
  const hip = lower([HIP[0], HIP[1] + s.drop]);

  // 1. Halo: a floating spiked ring behind the head. Stripped of every Relic, it dims and breaks.
  const stripped = !fit.wings && !fit.aegis && !fit.lantern;
  // As in the owner concept: an upper half-ring wider than the hood, its ends level with the brow
  // and clear of the hood, with seven evenly spread rays (the top one longest).
  const halo = [C[0] - 0.2, C[1] - 2.5 + s.bob], R = 6.5, from = Math.PI, to = 2 * Math.PI, top = 1.5 * Math.PI;
  for (let y = -10; y <= 4; y++) for (let x = -10; x <= 10; x++) {
    const px = Math.round(halo[0]) + x, py = Math.round(halo[1]) + y;
    const dx = px + 0.5 - halo[0], dy = py + 0.5 - halo[1], d = Math.hypot(dx, dy);
    const a = (Math.atan2(dy, dx) + 2 * Math.PI) % (2 * Math.PI);
    if (a < from || a > to || d < R - 0.5 || d > R + 0.5) continue;
    if (stripped && ((a > 3.75 && a < 4.0) || (a > 5.3 && a < 5.55))) continue;
    set(px, py, stripped ? "z" : Math.abs(a - top) < 0.45 ? "X" : "x");
  }
  [[top, 3], [top - 0.55, 2], [top + 0.55, 2], [top - 1.1, 2], [top + 1.1, 2], [from + 0.24, 2], [to - 0.24, 2]].forEach(([a, length], i) => {
    if (stripped && (i === 2 || i === 3 || i === 6)) return;
    for (let r = R + 1; r <= R + length; r += 1)
      set(Math.floor(halo[0] + Math.cos(a) * r), Math.floor(halo[1] + Math.sin(a) * r), stripped ? "z" : i === 0 ? "X" : "x");
  });
  const haloCells = new Set(grid.flatMap((k, i) => k ? [i] : []));

  // 2. Legs: two bones each, knees bending forward, toes forward.
  const leg = part("b");
  feet(s.p.legs, s.phase).forEach(([fx, fy], i) => {
    const h = [hip[0] + (i ? 0.8 : -0.8), hip[1]];
    const f = lower([fx, Math.min(fy, -0.5)]);
    const ang = Math.atan2(f[1] - h[1], f[0] - h[0]);
    const d = Math.min(Math.hypot(f[0] - h[0], f[1] - h[1]), 2 * BONE * sq - 0.01);
    const end = [h[0] + Math.cos(ang) * d, h[1] + Math.sin(ang) * d];
    const bend = Math.sqrt(Math.max(0, (BONE * sq) ** 2 - (d / 2) ** 2));
    // A wide stance can fold the back knee below the floor; keep it above the floor line.
    const knee = [(h[0] + end[0]) / 2 + Math.sin(ang) * bend, Math.min(-0.5, (h[1] + end[1]) / 2 - Math.cos(ang) * bend)];
    segment(h, knee, leg); segment(knee, end, leg);
    leg(Math.floor(end[0]) + 1, Math.floor(end[1]));
  });

  // 3. Cape: from the shoulders to the three lagging hem corners.
  const hem = s.hem.map(([x, y]) => [x * wide, y]);
  polygon([upper([NECK[0] + 2, NECK[1] + 0.4]), upper([NECK[0] + 3, NECK[1] + 3.5]), ...hem, upper([NECK[0] - 3.9, NECK[1] + 4]), upper([NECK[0] - 2.4, NECK[1] + 0.6])], part("n", cape));

  // 4. Hood: a round cowl with its point trailing behind.
  const cowl = part("h", hood);
  ellipse(C, HOOD_R * wide, HOOD_R * sq, cowl);
  // From behind, the point falls down the middle of the back, swaying to the side of the lower hand.
  if (s.p.back) {
    const sway = Math.sin(s.phase) * 1.2, end = [C[0] + s.tip[0] + 1.2 + sway, C[1] + s.tip[1] + 3.2];
    polygon([[C[0] - 2.6, C[1] + 2.4], [C[0] + 2.6, C[1] + 2.4], end], cowl); cowl(Math.floor(end[0]), Math.floor(end[1]));
  }
  const base1 = upper([HOOD[0] - 0.4, HOOD[1] - 4.1]), base2 = upper([HOOD[0] - 3.9, HOOD[1] - 0.2]);
  const tip = upper([HOOD[0] + s.tip[0], HOOD[1] + s.tip[1]]);
  if (!s.p.back) polygon([base1, [(base1[0] + tip[0]) / 2 - 0.2, (base1[1] + tip[1]) / 2 - 1.1], tip, [(base2[0] + tip[0]) / 2 + 0.9, (base2[1] + tip[1]) / 2 + 0.6], base2], cowl);
  if (!s.p.back) cowl(Math.floor(tip[0]), Math.floor(tip[1]));

  // 5. Void and eye. The void opens where the Vessel looks; looking back it slides to the rear edge.
  // From behind there is no face to see.
  const voidC = [C[0] + 1.7 * s.look * wide, C[1] + 1.1 * sq];
  if (!s.p.back) ellipse(voidC, 2.3 * wide, 2.5 * sq, (x, y) => { if (hood.has(at(x, y))) set(x, y, "v"); });
  const ex = Math.round(voidC[0] + 0.6 * s.look - 1), ey = Math.round(voidC[1] - 1.3);
  if (s.p.back) { /* no eye */ }
  else if (s.pose.blink) { set(ex, ey + 1, "x"); set(ex + 1, ey + 1, "x"); }
  else for (const [dx, dy] of [[0, 0], [1, 0], [0, 1], [1, 1]]) set(ex + dx, ey + dy, "E");

  // 6. Sleeve: a short dark stroke from the front shoulder when an arm is out.
  if (s.arm !== null) {
    const from = upper([NECK[0] + 1.6, NECK[1] + 1.6]);
    segment(from, [from[0] + Math.cos(s.arm) * 4, from[1] + Math.sin(s.arm) * 4], (x, y) => {
      const i = at(x, y);
      if (i >= 0 && grid[i] !== "v" && grid[i] !== "E") part("b")(x, y);
    });
  }

  // Both arms on the ladder, over the cape and the hood's edge, a pale hand on each rail.
  if (s.p.back) for (const [side, offset] of [[-1, 0], [1, 0.5]]) {
    const shoulder = upper([side * 2.6, NECK[1] + 1.8]), hand = [side * 5, -17 + reach(s.phase, offset) * 6.5], elbow = [side * 5.4, (shoulder[1] + hand[1]) / 2 + 1.5];
    segment(shoulder, elbow, part("N")); segment(elbow, hand, part("N")); part("H")(Math.floor(hand[0]), Math.floor(hand[1]));
  }

  // 7. Sculpt: the brow catches the key light; lower and trailing edges fall into shade.
  const shade = [];
  for (const i of body) {
    const x = i % GW - GX, y = Math.floor(i / GW) - GY;
    if (grid[i] === "h") {
      const open = (dx, dy) => !hood.has(at(x + dx, y + dy));
      if (open(0, -1) && x >= C[0] - 1.5) shade.push([i, "H"]);
      else if (open(0, 1) || (open(-1, 0) && x < C[0] - 1)) shade.push([i, "m"]);
    } else if (grid[i] === "n") {
      const open = (dx, dy) => !cape.has(at(x + dx, y + dy));
      if (open(0, 1) || x < hip[0] - 2.5) shade.push([i, "N"]);
      else if (open(0, -1) || (open(1, 0) && x > 0)) shade.push([i, "c"]);
    }
  }
  for (const [i, key] of shade) grid[i] = key;

  // From behind, a seam of shade down each side of the hanging point lifts it off the cape.
  if (s.p.back) for (const side of [-1, 1]) segment([C[0] + side * 2.8, C[1] + 2.6], [C[0] + s.tip[0] + 1.2 + Math.sin(s.phase) * 1.2 + side * 0.6, C[1] + s.tip[1] + 3.4], (x, y) => { const i = at(x, y); if (body.has(i)) grid[i] = "b"; });

  // 8. Outline: empty cells (or halo cells) touching the body turn black, above the floor line.
  const ring = [];
  for (const i of body) {
    const x = i % GW, y = Math.floor(i / GW);
    for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
      const nx = x + dx, ny = y + dy, j = ny * GW + nx;
      if (nx >= 0 && nx < GW && ny >= 0 && ny < GY && !body.has(j) && (!grid[j] || haloCells.has(j))) ring.push(j);
    }
  }
  for (const j of ring) grid[j] = "k";
  return grid;
}

function paint(rect, x, feet, facing, state, fit, tint) {
  const grid = raster(state, fit);
  const ox = Math.round(x), oy = Math.round(feet);
  for (let row = 0; row < GH; row++) {
    let run = null;
    for (let col = 0; col <= GW; col++) {
      let key = col < GW ? grid[row * GW + col] : null;
      if (tint && GLOW.has(key)) key = null;
      if (run && key === run.key) continue;
      if (run) {
        const left = facing > 0 ? ox + run.start - GX : ox - (col - GX);
        rect(left, oy + row - GY, col - run.start, 1, tint ?? VESSEL_PALETTE[run.key], tint ? undefined : MATERIAL[run.key]);
      }
      run = key ? { key, start: col } : null;
    }
  }
}

// Draw a pose with every spring at rest: the rig sheet, the verifier and dash afterimages.
export function drawVessel(rect, x, feet, facing, pose, fit, tint = null) {
  paint(rect, x, feet, facing, stateFor(pose), fit, tint);
}

// ---- Effects: crescent slash, casting sparkles, dash streaks and the focus aura ----

const FX = {
  edge: [0.80, 0.64, 1.0], bright: [0.58, 0.38, 0.93], deep: [0.36, 0.18, 0.66], dim: [0.24, 0.12, 0.44],
  aura: [0.28, 0.16, 0.50], auraLit: [0.50, 0.34, 0.86], spark: [0.84, 0.74, 1.0],
};
const hash = (a, b) => {
  let h = (a * 374761393 + b * 668265263) | 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
};

// A thin crescent about 19 px tall, centred on the chest from brow to feet, that sweeps open and
// then thins and dims fast. Its deep violet keeps it apart from the lilac halo.
function crescent(put, { t, fade = 0, dir = 0 }) {
  const vertical = dir !== 0;
  // The up-slash is narrower and lifted clear of the halo so it never sits on the hood like a cap;
  // the forward slash starts in front of the face, not out of the halo.
  const R = vertical ? 10 : 12.5, R2 = R - 1.5, back = 2.5, from = vertical ? -1 : -0.85, to = vertical ? 1 : 0.8;
  const cx = vertical ? 1 : 4, cy = dir < 0 ? -18 : dir > 0 ? -4 : -8.5;
  // The first active frame already shows a curved third of the arc, never a short bar.
  const now = from + (to - from) * Math.max(0.4, Math.min(1, t));
  const cos = Math.cos(-dir), sin = Math.sin(-dir);
  for (let y = -R - 2; y <= R + 2; y++) for (let x = -R - 2; x <= R + 2; x++) {
    const lx = x * cos - y * sin, ly = x * sin + y * cos;
    const d = Math.hypot(lx, ly), inner = Math.hypot(lx + back, ly);
    if (d > R || inner <= R2) continue;
    const a = Math.atan2(ly, lx);
    if (a < from || a > now) continue;
    const depth = R - d, age = (now - a) / (to - from);
    if (depth > 3 - fade * 2.5) continue;
    let color = depth < 1 ? FX.edge : depth < 2.2 ? FX.bright : FX.deep;
    if (age > 0.55 || fade > 0.5) color = depth < 1 ? FX.bright : FX.deep;
    if (fade > 0.75) color = FX.dim;
    put(cx + x, cy + y, color, { e: color === FX.edge ? 1 : color === FX.bright ? 0.8 : 0.45 });
  }
}

// The Chain-Whip's strike (3.8): the chain drawn along the weapon's own hit shape, link by link
// (upright links lit along their top, flat links between), a hot hook at its tip; in the recovery
// it is drawn back into the hand. Local space from the chest (y -8), forward to +x, or up.
const CHAIN = { link: [0.62, 0.60, 0.72], rim: [0.90, 0.88, 0.98], hot: [1.0, 0.84, 0.62] };
function chainStrike(put, { frame, up, back = 0 }) {
  const w = WEAPONS[1], shape = primaryShape(w, Math.max(1, Math.min(w.frames[1], frame)), 0, -8, 1)?.shape;
  if (!shape) return;
  const caps = Array.isArray(shape) ? shape : [shape];
  const turn = (x, y) => up ? [y + 8, -x - 8] : [x, y];
  const pts = [[0, -8], ...caps.map(c => [c.ex, c.ey])];
  // Walk the chain's length, shortened as it is drawn back.
  let total = 0;
  const segs = [];
  for (let i = 0; i + 1 < pts.length; i++) { const l = Math.hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1]); segs.push(l); total += l; }
  const reach = total * (1 - back);
  let walked = 0, n = 0, tip = pts[0];
  for (let i = 0; i < segs.length; i++) {
    const [ax, ay] = pts[i], [bx, by] = pts[i + 1];
    for (let d = 0; d < segs[i] && walked + d < reach; d += 3.5, n++) {
      const k = d / segs[i], [x, y] = turn(ax + (bx - ax) * k, ay + (by - ay) * k);
      tip = [x, y];
      if (n < 1) continue; // out of the fist
      // Open oval links alternating with edge-on ones; a violet arc smear under the live sweep.
      if (n % 2) { put(x - 1, y, CHAIN.rim, { e: 0.55 }); put(x, y, CHAIN.rim, { e: 0.55 }); put(x + 1, y, CHAIN.rim, { e: 0.55 }); }
      else {
        put(x - 1, y - 1, CHAIN.rim, { e: 0.55 }); put(x, y - 1, CHAIN.rim, { e: 0.55 }); put(x + 1, y - 1, CHAIN.rim, { e: 0.55 });
        put(x - 2, y, CHAIN.link, { e: 0.35 }); put(x + 2, y, CHAIN.link, { e: 0.35 });
        put(x - 1, y + 1, CHAIN.link, { e: 0.3 }); put(x, y + 1, CHAIN.link, { e: 0.3 }); put(x + 1, y + 1, CHAIN.link, { e: 0.3 });
      }
      if (back === 0) put(up ? x - 3 : x, up ? y : y + 3, FX.deep, { e: 0.45 });
    }
    walked += segs[i];
  }
  // The hook at the tip, hot while the strike is live, and a short smear behind it.
  const [hx, hy] = tip, hot = back === 0;
  put(hx, hy, hot ? CHAIN.hot : CHAIN.rim, { e: hot ? 1.2 : 0.4 }); put(hx + (up ? 1 : 1), hy - 1, hot ? CHAIN.hot : CHAIN.rim, { e: hot ? 1 : 0.3 }); put(hx + 1, hy + 1, CHAIN.rim, { e: 0.4 });
  if (hot) for (let i = 1; i <= 3; i++) put(up ? hx : hx - i * 2, up ? hy + i * 2 : hy, FX.deep, { e: 0.5 - i * 0.12 });
}

// The Wing-Blades' strike (4.5e): two feather blades, one falling on the first beat and the other
// rising back through it on the second, each drawn along the weapon's own arc (9 to 20 px from the
// chest) with a gilt edge, barbs behind it and a violet smear where it has been.
const FEATHER = { edge: [1.0, 0.93, 0.74], gold: [0.96, 0.76, 0.40], dark: [0.52, 0.36, 0.18], grip: [0.34, 0.24, 0.42], hand: [0.90, 0.88, 0.98], sleeve: [0.13, 0.11, 0.19] };
function bladeStrike(put, { frame, up, ground }) {
  // On its feet the low cut stops at the floor, 7 px under the chest; in the air it goes the whole way.
  const w = WEAPONS[2], lo = (w.angles[0] + 10) * Math.PI / 180, hi = ground && !up ? Math.asin(6 / (w.range - 2)) : w.angles[1] * Math.PI / 180, done = new Set();
  const dot = (angle, r, c, e) => {
    // From the hand, 3 px before the chest, and still ending at the weapon's own reach.
    const x = 3 + Math.cos(angle) * (r - 2), y = -8 + Math.sin(angle) * (r - 2), [px, py] = up ? [y + 8, -x - 8] : [x, y], key = `${Math.round(px)},${Math.round(py)}`;
    if (done.has(key) || (ground && py > -1)) return; done.add(key); put(px, py, c, { e });
  };
  // The other blade of the pair, held back behind the hip while its twin cuts.
  if (!up && frame <= 7) for (let i = 0; i < 12; i++) {
    const x = -5 - i, y = -7 - Math.round(i * 0.7);
    if (i < 3) { put(x, y, i === 1 ? FEATHER.hand : FEATHER.grip, { e: i === 1 ? 0.6 : 0.2 }); continue; }
    put(x, y, FEATHER.edge, { e: 0.7 }); if (i < 11) put(x, y + 1, FEATHER.gold, { e: 0.45 }); if (i < 9) put(x, y + 2, i % 3 ? FEATHER.gold : FEATHER.dark, { e: 0.35 }); if (i < 8 && i % 3) put(x, y + 3, FEATHER.dark, { e: 0.25 });
  }
  for (const [beat, from, to] of [[1, hi, lo], [0, lo, hi]]) {
    const t = frame - beat * 4; if (t < 1 || t > 7) continue;
    const k = Math.min(1, t / 2), now = from + (to - from) * k, dir = Math.sign(to - from), fade = Math.max(0, (t - 2) / 5);
    // The blade itself while it cuts, leaning back along its sweep toward the tip.
    if (t <= 3) for (let r = 4; r <= w.range; r += 0.5) {
      const lean = now - dir * ((r - 5) / 16) ** 2 * (beat || !ground ? 0.35 : 0.12);
      // The sleeve out from the robe, the pale hand closed on the grip.
      if (r < 8) { const held = r >= 6; dot(lean, r, held ? FEATHER.hand : FEATHER.sleeve, held ? 0.6 : 0.05); dot(lean - dir / 4, r, held ? FEATHER.grip : FEATHER.sleeve, 0.1); continue; }
      dot(lean, r, FEATHER.edge, 1.1);
      const barb = r < 10 ? 2 : (r % 4 < 1 ? 2 : 4.4) * Math.min(1, (w.range + 1 - r) / 5 + 0.2);
      for (let v = 1; v <= barb; v++) dot(lean - dir * v / r, r, v < 3 ? FEATHER.gold : FEATHER.dark, v < 3 ? 0.65 : 0.35);
    }
    // Its smear: thin feather lines that break up and go.
    for (const [r, c, e] of [[w.range - 1, FX.edge, 0.9], [w.range - 3, FEATHER.gold, 0.6], [w.range - 6, FX.bright, 0.6], [w.range - 9, FX.deep, 0.45]]) {
      const reach = (now - from) * (1 - fade * 0.8), n = Math.ceil(Math.abs(reach) * r);
      for (let i = 0; i < n; i++) { const q = i / n; if (hash(i >> 1, r + beat * 31) > q * 0.55 + 0.5 - fade * 0.6 && q < 0.95) { const a = now - reach * q; if (hash(i, r) > 0.35 + fade * 0.5) dot(a, r, c, e * (1 - q) * (1 - fade * 0.6)); } }
    }
  }
}

// The Sanctuary Bell-Staff's strike (4.7e): the staff held in both hands and swung out level at full
// reach, high to low, the bronze bell at its crook ringing as it comes down: rings of sound open round
// the bell, and a pale smear marks where its head has been. On its feet the bell's lip stops just over
// the floor.
export const STAFF = { wood: [0.32, 0.24, 0.20], lit: [0.74, 0.64, 0.54], bronze: [0.72, 0.50, 0.24], bronzeLit: [0.86, 0.66, 0.36], bronzeDark: [0.34, 0.21, 0.10], chime: [0.74, 0.80, 1.0], iron: [0.17, 0.16, 0.22], hand: [0.90, 0.88, 0.98], sleeve: [0.13, 0.11, 0.19] };
function staffStrike(put, { frame, up, ground }) {
  const w = WEAPONS[4], [a0, a1] = w.angles.map(d => d * Math.PI / 180), active = w.frames[1];
  const at = (angle, r) => { const x = 3 + Math.cos(angle) * r, y = -8 + Math.sin(angle) * r; return up ? [y + 8, -x - 8] : [x, y]; };
  const seen = new Set();
  const dot = (px, py, c, e) => { px = Math.round(px); py = Math.round(py); const key = `${px},${py}`; if (seen.has(key) || (ground && !up && py > -1)) return; seen.add(key); put(px, py, c, { e }); };
  // The bell hangs 7 px under the crook, so on its feet the head comes no lower than the chest.
  const low = ground && !up ? Math.min(a1, Math.asin(0 / w.range)) : a1;
  const k = Math.min(1, Math.max(0, (frame - 0.5) / active)), now = a0 + (low - a0) * Math.min(1, k * 1.6), fade = Math.max(0, (frame - active) / 5);
  const [tx, ty] = at(now, w.range);
  // The crook: the staff's head curls over and down, and the bell hangs from it (always mouth down).
  const cx = Math.round(tx) + (up ? 0 : 1), cy = Math.round(ty) - (up ? 1 : 0);
  const crook = [[0, -1], [1, -2], [2, -2], [3, -1], [3, 0]];
  const bx = cx + 3, by = cy + 1, sway = Math.round(Math.sin(frame * 1.3) * 1.2), ring = frame >= 1 ? Math.max(0, 1 - frame / (active + 4)) : 0;
  if (frame <= active + 3) {
    // The bell, mouth down: a crown, a waisted body and a flared lip, the clapper's tip under it.
    [[0, 1], [-1, 3], [-1, 3], [-2, 5], [-3, 7]].forEach(([dx, n], j) => {
      for (let i = 0; i < n; i++) dot(bx + dx + i + (j >= 3 ? sway : 0), by + j, i === 0 ? STAFF.bronzeLit : i === n - 1 || j === 4 ? STAFF.bronzeDark : STAFF.bronze, (i === 0 ? 0.6 : 0.45) + ring * 0.5);
    });
    dot(bx + sway, by + 5, STAFF.iron, 0.05);
    for (const [u, v] of crook) dot(cx + u, cy + v, STAFF.lit, 0.7);
    // The two hands on the staff and the sleeve between them, then the staff: a lit upper edge over the wood.
    for (let r = -5; r <= w.range; r += 0.5) {
      const [x, y] = at(now, r), hand = (r >= 2 && r < 4) || (r >= -4 && r < -2);
      dot(x, y, hand ? STAFF.hand : Math.abs(r) < 2 ? STAFF.sleeve : STAFF.lit, hand ? 0.6 : 0.6);
      if (!hand && Math.abs(r) >= 2) dot(x, y + 1, STAFF.wood, 0.2);
    }
  }
  // The smear the bell leaves: a pale arc along its path, thinning as it trails.
  for (const [r, c, e] of [[w.range + 4, STAFF.chime, 1.0], [w.range + 6, STAFF.chime, 0.6], [w.range + 2, FX.bright, 0.5]]) {
    const n = Math.ceil(Math.abs(now - a0) * r);
    for (let i = 0; i < n; i++) { const q = i / n; if (hash(i, r) < q * 0.6 + fade * 0.7) continue; const [x, y] = at(now - (now - a0) * q, r); dot(x, y + 4, c, e * (1 - q * 0.7) * (1 - fade)); }
  }
  // As it rings: two rings of sound opening round the bell.
  for (const lag of [0, 3]) {
    const t = (frame - lag) / (active + 4); if (t <= 0 || t > 1) continue;
    const r = 5 + t * 8;
    for (let a = 0; a < 30; a++) { if (a % 5 === 0) continue; const th = a / 30 * Math.PI * 2; dot(bx + Math.cos(th) * r, by + 3 + Math.sin(th) * r * 0.8, STAFF.chime, 1.0 * (1 - t)); }
  }
}

// The Mirage Twin-Spear's strike (4.8e): both hands drive the ash spear straight out to its full reach,
// and its shadow goes with it a hand's breadth below, black glass with a pale edge: the weapon's two
// lanes. Then both are drawn back. On its feet the shadow's lane stays over the floor.
function spearStrike(paint, { frame, up, ground }) {
  const put = (x, y, c, m) => { if (!ground || y <= -1) paint(x, y, c, m); };
  const w = WEAPONS[6], active = w.frames[1], reach = w.range;
  const out = frame <= 1 ? 0.82 : frame <= active ? 1 : Math.max(0, 1 - (frame - active) / 6), tip = Math.round(reach * out - (1 - out) * 4), from = tip - 44;
  const at = (u, v) => up ? [v, -u - 8] : [u, v - 8];
  const lane = (cells, v0, fade = 1) => { for (const [u, v, c, e] of cells) { if (u < -12) continue; const [x, y] = at(u, v + v0); put(x, y, c, { e: e * fade }); } };
  // The shadow's lane is gone as the spear comes back: it stays out there instead (envy-art.js shadowEcho).
  if (frame <= active + 1) lane(shadowCells(from + 4, tip - 1, { seed: 5, glow: 0.4 }), 3, frame <= active ? 1 : 0.6);
  // The shaft passes behind the hood's eye, which is never covered.
  lane(spearCells(from, tip).filter(([u]) => up || u < 2 || u > 5), -2);
  // The two pale hands on the shaft and the sleeve behind each.
  for (const u of [-3, 8]) for (let i = 0; i < 2; i++) for (let j = 0; j < 2; j++) { const [x, y] = at(u + i, -2 + j); put(x, y, STAFF.hand, { e: 0.6 }); const [sx, sy] = at(u - 2 + i, -1 + j); put(sx, sy, STAFF.sleeve, { e: 0.05 }); }
  // The thrust: thin lines of air past both points, and a flash as it comes to its full reach.
  if (frame <= active + 1) {
    const k = 1 - (frame - 1) / (active + 2);
    for (const [v, c] of [[-6, FX.edge], [6, FX.bright], [0, FX.deep]]) for (let u = 12 + frame * 4; u < tip - 2; u++) if (hash(u >> 2, v + 11) > 0.3) { const [x, y] = at(u, v); put(x, y, c, { e: 0.9 * k }); }
    if (frame === 2 || frame === 3) { for (const v0 of [-2, 3]) { const [x, y] = at(tip + 1, v0); star(put, x, y, v0 < 0 ? 3 : 1, v0 < 0 ? FX.spark : FX.edge); } }
  }
}

// The Cinder-Thorn Scythe's strike (4.9e): hauled over from behind the head and down through its whole
// hook, the haft's head on the weapon's own arc and the blade leading it, its point where the hit shape
// ends on that tick; behind it the cut burns, ember to smoke. On its feet the blade skims the floor.
function scytheStrike(put, { frame, up, ground }) {
  const w = WEAPONS[7], [a0, a1] = w.angles.map(d => d * Math.PI / 180), active = w.frames[1], reach = w.range;
  const at = (angle, r) => { const x = Math.cos(angle) * r, y = -8 + Math.sin(angle) * r; return up ? [y + 8, -x - 8] : [x, y]; };
  const seen = new Set();
  const dot = (px, py, c, e) => { px = Math.round(px); py = Math.round(py); const key = `${px},${py}`; if (seen.has(key) || (ground && py > -1)) return; seen.add(key); put(px, py, c, { e }); };
  // On its feet the sweep ends with the blade laid along the floor.
  const stop = ground && !up ? Math.asin(5.5 / reach) : a1, k = Math.min(1, frame / active), tip = Math.min(stop, a0 + (a1 - a0) * k), haft = Math.max(a0 - 0.1, tip - BLADE), fade = Math.max(0, (frame - active) / 6);
  if (frame <= active + 2) {
    const cold = frame > active;
    for (const [r, a, c, e] of bladeCells(reach)) { const [x, y] = at(haft + a, r); dot(x, y, c, e * (cold ? 0.7 : 1)); }
    // The haft passes behind the hood's eye, which is never covered.
    const eye = (px, py) => px > 1.5 && px < 7 && py > -12 && py < -6.5;
    for (let r = -7; r <= reach - 2; r += 0.5) {
      if (eye(...at(haft, r))) continue;
      const hand = (r >= 3 && r < 5) || (r >= -4 && r < -2), [x, y] = at(haft, r);
      dot(x, y, hand ? STAFF.hand : r > reach - 7 ? SCYTHE.bind : SCYTHE.woodLit, 0.6);
      if (!hand) dot(...at(haft - 1 / Math.max(6, Math.abs(r)), r), SCYTHE.wood, 0.15);
    }
    for (const [r, s] of THORNS) if (!eye(...at(haft, r))) { dot(...at(haft + s * 2 / r, r), SCYTHE.thorn, 0.7); dot(...at(haft + s * 3 / r, r + 1), SCYTHE.thorn, 0.7); }
  }
  // The burning cut behind it, thinning as it trails, and the cinders it sheds.
  for (const [r, c, e] of [[reach - 1, FX.edge, 0.8], [reach - 3, SCYTHE.edge, 1.1], [reach - 6, [0.88, 0.34, 0.14], 0.8], [reach - 10, FX.deep, 0.5]]) {
    const span = Math.min(haft + BLADE * 0.4 - a0, 1.9), n = Math.ceil(Math.max(0, span) * r);
    for (let i = 0; i < n; i++) { const q = i / n; if (hash(i >> 1, r) < q * 0.7 + fade * 0.8) continue; dot(...at(haft + BLADE * 0.4 - span * q, r), c, e * (1 - q * 0.8) * (1 - fade)); }
  }
  // The blade laid along the floor still cuts: sparks run off it until the blow ends.
  if (ground && !up && a0 + (a1 - a0) * k > stop && frame <= active + 2) for (let i = 0; i < 5; i++) dot(reach * 0.45 + hash(i, frame) * reach * 0.5, -1 - Math.floor(hash(i, frame, 3) * 4), i % 2 ? SCYTHE.edge : FX.bright, 1);
  if (frame > 2) for (let i = 0; i < 6; i++) { const a = a0 + (tip - a0) * hash(i, 5), t = frame - 1 - hash(i, 6) * 4; if (t > 0) { const [x, y] = at(a, reach - 4 - hash(i, 7) * 8); dot(x, y + t * 0.9, i % 2 ? SCYTHE.edge : [0.88, 0.34, 0.14], 1 - t / 14); } }
}

// The Lamprey Greatsword's strike (4.10e): dragged up from the floor behind, over, and down through its whole
// arc with its mouth where the blow ends on that tick. On its feet it comes down on the floor and stays there
// a moment, before it is heaved back to the shoulder. Behind it the air is wet with what drips off it.
// The bite (its technique): levelled and drawn back, its mouth opening; thrust to the full reach of what it hurts, wide
// open; shut on it; and brought home to the hand. The same sword all the way, so it is never let go of.
function lampreyThrust(put, { age, fed, ground }) {
  const sm = t => t * t * (3 - 2 * t), aim = Math.min(1, age / 5), wind = WEAPONS[3].technique[0], t = age - wind;   // t 1 to 4: it bites
  const g = t > 0 ? 0 : -1.1 * (1 - aim) ** 2 + 0.04, home = Math.max(0, Math.min(1, (t - 8) / 8));
  const back = t <= 0 ? -7 * sm(aim) + (age > 7 ? age % 2 : 0) : t === 1 ? 5 : t <= 8 ? 7 : 7 - 11 * sm(home), gape = t <= 0 ? 0.2 + 0.8 * aim : t < 4 ? 1 : t === 4 ? 0.5 : t < 9 ? 0 : 0.25;
  const shown = age < 3 ? age / 3 : t > 13 ? 1 - (t - 13) / 5 : 1, own = new Set(), hx = Math.round(back);
  if (shown <= 0) return;
  for (const [x, y, c, e] of lampreyCells(hx, -8, g, WEAPONS[3].range + (t > 0 ? 1 : -1), { gape, fed })) { if ((ground && y > -1) || (x > 0 && x < 7 && y > -13 && y < -6) || own.has(x * 512 + y) || (shown < 1 && hash(x + 40, y + 40) > shown)) continue; own.add(x * 512 + y); put(x, y, c, { e }); }
  if (shown > 0.5) for (const x of [hx + 1, hx + 5]) for (let i = 0; i < 2; i++) for (let j = 0; j < 2; j++) put(x + i, -8 + j, STAFF.hand, { e: 0.5 });
  // Its lunge, and the spittle where it shuts.
  if (t > 0 && t < 5) for (const [y, n] of [[-14, 12], [-3, 16], [-11, 8]]) for (let i = 0; i < n; i++) if (hash(i, y + 30) > t * 0.2) put(20 - t * 2 + i - (y === -11 ? 14 : 0), y, i % 3 ? GLUT_DEEP : GLUT, { e: 0.7 * (1 - t / 6) });
  if (t >= 3 && t < 12) for (let i = 0; i < 9; i++) { const u = t - 3, y = Math.round(-8 + (hash(i, 4) - 0.6) * u * 2.4 + u * u * 0.09); if (!ground || y < 0) put(Math.round(44 + (hash(i, 2) - 0.3) * u * 1.9), y, i % 2 ? GLUT : GLUT_HOT, { e: 1.1 - u / 10 }); }
}
function greatswordStrike(put, { frame, up, ground, fed }) {
  const w = WEAPONS[3], wind = w.frames[0], active = w.frames[1], reach = w.range, D = Math.PI / 180, [a0, a1] = w.angles.map(d => d * D), low = ground && !up;
  const stop = low ? 9 * D : a1, sm = t => t * t * (3 - 2 * t), k = Math.min(1, frame / active), turn = up ? -Math.PI / 2 : 0;
  const lift = Math.max(0, Math.min(1, (frame - active - 8) / 6)), swung = Math.min(stop, a0 + (a1 - a0) * k);
  // Upward it is not dragged out of the floor: it is drawn down behind from over the shoulder, whole all the way.
  const g = frame <= 0 ? a0 + (up ? 84 : -92) * D * (1 - sm((frame + wind) / wind)) : swung - sm(lift) * 80 * D;
  const eye = (x, y) => x > 0 && x < 7 && y > -13 && y < -6, seen = new Set();
  const dot = (x, y, c, e) => { x = Math.round(x); y = Math.round(y); const key = `${x},${y}`; if (seen.has(key) || eye(x, y) || (ground && y > -1)) return; seen.add(key); put(x, y, c, { e }); };
  const drawn = frame < 6 - wind ? (frame + wind - 1) / 5 : 1 - Math.max(0, frame - active - 12) / 4;   // taken up, and let go
  if (drawn > 0) for (const [x, y, c, e] of lampreyCells(0, -8, g + turn, reach, { gape: frame > 0 && frame <= active ? 0.9 : 0.35, fed })) { if (drawn >= 1 || hash(x + 40, y + 40) < drawn) dot(x, y, c, e); }
  for (const r of [-3, 3]) for (let i = 0; i < 2; i++) for (let j = 0; j < 2; j++) put(Math.round(Math.cos(g + turn) * r) + i - 1, Math.round(-8 + Math.sin(g + turn) * r) + j - 1, STAFF.hand, { e: 0.5 * Math.min(1, drawn) });
  if (frame <= 0) return;
  // The wet arc behind it: broad, broken, thinning as it trails, its edge the brightest.
  const fade = Math.max(0, (frame - active) / 6), end = Math.min(a0 + (a1 - a0) * k, stop);
  if (fade < 1) for (const [r, c, e] of [[reach + 1, GLUT_HOT, 0.8], [reach - 1, GLUT, 0.8], [reach - 4, FX.edge, 0.6], [reach - 7, GLUT_DEEP, 0.7], [reach - 11, FX.deep, 0.5], [reach - 16, GLUT_DEEP, 0.4]]) {
    const span = Math.min(end - a0, 1.7), n = Math.ceil(span * r);
    for (let i = 4; i < n; i++) { const q = i / n; if (hash(i >> 2, r) < q * 0.75 + fade * 0.8) continue; const a = end - span * q + turn; dot(Math.cos(a) * r, -8 + Math.sin(a) * r, c, e * (1 - q * 0.8) * (1 - fade)); }
  }
  // Where it strikes the floor: chips and wet thrown up along the blade.
  const hit = Math.ceil(active * (stop - a0) / (a1 - a0));
  if (low && frame >= hit && frame < hit + 11) for (let i = 0; i < 16; i++) { const t = frame - hit, x = 14 + hash(i, 3) * (reach - 10) + (hash(i, 5) - 0.4) * t * 1.6, y = -4 - (2.4 + 2 * hash(i, 4)) * t + 0.24 * t * t; if (y < 0) dot(x, y, i % 3 ? (i % 2 ? GLUT : GLUT_HOT) : FX.edge, 1 - t / 13); }
  // Drops falling out of the arc.
  if (frame > 2 && frame < 22) for (let i = 0; i < 7; i++) { const a = a0 + (end - a0) * hash(i, 5) + turn, t = frame - 1 - hash(i, 6) * 4; if (t > 0) dot(Math.cos(a) * (reach - 2 - hash(i, 7) * 10), -8 + Math.sin(a) * (reach - 2 - hash(i, 7) * 10) + t * t * 0.11, i % 2 ? GLUT : GLUT_DEEP, 1 - t / 20); }
}

// The Aureate Chakram's strike (4.6e): the gilt ring held out at arm's length and swept round in
// a close circle, high to low, along the weapon's own arc (its hit circle 17 px from the chest),
// its teeth turning, a gold smear where it has been. On its feet the ring stops just over the floor
// and the smear ends at it.
const DISC = { rim: [1.0, 0.93, 0.70], gold: [0.98, 0.78, 0.38], dark: [0.48, 0.32, 0.13], out: [0.06, 0.045, 0.08], hand: [0.90, 0.88, 0.98], sleeve: [0.13, 0.11, 0.19] };
function chakramStrike(put, { frame, up, ground }) {
  const w = WEAPONS[5], [a0, a1] = w.angles.map(d => d * Math.PI / 180), active = w.frames[1];
  const at = (angle, r) => { const x = 3 + Math.cos(angle) * r, y = -8 + Math.sin(angle) * r; return up ? [y + 8, -x - 8] : [x, y]; };
  const seen = new Set();
  const dot = (px, py, c, e) => { px = Math.round(px); py = Math.round(py); const key = `${px},${py}`; if (seen.has(key) || (ground && !up && py > -1)) return; seen.add(key); put(px, py, c, { e }); };
  // On its feet the ring's centre goes no lower than 6 px over the floor (its 4 px ring, 2 px of teeth).
  const floor = ground && !up ? Math.asin(Math.min(1, 2 / w.range)) : a1;
  const k = Math.min(1, Math.max(0, (frame - 0.5) / active)), now = Math.min(floor, a0 + (a1 - a0) * k), fade = Math.max(0, (frame - active) / 4);
  // The smear: three gold arcs behind the ring, thinning as they trail.
  for (const [r, c, e] of [[w.range + 3, DISC.rim, 0.9], [w.range, DISC.gold, 0.7], [w.range - 3, FX.bright, 0.5]]) {
    const n = Math.ceil(Math.abs(now - a0) * r);
    for (let i = 0; i < n; i++) { const q = i / n; if (q > 0.9 || hash(i, r) < q * 0.7 + fade * 0.6) continue; const [x, y] = at(now - (now - a0) * q, r); dot(x, y, c, e * (1 - q) * (1 - fade)); }
  }
  if (frame > active + 1) return;
  // The arm and hand out to it, then the ring: 4 px radius, teeth on its rim, a dark hole.
  // The sleeve out from the robe, then a 2 px pale hand closed on the ring's grip.
  for (let r = 3; r <= w.range - 7; r += 0.5) { const [x, y] = at(now, r); dot(x, y, DISC.sleeve, 0.05); }
  { const [hx, hy] = at(now, w.range - 5.5); for (const [u, v] of [[0, 0], [1, 0], [0, 1], [1, 1]]) dot(hx + u - 0.5, hy + v - 0.5, DISC.hand, 0.6); }
  const [cx, cy] = at(now, w.range), spin = frame * 0.9;
  for (let t = 0; t < 6; t++) { const a = spin + t / 6 * Math.PI * 2; dot(cx + Math.cos(a) * 5.5, cy + Math.sin(a) * 5.5, DISC.rim, 1.1); dot(cx + Math.cos(a - 0.3) * 6.3, cy + Math.sin(a - 0.3) * 6.3, DISC.rim, 0.9); }
  for (let dy = -4; dy <= 4; dy++) for (let dx = -4; dx <= 4; dx++) {
    const d = Math.hypot(dx, dy); if (d > 4.3 || d < 1.6) continue;
    dot(cx + dx, cy + dy, d > 3.3 ? (dx + dy < 0 ? DISC.rim : DISC.dark) : DISC.gold, d > 3.3 && dx + dy < 0 ? 1.1 : 0.7);
  }
}

// Four-point star, `size` 1–3.
function star(put, x, y, size, color) {
  put(x, y, color, { e: 1 });
  for (let i = 1; i <= size; i++) {
    put(x + i, y, color, { e: 0.9 }); put(x - i, y, color, { e: 0.9 });
    put(x, y + i, color, { e: 0.9 }); put(x, y - i, color, { e: 0.9 });
  }
}

// Draw one layer of effects. `layer` is "back" (the aura behind the body) or "front".
export function drawVesselEffects(rect, x, feet, facing, fx, tick, layer = "front") {
  if (!fx) return;
  const ox = Math.round(x), oy = Math.round(feet);
  const put = (px, py, color, material) => rect(ox + Math.round(facing < 0 ? -px - 1 : px), oy + Math.round(py), 1, 1, color, material);
  const span = (px, py, w, color, material) => rect(facing < 0 ? ox - px - w : ox + px, oy + py, w, 1, color, material);
  if (fx.kind === "aura") {
    // Four 1 px flame tongues, all behind the body so none crosses the face, each swaying a pixel.
    const k = Math.min(1, fx.age / 20);
    [[-7, 0], [7, 1], [-5, 2], [5, 3]].forEach(([col, seed]) => {
      if (layer !== "back") return;
      const height = Math.round((11 + hash(seed, Math.floor(tick / 8)) * 7) * k);
      for (let h = 0; h < height; h++) {
        const sway = Math.round(Math.sin((tick + seed * 9) / 6 + h / 3) * (h / height) * 1.5);
        const lit = h > height - 4;
        put(col + sway, -1 - h, lit ? FX.auraLit : FX.aura, { e: lit ? 0.8 : 0.45 });
      }
    });
    if (layer === "front") for (let i = 0; i < 4; i++) {
      const side = i % 2 ? 1 : -1, sx = side * (6 + Math.round(hash(i, Math.floor(tick / 6)) * 3)), rise = (tick * 0.5 + i * 7) % 20;
      put(sx, -2 - Math.round(rise), FX.auraLit, { e: 0.9 });
    }
    return;
  }
  if (layer !== "front") return;
  if (fx.kind === "crescent") crescent(put, fx);
  if (fx.kind === "chain") chainStrike(put, fx);
  if (fx.kind === "blades") bladeStrike(put, fx);
  if (fx.kind === "chakram") chakramStrike(put, fx);
  if (fx.kind === "staff") staffStrike(put, fx);
  if (fx.kind === "spear") spearStrike(put, fx);
  if (fx.kind === "scythe") scytheStrike(put, fx);
  if (fx.kind === "greatsword") greatswordStrike(put, fx);
  if (fx.kind === "lamprey") lampreyThrust(put, fx);
  if (fx.kind === "cast") {
    star(put, 8, -15, fx.age % 12 < 6 ? 3 : 2, FX.spark);
    star(put, 6, -9, 1, FX.bright);
    for (let i = 0; i < 5; i++) {
      const drift = (fx.age + i * 5) % 12;
      put(4 + Math.round(hash(i, 3) * 8), -8 - drift, i % 2 ? FX.bright : FX.deep, { e: 0.7 });
    }
  }
  if (fx.kind === "dash") {
    const grow = Math.min(1, fx.age / 4);
    [[-13, 10, 0], [-9, 13, 3], [-6, 8, 1], [-3, 11, 4]].forEach(([py, length, offset], i) => {
      const w = Math.round(length * grow);
      if (w < 2) return;
      const start = -6 - offset - w;
      span(start, py, Math.ceil(w / 2), FX.deep, { e: 0.5 });
      span(start + Math.ceil(w / 2), py, Math.floor(w / 2), i % 2 ? FX.bright : FX.edge, { e: 0.85 });
    });
  }
}

// ---- Pose selection ----
// Pure: reads simulation state only, so every frame of a tick shows the same targets.
// player.stride grows 0.2025 per pixel run; the stride phase turns once per RUN_CYCLE px.
const STRIDE_PER_PX = 0.2025;
export function vesselPose(player, tick) {
  const b = player.b, a = player.action;
  const make = (id, extra = {}) => ({ id, ...extra });
  if (player.ladder) return make("climb", { phase: (player.ladder.feet - player.feet) / 12 * 2 * Math.PI });
  if (a?.kind === "slash") {
    const [wind, active, recover] = WEAPONS[a.id]?.frames ?? [4, 5, 9];
    const heavy = WEAPONS[a.id]?.shape === "greatsword" ? { fx: a.age - wind <= active + 16 ? { kind: "greatsword", frame: a.age - wind, up: a.up, ground: b.grounded, fed: player.fed } : null } : null;
    if (a.age <= wind) return make(b.grounded ? "windup" : "apex", heavy ?? {});
    const t = (a.age - wind) / active;
    const fade = t <= 1 ? 0 : Math.min(1, (a.age - wind - active) / Math.max(1, Math.min(5, recover)));
    const chain = WEAPONS[a.id]?.shape === "links";
    const fx = heavy ? heavy.fx
      : WEAPONS[a.id]?.shape === "wing"
      ? (a.age - wind <= active + 5 ? { kind: "blades", frame: a.age - wind, up: a.up, ground: b.grounded } : null)
      : WEAPONS[a.id]?.shape === "staff"
      ? (a.age - wind <= active + 4 ? { kind: "staff", frame: a.age - wind, up: a.up, ground: b.grounded } : null)
      : WEAPONS[a.id]?.shape === "spear"
      ? (a.age - wind <= active + 4 ? { kind: "spear", frame: a.age - wind, up: a.up, ground: b.grounded } : null)
      : WEAPONS[a.id]?.shape === "hook"
      ? (a.age - wind <= active + 5 ? { kind: "scythe", frame: a.age - wind, up: a.up, ground: b.grounded } : null)
      : WEAPONS[a.id]?.shape === "disc"
      ? (a.age - wind <= active + 4 ? { kind: "chakram", frame: a.age - wind, up: a.up, ground: b.grounded } : null)
      : chain
      ? (a.age - wind <= active + 6 ? { kind: "chain", frame: a.age - wind, up: a.up, back: Math.max(0, (a.age - wind - active) / 6) } : null)
      : fade < 1 ? { kind: "crescent", t: Math.min(1, t), fade, dir: a.up ? -Math.PI / 2 : 0 } : null;
    return make(a.up ? "upstrike" : b.grounded ? "strike" : "air", { fx, slash: t <= 1 ? { t, up: a.up } : null });
  }
  if (a?.kind === "pogo") return make("pogo", { fx: a.age < 10 ? { kind: "crescent", t: Math.min(1, a.age / 3), fade: Math.max(0, (a.age - 5) / 5), dir: Math.PI / 2 } : null });
  if (a?.kind === "dash") return make(a.age <= 3 ? "dashStart" : "dash", { fx: a.age > 3 ? { kind: "dash", age: a.age - 3 } : null });
  if (a?.kind === "stagger") return make("stagger");
  if (a?.kind === "technique" || a?.kind === "art" || a?.kind === "miracle" || a?.kind === "guard") {
    if (a.kind === "technique" && WEAPONS[a.id]?.shape === "greatsword") return make("cast", { fx: { kind: "lamprey", age: a.age, fed: player.fed, ground: b.grounded } });
    return make("cast", { fx: a.kind === "guard" ? null : { kind: "cast", age: a.age } });
  }
  if (a?.kind === "focus") return make(b.grounded ? "focus" : "focusAir", { fx: { kind: "aura", age: a.age } });
  if (!b.grounded && b.sliding) return make("cling");
  if (!b.grounded) return make(b.vy < -1.2 ? "rise" : b.vy < 1.2 ? "apex" : "fall");
  if (player.tick - player.landedAt < 7) return make("land");
  if (Math.abs(b.vx ?? 0) > 0.05 && Math.sign(b.vx) !== b.facing) return make("skid");
  if (Math.abs(player.travel ?? 0) > 0.05) {
    return make("run", { phase: (player.stride ?? 0) / STRIDE_PER_PX / RUN_CYCLE * 2 * Math.PI });
  }
  return make("idle", idleLook(player.tick - (player.stillSince ?? player.tick)));
}

// Idle look-around, by ticks standing still: after about 3 s the Vessel glances toward the camera
// on its way to looking back over its shoulder, returns, and later looks out at the camera. Every
// change of view passes through the front view, led by a 4-tick eye slide. Blinks every 3.2 s,
// never mid-turn.
const LOOK_CYCLE = 480;
const LOOK_TIMELINE = [[176, "sideBack"], [180, "front"], [186, "back"], [246, "backFwd"], [250, "front"], [256, "side"], [326, "sideBack"], [330, "front"], [380, "side"]];
export function idleLook(still) {
  if (still < 176) return { look: "side", blink: still % 192 >= 186 };
  const t = (still - 176) % LOOK_CYCLE + 176;
  let look = "side";
  for (const [at, view] of LOOK_TIMELINE) if (t >= at) look = view;
  const turning = LOOK_TIMELINE.some(([at]) => t >= at - 2 && t < at + 8);
  return { look, blink: !turning && still % 192 >= 186 };
}

// Relics worn. The sprite carries no fitting layers in the simplified design; when all three are
// sacrificed the halo turns to the stripped ring.
export function vesselFittings(player) {
  return { wings: player.has("wings"), aegis: player.has("aegis"), lantern: player.has("lantern") };
}
