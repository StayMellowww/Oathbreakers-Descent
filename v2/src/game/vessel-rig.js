// The Vessel, drawn in code from the locked owner design (refs/locked/vessel-poses.png).
// Silhouette first: the body is a near-black ink shape read against the misty backdrop, with no
// drawn outline. Only the eyes, halo, blade and fittings carry light. Motion carries the quality:
// a procedural cape, hood tip and skirt follow velocity and a wave phase every tick.
// Local space faces right: x grows forward, y grows down, feet rest on y = 0.
import { WEAPONS } from "./armory.js";

export const VESSEL_PALETTE = {
  d: [0.045, 0.04, 0.07],   // ink shadow: back, far side, cape
  s: [0.075, 0.066, 0.11],  // ink body
  t: [0.12, 0.11, 0.17],    // top planes of hood and shoulders
  r: [0.27, 0.25, 0.38],    // thin cool top light along the hood crown
  c: [0.06, 0.052, 0.09],   // cape and skirt
  f: [0.02, 0.018, 0.035],  // face void
  E: [0.86, 0.82, 1.0], e: [0.30, 0.28, 0.44], // glowing eyes and their faint spill in the void
  a: [0.075, 0.066, 0.11], A: [0.075, 0.066, 0.11], // sword arm and hand: same ink as the body, no skin
  q: [0.04, 0.036, 0.062], o: [0.075, 0.07, 0.10], p: [0.04, 0.036, 0.06], // far leg, boots
  S: [0.80, 0.80, 0.88], g: [0.19, 0.19, 0.25],                     // blade, dim steel guard (the lantern is the only warm light)
  x: [0.78, 0.75, 0.98], z: [0.15, 0.14, 0.21],                     // halo, stripped halo (an ash-dark broken ring)
  w: [0.11, 0.10, 0.15], W: [0.54, 0.52, 0.60],                     // folded wings, bone top edge
  i: [0.13, 0.12, 0.17], I: [0.34, 0.33, 0.40],                     // buckler
  L: [0.93, 0.58, 0.22], Y: [1.0, 0.87, 0.52],                      // lantern
};

const W = 52, H = 56, OX = 26, OY = 50;
const HALO = new Set(["x", "z"]);
const BLADE = new Set(["S", "g", "a", "A"]);
const HOODKEYS = new Set(["t", "s"]);
const LOOKS = ["side", "front", "back", "sideBack", "backFwd"];

// Hood: all ink. Under the brim is a void with two glowing eyes; no face or skin shows.
// Three views for the idle look-around: side (forward), front (toward the camera) and back.
const HOOD_SIDE = [
  ".....tttt.....",
  "...ttttttts...",
  "..stttttttts..",
  ".ssttttttttts.",
  ".sssttttttttss",
  "dddsssssddddss",
  "dddssssdfffffd",
  "dddsssdffffff.",
  "ddddssdffEfEf.",
  "dddddddfffeff.",
  ".dddddddffffd.",
  ".ddddddddddd..",
  "..ddddddddd...",
];
const HOOD_FRONT = [
  "....tttttt....",
  "...tttttttt...",
  "..ssttttttss..",
  ".sssttttttsss.",
  ".ssssddddssss.",
  "dsssdffffdsssd",
  "dssdffffffdssd",
  "dssdfEffEfdssd",
  "dddsdeffedsddd",
  "ddddsddddsdddd",
  ".dddddddddddd.",
  ".dddddddddddd.",
  "..dddddddddd..",
];
const HOOD_BACK = HOOD_SIDE.map(row => [...row].reverse().join(""));
// Before a turn the eyes slide 1 px toward the new direction, then the hood view changes.
const shiftEyes = (rows, dx) => rows.map(row => {
  const out = [...row].map(c => (c === "E" || c === "e" ? "f" : c));
  [...row].forEach((c, x) => { if ((c === "E" || c === "e") && out[x + dx] === "f") out[x + dx] = c; });
  return out.join("");
});
const HOODS = { side: HOOD_SIDE, front: HOOD_FRONT, back: HOOD_BACK, sideBack: shiftEyes(HOOD_SIDE, -1), backFwd: shiftEyes(HOOD_BACK, 1) };
const COWL = ["..tttttttts...", ".ddddddddddd.."];
const TORSO = [
  ".dssstttttss..",
  "dssssssssssss.",
  "dsssssssssss..",
  "dsssssssssss..",
  "dsssssssssss..",
  "ddssssssssss..",
];
const WINGS = ["..wwW", ".wwww", "wwww.", "w.w.."];
const BUCKLER = [".ii.", "iIii", ".ii."];
const LANTERN = [".g", "YL", "LL"];

// Per-pose body layout. legs: [far, near] as [dx, lift]; bob lowers the upper body; lean shifts it
// forward. trail and lift are the cape's resting wind when the pose is drawn without velocity.
const run = k => {
  const p = k / 6 * Math.PI * 2;
  return {
    ground: true, bob: k % 3 === 0 ? 1 : 0, lean: 2, arm: 0.28 + 0.15 * Math.cos(p), trail: 0.8, lift: 0,
    legs: [[Math.round(-4 * Math.cos(p)), Math.max(0, Math.round(3 * Math.sin(p)))],
      [Math.round(4 * Math.cos(p)), Math.max(0, Math.round(-3 * Math.sin(p)))]],
  };
};
export const POSES = {
  idle:    { ground: true, bob: 0, lean: 0, legs: [[0, 0], [0, 0]], arm: 0.15, trail: 0, lift: 0 },
  breathe: { ground: true, bob: 1, lean: 0, legs: [[0, 0], [0, 0]], arm: 0.2, trail: 0, lift: 0 },
  run0: run(0), run1: run(1), run2: run(2), run3: run(3), run4: run(4), run5: run(5),
  rise:    { bob: -1, lean: 0, legs: [[-1, 4], [1, 3]], arm: -0.9, trail: 0.2, lift: -0.6 },
  apex:    { bob: 0, lean: 0, legs: [[-1, 2], [1, 1]], arm: 0.4, trail: 0.2, lift: 0.2 },
  fall:    { bob: -1, lean: 0, legs: [[-2, 0], [2, 1]], arm: 0, trail: 0.2, lift: 0.9 },
  land:    { ground: true, bob: 2, lean: 0, legs: [[-3, 0], [3, 0]], arm: 0.18, trail: 0, lift: 0.4 },
  dash:    { ground: true, bob: 1, lean: 2, legs: [[-3, 1], [2, 0]], arm: 0.25, trail: 1, lift: -0.2 },
  stagger: { ground: true, bob: 1, lean: -1, legs: [[-1, 0], [1, 1]], arm: 0.25, trail: 0.4, lift: 0.2 },
  windup:  { ground: true, bob: 1, lean: -2, legs: [[-3, 0], [2, 0]], arm: -1.95, trail: 0.2, lift: 0 },
  strike:  { ground: true, free: true, bob: 1, lean: 1, legs: [[-3, 0], [3, 0]], arm: 0.2, trail: 0.5, lift: 0 },
  pogo:    { bob: 0, lean: 0, legs: [[-1, 3], [1, 3]], arm: Math.PI / 2, trail: 0, lift: 0.7 },
};

const ANGLES = 32, TRAILS = 5, LIFTS = 3, PHASES = 8;
const cache = new Map();

// Pixel-perfect arc: dense samples, deduplicated, with L-shaped corners removed.
function arcPixels(cx, cy, radius, from, to) {
  const points = [];
  for (let i = 0; i <= 160; i++) {
    const t = from + (to - from) * i / 160;
    const p = [Math.round(cx + Math.cos(t) * radius), Math.round(cy + Math.sin(t) * radius), t];
    const last = points.at(-1);
    if (!last || last[0] !== p[0] || last[1] !== p[1]) points.push(p);
  }
  const kept = [];
  for (let i = 0; i < points.length; i++) {
    const a = kept.at(-1), b = points[i + 1];
    if (a && b && Math.abs(a[0] - b[0]) === 1 && Math.abs(a[1] - b[1]) === 1) continue;
    kept.push(points[i]);
  }
  return kept;
}

function compose(poseId, angleStep, fit, trailStep, liftStep, phaseStep, look, blink) {
  const pose = POSES[poseId];
  const grid = new Array(W * H).fill(null);
  const put = (x, y, key) => {
    // Cloth and body never sink below the floor line; only the blade may cross it.
    if (Math.round(y) >= 0 && !BLADE.has(key)) return;
    const gx = Math.round(x) + OX, gy = Math.round(y) + OY;
    if (gx >= 0 && gy >= 0 && gx < W && gy < H) grid[gy * W + gx] = key;
  };
  const stamp = (rows, x0, y0) => rows.forEach((row, y) => {
    for (let x = 0; x < row.length; x++) if (row[x] !== ".") put(x0 + x, y0 + y, row[x]);
  });
  const line = (x1, y1, x2, y2, key) => {
    const steps = Math.max(Math.abs(x2 - x1), Math.abs(y2 - y1), 1);
    for (let i = 0; i <= steps; i++) put(x1 + (x2 - x1) * i / steps, y1 + (y2 - y1) * i / steps, key);
  };

  const trail = trailStep / (TRAILS - 1), lift = liftStep / LIFTS, phase = phaseStep / PHASES * Math.PI * 2;
  const bob = pose.bob, lean = pose.lean;
  const torsoX = -7 + lean, torsoY = -12 + bob;
  const hoodX = -7 + lean, hoodY = torsoY - 13;
  const broken = !fit.wings && !fit.aegis && !fit.lantern;

  // Halo: a thin thorned arc floating clear of the hood. Stripped, it dims, breaks and loses thorns.
  const cx = hoodX + 6, cy = hoodY + 1, radius = 6.5, from = Math.PI + 0.5, to = Math.PI * 2 - 0.5;
  const haloKey = broken ? "z" : "x";
  for (const [x, y, t] of arcPixels(cx, cy, radius, from, to)) {
    if (broken && ((t > 4.0 && t < 4.3) || (t > 5.15 && t < 5.4))) continue;
    put(x, y, haloKey);
  }
  for (let j = 0; j < 5; j++) {
    if (broken && (j === 1 || j === 4)) continue;
    const t = from + 0.2 + j * (to - from - 0.4) / 4;
    for (let l = 1; l <= (j === 2 ? 2 : 1); l++) put(cx + Math.cos(t) * (radius + l), cy + Math.sin(t) * (radius + l), haloKey);
  }

  // Cape: a ribbon from the back of the shoulders, bent by wind (trail backward, lift upward) and a
  // travelling wave. It tapers and frays at the tip.
  const dx = -0.3 - 1.6 * trail, dy = Math.max(-0.3, 1 - 1.9 * lift); // streams back, never straight up
  const base = Math.atan2(dy, dx);
  const amp = 0.1 + 0.22 * trail + 0.15 * Math.abs(lift);
  let px = torsoX + 2, py = torsoY + 1;
  const length = broken ? 8 : 11;
  for (let i = 0; i <= length; i++) {
    const k = i / length;
    const a = base + Math.sin(phase - i * 0.75) * amp * (0.3 + k);
    const half = (broken ? 2.2 : 2.8) - k * 1.6;
    const nx = -Math.sin(a), ny = Math.cos(a);
    for (let o = -half; o <= half; o += 0.5) {
      if (k > 0.7 && (Math.round(o * 2) + i) % 3 === 0) continue; // fray
      put(px + nx * o, py + ny * o, "c");
    }
    px += Math.cos(a); py += Math.sin(a);
  }

  // Hood tip: a short point at the back of the hood that flops with the same wind.
  const tipA = Math.atan2(Math.max(0, 0.5 - 1.2 * lift), -1 - 0.8 * trail) + Math.sin(phase + 1) * 0.15;
  for (let l = 1; l <= 3; l++) put(hoodX + 1 + Math.cos(tipA) * l, hoodY + 4 + Math.sin(tipA) * l, "d");

  // Sword arm and Oathblade geometry. Raised behind the head, the blade goes behind the hood.
  const angle = angleStep / ANGLES * Math.PI * 2;
  const sx = torsoX + 9, sy = torsoY + 2;
  const hx = sx + Math.cos(angle) * 3, hy = sy + Math.sin(angle) * 3 + 1;
  let reach = 13;
  if (pose.ground && !pose.free && Math.sin(angle) > 0) reach = Math.min(reach, (-3 - hy) / Math.sin(angle));
  const sword = () => {
    line(sx, sy, hx, hy, "a");
    put(hx, hy, "A");
    const nx = -Math.sin(angle), ny = Math.cos(angle);
    line(hx - nx * 1.5, hy - ny * 1.5, hx + nx * 1.5, hy + ny * 1.5, "g");
    // Cocked over the shoulder, the blade passes behind the hood: skip pixels that would cross the face.
    const steps = Math.ceil(reach);
    for (let i = 2; i <= steps; i++) {
      const bx = hx + Math.cos(angle) * i, by = hy + Math.sin(angle) * i;
      const cell = grid[(Math.round(by) + OY) * W + Math.round(bx) + OX];
      if (poseId === "windup" && cell && !BLADE.has(cell)) continue;
      put(bx, by, "S");
    }
  };
  const behind = poseId !== "windup" && Math.sin(angle) < -0.3 && Math.cos(angle) < 0.3;

  if (fit.wings) stamp(WINGS, torsoX - 4, torsoY - 5 + (look.startsWith("back") ? 1 : 0)); // clear the mirrored brim

  const leg = ([lx, lift], hip, near) => {
    const fx = hip + lx, boot = near ? "o" : "p";
    for (let y = -6; y < -2 - lift; y++) { put(fx, y, near ? "s" : "q"); put(fx + 1, y, near ? "s" : "q"); }
    put(fx - (near ? 0 : 1), -2 - lift, boot); put(fx, -2 - lift, boot); put(fx + 1, -2 - lift, boot);
    put(fx + (near ? 2 : 0), -1 - lift, boot); put(fx, -1 - lift, boot); put(fx + 1, -1 - lift, boot);
  };
  leg(pose.legs[0], -3, false);
  stamp(TORSO, torsoX, torsoY);

  // Skirt: the robe's lower edge swings back with the wind and frays when stripped.
  const sway = Math.round(-trail * 1.5 + Math.sin(phase) * (0.4 + trail * 0.6));
  stamp(broken ? ["dc.cccd", ".c..c.."] : ["dcccccccd", ".cc.cc.c."], torsoX + 1 + sway, torsoY + 6);

  leg(pose.legs[1], 1, true);
  if (behind) sword();
  stamp(blink ? HOODS[look].map(row => row.replace(/[Eef]/g, "d")) : HOODS[look], hoodX, hoodY);
  stamp(COWL, torsoX, torsoY - 1);
  if (fit.lantern) stamp(LANTERN, torsoX + 2, torsoY + 4);
  const shieldOver = Math.sin(angle) > Math.sin(0.3);
  if (fit.aegis && !shieldOver) stamp(BUCKLER, torsoX + 11, torsoY - 1);
  if (!behind) sword();
  if (fit.aegis && shieldOver) stamp(BUCKLER, torsoX + 11, torsoY - 1);

  // Thin cool top light along the hood crown only, never directly under the halo.
  const out = grid.slice();
  const crown = hoodY + 4 + OY;
  for (let y = 1; y < crown; y++) for (let x = 0; x < W; x++) {
    const i = y * W + x;
    if (!HOODKEYS.has(grid[i]) || grid[i - W]) continue;
    if (x > hoodX + OX + 3 && x < hoodX + OX + 10 && y < hoodY + OY + 2) continue;
    out[i] = "r";
  }

  const runs = [];
  for (let y = 0; y < H; y++) {
    for (let x = 0; x < W;) {
      const key = out[y * W + x];
      if (!key) { x++; continue; }
      let end = x + 1;
      while (end < W && out[y * W + end] === key) end++;
      runs.push([x - OX, y - OY, end - x, key]);
      x = end;
    }
  }
  return runs;
}

const clampStep = (v, lo, hi) => Math.max(lo, Math.min(hi, Math.round(v)));

function runsFor(pose, fit) {
  const def = POSES[pose.id];
  const step = ((Math.round(pose.angle / (Math.PI * 2) * ANGLES) % ANGLES) + ANGLES) % ANGLES;
  const trail = clampStep((pose.trail ?? def.trail) * (TRAILS - 1), 0, TRAILS - 1);
  const lift = clampStep((pose.lift ?? def.lift) * LIFTS, -LIFTS, LIFTS);
  const phase = (((pose.phase ?? 0) % PHASES) + PHASES) % PHASES;
  const look = LOOKS.includes(pose.look) ? pose.look : "side", blink = !!pose.blink;
  const key = `${pose.id}|${step}|${+fit.wings}${+fit.aegis}${+fit.lantern}|${trail}|${lift}|${phase}|${look}|${+blink}`;
  let runs = cache.get(key);
  if (!runs) cache.set(key, runs = compose(pose.id, step, fit, trail, lift, phase, look, blink));
  return runs;
}

// Draw at integer feet position. rect(x, y, w, h, rgb) uses world pixels; the boots' last row sits
// on the floor line (feet - 1).
export function drawVessel(rect, x, feet, facing, pose, fit, tint = null) {
  const runs = runsFor(pose, fit);
  const ox = Math.round(x), oy = Math.round(feet);
  for (const [rx, ry, w, key] of runs) {
    if (tint && (key === "r" || HALO.has(key))) continue;
    const color = tint ?? VESSEL_PALETTE[key];
    rect(facing < 0 ? ox - rx - w : ox + rx, oy + ry, w, 1, color);
  }
}

// Pick a pose, sword angle and cloth state from player state. Timings follow docs/reviews/m02b-motion.md.
// Pure: reads simulation state only, so rendering at any frame rate shows the same pose for a tick.
// player.stride grows 0.2025 per pixel run; one stride (six poses) spans 46 px, about 23 ticks.
const STRIDE_PER_POSE = 46 / 6 * 0.2025;
export function vesselPose(player, tick) {
  const b = player.b, a = player.action;
  const speed = Math.min(1, Math.abs(player.travel ?? 0) / 2);
  const air = !b.grounded;
  const cloth = {
    trail: air ? speed * 0.7 : speed,
    lift: air ? Math.max(-1, Math.min(1, (b.vy ?? 0) / 4)) : 0,
    // The wave runs faster while moving; standing, it breathes slowly.
    phase: Math.floor(speed > 0.1 ? (player.stride ?? 0) * 1.4 + tick * 0.1 : tick / 9),
  };
  const make = (id, angle = POSES[id].arm, extra = {}) => {
    const def = POSES[id];
    return { id, angle, trail: Math.max(def.trail * 0.5, cloth.trail), lift: air ? cloth.lift : def.lift, phase: cloth.phase, ...extra };
  };
  if (a?.kind === "slash") {
    const [wind, active] = WEAPONS[a.id]?.frames ?? [4, 5, 9];
    const from = -65 * Math.PI / 180, to = 55 * Math.PI / 180;
    const t = a.age <= wind ? 0 : Math.min(1, (a.age - wind) / active);
    let angle = a.age <= wind ? POSES.windup.arm : from + (to - from) * t;
    if (a.up) angle = a.age <= wind ? 0.9 : 0.6 - t * 2.4;
    const id = b.grounded ? (a.age <= wind ? "windup" : "strike") : "apex";
    return make(id, angle, { slash: a.age > wind && t < 1 ? { t, up: a.up } : null });
  }
  if (a?.kind === "pogo") return make("pogo");
  if (a?.kind === "dash") return make("dash", undefined, { trail: 1 });
  if (a?.kind === "stagger") return make("stagger");
  if (air) {
    if (b.vy < -1.5) return make("rise");
    if (b.vy < 1.5) return make("apex");
    return make("fall");
  }
  if (player.tick - player.landedAt < 6) return make("land");
  if (Math.abs(player.travel ?? 0) > 0.1) return make(`run${Math.floor((player.stride ?? 0) / STRIDE_PER_POSE) % 6}`);
  const still = player.tick - (player.stillSince ?? player.tick);
  return make(Math.floor(tick / 60) % 2 ? "breathe" : "idle", undefined, idleLook(still));
}

// Idle look-around, by ticks standing still: after a few seconds the Vessel glances toward the
// camera on its way to looking back over its shoulder, returns, and later looks out at the camera. A one-tick-wide
// turn would pop, so every change of view passes through the front view for 6 ticks. Blinks every
// 3.2 s, never mid-turn.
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

export function vesselFittings(player) {
  return { wings: player.has("wings"), aegis: player.has("aegis"), lantern: player.has("lantern") };
}
