// The Clockwork Cloister's enemy, drawn in code from its lock (refs/locked/cloister-custodian.png
// and its notes; Milestone 4.7c).
//   Clockwork Custodian  strict side view, about 32 px tall: a faceless bronze bell-dome for a head
//                        (no eye, no glow), a narrow iron body on short jointed legs, a wooden chain
//                        drum on its back and a bell-shaped iron weight on the chain. Its tell is the
//                        only tall shape it makes: the weight wound up high behind it.
// Rims catch a little light so it reads on the court's dark floor.
import { figure, ramp, turn } from "./foe-kit.js";
import { CUSTODIAN, bellOnFloor } from "./cloister-actors.js";

const FLASH = [0.95, 0.93, 1.0];
const INK = [0.07, 0.06, 0.10];
const IRON = [0.30, 0.29, 0.39], IRON_LIT = [0.60, 0.58, 0.74], IRON_DARK = [0.16, 0.15, 0.22];
const BRONZE = [0.56, 0.40, 0.20], BRONZE_LIT = [0.86, 0.68, 0.38], BRONZE_DARK = [0.30, 0.20, 0.09];
const WOOD = [0.30, 0.20, 0.13], WOOD_LIT = [0.48, 0.34, 0.22];
const C_IRON = ramp([0.10, 0.095, 0.15], [0.19, 0.18, 0.26], [0.31, 0.30, 0.40], [0.47, 0.45, 0.58], [0.64, 0.62, 0.78]);
const C_BRONZE = ramp([0.24, 0.155, 0.075], [0.38, 0.26, 0.12], [0.56, 0.40, 0.20], [0.70, 0.52, 0.27], [0.90, 0.72, 0.42]);
const C_WOOD = ramp([0.18, 0.105, 0.065], [0.29, 0.18, 0.10], [0.42, 0.275, 0.15], [0.52, 0.35, 0.19], [0.66, 0.47, 0.27]);
const C_SLATE = ramp([0.09, 0.085, 0.14], [0.15, 0.14, 0.22], [0.23, 0.22, 0.33], [0.33, 0.31, 0.45]);
const CHAIN = [0.40, 0.38, 0.48], SPARK = [1.0, 0.82, 0.48];

function pen(rect, a, flash) {
  const f = a.face, x = Math.round(a.x), F = Math.round(a.feet), c = col => (flash ? FLASH : col);
  const px = (dx, h, w, col, mat, rows = 1) => rect(f > 0 ? x + dx : x - dx - w + 1, F - h, w, rows, c(col), mat);
  const disc = (cx, ch, r, col, mat) => { for (let y = -r; y <= r; y++) { const w = Math.round(Math.sqrt(r * r - y * y)); px(cx - w, ch + y, w * 2 + 1, col, mat); } };
  return { px, disc };
}

// Where the weight hangs: on its back at rest, wound up high behind in the tell, flying over the
// head in the swing, on the floor in front while slack, dragged home in the rewind.
export function weightAt(a) {
  const S = CUSTODIAN, st = a.state ?? "patrol", t = a.timer ?? 0, land = S.w / 2 + (a.lands ?? S.reach);
  const rest = [-12, 6], high = [-18, 46];
  if (st === "tell") { const r = Math.min(1, t / 20), sway = t > 20 ? Math.round(Math.sin(t * 0.5)) : 0; return [rest[0] + (high[0] - rest[0]) * r + sway, rest[1] + (high[1] - rest[1]) * r]; }
  const floor = bellOnFloor(a);
  if (floor !== null) return [Math.round(S.w / 2 + floor), 1];
  if (st === "swing") {
    const k = t / S.arc, ang = Math.PI * (1 - k);      // from behind over the top to the front
    const cx = (high[0] + S.w / 2 + S.inner + 7) / 2, rx = (S.w / 2 + S.inner + 7 - high[0]) / 2;
    return [Math.round(cx + Math.cos(ang) * rx), Math.round(1 + (high[1] - 1) * (1 - k) + Math.sin(ang) * 22)];
  }
  if (st === "rewind") { const k = Math.min(1, t / S.rewind), from = -S.w / 2 - 12; return [Math.round(from + (rest[0] - from) * (k - 0.7) / 0.3), Math.round(1 + (rest[1] - 1) * (k - 0.7) / 0.3)]; }
  return rest;
}

export function drawCustodian(rect, a) {
  if (!a.alive && Math.floor(a.dying / 3) % 2) return;
  const st = a.state ?? "patrol", t = a.timer ?? 0, flash = a.flash > 0 || !a.alive;
  const { px, disc } = pen(rect, a, flash);
  const m = { z: 0.15 }, M = e => ({ z: 0.15, e });
  const step = st === "patrol" && a.b.vx ? Math.floor(a.age / 4) % 2 : 0;
  const lean = st === "tell" ? Math.min(2, t >> 4) : st === "slack" ? 1 : 0;   // leans back to wind, forward when spent
  const lf = st === "slack" ? 1 : -lean;

  // The chain drum on its back, turning as it winds.
  const dx = -9 + lf, dh = 20;
  disc(dx, dh, 6, WOOD, M(0.08)); disc(dx, dh, 4, WOOD_LIT, M(0.12)); disc(dx, dh, 2, IRON_DARK, m);
  const spin = st === "tell" ? t * 0.4 : st === "rewind" ? -t * 0.6 : 0;
  for (let k = 0; k < 4; k++) { const ang = spin + k * Math.PI / 2; px(dx + Math.round(Math.cos(ang) * 5), dh + Math.round(Math.sin(ang) * 5), 1, IRON_LIT, M(0.2)); }
  // The chain from the drum to the weight.
  const [wx, wh] = weightAt(a), n = Math.max(2, Math.ceil(Math.hypot(wx - dx, wh - dh) / 3));
  const sag = st === "slack" ? (t >= CUSTODIAN.slack - CUSTODIAN.warn ? 0 : 4) : 0;
  // It meets the weight at the lug, or at the lip when the weight is flung up above the drum.
  const end = wh > dh + 8 ? wh : wh + 13;
  // The warning: a glint runs down the taut chain from the drum to the bell, once per ratchet click.
  const warn = st === "slack" && t >= CUSTODIAN.slack - CUSTODIAN.warn, glint = warn ? Math.floor(((t - CUSTODIAN.slack + CUSTODIAN.warn) % 5) / 5 * n) : -1;
  if (warn) for (let i = 1; i < n; i++) if (Math.abs(i - glint) <= 1) px(Math.round(dx + (wx - dx) * i / n), Math.round(dh + (end - dh) * i / n) + 1, 2, SPARK, M(0.9), 2);
  if (warn) { disc(dx, dh, 2, SPARK, M(t % 5 < 2 ? 1.0 : 0.4)); }
  for (let i = 1; i < n; i++) { const k = i / n; px(Math.round(dx + (wx - dx) * k), Math.round(dh + (end - dh) * k - sag * Math.sin(Math.PI * k)), 2, i % 2 ? CHAIN : IRON_LIT, M(i % 2 ? 0.15 : 0.3), 2); }

  // The body: a longcase clock walking, pitched forward over jointed legs, the bell-dome hung low before it.
  const g = figure(), wind = st === "tell" ? Math.min(1, t / 20) : 0, tick = st === "patrol" && a.b.vx ? Math.floor(a.age / 4) % 2 : 0;
  const pitch = -0.16 + wind * 0.34 - (st === "swing" ? 0.22 : st === "slack" ? 0.16 : 0) + (a.b.vx ? (tick ? 0.03 : -0.03) : 0), O = [-1, 9], P = (x, h) => turn([x, h], O, pitch);
  const stance = st === "tell" || st === "swing" || st === "slack" ? 3 : 0;
  for (const [lx, k, R] of [[4, 1, C_IRON.slice(0, 3)], [-4, 0, C_IRON]]) {       // the far leg, then the near
    const lift = st === "patrol" && a.b.vx && step === k ? 2 : 0, fx = lx + Math.sign(lx) * stance + (lift ? 2 : 0), kx = (lx + fx) / 2 + 1.5;
    g.limb([lx * 0.7, 9], [kx, 5.5 + lift], 1.6, 1.4, R); g.limb([kx, 5.5 + lift], [fx, 2 + lift], 1.4, 1.3, R); g.ell(kx, 5.5 + lift, 1.8, 1.8, C_BRONZE);
    g.poly([[fx - 2, lift], [fx - 2, 2.6 + lift], [fx + 1, 3 + lift], [fx + 4, 1 + lift], [fx + 4, lift]], C_BRONZE);
  }
  // The far arm, slack at its side.
  g.limb(P(7, 19), P(10, 13), 1.4, 1.2, C_IRON.slice(0, 3)); g.ell(...P(10, 11.5), 1.8, 1.8, C_IRON.slice(0, 3));
  // The case: a plinth, a waisted trunk between mouldings, an arched hood of dark slate; the works turn in a round well.
  const box = (x0, x1, h0, h1, R, at) => g.poly([P(x0, h0), P(x1, h0), P(x1, h1), P(x0, h1)], R, at);
  const grain = (k, h, x) => (k < 0.14 ? 0 : k > 0.86 ? 4 : (x * 7 + (h >> 2) * 5) % 9 === 0 ? 1 : 2);
  g.ell(...P(-0.5, 25), 8, 5.2, C_SLATE); box(-7, 6, 9, 26, C_WOOD, grain);
  box(-8.5, 7.5, 8, 11, C_WOOD, (k, h) => (k > 0.8 ? 4 : 1)); box(-8.5, 7.5, 10.6, 11.4, C_WOOD, () => 4);
  box(-8.5, 7.5, 24, 26, C_WOOD, k => (k > 0.8 ? 4 : 2)); box(-8.5, 7.5, 25.6, 26.4, C_WOOD, () => 4);
  const [wx0, wh0] = P(-1, 17), turnBy = (a.age ?? 0) * (st === "tell" ? 0.2 : st === "rewind" ? -0.3 : 0.03);
  g.ell(wx0, wh0, 5.2, 5.6, [[INK, 0]]);
  for (let k = 0; k < 16; k++) { const an = turnBy + k * Math.PI / 8; g.dot(wx0 + Math.cos(an) * (k % 2 ? 3.4 : 4.3), wh0 + Math.sin(an) * (k % 2 ? 3.4 : 4.3), IRON_LIT, 0.22); }
  for (let k = 0; k < 4; k++) { const an = turnBy + k * Math.PI / 2; for (const q of [1, 2]) g.dot(wx0 + Math.cos(an) * q, wh0 + Math.sin(an) * q, IRON, 0.14); } g.dot(wx0, wh0, BRONZE_LIT, 0.4);
  // The near arm: thrown up behind as it winds, braced ahead when the weight is out.
  const sh = P(-5.5, 21), el = st === "tell" ? P(-9 - wind, 24 + 4 * wind) : st === "slack" || st === "swing" ? P(-2, 15) : P(-7, 15), hd = st === "tell" ? P(-9, 24 + 11 * wind) : st === "slack" || st === "swing" ? P(5, 13) : P(-5, 10.5);
  g.limb(sh, el, 1.7, 1.4, C_IRON); g.limb(el, hd, 1.4, 1.5, C_IRON); g.ell(...sh, 2.2, 2.2, C_BRONZE); g.ell(...el, 1.7, 1.7, C_BRONZE); g.ell(...hd, 2.1, 2.1, C_IRON);
  // The head: a blank bronze bell worn as a face, its mouth black and empty. It nods a tick behind the body.
  const nod = pitch * 0.6 + (warn ? (t % 5 < 2 ? 0.07 : -0.05) : 0), [cx, ch] = P(8, 24 - (st === "slack" ? 2 : 0));
  g.poly([[-5, -5], [5, -5], [4, -7.5], [-4, -7.5]].map(q => turn([cx + q[0], ch + q[1]], [cx, ch], nod)), [[INK, 0]], () => 0);
  g.poly([[-6.6, -5], [6.6, -5], [5.4, -2], [5, 2], [3.4, 5], [0, 6.4], [-3.4, 5], [-5, 2], [-5.4, -2]].map(q => turn([cx + q[0], ch + q[1]], [cx, ch], nod)), C_BRONZE, (k, h) => (k < 0.16 ? 0 : k < 0.34 ? 1 : k > 0.62 && k < 0.8 ? 4 : k > 0.9 ? 1 : h > ch + 4 ? 3 : 2));
  g.poly([[-7, -5.6], [7, -5.6], [6.6, -4], [-6.6, -4]].map(q => turn([cx + q[0], ch + q[1]], [cx, ch], nod)), C_BRONZE, k => (k > 0.5 ? 4 : 1));
  const fin = turn([cx, ch + 8], [cx, ch], nod); g.ell(...fin, 1.5, 1.5, C_BRONZE);
  g.rim([0.74, 0.60, 0.46], 0.16, (x, h) => h > 9);
  g.outline(); g.clip(0); g.flush(rect, Math.round(a.x), Math.round(a.feet), a.face, 0.1495, flash);

  // The weight: a small iron bell on the chain, a bright rim and a lit lip.
  const live = st === "swing" && t >= CUSTODIAN.arc && t <= CUSTODIAN.arc + CUSTODIAN.active;
  // A heavy bell-weight, 12 px tall: a lug, a narrow crown, a flared lip with a bright edge.
  px(wx - 1, wh + 12, 3, IRON_LIT, M(0.3), 2);
  const wb = figure(), widths = [5, 7, 8, 8, 9, 9, 10, 11, 12, 12, 13, 14];
  widths.forEach((w, r) => { for (let k = 0; k < w; k++) { const u = k / (w - 1); wb.dot(wx - (w >> 1) + k, wh + 11 - r, ...C_BRONZE[u < 0.12 ? 0 : u < 0.32 ? 1 : u > 0.6 && u < 0.8 ? 4 : u > 0.92 ? 1 : r < 2 ? 3 : 2]); } });
  wb.dot(wx - 5, wh + 5, BRONZE_DARK, 0.05, 11); wb.dot(wx - 2, wh - 1 + (wh < 3 ? 1 : 0), IRON_LIT, 0.2, 4, 2);
  wb.outline(); wb.clip(0); wb.flush(rect, Math.round(a.x), Math.round(a.feet), a.face, 0.1492, flash);
  px(wx - 7, wh + 1, 14, BRONZE_LIT, { z: 0.149, e: live ? 0.9 : 0.4 }); px(wx - 7, wh, 14, BRONZE_DARK, { z: 0.149 });
  // The landing: grit thrown up either side of the weight.
  // The landing: a flash, grit thrown up, and sparks along the strip it has skidded over.
  if (live) {
    const lt = t - CUSTODIAN.arc;
    if (lt < 3) for (const [sx, sh] of [[-9, 2], [-12, 5], [-10, 9], [9, 2], [12, 5], [10, 9], [-4, 15], [4, 15]]) px(wx + sx, sh, 2, FLASH, M(1.0), 2);
    for (let sx = CUSTODIAN.w / 2 + CUSTODIAN.inner; sx < wx - 7; sx += 3) px(sx, 1 + ((sx + t) % 3 === 0 ? 1 : 0), 2, SPARK, M(0.9 - (wx - sx) * 0.012));
  }
  // The tell's last 16 ticks: a faint glint along the floor where the weight will run.
  if (st === "tell" && t >= CUSTODIAN.tell - 16) { const end = CUSTODIAN.w / 2 + (a.lands ?? CUSTODIAN.reach); for (let sx = CUSTODIAN.w / 2 + CUSTODIAN.inner; sx < end; sx += 4) px(sx, 0, 2, SPARK, M(0.25 + 0.02 * (t - CUSTODIAN.tell + 16))); }
  if (st === "rewind" && bellOnFloor(a) !== null && t % 2 === 0) px(wx + 8, 1, 2, SPARK, M(0.8));
  if (st === "slack" && t < 10) for (const sx of [-10, 9]) px(wx + sx, 1, 2, IRON_LIT, M(0.3));
}

export function cloisterActorLights(room) {
  const out = [];
  for (const a of room.actors ?? []) {
    if (!a.alive || a.kind !== "custodian") continue;
    out.push({ x: a.x, y: a.feet - 22, radius: 40, color: [0.86, 0.80, 0.92], intensity: 0.5, shadow: false });
    if (a.state === "swing" && a.timer >= CUSTODIAN.arc && a.timer < CUSTODIAN.arc + 6) { const [wx] = weightAt(a); out.push({ x: a.x + a.face * wx, y: a.feet - 4, radius: 34, color: [1.0, 0.80, 0.50], intensity: 1.4 * (1 - (a.timer - CUSTODIAN.arc) / 6), shadow: false }); }
    if (a.state === "tell") { const [wx, wh] = weightAt(a); out.push({ x: a.x + a.face * wx, y: a.feet - wh, radius: 22, color: [1.0, 0.86, 0.56], intensity: 1.0 * Math.min(1, a.timer / CUSTODIAN.tell), shadow: false }); }
  }
  return out;
}
