// The Vessel, drawn in code from the locked owner design (refs/locked/vessel-poses.png).
// Each pose is composed into a small key buffer, outlined, rim-lit, merged into runs and cached.
// Local space faces right: x grows forward, y grows down, feet rest on y = 0.
import { WEAPONS } from "./armory.js";

export const VESSEL_PALETTE = {
  k: [0.035, 0.03, 0.075], // outline
  r: [0.48, 0.44, 0.78],   // rim light, kept below the halo's value
  h: [0.19, 0.16, 0.35], H: [0.29, 0.25, 0.50], m: [0.11, 0.09, 0.21], // hood
  f: [0.025, 0.02, 0.05], e: [0.70, 0.66, 0.92],                    // face void, eyes
  c: [0.17, 0.14, 0.31], C: [0.26, 0.22, 0.45], n: [0.10, 0.085, 0.19], // cloak
  N: [0.10, 0.085, 0.19], M: [0.17, 0.14, 0.31],                    // cloak that never takes rim
  a: [0.13, 0.13, 0.19], A: [0.24, 0.24, 0.32], b: [0.46, 0.46, 0.55], // armour, buckle
  q: [0.08, 0.075, 0.13],                                          // far leg
  o: [0.17, 0.16, 0.24], p: [0.055, 0.05, 0.09],                   // near boot, far boot
  S: [0.90, 0.90, 0.99], g: [0.78, 0.57, 0.28],                    // blade, hilt
  x: [0.80, 0.78, 1.0], X: [0.80, 0.76, 1.0], z: [0.36, 0.34, 0.46], // halo, stripped halo
  w: [0.55, 0.53, 0.62], W: [0.75, 0.73, 0.82],                    // wings, pale bone
  i: [0.27, 0.26, 0.31], I: [0.50, 0.49, 0.56],                    // buckler
  L: [0.93, 0.58, 0.22], Y: [1.0, 0.87, 0.52],                     // lantern
};

const W = 48, H = 52, OX = 24, OY = 46;
const HALO = new Set(["x", "X", "z"]);
const NO_RIM = new Set(["S", "g", "L", "Y", "i", "I", "N", "M", "w", "W"]);

// Hood: a forward brim overhangs a recessed face; two small dim eyes sit low in the shadow.
const HOOD = [
  ".....hHHh.....",
  "...hhHHHHHh...",
  "..hhHHHHHHHh..",
  ".hhHHHHHHHHhh.",
  ".hhHHHHHHHHHhh",
  "hhhHHHHHmmmmhh",
  "hhhHHHHmfffffm",
  "hhhHHHmffffff.",
  "hhhhHHmffefef.",
  "hhhhhhmffffff.",
  ".hhhhhhmffffm.",
  ".hhhhhhhmmmm..",
  "..hhhhhhhhh...",
];
const COWL = ["..CCCCCCCCc...", ".nnnnnnnnnnn.."];
const TORSO = [
  ".ncccCCCCCcc..",
  "nccccCCCCCccc.",
  "nccccCCcaaAAa.",
  "ncccccCcaAaaa.",
  "nccccccabbbba.",
  "nnccccccaaaa..",
];
// Cloak hems and capes, anchored at the torso's back edge.
const HEMS = {
  rest: { at: [-2, 6], rows: ["nnnnnccc", ".nnnn.cn", "..n.nn.n", "...n..n."] },
  sway: { at: [-3, 6], rows: ["nnnnnccc", "nnn.nnc.", "n..n.n..", "n....n.."] },
  torn: { at: [0, 6], rows: [".n.nc...", "..n.n...", "....n..."] },
  trail: { at: [-7, 0], rows: ["....nnnn", ".nnnnccc", "nnn.nncc", "n..nnncc", "...n.nnc", "......nn"] },
  trail2: { at: [-7, 0], rows: ["...nnnnn", "nnnnnccc", ".n.nnncc", "..nn.ncc", "n....nnc", ".....n.n"] },
  rise: { at: [0, 6], rows: [".nncccc.", ".nncccn.", ".n.ncn..", "..n..n.."] },
  up: { at: [-6, -8], rows: ["N.N.....", "NN.N....", ".NNMN...", "..NMMN..", "...NMMM.", "....NMMM", ".....NMM", "......NM"] },
};
const SCARVES = {
  rest: { at: [-3, 0], rows: ["nnc", "nnc", ".nn", ".nn", "..n"] },
  trail: { at: [-6, 0], rows: ["nnn.nn", ".nnnnn", "....n."] },
  up: { at: [-4, -5], rows: ["N...", "NN..", ".NN.", "..NN", "..NN"] },
};
const WINGS = ["..wWW", ".wwWW", "wwwWW", "wwwW.", "wW.w.", "w..w.", "w...."];
const BUCKLER = [".ii.", "iIIi", "iIIi", ".ii."];
const LANTERN = [".g.", "LYL", "LYL", ".L."];

// Per-pose body layout. legs: [far, near] as [dx, lift]. bob lowers the upper body.
// Run: the body is low on contact (0, 2) and high on passing (1, 3), one stride in about 23 ticks.
export const POSES = {
  idle:     { ground: true, bob: 0, lean: 0, legs: [[0, 0], [0, 0]], hem: "rest", scarf: "rest", arm: 0.15 },
  breathe:  { ground: true, bob: 1, lean: 0, legs: [[0, 0], [0, 0]], hem: "sway", scarf: "rest", arm: 0.2 },
  run0:     { ground: true, bob: 1, lean: 1, legs: [[-3, 0], [3, 0]], hem: "trail", scarf: "trail", arm: 0.25 },
  run1:     { ground: true, bob: 0, lean: 1, legs: [[0, 3], [1, 0]], hem: "trail2", scarf: "trail", arm: 0.3 },
  run2:     { ground: true, bob: 1, lean: 1, legs: [[3, 0], [-3, 0]], hem: "trail", scarf: "trail", arm: 0.25 },
  run3:     { ground: true, bob: 0, lean: 1, legs: [[1, 0], [-1, 3]], hem: "trail2", scarf: "trail", arm: 0.3 },
  rise:     { bob: 0, lean: 0, legs: [[-1, 4], [1, 3]], hem: "rise", scarf: "rest", arm: -0.9 },
  apex:     { bob: 0, lean: 0, legs: [[-1, 2], [1, 1]], hem: "sway", scarf: "rest", arm: 0.4 },
  fall:     { bob: -1, lean: 0, legs: [[-2, 0], [2, 1]], hem: "up", scarf: "up", arm: 0 },
  land:     { ground: true, bob: 2, lean: 0, legs: [[-3, 0], [3, 0]], hem: "rest", scarf: "rest", arm: 0.18 },
  dash:     { ground: true, bob: 1, lean: 2, legs: [[-3, 1], [2, 0]], hem: "trail", scarf: "trail", arm: 0.25 },
  stagger:  { ground: true, bob: 1, lean: -1, legs: [[-1, 0], [1, 1]], hem: "sway", scarf: "rest", arm: 0.25 },
  strike:   { ground: true, free: true, bob: 1, lean: 1, legs: [[-3, 0], [3, 0]], hem: "sway", scarf: "trail", arm: 0.2 },
  pogo:     { bob: 0, lean: 0, legs: [[-1, 3], [1, 3]], hem: "up", scarf: "up", arm: Math.PI / 2 },
};

const ANGLES = 32;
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
  // Compare against the last kept pixel so a staircase keeps one pixel per step.
  const kept = [];
  for (let i = 0; i < points.length; i++) {
    const a = kept.at(-1), b = points[i + 1];
    if (a && b && Math.abs(a[0] - b[0]) === 1 && Math.abs(a[1] - b[1]) === 1) continue;
    kept.push(points[i]);
  }
  return kept;
}

function compose(poseId, angleStep, fit) {
  const pose = POSES[poseId];
  const grid = new Array(W * H).fill(null);
  const put = (x, y, key) => {
    const gx = Math.round(x) + OX, gy = Math.round(y) + OY;
    if (gx >= 0 && gy >= 0 && gx < W && gy < H) grid[gy * W + gx] = key;
  };
  const stamp = (rows, x0, y0) => rows.forEach((row, y) => {
    for (let x = 0; x < row.length; x++) if (row[x] !== "." && row[x] !== " ") put(x0 + x, y0 + y, row[x]);
  });
  const line = (x1, y1, x2, y2, key) => {
    const steps = Math.max(Math.abs(x2 - x1), Math.abs(y2 - y1), 1);
    for (let i = 0; i <= steps; i++) put(x1 + (x2 - x1) * i / steps, y1 + (y2 - y1) * i / steps, key);
  };

  const bob = pose.bob, lean = pose.lean;
  const torsoX = -7 + lean, torsoY = -12 + bob;
  const hoodX = -7 + lean, hoodY = torsoY - 13;
  const broken = !fit.wings && !fit.aegis && !fit.lantern;

  // Halo: a thorned crown arc above the hood, one long central thorn. Stripped, it dims and breaks.
  const cx = hoodX + 6, cy = hoodY + 3, radius = 8.5, from = Math.PI + 0.4, to = Math.PI * 2 - 0.4;
  const key = broken ? "z" : "X";
  for (const [x, y, t] of arcPixels(cx, cy, radius, from, to)) {
    if (broken && ((t > 4.2 && t < 4.5) || (t > 5.3 && t < 5.55))) continue;
    put(x, y, key);
  }
  for (let j = 0; j < 7; j++) {
    if (broken && (j === 1 || j === 5)) continue;
    const t = from + 0.15 + j * (to - from - 0.3) / 6;
    const length = j === 3 ? 3 : 2;
    for (let l = 1; l <= length; l++) put(cx + Math.cos(t) * (radius + l), cy + Math.sin(t) * (radius + l), key);
  }

  // Sword arm and Oathblade geometry. Raised behind the head, the blade goes behind the hood.
  const angle = angleStep / ANGLES * Math.PI * 2;
  const sx = torsoX + 9, sy = torsoY + 2;
  const hx = sx + Math.cos(angle) * 3, hy = sy + Math.sin(angle) * 3 + 1;
  let reach = 13;
  if (pose.ground && !pose.free && Math.sin(angle) > 0) reach = Math.min(reach, (-4 - hy) / Math.sin(angle));
  const sword = () => {
    line(sx, sy, hx, hy, "a");
    put(hx, hy, "A");
    const px = -Math.sin(angle), py = Math.cos(angle);
    line(hx - px * 1.5, hy - py * 1.5, hx + px * 1.5, hy + py * 1.5, "g");
    line(hx + Math.cos(angle) * 2, hy + Math.sin(angle) * 2, hx + Math.cos(angle) * reach, hy + Math.sin(angle) * reach, "S");
  };
  const behind = Math.sin(angle) < -0.3 && Math.cos(angle) < 0.3;

  if (fit.wings) stamp(WINGS, torsoX - 5, torsoY - 5);
  const scarf = SCARVES[pose.scarf];
  const hem = HEMS[broken && ["rest", "sway", "rise"].includes(pose.hem) ? "torn" : pose.hem];
  stamp(scarf.rows, torsoX + scarf.at[0], torsoY + scarf.at[1]);
  stamp(hem.rows, torsoX + hem.at[0], torsoY + hem.at[1]);

  const leg = ([dx, lift], hip, near) => {
    const fx = hip + dx, boot = near ? "o" : "p";
    for (let y = -6; y < -2 - lift; y++) { put(fx, y, near ? "a" : "q"); put(fx + 1, y, near ? "a" : "q"); }
    put(fx - (near ? 0 : 1), -2 - lift, boot); put(fx, -2 - lift, boot); put(fx + 1, -2 - lift, boot);
    put(fx + (near ? 2 : 0), -1 - lift, boot); put(fx, -1 - lift, boot); put(fx + 1, -1 - lift, boot);
  };
  leg(pose.legs[0], -3, false);
  stamp(TORSO, torsoX, torsoY);
  leg(pose.legs[1], 1, true);
  if (behind) sword();
  stamp(HOOD, hoodX, hoodY);
  stamp(COWL, torsoX, torsoY - 1);
  if (fit.lantern) stamp(LANTERN, torsoX + 2, torsoY + 4);
  const shieldOver = Math.sin(angle) > Math.sin(0.3);
  if (fit.aegis && !shieldOver) stamp(BUCKLER, torsoX + 11, torsoY - 1);
  if (!behind) sword();
  if (fit.aegis && shieldOver) stamp(BUCKLER, torsoX + 11, torsoY - 1);

  // Outline every empty pixel that touches the body (not the halo). Rim only cloth on the back and top.
  const filled = i => grid[i] && !HALO.has(grid[i]);
  const out = grid.slice();
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    const i = y * W + x;
    if (grid[i]) continue;
    const right = x + 1 < W && filled(i + 1), left = x > 0 && filled(i - 1);
    const below = y + 1 < H && filled(i + W), above = y > 0 && filled(i - W);
    if (!(right || left || below || above)) continue;
    const high = y < OY - 6;
    const rimRight = right && high && !NO_RIM.has(grid[i + 1]);
    const underHalo = (y > 0 && HALO.has(grid[i - W])) || (y > 1 && HALO.has(grid[i - 2 * W])) || (y > 2 && HALO.has(grid[i - 3 * W]));
    const rimBelow = below && high && !underHalo && !NO_RIM.has(grid[i + W]);
    out[i] = rimRight || rimBelow ? "r" : "k";
  }

  // Merge horizontal runs of one key.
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

function runsFor(poseId, angle, fit) {
  const step = ((Math.round(angle / (Math.PI * 2) * ANGLES) % ANGLES) + ANGLES) % ANGLES;
  const key = `${poseId}|${step}|${+fit.wings}${+fit.aegis}${+fit.lantern}`;
  let runs = cache.get(key);
  if (!runs) cache.set(key, runs = compose(poseId, step, fit));
  return runs;
}

// Draw at integer feet position. rect(x, y, w, h, rgb) uses world pixels.
export function drawVessel(rect, x, feet, facing, pose, fit, tint = null) {
  const runs = runsFor(pose.id, pose.angle, fit);
  const ox = Math.round(x), oy = Math.round(feet) - 1; // outline row sits on the floor line
  for (const [rx, ry, w, key] of runs) {
    if (tint && (key === "r" || HALO.has(key))) continue;
    const color = tint ?? VESSEL_PALETTE[key];
    rect(facing < 0 ? ox - rx - w : ox + rx, oy + ry, w, 1, color);
  }
}

// Pick a pose and sword angle from player state. Timings follow docs/reviews/m02b-motion.md.
// Pure: reads simulation state only, so rendering at any frame rate shows the same pose for a tick.
// player.stride grows 0.2025 per pixel run; one stride (four poses) spans 46 px, about 23 ticks.
const STRIDE_PER_POSE = 11.5 * 0.2025;
export function vesselPose(player, tick) {
  const b = player.b, a = player.action;
  const base = id => ({ id, angle: POSES[id].arm });
  if (a?.kind === "slash") {
    const [wind, active] = WEAPONS[a.id]?.frames ?? [4, 5, 9];
    const from = -65 * Math.PI / 180, to = 55 * Math.PI / 180;
    const t = a.age <= wind ? 0 : Math.min(1, (a.age - wind) / active);
    let angle = a.age <= wind ? -2.3 : from + (to - from) * t;
    if (a.up) angle = a.age <= wind ? 0.9 : 0.6 - t * 2.4;
    const id = b.grounded ? (a.age <= wind ? "breathe" : "strike") : "apex";
    return { id, angle, slash: a.age > wind && t < 1 ? { t, up: a.up } : null };
  }
  if (a?.kind === "pogo") return base("pogo");
  if (a?.kind === "dash") return base("dash");
  if (a?.kind === "stagger") return base("stagger");
  if (!b.grounded) {
    if (b.vy < -1.5) return base("rise");
    if (b.vy < 1.5) return base("apex");
    return base("fall");
  }
  if (player.tick - player.landedAt < 6) return base("land");
  if (Math.abs(player.travel ?? 0) > 0.1) return base(`run${Math.floor((player.stride ?? 0) / STRIDE_PER_POSE) % 4}`);
  return base(Math.floor(tick / 60) % 2 ? "breathe" : "idle");
}

export function vesselFittings(player) {
  return { wings: player.has("wings"), aegis: player.has("aegis"), lantern: player.has("lantern") };
}
