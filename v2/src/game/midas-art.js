// Midas-Vane, drawn in code: his second look, "The Treasurer" (4.11, the owner's pick of 2026-12-21), after his lock
// (refs/locked/midas-turn.png). A tall auditor in the wine-red vestments of his old office, a pale cape hemmed in
// gold, a jewelled crown grown into his skull, a dull-gold mask with a dark eye cut and no glow, coin buttons down
// his front (the coins he scatters), the treasury scale worn as a yoke, the ledger chained to him, and gold hands.
//
// midasPose turns his state into a pose; midas-sculpt.js lays it down. drawMidasEffects draws, under him, the loose
// coins, the Audit's mark and stamp, the Back Tally's swipe and Dividend's pour.
import { ARENA, V } from "./midas.js";
import { hash } from "./materials.js";
import { CLAY, GLOW as SHINE, PALETTE, sculpt } from "./midas-sculpt.js";

const FLASH = [0.95, 0.93, 1.0];
const INK = [0.06, 0.05, 0.09];
const GOLD = [0.66, 0.50, 0.22], GOLD_LIT = [0.92, 0.76, 0.40], GOLD_DARK = [0.34, 0.24, 0.10];
const COIN = [0.80, 0.62, 0.26], COIN_LIT = [1.0, 0.88, 0.52], GLINT = [1.0, 0.95, 0.78];
const PAGE = [0.78, 0.72, 0.56], IRON = [0.26, 0.25, 0.32];

const { round, min, max, sin, cos } = Math, clamp = (t, lo = 0, hi = 1) => max(lo, min(hi, t)), ease = t => { t = clamp(t); return t * t * (3 - 2 * t); }, mix = (a, b, t) => a + (b - a) * t, to = (a, b, t) => a.map((v, i) => mix(v, b[i], t));

// Fallen, he no longer thinks, so his fall is timed from its tick.
const age = (a, tick) => (a.state === "defeated" ? (Number.isFinite(a.defeatedAt) ? max(0, tick - a.defeatedAt) : 999) : a.timer);

// ---- His poses -----------------------------------------------------------------------------------
// near is his trailing hand, far his leading one. At rest the ledger hangs shut from the trailing hand.
const REST = { near: [-15, 20], far: [15, 20], book: [-15, 3] }, READ = { near: [-15, 20], far: [18, 27], book: [18, 29] };
// How each open recovery ends (midas.js, quick), so he gathers himself only at its end.
const lasts = (a, n) => (a.phase === 2 ? round(n * 2 / 3) : n), gather = (a, end, over = 10) => ease((a.timer - (end - over)) / over);

export function midasPose(a, tick = 0) {
  const st = a.state ?? "ready", t = age(a, tick), two = a.phase === 2, K = ["collect", "dividend"].includes(st) ? 1 : ease(t / 10), down = a.spent ? 1 : ease(t / 7);
  const rest = two && !(st === "burst" && t < 12) ? READ : REST;   // phase two: the chain dropped, the book held open
  const p = { sink: 0, lean: 0, bow: 0, trail: 0, walk: 0, tilt: 0, raise: 0, pan: null, grip: 0, near: rest.near, far: rest.far, nearUp: 0, farUp: 0, chain: two ? 0 : 1, poor: two ? 1 : 0 };
  let book = rest.book, open = two, flat = false, back = false;
  const hold = (h, k = 1) => { book = to(rest.book, h.book, k); p.near = to(rest.near, h.near, k); p.far = to(rest.far, h.far, k); if (h.open !== undefined && k > 0.4) open = h.open; };
  switch (st) {
    case "ready": p.walk = Math.floor(a.x / 5) % 2; p.tilt = sin(tick / 26) * 0.14; break;   // the hem swings as he covers ground
    case "dormant": hold({ near: [-1, 28], book: [0, 30], far: [25, 47 + round(sin(tick / 25) * 2)], open: true }); p.tilt = sin(tick / 50) * 0.25; break;   // laying a coin in the hanging scale
    case "reveal": {
      const k = ease((t - V.reveal.spill + 14) / 14) * (1 - ease((t - V.reveal.spill - 8) / 14)), shut = ease((t - V.reveal.turn + 8) / 8);   // he turns, and flings out the first coins
      hold({ near: [-1, 28], book: [0, 30], far: [25, 47], open: true }, 1 - shut); p.far = to(p.far, [27, 44], k); p.farUp = k > 0.5 ? 1 : 0; p.lean = round(-3 * k); break;
    }
    case "slamTell": hold({ book: [-3, 84], near: [-7, 82], far: [2, 83], open: false }, ease(t / 12)); if (t > 6) { p.nearUp = p.farUp = 1; } p.lean = -2 * K; break;
    case "slam": case "stuck": {
      const k = st === "stuck" ? 1 : ease(t / V.slam.lurchTicks), g = st === "stuck" ? gather(a, lasts(a, V.slam.punish)) : 0;
      // Over his head and down in front: the ledger goes by the arc, not through him.
      const arc = mix(Math.PI * 0.56, -0.83, k), c = [6, 34], r = mix(51, 45, k) - 11 * sin(Math.PI * k); book = [c[0] + cos(arc) * r, max(1, c[1] + sin(arc) * r)]; open = false; flat = k > 0.8;
      p.near = [book[0] - 13 + 6 * (1 - k), book[1] + 9 * k]; p.far = [book[0] - 3 + 5 * (1 - k), book[1] + 14 * k]; p.lean = 13 * k; p.sink = 9 * k; p.bow = 5 * k;
      if (g) { book = to(book, rest.book, g); p.near = to(p.near, rest.near, g); p.far = to(p.far, rest.far, g); p.lean *= 1 - g; p.sink *= 1 - g; p.bow *= 1 - g; flat = g < 0.4; if (!flat) open = two; } break;
    }
    case "weighTell": p.tilt = ease(t / 12); p.lean = -3 * ease(t / 12); p.grip = K; p.far = to(rest.far, [25, 49], K); if (two) book = to(rest.book, [0, 29], K), p.near = to(rest.near, [-1, 27], K); break;   // the pan lifted in his leading hand
    case "weigh": p.tilt = a.pan ? 1 - 0.6 * min(1, a.pan.d / 40) : 0; p.pan = a.pan ? a.pan.d : null; p.lean = 5; p.far = [31, 38]; if (two) book = [0, 29], p.near = [-1, 27]; break;
    case "settle": { const g = ease(t / 14); p.tilt = sin(t * 0.4) * 0.4 * clamp(1 - t / 30); p.lean = 5 * (1 - g); p.far = to([31, 38], rest.far, g); if (two) book = to([0, 29], rest.book, g), p.near = to([-1, 27], rest.near, g); break; }
    case "auditTell": hold({ book: [8, 29], near: [2, 27], far: [18, 40], open: true }, K); if (t > 8) p.far = [16 + ((t >> 2) % 4), 40 - ((t >> 4) % 3)]; break;   // held on his trailing arm, written in with the other
    case "auditRise": case "glide": case "auditDrop": p.trail = st === "glide" ? 1 : 0.5; p.lean = st === "glide" ? 5 : 2; hold({ book: [3, 22], near: [-3, 27], far: [9, 31], open: false }); break;
    case "stamped": { const g = 1 - gather(a, two ? V.audit.punish : lasts(a, V.audit.punish), 12) * 0.3; p.sink = 22 * g; p.bow = 9 * g; hold({ book: [22, 1], near: [-15, 7], far: [22, 9], open: false }); flat = true; break; }
    case "collectTell": case "collect": p.raise = round(3 * K); p.tilt = sin(tick * 0.5) * 0.1; hold({ book: [-1, 33], near: [-3, 31], far: [28, 33 + round(sin(tick * 0.3))], open: true }, K); p.farUp = K > 0.6 ? 1 : 0; break;   // the hand held out for what is owed
    case "count": {   // down from the Collection; his leading hand counts them into a heap
      const from = { book: [-1, 33], near: [-3, 31], far: [28, 33] }, g = a.spent ? 1 : ease(t / 9); p.sink = 26 * down; p.bow = 9 * down; open = true; flat = g > 0.6;
      book = to(from.book, [30, 1], g); p.near = to(from.near, [-15, 7], g); p.far = to(from.far, to([23, 10], [15, 6], (sin(tick * 0.28) + 1) / 2), g); break;
    }
    case "tallyTell": { const k = ease(t / 8); p.near = to(rest.near, [-9, 31], k); book = to(rest.book, [-9, 14], k); open = two && k < 0.3; p.lean = 3 * k; break; }
    case "tally": { const k = ease(t / V.tally.active), g = gather(a, V.tally.active + lasts(a, V.tally.punish)); p.near = to(to([-9, 31], [-31, 27], k), rest.near, g); book = to(to([-9, 14], [-35, 11], k), rest.book, g); open = two && (k > 0.3 || g > 0); p.lean = 3 - 5 * k * (1 - g) - 3 * g; break; }
    // The book held open ahead of him, the trailing arm flung up and wide, the yoke raised: never the slam's overhead.
    case "dividendTell": case "dividend": hold({ book: [18, 33], near: [-29, 60], far: [18, 31], open: true }, K); p.nearUp = K > 0.4 ? 1 : 0; p.lean = -4 * K; p.raise = round(6 * K); break;
    case "drained": { const g = ease(t / 14); p.near = to([-29, 60], rest.near, g); p.far = to([18, 31], rest.far, g); p.nearUp = g < 0.5 ? 1 : 0; book = to([18, 33], rest.book, g); open = true; p.lean = -4 * (1 - g); p.raise = round(6 * (1 - g)); break; }
    case "burst": { const k = 1 - ease((t - 16) / 18); hold({ book: [20, 32], near: [-29, 40], far: [20, 30], open: true }, k * ease(t / 4)); open = true; p.nearUp = k > 0.5 ? 1 : 0; p.sink = round(4 * k); p.lean = -5 * k; break; }
    // Down on both hands, the book let fall behind him; the yoke drops ahead, clear of his crown.
    case "kneel": p.sink = 22 * down; p.bow = 9 * down; p.tilt = -0.9 * down; p.near = to(rest.near, [-16, 7], down); p.far = to(rest.far, [20, 8], down); book = to(rest.book, [-26, 1], down); flat = down > 0.6; open = two && down < 0.4; back = true; break;
    case "rise": {   // up from whichever knee it was: the count, the stagger or the stamp
      const d = 1 - ease(t / V.rise), from = a.riseFrom < V.audit.kneelH ? [30, 1] : tick - a.staggerFrom <= V.rise + 1 ? [-26, 1] : [22, 1]; p.sink = 24 * d; p.bow = 9 * d;
      p.near = to(rest.near, [-15, 7], d); p.far = to(rest.far, [21, 9], d); book = to(rest.book, from, d); flat = d > 0.5; if (flat) open = from[0] === 30; break;
    }
    case "defeated": p.sink = 26 * down; p.bow = 8 * down; hold({ book: [24 + round(min(4, t / 12)), 13], near: [15, 12], far: [26 + round(min(4, t / 12)), 12], open: false }, down); flat = down > 0.5; break;   // the ledger closed, and held out
  }
  const r2 = v => v.map(round), eighth = v => round(v * 8) / 8;
  Object.assign(p, { sink: round(p.sink), lean: round(p.lean), bow: round(p.bow), tilt: round(p.tilt * 7) / 7, grip: eighth(p.grip), near: r2(p.near), far: r2(p.far) }); if (p.pan !== null) p.pan = round(p.pan);
  // At rest his arms go down with him.
  p.book = { dx: round(book[0]), h: max(1, round(book[1])), open, flat, back };
  return p;
}
const ashen = (col, gone) => { if (!gone) return col; const g = (col[0] * 0.4 + col[1] * 0.4 + col[2] * 0.2) * 0.7, w = 0.8 * gone; return [col[0] + (g - col[0]) * w, col[1] + (g * 0.97 - col[1]) * w, col[2] + (g * 1.08 - col[2]) * w]; };
const STRUCK = PALETTE.map((c, i) => (i > 1 ? FLASH : c));
export function drawMidas(rect, a, tick = 0) {
  if (!a.alive && a.state !== "defeated") return;
  // gone: 0 to 1 as the claim draws his Greed out of him (1 once spent); his gold dulls to ash.
  const gone = a.cold ? 1 : a.drained ?? 0, tones = a.flash > 0 ? STRUCK : gone ? PALETTE.map(c => c && ashen(c, gone)) : PALETTE, shine = gone ? SHINE.map(e => e * (1 - 0.85 * gone)) : SHINE;
  const p = midasPose(a, tick), feet = a.spent || a.state === "defeated" ? ARENA.floor : round(a.feet), turning = a.state === "turn" ? V.turn / 2 : a.state === "reveal" ? V.reveal.turn : null, d = turning === null ? 9 : Math.abs(a.timer - turning + 0.5);
  sculpt(p); CLAY.emit(rect, a.x, a.face, feet, tones, shine, 0.15, d < 2 ? 0.55 : d < 4 ? 0.8 : 1);
  const spark = (dx, h, w, rows, e, c = GLINT) => { dx = round(dx); h = round(h); rect(a.face > 0 ? round(a.x) + dx : round(a.x) - dx - w + 1, feet - h, w, rows, c, { z: 0.149, e }); };
  if (a.state === "slamTell" && a.timer > V.slam.tell - 12) { const g = 2 + ((a.timer >> 1) % 2), x = p.book.dx + 6, h = p.book.h + 17; spark(x - g, h, g * 2 + 1, 1, 1.4); spark(x, h + g, 1, g * 2 + 1, 1.4); }
  if (a.state === "auditTell" && (tick >> 2) % 2) spark(p.far[0], p.far[1] - 8, 1, 1, 1.0, GOLD_LIT);   // the quill's gold ink
  if (a.state === "burst" && a.timer < 16) for (let i = 0; i < 10; i++) spark(5 + (hash(i, 3) - 0.5) * a.timer * 3, 38 - hash(i, 5) * 26 + a.timer * 0.4, 1, 1, 1.4 * (1 - a.timer / 16));
  if (a.state === "count") for (let i = 0; i < min(10, a.counted ?? 0); i++) spark(3 + (i % 4) * 3, 2 + Math.floor(i / 4) * 2, 2, 1, 0.6, i % 3 ? COIN : COIN_LIT);   // the heap of what he took back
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
