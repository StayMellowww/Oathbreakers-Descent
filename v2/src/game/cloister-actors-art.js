// The Clockwork Cloister's enemy, drawn in code from its lock (refs/locked/cloister-custodian.png
// and its notes; Milestone 4.7c).
//   Clockwork Custodian  strict side view, about 32 px tall: a faceless bronze bell-dome for a head
//                        (no eye, no glow), a narrow iron body on short jointed legs, a wooden chain
//                        drum on its back and a bell-shaped iron weight on the chain. Its tell is the
//                        only tall shape it makes: the weight wound up high behind it.
// Rims catch a little light so it reads on the court's dark floor.
import { CUSTODIAN, bellOnFloor } from "./cloister-actors.js";

const FLASH = [0.95, 0.93, 1.0];
const INK = [0.07, 0.06, 0.10];
const IRON = [0.30, 0.29, 0.39], IRON_LIT = [0.60, 0.58, 0.74], IRON_DARK = [0.16, 0.15, 0.22];
const BRONZE = [0.56, 0.40, 0.20], BRONZE_LIT = [0.86, 0.68, 0.38], BRONZE_DARK = [0.30, 0.20, 0.09];
const WOOD = [0.30, 0.20, 0.13], WOOD_LIT = [0.48, 0.34, 0.22];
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

  // Legs: short, jointed, a clockwork step.
  for (const [lx, lift] of [[-4, step], [2, 1 - step]]) {
    px(lx, 10 + lift, 3, IRON_DARK, m, 7); px(lx, 6 + lift, 3, BRONZE_DARK, m); px(lx - 1, 2 + lift, 5, IRON, m, 2); px(lx - 1, 2 + lift, 5, IRON_LIT, M(0.1));
  }
  // Body: a narrow iron case with bronze bands and a lit front edge.
  const bx = -5 + lf;
  // A bronze clock-case body, its back in shade, its front edge lit, a gear wheel on its side.
  px(bx, 24, 11, BRONZE, M(0.1), 14); px(bx, 24, 2, BRONZE_DARK, m, 14); px(bx + 10, 24, 1, BRONZE_LIT, M(0.25), 14);
  for (const h of [23, 11]) px(bx, h, 11, IRON_DARK, m);
  disc(bx + 5, 17, 4, IRON, M(0.12)); disc(bx + 5, 17, 2, BRONZE_DARK, m);
  for (let k = 0; k < 6; k++) { const ang = (a.age ?? 0) * (st === "tell" ? 0.2 : 0.03) + k * Math.PI / 3; px(bx + 5 + Math.round(Math.cos(ang) * 5), 17 + Math.round(Math.sin(ang) * 5), 1, IRON_LIT, M(0.25)); }
  // Arm: holds the chain at the drum while patrolling, reaches up as it winds, forward when spent.
  const arm = st === "tell" ? [[bx + 8, 22], [bx + 6, 27], [bx + 3, 30]] : st === "slack" ? [[bx + 9, 18], [bx + 12, 15], [bx + 14, 13]] : [[bx + 8, 20], [bx + 9, 16], [bx + 9, 13]];
  for (const [ax, ah] of arm) px(ax, ah, 2, IRON_DARK, m, 2);
  // The head: a faceless bronze bell-dome, no eye, a lit crown and a rim.
  const hx = bx + 5, hh = 31;
  // Rows from the crown down: narrow at the top, flaring to a rim, as a bell hangs.
  const widths = [4, 7, 9, 10, 11, 12, 13];
  widths.forEach((w, r) => px(hx - (w >> 1), hh + 1 - r, w, BRONZE, M(0.15)));
  px(hx - 7, hh - 6, 14, BRONZE_DARK, m); px(hx - 5, hh - 5, 10, BRONZE_LIT, M(0.3)); // the flared mouth, lit above
  px(hx - 4, hh - 7, 8, IRON_DARK, m);                                              // the neck under it
  px(hx - 1, hh + 1, 3, BRONZE_LIT, M(0.4)); px(hx + 3, hh - 1, 2, BRONZE_LIT, M(0.3), 4); // crown and lit front
  px(hx - (widths[2] >> 1), hh - 1, 1, BRONZE_DARK, m, 4);                          // the shaded back
  px(hx, hh + 3, 1, BRONZE_DARK, m, 2);                                             // the finial

  // The weight: a small iron bell on the chain, a bright rim and a lit lip.
  const live = st === "swing" && t >= CUSTODIAN.arc && t <= CUSTODIAN.arc + CUSTODIAN.active;
  // A heavy bell-weight, 12 px tall: a lug, a narrow crown, a flared lip with a bright edge.
  px(wx - 1, wh + 12, 3, IRON_LIT, M(0.3), 2);
  [5, 7, 8, 8, 9, 9, 10, 11, 12, 12, 13, 14].forEach((w, r) => { px(wx - (w >> 1), wh + 11 - r, w, BRONZE, M(0.15)); px(wx - (w >> 1), wh + 11 - r, 1, BRONZE_DARK, m); px(wx - (w >> 1) + w - 2, wh + 11 - r, 1, BRONZE_LIT, M(0.3)); });
  px(wx - 7, wh + 1, 14, BRONZE_LIT, M(live ? 0.9 : 0.35)); px(wx - 7, wh, 14, BRONZE_DARK, m);
  px(wx - 2, wh + 9, 2, BRONZE_LIT, M(0.5), 3);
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
