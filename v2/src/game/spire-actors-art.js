// The Gilded Spire's enemies, drawn in code from their locks (refs/locked/spire-sentinel.png and
// spire-bell-moth.png with their notes; Milestone 4.5c). Choir Sentinel: a tall guard in gold plate
// and a pale robe, a T-shaped visor, a crescent halberd. Bell Moth: a bell for a body, veined pale
// wings, two cold-gold eyes, the clapper for a sting. Rims glow faintly so both read in a dark hall.
import { figure, lit, ramp, turn as spin } from "./foe-kit.js";
import { MOTH, SENTINEL, halberdBox } from "./spire-actors.js";

const FLASH = [0.95, 0.93, 1.0];
const INK = [0.12, 0.08, 0.10], GOLD = [0.78, 0.57, 0.26], GOLD_LIT = [1.0, 0.84, 0.50], GOLD_DARK = [0.46, 0.31, 0.14];
const CLOTH = [0.90, 0.76, 0.56], CLOTH_LIT = [1.0, 0.93, 0.74], CLOTH_DARK = [0.56, 0.44, 0.34];
const STEEL = [1.0, 0.94, 0.80], SLIT = [0.94, 0.94, 1.0];

// ---- Choir Sentinel ------------------------------------------------------------------------------

const N_GOLD = lit(0.22, ramp([0.27, 0.17, 0.09], [0.45, 0.30, 0.13], [0.65, 0.46, 0.20], [0.83, 0.63, 0.30], [1.0, 0.86, 0.54]));
const N_CLOTH = lit(0.2, ramp([0.36, 0.28, 0.25], [0.54, 0.43, 0.34], [0.73, 0.60, 0.46], [0.88, 0.76, 0.58], [1.0, 0.94, 0.78]));

// The guard's body, facing right: a pleated robe over gilt sabatons, a cuirass and a mantle cut like feathers, and a
// tall fluted helm with a T of dark in it. Three stances: upright, bent flat over the halberd, and down on one knee.
function sentinelBody(rect, x, F, f, { stance, lean, bob, sway, vis, flash }) {
  const g = figure(), up = (dx, h) => [dx + (h > 21 ? lean : 0), h + (h > 3 ? bob : 0)];
  const pleat = (k, h, px) => { const v = Math.sin(px * 1.25 + h * 0.07 * (k - 0.5)); return (v > 0.6 ? 4 : v > -0.2 ? 3 : v > -0.7 ? 2 : 1) - (k < 0.22 ? 2 : k > 0.9 ? 0 : h < 5 ? 1 : 0); };
  // Feathers: rows of pointed plates, each row lapping the one below.
  const quills = (u, v, i) => { const row = Math.floor((v + 2) * 2.6), at = ((u * 3 + (row % 2) * 0.5 + 9) % 1), deep = ((v + 2) * 2.6) % 1; return deep < 0.34 && Math.abs(at - 0.5) > 0.22 ? 0 : deep > 0.75 ? i + 1 : i; };
  const boot = (fx, h = 0) => g.poly([[fx - 3, h], [fx - 3, h + 3], [fx, h + 3.6], [fx + 5, h + 1], [fx + 5, h]], N_GOLD);
  const helm = (bx, bh, an) => {
    const T = (dx, h) => spin([bx + dx, bh + h], [bx, bh], an);
    g.poly([T(-6, -1), T(6, -1), T(6, 7), T(5, 11), T(1, 15), T(-3, 12.5), T(-5.5, 8)], N_GOLD, k => (k < 0.14 ? 0 : k < 0.3 ? 1 : k < 0.36 ? 3 : k < 0.52 ? 2 : k < 0.6 ? 1 : k < 0.88 ? 4 : 3));
    const dab = (x0, x1, h0, h1, col, e) => { for (let h = h0; h <= h1; h += 0.5) for (let q = x0; q <= x1; q += 0.5) { const [a, b] = T(q, h); g.dot(a, b, col, e); } };
    dab(-6, 6, -1, -0.5, GOLD_DARK, 0.1); dab(-1.5, 6, 8, 8, GOLD_LIT, 0.5);                  // the gorget's edge, the brow
    dab(-1, 6, 5, 7, INK, 0); dab(2, 3, 1, 5, INK, 0); dab(0, 5, 6, 6, SLIT, vis);             // the T, and its one cold line
    dab(1, 1, 14.5, 16, GOLD_LIT, 0.4);
  };
  if (stance === "stand") {
    boot(-5); boot(4);
    g.poly([up(-6, 23), up(6, 23), [8 + sway, 4], [9 + sway, 2], [4, 1], [-3, 2], [-9 + sway, 1], [-8 + sway, 5]], N_CLOTH, pleat);
    // The slack arm: a wide sleeve, a gilt gauntlet.
    g.limb(up(-7, 30), up(-9, 23), 2.6, 3, N_CLOTH); g.limb(up(-9, 21), up(-8, 17), 2, 1.7, N_GOLD);
    g.poly([up(-6, 21), up(6, 21), up(7, 30), up(5, 36), up(-5, 36), up(-7, 30)], N_GOLD, (k, h) => (k < 0.14 ? 0 : k < 0.34 ? 1 : Math.abs(k - 0.62) < 0.05 ? 4 : k > 0.82 ? 4 : (h - bob) % 4 < 1 && h < 29 ? 1 : k > 0.5 ? 3 : 2));
    for (const [dx, d] of [[-6, 5], [-3, 7], [0, 6], [3, 7]]) g.poly([up(dx, 22), up(dx + 3.5, 22), up(dx + 3, 20), [dx + 1.7, 22 - d + bob], up(dx, 20)], N_GOLD, k => (k > 0.6 ? 4 : k < 0.3 ? 1 : 2));   // tassets
    g.ell(...up(7, 31), 4.6, 4.6, N_GOLD, { pat: quills }); g.ell(...up(-6, 31), 5.6, 5.2, N_GOLD, { pat: quills });
    helm(...up(1, 36), 0);
  } else if (stance === "low") {
    boot(-14); boot(8);
    g.poly([[-6, 19], [5, 17], [9, 9], [12, 2], [7, 1], [2, 3], [-4, 1], [-15, 2], [-17, 3], [-11, 11]], N_CLOTH, pleat);
    g.ell(0, 20, 9, 6, N_GOLD, { rot: 0.25, pat: (u, v, i) => (Math.round(u * 9 + 30) % 4 === 0 ? i - 1 : i) });
    g.ell(-4, 23, 6, 5, N_GOLD, { rot: 0.2, pat: quills });
    helm(7, 21, -0.5);
  } else {
    // Down on one knee, the robe pooled, the helm sunk.
    g.poly([[-9, 14], [4, 14], [9, 6], [9, 1], [-17, 1], [-15, 5]], N_CLOTH, pleat);
    g.limb([5, 10], [8, 3], 2.6, 2.2, N_GOLD); boot(8);
    g.ell(-2, 17, 8, 7, N_GOLD, { rot: 0.15, pat: (u, v, i) => (Math.round(v * 7 + 30) % 4 === 0 ? i - 1 : i) });
    g.ell(-5, 21, 6, 5, N_GOLD, { rot: 0.2, pat: quills });
    helm(7, 14, -0.62);
  }
  g.rim([1.0, 0.92, 0.74], 0.22, (px, h) => h > 6);
  g.outline(); g.clip(0); g.flush(rect, x, F, f, 0.15, flash);
}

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

  // During the recovery the light in the slit gutters: the guard is spent.
  sentinelBody(rect, x, F, f, { stance: kneel ? "kneel" : low ? "low" : "stand", lean, bob, sway: st === "patrol" ? (a.b.vx ? Math.sin(a.age * 0.11) * 1.4 : Math.sin(a.age * 0.03) * 0.6) : 0, vis: st === "recover" ? 0.2 : 0.9, flash });
  // Sleeves and gauntlets, then the halberd held over the body.
  const arm = (sx, sh, hx, hh) => {
    const g = figure(), el = [(sx + hx) / 2 - 1, (sh + hh) / 2 - 2];
    g.limb([sx, sh], el, 2.6, 3, N_CLOTH); g.limb(el, [hx, hh], 2.8, 1.8, N_CLOTH); g.ell(el[0], el[1] - 2.5, 1.8, 2.6, N_CLOTH); g.ell(hx, hh, 2.5, 2.4, N_GOLD);
    g.outline(); g.clip(0); g.flush(rect, x, F, f, 0.1498, flash);
  };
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

// The body, mouth down: half its width on each row from the crown to the black of the mouth. Origin at its centre.
const BELL_WIDE = [3, 4, 4.4, 4.2, 3.6, 3.6, 4.2, 4.5, 4.7, 5.0, 5.5, 6.3, 7.4, 6.4, 4.4];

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
      const k = along / len, half = fat * Math.sin(Math.PI * Math.min(1, 0.12 + k * 0.8)) ** 0.8 - 0.7 * Math.abs(Math.sin(along * 0.52));
      if (Math.abs(across) > half) continue;
      if (Math.abs(across) > half - 1.1 || along > len - 1.2) return [across > 0 ? [0.36, 0.24, 0.16] : GOLD_DARK, 0.08, 0.16];
      const vein = Math.abs(across - along * 0.05) < 0.55 || Math.abs(Math.abs(across) - along * 0.2) < 0.45, spot = len > 20 ? Math.hypot(along - len * 0.68, across * 1.15) : 9;
      if (spot < 1.2) return [INK, 0, 0.16]; if (spot < 2.7) return [GOLD, 0.16, 0.16];                 // an eye on each great wing
      if (!vein && (half - Math.abs(across) < 2.2 || along > len - 3)) return [CLOTH_DARK, 0.1, 0.16];
      return [vein ? [0.56, 0.46, 0.36] : across < 0 ? CLOTH_LIT : CLOTH, vein ? 0.06 : 0.16, 0.16];
    }
    return null;
  });
  each(12, (u, v) => {
    // Feelers, then the clapper below the mouth, then the bell.
    if (v < -7 && v > -12 && Math.abs(Math.abs(u) - 2 - (-7 - v) * 0.7) < 0.6) return [GOLD, 0.15];
    const r = Math.round(v + 7), wide = BELL_WIDE[r]; if (!wide) return null;
    // A ruff of pale fur where the head meets the bell.
    if (r >= 3 && r <= 5 && Math.abs(u) < 5.6 - Math.abs(r - 4) && (Math.round(u) + r) % 2 === 0) return [r === 3 ? CLOTH_LIT : CLOTH, 0.16, 0.1488];
    const k = u / wide; if (Math.abs(u) > wide + 0.9) return null;
    if (Math.abs(u) > wide) return [INK, 0, 0.149];
    if (r > 12) return [[0.07, 0.05, 0.07], 0, 0.149];
    if (r === 12) return [hot > 0.5 ? [1.0, 0.92, 0.70] : GOLD_LIT, 0.2 + 0.9 * hot, 0.149];
    const i = (k < -0.72 ? 0 : k < -0.35 ? 1 : k < 0.15 ? 2 : k < 0.62 ? 4 : k < 0.85 ? 3 : 1) - (r === 7 || r === 10 ? 1 : 0) - (r === 8 && Math.round(u + 20) % 2 ? 1 : 0), q = N_GOLD[Math.max(0, i)];
    return [q[0], q[1], 0.149];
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
