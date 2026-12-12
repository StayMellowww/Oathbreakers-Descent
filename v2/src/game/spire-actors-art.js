// The Gilded Spire's enemies, drawn in code from their locks (refs/locked/spire-sentinel.png and
// spire-bell-moth.png with their notes; Milestone 4.5c). Choir Sentinel: a tall guard in gold plate
// and a pale robe, a T-shaped visor, a crescent halberd. Bell Moth: a bell for a body, veined pale
// wings, two cold-gold eyes, the clapper for a sting. Rims glow faintly so both read in a dark hall.
import { MOTH, SENTINEL, halberdBox } from "./spire-actors.js";

const FLASH = [0.95, 0.93, 1.0];
const INK = [0.12, 0.08, 0.10], GOLD = [0.78, 0.57, 0.26], GOLD_LIT = [1.0, 0.84, 0.50], GOLD_DARK = [0.46, 0.31, 0.14];
const CLOTH = [0.90, 0.76, 0.56], CLOTH_LIT = [1.0, 0.93, 0.74], CLOTH_DARK = [0.56, 0.44, 0.34];
const STEEL = [1.0, 0.94, 0.80], SLIT = [0.94, 0.94, 1.0];

// ---- Choir Sentinel ------------------------------------------------------------------------------

// Rows of a pose, feet up: [height above the feet, back, front, material]. Offsets are from the
// body's centre, forward positive. g gold, c cloth.
const span = (h0, h1, f) => Array.from({ length: h0 - h1 + 1 }, (_, i) => { const h = h0 - i, [a, b] = f(h); return [h, Math.round(a), Math.round(b)]; });
const STAND = [
  ["c", span(21, 3, h => [-6 - (21 - h) * 0.11, 6 + (21 - h) * 0.09])],            // the robe
  ["g", span(2, 1, h => [-7, -3])], ["g", span(2, 1, h => [3, 8])],                 // sabatons
  ["g", span(32, 21, h => [-6 + Math.max(0, 25 - h) * 0.2, 6 - Math.max(0, 25 - h) * 0.2])], // cuirass
  ["g", span(34, 27, h => [-10 + Math.abs(h - 31) * 0.7, -5])],                     // pauldrons, feathered
  ["g", span(34, 27, h => [5, 10 - Math.abs(h - 31) * 0.7])],
  ["g", [[49, 0, 1], [48, 0, 1], [47, -2, 3], [46, -3, 4], [45, -4, 5], [44, -4, 5], ...span(43, 37, () => [-4, 5]), [36, -5, 5], [35, -6, 6]]], // helm
];
// Bent over the halberd: robe trailing back, the trunk flat forward, the helm low in front.
const LOW = [
  ["c", span(17, 3, h => [-7 - (17 - h) * 0.5, 4 + (17 - h) * 0.3])],
  ["g", span(2, 1, h => [-15, -10])], ["g", span(2, 1, h => [6, 11])],
  ["g", span(25, 15, h => [-8 + (25 - h) * 0.2, 6])],
  ["g", span(27, 19, h => [-9 + Math.abs(h - 24) * 0.6, -2])],
  ["g", [[30, 8, 10], [29, 6, 11], [28, 5, 12], [27, 4, 12], [26, 4, 13], [25, 3, 13], [24, 3, 13], [23, 3, 13], [22, 4, 12], [21, 4, 11], [20, 5, 9]]],
];

// Spent: down on one knee, the helm sunk below the shoulders, the robe pooled round it.
const KNEEL = [
  ["c", span(13, 1, h => [-9 - (13 - h) * 0.55, 3 + (13 - h) * 0.35])],
  ["g", span(8, 1, h => [4 - (h < 3 ? 1 : 0), 8 + (h < 3 ? 2 : 0)])],                // the raised shin
  ["g", span(23, 12, h => [-9 + (23 - h) * 0.1, 3 + (23 - h) * 0.2])],
  ["g", span(26, 17, h => [-10 + Math.abs(h - 22) * 0.6, -3])],
  ["g", [[20, 5, 8], [19, 4, 10], [18, 4, 11], [17, 4, 12], [16, 4, 12], [15, 5, 13], [14, 5, 13], [13, 6, 13], [12, 7, 12], [11, 8, 11]]],
];

export function drawSentinel(rect, a) {
  if (!a.alive && Math.floor(a.dying / 3) % 2) return;
  const f = a.face, x = Math.round(a.x), F = Math.round(a.feet), st = a.state ?? "patrol", t = a.timer;
  const flash = a.flash > 0 || !a.alive, c = col => (flash ? FLASH : col);
  const half = st === "rise" && t > 5;                                  // half risen, before it stands
  const low = st === "lunge" || st === "recover" || (st === "rise" && !half), kneel = st === "recover" && t > 6, sunk = 0;
  const bob = half ? -14 : st === "patrol" && a.b.vx ? Math.floor(a.age / 14) % 2 : 0;
  const m = { z: 0.15 }, M = e => ({ z: 0.15, e });
  // A run of w px whose back edge is dx forward of the centre, at height h above the feet.
  const px = (dx, h, w, col, mat = m, rows = 1) => h >= 1 && rect(f > 0 ? x + dx : x - dx - w + 1, F - h, w, rows, c(col), mat);
  const line = (x0, h0, x1, h1, col, mat = m, w = 1) => {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(h1 - h0))));
    for (let i = 0; i <= n; i++) px(Math.round(x0 + (x1 - x0) * i / n), Math.round(h0 + (h1 - h0) * i / n), w, col, mat);
  };

  // The halberd: a gilt pole from (x0, h0) to (x1, h1) with the crescent across its end, its edge
  // toward `edge` (a unit vector across the pole). `hot` lights the edge for the tell.
  const halberd = (x0, h0, x1, h1, edge, hot = 0) => {
    const d = Math.hypot(x1 - x0, h1 - h0), ux = (x1 - x0) / d, uy = (h1 - h0) / d;
    line(x0, h0 - 1, x1, h1 - 1, GOLD_DARK, M(0.3), 2);
    line(x0, h0, x1, h1, GOLD_LIT, M(0.36));
    // The crescent, 17 px tip to tip, sampled every half pixel so it has no holes at an angle:
    // gold first, then its steel edge over it.
    for (const edgePass of [false, true]) for (let s = -8; s <= 8; s += 0.5) {
      const depth = 5.5 - (s * s) / 15, belly = Math.round(7 + (1 - (s * s) / 64) * 2);
      for (let k = Math.max(1, belly - depth); k <= belly; k += 0.5) {
        const rim = k > belly - 1.6;
        if (rim !== edgePass) continue;
        const bx = x1 + ux * (s - 5) + edge[0] * k, bh = h1 + uy * (s - 5) + edge[1] * k;
        px(Math.round(bx), Math.round(bh), 1, rim ? STEEL : k < belly - depth + 1 ? GOLD_DARK : GOLD, M(rim ? 0.55 + 0.65 * hot : 0.22));
      }
    }
    // The neck: a solid gold socket from the pole to the crescent's back.
    for (let s = -8; s <= -2; s += 0.5) for (let k = 0; k <= 4; k += 0.5) px(Math.round(x1 + ux * s + edge[0] * k), Math.round(h1 + uy * s + edge[1] * k), 1, k < 1 || s > -3 ? GOLD_LIT : GOLD, M(0.3));
    for (let k = 1; k <= 5; k++) px(Math.round(x1 - ux * 5 - edge[0] * k), Math.round(h1 - uy * 5 - edge[1] * k), 1, GOLD_LIT, M(0.2)); // the back spike
    px(Math.round(x1 + ux * 2), Math.round(h1 + uy * 2), 1, GOLD_LIT, M(0.3));
  };

  const raise = st === "tell" ? Math.min(1, t / 14) : 0, hot = st === "tell" ? t / SENTINEL.tell : 0;
  const lean = st === "tell" ? -Math.round(2 * raise) : 0;
  if (!low && st !== "tell") halberd(11, 0 + bob, 11, 54 + bob, [1, 0]);

  for (const [kind, rows] of kneel ? KNEEL : low ? LOW : STAND) {
    for (const [h, b0, f0] of rows) {
      const drop = h > 14 ? sunk : 0, off = h > 21 && !low ? lean : 0, b = b0 + off, e = f0 + off, w = e - b + 1, y = h - drop + (h > 3 ? bob : 0);
      const gold = kind === "g";
      px(b, y, w, gold ? GOLD : CLOTH, M(gold ? 0.3 : 0.36));
      if (w > 3) {
        px(b, y, 1, INK);
        px(e - 1, y, 1, gold ? GOLD_LIT : CLOTH_LIT, M(gold ? 0.6 : 0.42));        // lit from the front
        px(e, y, 1, gold ? GOLD : CLOTH_LIT, M(0.16));
        px(b + 1, y, Math.max(1, Math.round(w * 0.28)), gold ? GOLD_DARK : CLOTH_DARK);
      }
      if (!gold && w > 8) for (const fold of [0.45, 0.68]) px(b + Math.round(w * fold), y, 1, CLOTH_DARK);
      if (gold && w > 9 && h % 3 === 0 && h < 33) px(b + 2, y, w - 4, GOLD_DARK);    // lames
    }
  }
  // The T visor: a dark cross-slit and stem, with one cold line of light in the slit. During the
  // recovery the light gutters: the guard is spent.
  const vis = st === "recover" ? 0.2 : 0.9;
  if (kneel) {
    for (let i = 0; i < 6; i++) px(7 + i, 16 - Math.round(i * 0.8), 1, INK, m, 3);
    for (let i = 1; i < 5; i++) px(7 + i, 15 - Math.round(i * 0.8), 1, CLOTH_DARK, M(vis));
  } else if (low) {
    for (let i = 0; i < 7; i++) px(7 + i, 26 - (i >> 1) - sunk, 1, INK, m, 3);
    for (let i = 1; i < 6; i++) px(7 + i, 25 - (i >> 1) - sunk, 1, SLIT, M(vis));
    px(9, 23 - sunk, 2, INK, m, 3);
  } else {
    px(-1 + lean, 42 + bob, 7, INK, m, 3);
    px(0 + lean, 41 + bob, 5, SLIT, M(vis));
    px(2 + lean, 39 + bob, 2, INK, m, 4);
  }
  // Sleeves and gauntlets, then the halberd held over the body.
  const arm = (sx, sh, hx, hh) => { line(sx, sh, hx, hh, CLOTH, m, 3); line(sx, sh, hx, hh, CLOTH_LIT, M(0.12)); px(hx - 1, hh + 1, 4, GOLD, m, 3); px(hx + 1, hh + 1, 1, GOLD_LIT, M(0.25)); };
  if (st === "tell") {
    // Heaved overhead and back, the edge catching the light: the widest shape it makes.
    const tx = 11 - 19 * raise, th = 54 + 8 * raise, bx = 11 + 3 * raise, bh = 36 * raise;
    const d = Math.hypot(tx - bx, th - bh), edge = [(th - bh) / d, -(tx - bx) / d];
    halberd(bx, bh, tx, th, edge, hot);
    arm(6 + lean, 30, Math.round(bx + (tx - bx) * 0.12), Math.round(bh + (th - bh) * 0.12));
    arm(-5 + lean, 31, Math.round(bx + (tx - bx) * 0.75), Math.round(bh + (th - bh) * 0.75));
    if (t > SENTINEL.tell - 12) {                                                    // a cold glint
      const g = 2 + ((t >> 1) % 3), gx = tx - ((tx - bx) / d) * 5 + edge[0] * 8, gh = th - ((th - bh) / d) * 5 + edge[1] * 8;
      px(Math.round(gx) - g, Math.round(gh), g * 2 + 1, SLIT, M(1.1)); for (let i = -g; i <= g; i++) px(Math.round(gx), Math.round(gh) + i, 1, SLIT, M(1.1));
    }
  } else if (low) {
    if (kneel) {
      // The blade bitten into the floor, the pole slanting up through both fists.
      const k = Math.min(1, (t - 6) / 5), tx = 40 - 6 * k, d = Math.hypot(tx + 2, 18);
      halberd(-2, 27, tx, 9, [-18 / d, -(tx + 2) / d]);
      arm(3, 21, 9, 20); arm(-4, 22, 3, 24);
    } else {
    const reach = st === "lunge" ? SENTINEL.w / 2 + a.blade : (st === "rise" ? 34 : SENTINEL.w / 2 + SENTINEL.reach - t), hh = 12 + (st === "rise" ? Math.min(10, t) : 0);
    halberd(-14, 13, Math.max(8, reach - 3), hh, [0, -1]);
    arm(-4, 20 - sunk, -3, 13); arm(5, 19 - sunk, 11, Math.round(13 - (13 - hh) * 0.3));
    // The sweep's wake: thin pale streaks behind the edge while the blade is live.
    if (halberdBox(a)) for (let k = 0; k < 3; k++) px(Math.round(reach) - 24 + k * 4, 4 + k * 5, 14 - k * 2, STEEL, M(0.5 - k * 0.1));
    }
  } else arm(5, 30 + bob, 10, 27 + bob);
}

// ---- Bell Moth -----------------------------------------------------------------------------------

// The body, mouth down, 15 wide: head, crown, bell, flared lip, mouth. Origin at its centre.
const BELL = [
  "....ddddddd....", "...dGGGGGGLd...", "...dGeGGGeLd...", "...dGGGGGGLd...", "....ddddddd....",
  "....dGGGLLd....", "...dGGGGLLGd...", "...dgGGGLLGd...", "...dgGGGLLGd...", "..dgGGGGLLGGd..",
  "..dgGGGGLLGGd..", ".dgGGGGGLLGGGd.", "RRRRRRRRRRRRRRR", "dkkkkkkkkkkkkkd", "..ddkkkkkkkdd..",
];
const BELL_INK = { d: INK, g: GOLD_DARK, G: GOLD, L: GOLD_LIT, R: GOLD_LIT, k: [0.07, 0.05, 0.07], e: [1.0, 0.90, 0.62] };

export function drawMoth(rect, a) {
  if (!a.alive && Math.floor(a.dying / 3) % 2) return;
  const flash = a.flash > 0 || !a.alive, c = col => (flash ? FLASH : col), st = a.state;
  const cx = a.x, cy = a.b.y + MOTH.h / 2;
  // How far the bell has tipped from hanging mouth-down toward its line.
  const full = a.aim - Math.PI / 2, wrapped = Math.atan2(Math.sin(full), Math.cos(full));
  const shake = st === "ring" ? Math.sin(a.timer * 0.9) * 0.28 * Math.max(0, 1 - a.timer / 36) : 0;
  const turn = wrapped * (st === "dive" ? 1 : a.tip) + shake, co = Math.cos(turn), si = Math.sin(turn);
  const hot = st === "tell" ? Math.min(1, a.timer / 12) : st === "dive" ? 1 : 0;
  // Turned sampling: walk the screen pixels and look each one up in the moth's own frame.
  const each = (R, pick) => {
    for (let y = -R; y <= R; y++) for (let x = -R; x <= R; x++) {
      if (st === "ring" && a.landed && Math.round(cy + y) >= Math.round(a.feet)) continue;   // it rests on the floor
      const u = x * co + y * si, v = -x * si + y * co, hit = pick(u, v);
      if (hit) rect(Math.round(cx + x), Math.round(cy + y), 1, 1, c(hit[0]), { z: hit[2] ?? 0.15, e: hit[1] });
    }
  };
  // Wings: spread and beating when it hovers, folded up behind for the tell, swept back in the
  // dive, hanging while it rings. Upper and lower lobe each side, veined, with a brown edge.
  const beat = Math.sin(a.age * (st === "rise" ? 0.55 : 0.38));
  const lift = st === "tell" ? 1.05 : st === "dive" ? 1.3 : st === "ring" ? -0.08 : 0.35 + beat * 0.5;
  const lobes = [];
  for (const s of [-1, 1]) lobes.push([s, lift, 23, 7.5], [s, lift - 0.62, 14, 5]);
  each(29, (u, v) => {
    for (const [s, ang, len, fat] of lobes) {
      const du = u * s - 4, dv = v + 2, ca = Math.cos(ang), sa = -Math.sin(ang);
      const along = du * ca + dv * sa, across = -du * sa + dv * ca;
      if (along < 0 || along > len) continue;
      const k = along / len, half = fat * Math.sin(Math.PI * Math.min(1, 0.12 + k * 0.8)) ** 0.8;
      if (Math.abs(across) > half) continue;
      if (Math.abs(across) > half - 1.1 || along > len - 1.2) return [GOLD_DARK, 0.06, 0.16];
      const vein = Math.abs(across) < 0.6 || (Math.round(along) % 6 === 0 && k > 0.25);
      return [vein ? [0.56, 0.46, 0.36] : across < 0 ? CLOTH_LIT : CLOTH, vein ? 0.06 : 0.16, 0.16];
    }
    return null;
  });
  each(12, (u, v) => {
    // Feelers, then the clapper below the mouth, then the bell.
    if (v < -7 && v > -12 && Math.abs(Math.abs(u) - 2 - (-7 - v) * 0.7) < 0.6) return [GOLD, 0.15];
    const r = Math.round(v + 7), q = Math.round(u + 7), ch = BELL[r]?.[q];
    if (!ch || ch === ".") return null;
    if (ch === "e") return [GOLD, 0.06, 0.149];
    const e = ch === "R" ? 0.2 + 0.9 * hot : ch === "L" ? 0.2 : ch === "G" ? 0.06 : 0;
    return [ch === "R" && hot > 0.5 ? [1.0, 0.92, 0.70] : BELL_INK[ch], e, 0.149];
  });
  // Two cold-gold eyes, each its own pixel after the turn, so they never merge into one white dot.
  for (const u of [-2, 2]) rect(Math.round(cx + u * co + 5 * si), Math.round(cy + u * si - 5 * co), 1, 1, c([0.98, 0.78, 0.36]), { z: 0.147, e: st === "ring" ? 0.2 : 0.5 });
  // The clapper: hanging while it hovers, driven out ahead of the mouth as the sting.
  const out = st === "dive" ? 10 : st === "tell" ? 4 + 2 * hot : st === "ring" ? 1 : 4, sw = st === "ring" ? Math.sin(a.timer * 0.9) * 3 * Math.max(0, 1 - a.timer / 36) : 0;
  for (let i = 0; i <= out; i++) {
    const u = sw * (i / out), v = 7 + i, w = i === out ? 1 : i > out - 4 ? 3 : 2;
    rect(Math.round(cx + u * co - v * si - w / 2), Math.round(cy + u * si + v * co), w, 1, c(i > out - 4 ? GOLD_LIT : GOLD), { z: 0.148, e: 0.15 + 0.6 * hot });
  }
  // The bell's note, spreading where it stopped: the punish window, seen.
  if (st === "ring" && a.timer < 30) {
    const R = 12 + a.timer * 0.5, e = 1.1 * (1 - a.timer / 30);
    for (let k = 0; k < 28; k++) if (k % 4 !== 3 && Math.sin(k * Math.PI / 14) * R < 8) rect(Math.round(cx + Math.cos(k * Math.PI / 14) * R), Math.round(cy + Math.sin(k * Math.PI / 14) * R), 1, 1, GOLD_LIT, { z: 0.15, e });
  }
}

// Their own lights: the Sentinel's edge catching as it heaves up, the Moth's lip as it tips.
export function spireActorLights(room) {
  const out = [];
  for (const a of room.actors ?? []) {
    if (!a.alive) continue;
    if (a.kind === "sentinel" && a.state === "tell") out.push({ x: a.x - a.face * 10, y: a.feet - 60, radius: 20, color: [1.0, 0.90, 0.70], intensity: 1.1 * (a.timer / SENTINEL.tell), shadow: false });
    if (a.kind === "moth") out.push({ x: a.x, y: a.b.y + 9, radius: a.state === "tell" ? 24 : 40, color: [0.98, 0.86, 0.60], intensity: a.state === "tell" || a.state === "dive" ? 1.1 : 0.5, shadow: false });
  }
  return out;
}
