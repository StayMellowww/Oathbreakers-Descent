// The Vault's enemies, drawn in code from their locks (refs/locked/vault-bailiff.png and
// vault-scarab.png with their notes; Milestone 4.6c).
//   Brass Bailiff  a squat ledger-black guard under a dull-brass bucket helm with an unlit coin-slot
//                  visor, a great coin for a shield and a spiked coin-ball flail. Three beats: guard
//                  behind the shield, the flail overhead, the flail in the floor with the shield
//                  swung back.
//   Coin Scarab    a black beetle under a shell of banded coin, two dim amber eyes. Its tell is the
//                  only tall shape it makes: reared on its back legs, the shell split open.
// Rims catch a little light so both read on the dark vault floors.
import { figure, ramp, turn } from "./foe-kit.js";
import { BAILIFF, SCARAB, flailBox } from "./vault-actors.js";

const FLASH = [0.95, 0.93, 1.0];
const INK = [0.07, 0.06, 0.10], CLOTH = [0.14, 0.12, 0.20], CLOTH_LIT = [0.26, 0.23, 0.34];
const BRASS = [0.60, 0.46, 0.22], BRASS_LIT = [0.90, 0.74, 0.40], BRASS_DARK = [0.32, 0.23, 0.10];
const COIN = [0.74, 0.56, 0.24], COIN_LIT = [0.98, 0.84, 0.48], COIN_DARK = [0.40, 0.28, 0.10];
const V_CLOTH = ramp([0.055, 0.05, 0.09], [0.105, 0.095, 0.16], [0.165, 0.15, 0.24], [0.27, 0.245, 0.37]);
const V_IRON = ramp([0.12, 0.10, 0.155], [0.20, 0.175, 0.25], [0.30, 0.265, 0.36], [0.40, 0.36, 0.46], [0.56, 0.51, 0.62]);
const V_BRASS = ramp([0.26, 0.18, 0.08], [0.42, 0.30, 0.13], [0.58, 0.43, 0.20], [0.74, 0.57, 0.28], [0.94, 0.78, 0.44]);
const V_COIN = ramp([0.27, 0.175, 0.07], [0.42, 0.29, 0.11], [0.58, 0.425, 0.17], [0.72, 0.545, 0.235], [0.88, 0.70, 0.35], [1.0, 0.88, 0.56]);
const V_SHELL = ramp([0.045, 0.04, 0.07], [0.095, 0.085, 0.14], [0.17, 0.155, 0.235], [0.30, 0.275, 0.38]);
const IRON = [0.24, 0.23, 0.30], GLINT = [1.0, 0.92, 0.66], EYE = [0.86, 0.52, 0.18];

// Facing-aware pixel runs: dx forward of the centre, h up from the feet.
function pen(rect, a, flash) {
  const f = a.face, x = Math.round(a.x), F = Math.round(a.feet), c = col => (flash ? FLASH : col);
  const px = (dx, h, w, col, mat, rows = 1) => rect(f > 0 ? x + dx : x - dx - w + 1, F - h, w, rows, c(col), mat);
  const line = (x0, h0, x1, h1, col, mat, w = 1) => {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(h1 - h0))));
    for (let i = 0; i <= n; i++) px(Math.round(x0 + (x1 - x0) * i / n), Math.round(h0 + (h1 - h0) * i / n), w, col, mat);
  };
  const disc = (cx, ch, r, col, mat) => { for (let y = -r; y <= r; y++) { const w = Math.round(Math.sqrt(r * r - y * y)); px(cx - w, ch + y, w * 2 + 1, col, mat); } };
  return { px, line, disc };
}

// ---- Brass Bailiff -------------------------------------------------------------------------------

export function drawBailiff(rect, a) {
  if (!a.alive && Math.floor(a.dying / 3) % 2) return;
  const st = a.state ?? "patrol", t = a.timer, flash = a.flash > 0 || !a.alive;
  const { px, line, disc } = pen(rect, a, flash);
  const m = { z: 0.15 }, M = e => ({ z: 0.15, e });
  const open = st === "recover" || st === "rise" || (st === "slam" && t >= BAILIFF.steps);
  const bent = st === "recover" ? Math.min(3, t >> 1) : st === "rise" ? Math.max(0, 3 - (t >> 2)) : 0;
  const walk = st === "patrol" && a.b.vx ? Math.floor(a.age / 12) % 2 : 0;

  // The flail: a haft from the fist, an iron chain, a spiked ball of fused coin.
  const ball = (bx, bh, lit = 0) => {
    // Coins fused in a ball: lit from above, notched where their edges stand out.
    const b = figure(), cx = Math.round(bx), ch = Math.round(bh);
    b.ell(cx, ch, 5, 5, V_COIN, { pat: (u, v, i) => ((Math.round(u * 5) * 3 + Math.round(v * 5) * 5 + 40) % 7 === 0 ? 0 : lit ? [V_COIN[Math.min(5, i + 1)][0], V_COIN[i][1] + lit] : i) });
    for (const [q, r] of [[0, 6], [6, 1], [-6, 1], [4, -4], [-4, -4], [4, 5], [-4, 5]]) b.dot(cx + q, ch + r, BRASS_LIT, 0.4 + lit);
    b.outline(); b.clip(0); b.flush(rect, Math.round(a.x), Math.round(a.feet), a.face, 0.1498, flash);
  };
  const chain = (x0, h0, x1, h1) => { const n = Math.ceil(Math.hypot(x1 - x0, h1 - h0) / 3); for (let i = 1; i < n; i++) px(Math.round(x0 + (x1 - x0) * i / n), Math.round(h0 + (h1 - h0) * i / n), 1, IRON, M(0.15), 2); };
  let fist, ballAt;
  if (st === "tell") {
    const r = Math.min(1, t / 12);
    fist = [-2 - 4 * r, 26 + 16 * r];
    ballAt = [-8 - 6 * r + Math.round(Math.sin(t * 0.6) * 2), 40 + 18 * r];
  } else if (st === "slam" && t <= BAILIFF.steps) {
    const k = t / BAILIFF.steps;
    fist = [6 + 4 * k, 40 - 14 * k];
    ballAt = [Math.round(-6 + (BAILIFF.w / 2 + (a.reachNow || BAILIFF.reach) - 4 + 6) * k), Math.round(60 - 56 * k)];
  } else if (open) {
    const up = st === "rise" ? Math.min(1, t / BAILIFF.rise) : 0;
    fist = [10, 18 + 6 * up];
    ballAt = [Math.round(BAILIFF.w / 2 + (a.reachNow || 30) - 4 - 20 * up), 4 + Math.round(14 * up)];
  } else {
    fist = [-6, 16 + walk];
    ballAt = [-9, 5 + walk];
  }

  // The great coin: seen a little from the side, so its edge shows and the guard behind it does too. Milled rim, a
  // worn crown struck in the middle, a ring of old lettering.
  const g = figure();
  const shield = (cx, ch, rx, ry, back = false) => {
    g.ell(cx - (back ? -2 : 2), ch, rx, ry, V_COIN.slice(0, 2), { pat: (u, v) => (Math.round(v * ry * 2) % 2 ? 0 : 1) });   // its edge
    g.ell(cx, ch, rx, ry, V_COIN, { pat: (u, v, i) => { const d = Math.hypot(u, v); if (back) return d > 0.86 ? 3 : Math.abs(u) < 0.12 || Math.abs(v) < 0.1 ? 0 : 1; if (d > 0.88) return u + v > 0 ? 5 : 3; if (d > 0.78) return 0; if (d > 0.6) return Math.floor((Math.atan2(v, u) + 4) * 7) % 3 ? 2 : 1; return d > 0.53 ? 1 : Math.max(2, i); } });
    if (back) { g.ell(cx, ch, 2, 2.4, V_IRON); return; }
    for (const [dx, dh, w] of [[-3, -3, 7], [-3, -2, 7], [-3, 0, 1], [0, 0, 1], [3, 0, 1], [-3, -1, 7], [-3, 1, 1], [0, 1, 1], [3, 1, 1], [0, 2, 1]]) g.dot(cx + dx, ch + dh, COIN_DARK, 0.1, w);
    g.dot(cx - rx * 0.1, ch + ry * 0.68, GLINT, 0.6, 3);
  };
  if (open) shield(-12 + bent, 19 - bent, 8, 11, true);
  // Legs: ledger-black hose, brass sabatons. A short, heavy step.
  for (const [lx, k] of [[5, 1], [-5, 0]]) { const lift = walk === k && a.b.vx ? 1.6 : 0, fx = lx + (open ? Math.sign(lx) * 2 : 0); g.limb([lx * 0.8, 12], [fx, 4 + lift], 3, 2.6, V_CLOTH); g.poly([[fx - 3, lift], [fx - 3, 3 + lift], [fx + 1, 4 + lift], [fx + 5, 1.6 + lift], [fx + 5, lift]], V_BRASS); }
  // A long black coat, split at the hem, belted in brass, a chain of office across it.
  const B = (x, h) => [x + bent * Math.min(1, h / 26), h - bent * Math.min(1, h / 26)];
  g.poly([B(-8, 29), B(8, 29), B(9, 15), [9, 7], [3, 6], [1, 10], [-2, 6], [-9, 7], B(-8, 15)], V_CLOTH, (k, h, x) => (Math.abs(k - 0.55) < 0.05 ? 0 : (x + 20) % 5 === 0 && h < 15 ? 0 : k > 0.82 ? 3 : k < 0.16 ? 1 : 2));
  g.poly([B(-8.5, 16), B(8.5, 16), B(8.5, 14), B(-8.5, 14)], V_BRASS, k => (k > 0.6 ? 4 : 2)); g.dot(...B(1, 17), COIN_LIT, 0.4, 3, 4);
  for (let k = -5; k <= 6; k++) g.dot(...B(k, 24 - 3 * Math.sin((k + 5) / 11 * Math.PI)), k % 2 ? BRASS_LIT : BRASS_DARK, 0.2);
  for (const q of [8, -7]) { g.ell(...B(q, 25), 4.2, 3, V_IRON); g.ell(...B(q, 28), 4.8, 4, V_IRON, { pat: (u, v, i) => (v < -0.5 ? V_BRASS[3] : i) }); }
  // The helm: a great iron bucket with a dented cheek, a heavy brass brow that overhangs it, and an unlit coin slot.
  const H = (x, h) => [x + bent * 2, h - bent * 2 + (walk ? -0.5 : 0)];
  g.poly([H(-6, 28), H(5, 27), H(8, 30), H(8.5, 40), H(-6.5, 40), H(-7, 32)], V_IRON, (k, h) => (k < 0.12 ? 0 : k < 0.3 ? 1 : k > 0.66 && k < 0.84 ? 4 : k > 0.93 ? 2 : (h * 3 + Math.round(k * 14)) % 11 === 0 ? 1 : 2));
  g.poly([H(-8, 39), H(10, 39), H(9.5, 42), H(-7.5, 42)], V_BRASS, (k, h) => (h >= H(0, 42)[1] - 0.5 ? 4 : k < 0.15 ? 1 : 3)); g.poly([H(-8.5, 36.5), H(-6, 36.5), H(-6, 39), H(-8.5, 39)], V_BRASS);
  const [sx, sh] = H(1, 36); g.dot(sx - 1, sh + 1, BRASS_LIT, 0.4, 9); g.dot(sx - 1, sh, INK, 0, 9, 3); g.dot(sx - 1, sh - 3, BRASS_DARK, 0.1, 9);
  for (const k of [0, 3, 6]) g.dot(sx + k, sh - 5, INK, 0, 1, 2);                                   // breaths
  g.rim([0.52, 0.47, 0.60], 0.18, (x, h) => h > 8 && h < 39);
  g.outline(); g.clip(0); g.flush(rect, Math.round(a.x), Math.round(a.feet), a.face, 0.1505, flash);

  // Arm and flail.
  const arm = figure(), sl = [open ? 7 + bent : -6, 26 - bent], eb = [(sl[0] + fist[0]) / 2 + (st === "tell" ? -3 : 2), (sl[1] + fist[1]) / 2 - 2];
  arm.limb(sl, eb, 2.8, 2.4, V_CLOTH); arm.limb(eb, fist, 2.4, 2, V_CLOTH); arm.ell(...eb, 2.4, 2.4, V_IRON); arm.ell(...fist, 2.7, 2.6, V_BRASS);
  arm.outline(); arm.flush(rect, Math.round(a.x), Math.round(a.feet), a.face, 0.1502, flash);
  const haft = [fist[0] + Math.sign(ballAt[0] - fist[0]) * 3, fist[1] + Math.sign(ballAt[1] - fist[1]) * 3];
  line(fist[0], fist[1], haft[0], haft[1], BRASS_DARK, m, 2);
  chain(haft[0], haft[1], ballAt[0], ballAt[1]);
  const hot = st === "tell" && t > BAILIFF.tell - 12;
  ball(ballAt[0], ballAt[1], hot ? 0.5 : 0);
  if (hot) { const g = 2 + ((t >> 1) % 3); px(ballAt[0] - g, ballAt[1] + 6, g * 2 + 1, GLINT, M(1.1)); for (let i = -g; i <= g; i++) px(ballAt[0], ballAt[1] + 6 + i, 1, GLINT, M(1.1)); }
  // The landing: coin and grit kicked up where the ball strikes the floor.
  if (flailBox(a)) for (let k = 0; k < 5; k++) px(ballAt[0] - 8 + k * 4, 2 + ((k * 7 + t) % 5), 2, k % 2 ? COIN_LIT : COIN, M(0.6));

  // In front: the great coin shield on guard. A turned blow rings white across its face.
  if (!open) {
    const front = figure(), body = g.ell, spot = g.dot;
    g.ell = front.ell; g.dot = front.dot; shield(12, 18 + walk, 8.5, 13); g.ell = body; g.dot = spot;
    front.outline(); front.clip(0); front.flush(rect, Math.round(a.x), Math.round(a.feet), a.face, 0.149, flash);
    if (a.ward > 0) for (let i = -6; i <= 6; i++) px(19 - Math.round(Math.abs(i) * 0.3), 18 + i, 1, GLINT, { z: 0.1485, e: 0.4 + a.ward * 0.08 });
  }
}

// ---- Coin Scarab ---------------------------------------------------------------------------------

export function drawScarab(rect, a) {
  if (!a.alive && Math.floor(a.dying / 3) % 2) return;
  const st = a.state ?? "patrol", t = a.timer, flash = a.flash > 0 || !a.alive;
  const { px, line, disc } = pen(rect, a, flash);
  const m = { z: 0.15 }, M = e => ({ z: 0.15, e });
  const g = figure(), rate = st === "roll" ? 2 : 5;
  const lay = z => { g.outline(); g.clip(0); g.flush(rect, Math.round(a.x), Math.round(a.feet), a.face, z, flash); };
  // The shell: coins lapped like slates, each row a course of round edges, dark where one tucks under the next.
  const coins = (rx, ry, slide = 0, hot = 0) => (u, v, i) => {
    const row = Math.floor((v * ry + 20) / 3), col = u * rx + (row % 2) * 2 + slide + 40, k = ((col % 4) + 4) % 4, low = ((v * ry + 20) % 3) < 1;
    const s = low ? (k < 1 ? 0 : 1) : k < 0.8 ? i - 1 : i + (((v * ry + 20) % 3) >= 2 ? 1 : 0), q = V_COIN[Math.max(0, Math.min(5, s))];
    return hot && s >= 4 ? [q[0], q[1] + hot] : q;
  };
  const leg = (hip, knee, foot) => { g.limb(hip, knee, 1.3, 1, V_SHELL); g.limb(knee, foot, 1, 0.7, V_SHELL); };
  // The head: a black plate with a short forked horn, feelers, and two dim eyes.
  const head = (hx, hh, tilt = 0) => {
    const T = (x, h) => turn([hx + x, hh + h], [hx, hh], tilt);
    g.ell(hx, hh, 4.2, 3.6, V_SHELL); g.limb(T(3, 0), T(6, 2.5), 1.2, 0.8, V_SHELL); g.limb(T(6, 2.5), T(6.5, 5), 0.8, 0.5, V_SHELL); g.limb(T(3, -2), T(5.5, -2.5), 0.9, 0.5, V_SHELL);
    g.dot(...T(1, 1), EYE, 0.6); g.dot(...T(3, 1), EYE, 0.6);
  };
  if (st === "tell") {
    // Rears about its hind feet over ten ticks: the ridged belly to the Vessel, the shell split from the shoulder and
    // thrown open behind like two lids, hoarded coin bright in the gap. The only tall shape it makes.
    const r = Math.min(1, t / 10), tilt = r * 1.05, T = (x, h) => turn([x, h], [-8, 4], tilt), shake = t > 16 ? Math.sin(t * 1.1) * 0.03 : 0;
    leg(T(-7, 5), [-11, 5], [-10, 0]); leg(T(-4, 5), [-4, 5], [-3, 0]);
    // The far lid, then the near, hinged at the shoulder.
    for (const [open, R, dim] of [[0.95 * r + shake, V_COIN.slice(0, 4), 1], [0.42 * r - shake, V_COIN, 0]]) {
      const hinge = T(7, 8), mid = turn(T(-3, 10), hinge, -open);
      g.ell(...mid, 10.5, 4.6, R, { rot: tilt - open, pat: dim ? (u, v, i) => (Math.round(u * 10.5 + 30) % 3 === 0 ? 0 : v < -0.4 ? 0 : i) : coins(10.5, 4.6, 0, 0.35) });
      if (!dim) for (let k = 0; k < 7; k++) { const q = turn(T(-10 + k * 2.4, 6.4), hinge, -open * 0.45); if (r > 0.6) g.dot(...q, k % 2 ? COIN_LIT : COIN, 0.5 + 0.02 * t); }
    }
    g.ell(...T(-1, 6), 9.5, 3.8, V_SHELL, { rot: tilt, pat: (u, v, i) => (v < 0.15 && Math.round(u * 9.5 + 30) % 3 === 0 ? 3 : i) });   // the ridged belly
    const [hx, hh] = T(11, 6); head(hx, hh, tilt * 0.35);
    for (const [k, u] of [[0, 1], [1, 5], [2, 8]]) { const p = T(u, 3), w = Math.sin(t * 0.5 + k * 2) * 1.5; leg(p, [p[0] + 4, p[1] + 1 + w * 0.4], [p[0] + 6, p[1] - 3 + w]); }
    lay(0.15);
    if (t > SCARAB.tell - 10) { const q = 2 + ((t >> 1) % 2), z = { z: 0.149, e: 1.0 }; px(Math.round(hx) + 4 - q, Math.round(hh) + 7, q * 2 + 1, GLINT, z); for (let i = -q; i <= q; i++) px(Math.round(hx) + 4, Math.round(hh) + 7 + i, 1, GLINT, z); }
  } else if (st === "skid" || st === "right") {
    // On its back, the shell rocking on the floor like a bowl, its legs pawing the air.
    const rock = st === "skid" ? Math.sin(t * 0.5) * 0.10 : 0, k = st === "right" ? Math.min(1, Math.max(0, t - 1) / (SCARAB.right - 1)) : 0, up = 5 * k;
    g.ell(0, 8 + up, 11, 8, V_COIN, { rot: rock + k * 0.5, pat: (u, v, i) => (v > 0.12 ? null : coins(11, 8)(u, v, i + 1)) });
    g.ell(0, 9.5 + up, 9, 2.8, V_SHELL, { rot: rock, pat: (u, v, i) => (Math.round(u * 9 + 30) % 3 === 0 ? 3 : i) });
    for (const [i, x] of [[0, -6], [1, -1], [2, 4]]) { const w = Math.sin(a.age * 0.45 + i * 2.1) * 2.5; leg([x, 11 + up], [x + 2 + w * 0.5, 15 + up], [x + 1 + w, 18 + up]); }
    head(11, 7 + up, -0.6); lay(0.15);
    if (st === "skid" && t < 16) for (let k = 0; k < 3; k++) px(-14 - k * 5, 1 + (k % 2), 2, COIN_LIT, M(0.5));
  } else if (st === "roll") {
    // Tucked: head and legs drawn in, a wheel of coin, its courses streaming round it.
    for (const x of [-6, 0, 5]) g.dot(x, 1, INK, 0, 3, 2);
    g.ell(-1, 7, 11.5, 7, V_COIN, { pat: (u, v, i) => { const an = Math.atan2(v, u) - a.age * 0.5, d = Math.hypot(u, v); return d > 0.9 ? 1 : Math.floor((an + d * 1.5 + 60) * 2.2) % 3 === 0 ? 0 : (Math.floor(d * 5) % 2 ? i : i + 1); } });
    g.ell(10, 5, 2.6, 2.8, V_SHELL); g.dot(11, 6, EYE, 0.6); lay(0.15);
    for (let k = 0; k < 4; k++) { px(-16 - k * 5, 5 + k * 2, 7 - k, COIN_DARK, M(0.3 - k * 0.05)); if (k % 2) px(-18 - k * 5, 3 + k, 1, COIN_LIT, M(0.5)); }
  } else {
    // The scuttle: legs in two sets of three, the shell riding level, the head bobbing a beat behind.
    const go = a.b.vx ? 1 : 0, bob = go ? Math.floor(a.age / 6) % 2 : 0;
    for (const [i, x] of [[0, -8], [1, -1], [2, 6]]) { const w = go ? Math.sin(a.age / rate * Math.PI * 0.5 + i * Math.PI) : 0.3 * (i - 1); leg([x, 5], [x + w * 1.5 + (i - 1) * 2, 5.5 + Math.max(0, w)], [x + w * 3 + (i - 1) * 3, 0.4 + Math.max(0, w) * 1.5]); }
    head(11, 6 + (go ? 1 - bob : 0) * 0.7);
    g.ell(-2, 5 + bob, 11.5, 9.5, V_COIN, { pat: (u, v, i) => (v < -0.12 ? null : v < 0 ? V_SHELL[1] : Math.abs(u - 0.62 + v * 0.35) < 0.06 ? 0 : coins(11.5, 9.5)(u, v, i)) });
    lay(0.15);
  }
}

// A faint pool of light on each so it reads on the dark vault floors, flaring gold on its tell.
export function vaultActorLights(room) {
  const out = [];
  for (const a of room.actors ?? []) {
    if (!a.alive) continue;
    if (a.kind === "bailiff") {
      out.push({ x: a.x + a.face * 6, y: a.feet - 26, radius: 44, color: [0.86, 0.78, 0.86], intensity: 0.55, shadow: false });
      if (a.state === "tell") out.push({ x: a.x - a.face * 10, y: a.feet - 58, radius: 22, color: [1.0, 0.84, 0.50], intensity: 1.1 * (a.timer / BAILIFF.tell), shadow: false });
    }
    if (a.kind === "scarab") out.push({ x: a.x, y: a.feet - 14, radius: a.state === "tell" ? 30 : 26, color: [1.0, 0.86, 0.56], intensity: a.state === "tell" ? 1.0 : 0.45, shadow: false });
  }
  return out;
}
