// Midas-Vane, drawn in code from his lock (refs/locked/midas-turn.png with its notes; 4.6d).
// A tall, gaunt auditor: the crown grown into his skull as gold tines; a dull-gold face mask with
// dark eye cuts and no glow; a ledger-black robe sewn with coins, a coin-button placket down its
// front (the coins he scatters); the treasury scales worn as a yoke across his shoulders, a pan
// hanging at each end; the ledger chained to his hand. Gold hands, long fingers.
//
// drawMidas draws the figure in every pose; drawMidasEffects draws, under him, the loose coins,
// the Audit's mark and stamp, the Back Tally's swipe and Dividend's pour.
import { ARENA, V } from "./midas.js";
import { CLAY, GLOW as SHINE, PALETTE, sculpt } from "./midas-sculpt.js";
import { hash } from "./materials.js";

const FLASH = [0.95, 0.93, 1.0];
const INK = [0.06, 0.05, 0.09], ROBE = [0.11, 0.10, 0.16], ROBE_LIT = [0.22, 0.20, 0.30], ROBE_RIM = [0.34, 0.30, 0.42];
const GOLD = [0.66, 0.50, 0.22], GOLD_LIT = [0.92, 0.76, 0.40], GOLD_DARK = [0.34, 0.24, 0.10];
const MASK = [0.62, 0.50, 0.28], COIN = [0.80, 0.62, 0.26], COIN_LIT = [1.0, 0.88, 0.52], GLINT = [1.0, 0.95, 0.78];
const PAGE = [0.78, 0.72, 0.56], BOOK = [0.16, 0.10, 0.09], IRON = [0.26, 0.25, 0.32];

// Facing-aware pixel runs: dx forward of the centre, h up from the feet.
// gone: 0 to 1 as the claim draws his Greed out of him (1 once spent); his gold dulls to ash.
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

// The pose: how far he has sunk (kneeling), how high his hem floats, the yoke's tilt, where the
// ledger is held (dx, h, open or shut), the back arm, and the front pan's swing.
function pose(a, tick) {
  const st = a.state ?? "ready", t = a.timer;
  const p = { sink: 0, lift: 0, lean: 0, tilt: 0, raise: 0, book: { dx: 10, h: 22, open: false }, backArm: 0, pan: null, sweep: 0, trail: 0, bow: 0 };
  const K = Math.min(1, t / 10);
  switch (st) {
    case "dormant": p.tilt = Math.sin(tick / 50) * 0.25; p.book = { dx: 10, h: 30, open: true }; break;
    case "reveal":
      if (t >= V.reveal.turn - 6 && t < V.reveal.spill + 12) p.sweep = Math.min(1, Math.max(0, (t - V.reveal.spill + 14) / 14));
      p.book = { dx: 10, h: 30, open: t < V.reveal.turn }; break;
    case "slamTell": p.book = { dx: -2 - 4 * K, h: 62 + 22 * K, open: false, overhead: true }; p.lean = -2 * K; break;
    case "slam": {
      const k = Math.min(1, t / V.slam.lurchTicks);
      p.book = { dx: -4 + 40 * k, h: 82 - 80 * k, open: false, overhead: k < 0.5 }; p.lean = 6 * k; p.sink = 6 * k; break;
    }
    case "stuck": p.book = { dx: 36, h: 2, open: false, floor: true }; p.lean = 6; p.sink = 6 - Math.max(0, (t - V.slam.punish + 10) * 0.6); break;
    case "weighTell": p.tilt = Math.min(1, t / 12); p.lean = -3 * Math.min(1, t / 12); p.grip = Math.min(1, t / 10); break;
    case "weigh": p.tilt = a.pan ? 1 - 0.6 * Math.min(1, a.pan.d / 40) : 0; p.pan = a.pan ? a.pan.d : null; break;
    case "settle": p.tilt = Math.sin(t * 0.4) * 0.4 * (1 - t / 30); break;
    case "auditTell": p.book = { dx: 12, h: 34, open: true, write: true }; break;
    case "auditRise": case "glide": case "auditDrop":
      p.lift = ARENA.floor - a.feet; p.trail = st === "glide" ? 1 : 0.5; p.book = { dx: 10, h: 30, open: false }; break;
    case "stamped": { const k = Math.max(0, 1 - Math.max(0, t - V.audit.punish + 12) / 12); p.sink = 22 * k; p.bow = 10 * k; p.book = { dx: 20, h: 2, open: false, floor: true }; break; }
    case "collectTell": case "collect": p.raise = 3; p.book = { dx: 12, h: 50, open: true, high: true }; p.tilt = Math.sin(tick * 0.5) * 0.1; break;
    case "count": p.sink = 26; p.bow = 12; p.book = { dx: 16, h: 2, open: true, floor: true }; p.count = true; break;
    case "tallyTell": p.backArm = Math.min(1, t / 8); break;
    case "tally": p.backArm = t <= V.tally.active ? 1 + t / V.tally.active : Math.max(0, 2 - (t - V.tally.active) / 10); break;
    case "dividendTell": case "dividend": p.book = { dx: 12, h: 50, open: true }; p.lean = -4; p.raise = 10 * K; p.wide = K; break; // the book held open at the chest, the other arm flung wide, the yoke raised: never the slam's overhead
    case "drained": p.book = { dx: 10, h: 76 - Math.min(46, t * 3), open: true }; break;
    case "burst": p.sink = 4 * Math.max(0, 1 - t / 20); p.lean = -4 * Math.max(0, 1 - t / 30); p.book = { dx: 12, h: 26, open: true }; p.burst = t; break;
    case "kneel": p.sink = 22; p.bow = 12; p.tilt = 0.8; p.book = { dx: -10, h: 2, open: false, floor: true }; break;
    case "rise": { const d = V.h - (a.b?.h ?? V.h); p.sink = d * 0.65; p.bow = d * 0.3; p.book = { dx: 10, h: 22 - d * 0.4, open: a.phase === 2 }; break; }
    case "defeated": p.sink = 26; p.bow = 12; p.book = { dx: 18 + Math.min(6, t / 10), h: 14, open: false, offered: true }; break;
  }
  if (a.phase === 2 && !["slamTell", "slam", "stuck"].includes(st)) p.book.open = true; // phase two: the chain dropped, the book held open
  return p;
}

export function drawMidas(rect, a, tick) {
  if (!a.alive && a.state !== "defeated") return;
  const P = pose(a, tick), r = Math.round, st = a.state, b = P.book;
  const p = { sink: r(P.sink), lean: r(P.lean), bow: r(P.bow), tilt: r(P.tilt * 7) / 7, raise: r(P.raise), trail: P.trail, pan: P.pan === null ? null : r(P.pan), grip: P.grip ? r(P.grip * 8) / 8 : 0, backArm: r(P.backArm * 8) / 8, wide: P.wide ? r(P.wide * 8) / 8 : 0,
    walk: st === "ready" && a.b.vx !== 0 ? Math.floor(a.age / 10) % 2 : 0, poor: a.phase === 2, chain: a.phase !== 2, book: { dx: r(b.dx + (b.overhead ? 2 : 6)), h: r(b.h - (b.open || b.floor || b.overhead ? 0 : 6) - P.lift), open: b.open, floor: b.floor, overhead: b.overhead } };
  if (P.lift) p.book.h = 24;
  sculpt(p); CLAY.emit(rect, a.x, a.face, ARENA.floor - r(P.lift), a.flash > 0 ? PALETTE.map((c, i) => (i > 1 ? FLASH : c)) : PALETTE, SHINE, 0.15);
}

// ---- Effects under the figure -----------------------------------------------------------------------
export function drawMidasEffects(rect, a, tick) {
  const F = ARENA.floor, m = e => ({ z: 0.16, e });
  // The Audit's mark: a gilt ledger line across 40 px of floor at the Vessel's feet, bracketed,
  // brightening through the tell and held while he glides.
  if (["auditTell", "auditRise", "glide", "auditDrop"].includes(a.state) && a.mark !== null) {
    const k = a.state === "auditTell" ? Math.min(1, a.timer / a.tell) : 1, w = V.audit.mark, x0 = Math.round(a.mark - w / 2);
    for (let x = 0; x < w; x += 2) if (x < 4 || x >= w - 4 || hash(x, tick >> 2) > 0.5 - 0.5 * k) rect(x0 + x, F - 2, 2, 1, GOLD_LIT, m(0.5 + 0.9 * k));
    const h = 2 + Math.round(k * 5);
    for (const bx of [x0, x0 + w - 1]) rect(bx, F - 1 - h, 1, h, GOLD_LIT, m(0.6 + k));
    // A tally stroke for each line written, above the mark.
    for (let i = 0; i < Math.round(k * 5); i++) rect(x0 + 12 + i * 4, F - 8 - (i === 4 ? 0 : 0), 1, 4, GOLD, m(0.5 + 0.5 * k));
  }
  if (a.stamp) {
    const t = a.stamp.t, x = Math.round(a.stamp.x);
    rect(x - V.audit.stampW / 2, F - 2, V.audit.stampW, 2, GLINT, m(1.8 * (1 - t / V.audit.stampTicks)));
    for (let i = 0; i < 10; i++) rect(x + Math.round((hash(i, 1) - 0.5) * 50 * (t + 1) / 6), F - 3 - Math.round(hash(i, 2) * 10 * (1 - t / 6)), 1, 1, GOLD_LIT, m(1.2));
  }
  // The Back Tally: the ledger's chain whipped round behind him.
  if (a.state === "tally" && a.timer <= V.tally.active) {
    const back = a.x - a.face * V.w / 2, k = a.timer / V.tally.active;
    for (let i = 0; i < 16; i++) {
      const ang = Math.PI * (0.15 + 0.7 * (i / 15)) , r = V.tally.reach * (0.5 + 0.5 * k);
      rect(Math.round(back - a.face * Math.sin(ang) * r), Math.round(F - 4 - Math.cos(ang) * 26 - 8), 2, 2, a.phase === 2 ? (i % 3 ? PAGE : GOLD_LIT) : i % 3 ? IRON : GOLD_LIT, m(i % 3 ? 0.4 : 1.1)); // phase two: the open book swept, not the dropped chain
    }
  }
  // Dividend: the lit patch under each shaft brightens and dust falls (tell); then coin pours.
  if (a.state === "dividendTell" || a.state === "dividend") {
    const k = a.state === "dividendTell" ? a.timer / V.dividend.tell : 1;
    for (const s of ARENA.shafts) {
      const w = V.dividend.width;
      rect(s - w / 2, F - 1, w, 1, GOLD_LIT, m(0.4 + 1.2 * k));
      // The hurting width, edged from the crack to the floor (faint in the tell, bright in the pour).
      for (const ex of [s - w / 2, s + w / 2 - 1]) for (let y = ARENA.ceiling; y < F; y += a.state === "dividend" ? 1 : 4) rect(ex, y, 1, a.state === "dividend" ? 1 : 2, GOLD_LIT, m(a.state === "dividend" ? 0.9 : 0.25 * k));
      rect(s - w / 2 - 2, F, w + 4, 1, GOLD, m(0.3 + 0.8 * k));
      const n = a.state === "dividend" ? 26 : Math.round(k * 8);
      for (let i = 0; i < n; i++) {
        const y = ARENA.ceiling + ((tick * (a.state === "dividend" ? 7 : 2) + hash(i, s) * 400) % (F - ARENA.ceiling));
        const cx = s - w / 2 + Math.floor(hash(s, i) * w);
        rect(cx, Math.round(y), a.state === "dividend" ? 2 : 1, a.state === "dividend" ? 3 : 1, i % 4 ? COIN : GLINT, m(a.state === "dividend" ? 1.0 : 0.6));
      }
      if (a.state === "dividend") for (let i = 0; i < 6; i++) rect(s - 10 + Math.floor(hash(i, tick) * 20), F - 2 - Math.floor(hash(tick, i) * 6), 1, 1, GLINT, m(1.2));
    }
  }
  drawCoins(rect, a, tick);
}

// Loose coins: in flight on an arc, then lying spinning slowly; rattling and glowing in the
// Collection's tell; rolling home on edge in the Collection.
function drawCoins(rect, a, tick) {
  const F = ARENA.floor, m = e => ({ z: 0.17, e });
  const tell = a.state === "collectTell", rolling = a.state === "collect";
  for (const c of a.coins ?? []) {
    const flying = c.t < V.coins.flight;
    let x = c.x, h = 0;
    if (flying) { const k = c.t / V.coins.flight; x = c.x0 + (c.x - c.x0) * k; h = c.rise0 * (1 - k) + 26 * 4 * k * (1 - k); }
    if (tell) { const k = a.timer / V.collect.tell; h = 2 + 3 * k + ((tick + c.id) % 3 === 0 ? 1 : 0); x += ((tick + c.id * 3) % 4 < 2 ? -1 : 1) * Math.round(k); }
    const X = Math.round(x), Y = Math.round(F - h);
    if (rolling) {
      // On edge, rolling home: a disc the size of its hurting box, a streak behind it.
      const dir = Math.sign(a.x - c.x) || 1;
      for (let y = 0; y < 8; y++) { const w = [2, 4, 6, 6, 6, 6, 4, 2][y]; rect(X - w / 2, F - 9 + y, w, 1, y === 2 ? COIN_LIT : COIN, m(y === 2 ? 1.2 : 0.8)); }
      rect(X - 1 + ((tick >> 1) % 2), F - 7, 1, 4, GLINT, m(1.2));
      for (let i = 1; i < 4; i++) rect(X - dir * (4 + i * 3), F - 5, 2, 1, GOLD, m(0.6 - i * 0.15));
      continue;
    }
    // Lying (or flying): a flat coin turning slowly, so loose money reads at a glance.
    const spin = Math.floor((tick + c.id * 11) / 14) % 4, w = [6, 4, 2, 4][spin];
    const glow = tell ? 1.4 : 0.7;
    rect(X - Math.floor(w / 2) - 1, Y - 4, w + 2, 4, INK, m(0)); // a dark outline, so it reads against the mounds
    rect(X - Math.floor(w / 2), Y - 3, w, 3, COIN, m(glow));
    rect(X - Math.floor(w / 2), Y - 3, Math.max(1, w - 2), 1, COIN_LIT, m(glow + 0.3));
    if (spin === 0 && (tick + c.id * 7) % 40 < 3) rect(X, Y - 3, 1, 1, GLINT, m(1.4));
    if (!flying && !tell) rect(X - 2, Y, 5, 1, GOLD_DARK, m(0.2)); // its shadow
  }
}

// Lights for the fight, in world space.
export function midasLights(a) {
  const F = ARENA.floor, out = [], WARM = [1.0, 0.82, 0.5], GILT = [1.0, 0.86, 0.55];
  if (a.alive || a.state === "defeated") out.push({ x: a.x + a.face * 4, y: a.feet - 30, radius: 60, color: WARM, intensity: a.spent || a.cold ? 0.3 : 0.6 * (1 - 0.5 * (a.drained ?? 0)), shadow: false });
  if (a.state === "auditTell" && a.mark !== null) out.push({ x: a.mark, y: F - 4, radius: 46, color: GILT, intensity: 1.2 * Math.min(1, a.timer / a.tell), shadow: false });
  if (a.stamp) out.push({ x: a.stamp.x, y: F - 8, radius: 90, color: GILT, intensity: 2.0 * (1 - a.stamp.t / V.audit.stampTicks), shadow: false });
  if (a.state === "collectTell" || a.state === "collect") for (const c of (a.coins ?? []).slice(0, 8)) out.push({ x: c.x, y: F - 6, radius: 22, color: GILT, intensity: 0.9, shadow: false });
  if (a.state === "slamTell" && a.timer > V.slam.tell - 12) out.push({ x: a.x - a.face * 6, y: a.feet - 86, radius: 40, color: GILT, intensity: 1.4, shadow: false });
  if (a.state === "dividendTell" || a.state === "dividend") for (const s of ARENA.shafts) out.push({ x: s, y: F - 10, radius: 50, color: GILT, intensity: a.state === "dividend" ? 1.8 : 1.2 * a.timer / V.dividend.tell, shadow: false });
  if (a.state === "burst" && a.timer < 20) out.push({ x: a.x, y: a.feet - 30, radius: 100, color: GILT, intensity: 2.2 * (1 - a.timer / 20), shadow: false });
  return out;
}
