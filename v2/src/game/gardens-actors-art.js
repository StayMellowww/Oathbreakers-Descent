// The Mirror-Spire Gardens' enemies, drawn in code from their locks (refs/locked/gardens-glass-
// sentry.png, gardens-mirror-moth.png and gardens-mirror-moth-dive.png, with their notes; 4.8c).
//   Glass Sentry  about 34 px tall and very thin: a flat framed mirror for a head, silvered glass
//                 plate, dark joints, a slender rapier. No hood, no cape, no eye.
//   Mirror Moth   about the Vessel's size: a slim pale body and dark glass wings in straight silver
//                 leading. Folded, only one upright silver line shows.
import { MIRROR_MOTH, SENTRY, rapierBox } from "./gardens-actors.js";

const FLASH = [0.95, 0.93, 1.0], GLINT = [0.94, 0.96, 1.0];
const SILVER = [0.50, 0.52, 0.66], SILVER_LIT = [0.82, 0.85, 0.98], SILVER_DARK = [0.24, 0.25, 0.37];
const GLASS = [[0.22, 0.25, 0.39], [0.34, 0.38, 0.55], [0.56, 0.61, 0.79]];
const JOINT = [0.15, 0.15, 0.25], INK = [0.05, 0.05, 0.09];
const PALE = [0.50, 0.48, 0.54], PALE_LIT = [0.68, 0.66, 0.70], PALE_DARK = [0.30, 0.29, 0.36];

// ---- Glass Sentry --------------------------------------------------------------------------------

// A pose: the hips, chest and head (px ahead of centre, px up), the two feet, the back hand, the
// sword hand, and the rapier's point. `tilt` slides the head's top ahead of its chin.
const GUARD = { hip: [-1, 15], chest: [0, 23], head: [1, 30], feet: [[-4, 0], [4, 0]], off: [-6, 17], hand: [8, 19], tip: [18, 44], tilt: 0 };
const DRAWN = { hip: [-5, 12], chest: [-4, 19], head: [0, 26], feet: [[-10, 0], [4, 0]], off: [6, 16], hand: [-12, 17], tip: [17, 15], tilt: 1 };
const THRUST = { hip: [0, 10], chest: [5, 15], head: [10, 20], feet: [[-14, 0], [9, 0]], off: [-8, 19], hand: [17, 12], tip: [50, 12], tilt: 3 };
const SPENT = { hip: [0, 10], chest: [5, 14], head: [10, 18], feet: [[-14, 0], [9, 0]], off: [-6, 8], hand: [17, 10], tip: [47, 2], tilt: 3 };
const ease = t => t * t * (3 - 2 * t), clamp = t => Math.max(0, Math.min(1, t));
function blend(p, q, t) {
  const v = (a, b) => a.map((n, i) => n + (b[i] - n) * t), out = {};
  for (const k of ["hip", "chest", "head", "off", "hand", "tip"]) out[k] = v(p[k], q[k]);
  out.feet = p.feet.map((f, i) => v(f, q.feet[i]));
  out.tilt = p.tilt + (q.tilt - p.tilt) * t;
  return out;
}
function poseOf(a) {
  const st = a.state ?? "guard", t = a.timer ?? 0;
  if (st === "tell") return blend(GUARD, DRAWN, ease(clamp(t / 12)));
  if (st === "thrust") { const p = blend(DRAWN, THRUST, ease(clamp(t / 3))); p.tip = [Math.max(p.hand[0] + 4, SENTRY.w / 2 + (a.blade ?? 0) - 1), 12]; return p; }
  if (st === "recover") {
    const from = { ...THRUST, tip: [SENTRY.w / 2 + (a.blade ?? SENTRY.reach) - 1, 12] }, p = blend(from, { ...SPENT, tip: [from.tip[0] - 3, 2] }, ease(clamp(t / 8)));
    if (t < 20) p.tip[1] += Math.sin(t * 1.3) * (1 - t / 20);                         // the blade quivers
    return p;
  }
  if (st === "rise") { const p = blend(SPENT, GUARD, ease(clamp(t / SENTRY.rise))), up = blend(SPENT, GUARD, ease(clamp(t / 4))); p.tip = [p.hand[0] + up.tip[0] - up.hand[0], p.hand[1] + up.tip[1] - up.hand[1]]; return p; } // the blade is up first: the guard is back
  // On guard: small fencing steps, the feet opening and closing, the point never still.
  const p = blend(GUARD, GUARD, 0), moving = a.b.vx !== 0, s = moving ? Math.sin(a.age * 0.35) : 0;
  p.feet = [[-4 - s * 2, Math.max(0, s) * 1.5], [4 + s * 2, Math.max(0, -s) * 1.5]];
  p.tip[0] += Math.sin(a.age * 0.07) * 1.5;
  if ((a.ward ?? 0) > 0) { p.hand = [10, 16]; p.tip = [10, 43]; }                       // the parry
  return p;
}

export function drawGlassSentry(rect, a) {
  if (!a.alive && Math.floor(a.dying / 3) % 2) return;
  const f = a.face, x = Math.round(a.x), F = Math.round(a.feet), flash = a.flash > 0 || !a.alive, c = col => (flash ? FLASH : col);
  const st = a.state ?? "guard", t = a.timer ?? 0, p = poseOf(a), Z = 0.15;
  // px: `w` wide from dx ahead, its top row h up from the feet.
  const px = (dx, h, w, rows, col, e = 0, z = Z) => { dx = Math.round(dx); rect(f > 0 ? x + dx : x - dx - w + 1, F - Math.round(h), w, rows, c(col), { z, e: e + 0.06 }); };
  const limb = (p0, p1, w, col, e, z) => { const n = Math.max(1, Math.ceil(Math.hypot(p1[0] - p0[0], p1[1] - p0[1]))); for (let i = 0; i <= n; i++) px(p0[0] + (p1[0] - p0[0]) * i / n - (w >> 1), p0[1] + (p1[1] - p0[1]) * i / n, w, 1, col, e, z); };
  const knee = (hip, foot, out) => [(hip[0] + foot[0]) / 2 + out, (hip[1] + foot[1]) / 2 + 2];
  const shoulder = [p.chest[0], p.chest[1] + 2];

  // Legs: dark joints under silvered greaves, the back one in shade.
  p.feet.forEach((foot, i) => {
    const k = knee(p.hip, foot, i ? 2 : 1), z = i ? Z : 0.153, ankle = [foot[0], foot[1] + 2];
    limb(p.hip, k, 3, i ? SILVER : SILVER_DARK, i ? 0.12 : 0.05, z); limb(k, ankle, 2, i ? GLASS[1] : SILVER_DARK, i ? 0.12 : 0.04, z);
    px(k[0] - 1, k[1], 3, 2, i ? SILVER_LIT : SILVER, i ? 0.3 : 0.1, z);
    px(foot[0] - 1, foot[1] + 2, 4, 2, i ? SILVER : SILVER_DARK, 0.08, z);
  });
  // The off arm, behind the body for balance.
  const elbow = [(shoulder[0] + p.off[0]) / 2 - 1, (shoulder[1] + p.off[1]) / 2 - 1];
  limb(shoulder, elbow, 2, SILVER_DARK, 0.05, 0.153); limb(elbow, p.off, 2, JOINT, 0.02, 0.153); px(p.off[0], p.off[1] + 1, 2, 2, SILVER, 0.12, 0.153);

  // The trunk: silver plates at the hips, a wasp waist, a breastplate of banded glass.
  for (let j = 0; j < 12; j++) {
    const u = j / 11, w = [6, 6, 4, 3, 4, 6, 7, 7, 7, 7, 6, 5][j], cx = p.hip[0] + (p.chest[0] - p.hip[0]) * u * 1.2, h = p.hip[1] + (p.chest[1] - p.hip[1]) * u * 1.2 + 1;
    if (j === 1) { px(cx - 3, h, 7, 1, SILVER, 0.2, 0.149); continue; }
    // One bright plate with a single band across it, a dark waist, and a dark edge round it all.
    px(cx - (w >> 1) - 1, h, w + 2, 1, INK, 0, 0.1495);
    if (j < 5) { px(cx - (w >> 1), h, w, 1, j > 1 ? JOINT : SILVER, j > 1 ? 0 : 0.14, 0.149); continue; }
    px(cx - (w >> 1), h, w, 1, SILVER, 0.2, 0.149); px(cx - (w >> 1), h, 1, 1, GLASS[0], 0.06, 0.149); px(cx - (w >> 1) + w - 1, h, 1, 1, SILVER_LIT, 0.26, 0.149);
    const band = j - 6; if (band >= 0 && band < w - 2) px(cx - (w >> 1) + 1 + band, h, 2, 1, SILVER_LIT, 0.24, 0.1488);
  }
  px(shoulder[0] - 3, shoulder[1] + 1, 4, 3, SILVER, 0.15, 0.1485); px(shoulder[0] - 3, shoulder[1] + 1, 4, 1, SILVER_LIT, 0.35, 0.1485);

  // The head: a flat framed mirror, taller than wide, its bands sliding as it moves; no face in it.
  const [hx, hh] = p.head, rows = [5, 7, 9, 9, 9, 9, 9, 9, 9, 7, 5];
  px(hx - 1 - p.tilt * 0.3, hh - 4, 2, 3, SILVER_DARK, 0.06);
  const slide = Math.floor(a.x * 0.4);
  rows.forEach((w, r) => {
    const cx = hx + p.tilt * (0.5 - r / 10), h = hh + 5 - r, edge = r === 0 || r === 10;
    px(cx - (w >> 1) - 1, h, w + 2, 1, INK, 0, 0.1485); if (edge) px(cx - (w >> 1), h + (r ? -1 : 1), w, 1, INK, 0, 0.1485);
    for (let i = 0; i < w; i++) {
      const rim = edge || i === 0 || i === w - 1, band = ((i + r + slide) % 11 + 11) % 11;
      px(cx - (w >> 1) + i, h, 1, 1, rim ? (i === w - 1 || r < 2 ? SILVER_LIT : SILVER) : band < 2 || band === 4 ? SILVER_LIT : GLASS[band < 6 ? 2 : 1], rim ? 0.22 : band < 2 || band === 4 ? 0.34 : 0.2, 0.148);
    }
  });

  // The rapier: a thin blade, a lit point, a cup and a short grip. The sword arm is in front.
  const [gx, gh] = p.hand, [tx, th] = p.tip, n = Math.max(1, Math.ceil(Math.hypot(tx - gx, th - gh)));
  const hot = st === "thrust" ? 1 : 0, warm = st === "tell" ? clamp((t - 8) / Math.max(1, (a.draw ?? SENTRY.tell) - 8)) : 0;
  for (let i = 2; i <= n; i++) { const k = i / n; px(gx + (tx - gx) * k, gh + (th - gh) * k, 1, 1, i > n - 3 ? GLINT : SILVER_LIT, 0.35 + 0.5 * hot + (i > n - 3 ? 0.3 : 0), 0.147); if (i < n * 0.45) px(gx + (tx - gx) * k, gh + (th - gh) * k - 1, 1, 1, SILVER, 0.15, 0.1475); }
  const elbow2 = st === "tell" ? [(shoulder[0] + gx) / 2 - 2, (shoulder[1] + gh) / 2 + 3] : [(shoulder[0] + gx) / 2, (shoulder[1] + gh) / 2 - 2];
  limb(shoulder, elbow2, 2, SILVER, 0.14, 0.1465); limb(elbow2, p.hand, 2, GLASS[1], 0.14, 0.1465);
  px(gx, gh + 1, 2, 2, JOINT, 0.02, 0.146); px(gx + 2, gh + 2, 1, 5, SILVER_LIT, 0.35, 0.1455);
  // The tell: one glint runs from the cup to the point, and flares there as the thrust comes.
  if (warm > 0) {
    const gx2 = gx + (tx - gx) * warm, gh2 = gh + (th - gh) * warm, r = warm > 0.8 ? 3 : 1;
    px(gx2 - r, gh2, r * 2 + 1, 1, GLINT, 1.1, 0.145); px(gx2, gh2 + r, 1, r * 2 + 1, GLINT, 1.1, 0.145);
  }
  // The thrust's wake: two thin dashes behind the point while the blade is live.
  if (rapierBox(a)) { px(tx - 22, th + 3, 14, 1, SILVER_LIT, 0.4, 0.15); px(tx - 30, th - 3, 12, 1, SILVER, 0.3, 0.15); }
  // A turned strike: a short cross of light on the blade.
  if ((a.ward ?? 0) > 3) { px(7, 30, 7, 1, GLINT, 1.0, 0.145); px(10, 33, 1, 7, GLINT, 1.0, 0.145); }
}

// ---- Mirror Moth ---------------------------------------------------------------------------------

export function drawMirrorMoth(rect, a) {
  if (!a.alive && Math.floor(a.dying / 3) % 2) return;
  const st = a.state, t = a.timer, flash = a.flash > 0 || !a.alive, c = col => (flash ? FLASH : col);
  if (st === "away" && a.alive) return;
  const cx = a.x, cy = a.b.y + MIRROR_MOTH.h / 2 - (st === "hang" ? 2 : 0), f = a.face || 1;
  // How far the wings have turned from edge-on (0) to full face (1).
  const open = !a.alive ? 0.8 : st === "folded" ? 0 : st === "shimmer" ? clamp((t - MIRROR_MOTH.tell + 14) / 14) * 0.7 : st === "sweep" ? 1 : st === "hang" ? 0.86 + 0.14 * Math.sin(t * 0.16) : 1 - clamp(t / MIRROR_MOTH.fold);
  if (open < 0.12) {
    // Edge-on: one upright line of silver, uneven along its length; as it comes back it grows in.
    const grown = st === "folded" ? clamp(t / 16) : 1, H = Math.round(11 * grown);
    for (let j = -H; j <= H; j++) rect(Math.round(cx), Math.round(cy + j), 1, 1, c(Math.abs(j) > H - 2 ? SILVER_DARK : (j * 7 + 40) % 5 === 0 ? SILVER_LIT : SILVER), { z: 0.15, e: 0.28 + 0.1 * Math.sin(a.age * 0.06 + j * 0.3) });
  } else {
    // Turned sampling, in the moth's own frame: u ahead, v down. The sweep leans it along its curve.
    const lean = st === "sweep" ? Math.max(-1.4, Math.min(1.4, Math.atan2(Math.sin(a.heading), Math.abs(Math.cos(a.heading))))) : st === "hang" ? 0.12 * Math.sin(t * 0.08) : 0;
    const co = Math.cos(lean), si = Math.sin(lean), swept = st === "sweep";
    // In the sweep every wing lies back along the body, narrowed, as in the lock's dive.
    const wings = swept ? [{ ang: 2.42, len: 21, wide: 6, far: true }, { ang: 2.72, len: 23, wide: 7 }, { ang: 3.02, len: 13, wide: 5 }]
      : [{ ang: 1.22, len: 21, wide: 9, far: true }, { ang: 1.75, len: 22, wide: 10 }, { ang: 2.55, len: 12, wide: 6 }];
    const at = (u, v) => {
      // The body: a round head with one dark eye, a slim ringed abdomen, two feelers.
      const hu = u - 6, hv = v - 4;
      if (hu * hu + hv * hv <= 7.5) return Math.abs(hu - 1) < 0.8 && Math.abs(hv) < 0.8 ? [INK, 0, 0.147] : [hv < -1 ? PALE_LIT : PALE, 0.12, 0.147];
      if (u > 7 && u < 12 && v < 2 && v > -4 && Math.abs(v - 2 + (u - 7) * 1.2) < 0.7) return [PALE_LIT, 0.2, 0.147];
      if (u <= 4 && u > -9) { const half = 2.6 * Math.sqrt(Math.max(0, 1 - ((u + 1) / 9) ** 2)) + 0.3, bv = v - 5 - (4 - u) * 0.12; if (Math.abs(bv) <= half) return [Math.round(u + 20) % 3 === 0 ? PALE_DARK : bv < -0.8 ? PALE_LIT : PALE, 0.1, 0.148]; }
      for (const w of wings) {
        const du = u - 1, dv = v - 2, ca = Math.cos(w.ang), sa = -Math.sin(w.ang), along = du * ca + dv * sa, across = (-du * sa + dv * ca) / open;
        if (along < 0 || along > w.len) continue;
        const k = along / w.len, half = w.wide * (0.18 + 0.82 * Math.min(1, k * 1.5)) * (k > 0.72 ? 1 - (k - 0.72) / 0.28 * 0.75 : 1) / 1.6;
        if (Math.abs(across) > half) continue;
        const rim = half - Math.abs(across) < 1.1 / open || along > w.len - 1.2, z = w.far ? 0.152 : 0.149;
        if (rim) return [w.far ? SILVER : SILVER_LIT, w.far ? 0.1 : 0.22, z];
        // Straight leading, as in a window: one bar along, three across.
        if (Math.abs(across - half * 0.2) < 0.55 || Math.abs(along + across * 0.5 - w.len * 0.36) < 0.5 || Math.abs(along - across * 0.4 - w.len * 0.66) < 0.5) return [w.far ? SILVER_DARK : SILVER, 0.14, z];
        const band = Math.floor(along + across + 40) % 11;
        return [GLASS[w.far ? 0 : band < 2 ? 2 : band < 5 ? 1 : 0], band < 2 && !w.far ? 0.14 : 0.04, z];
      }
      return null;
    };
    for (let y = -25; y <= 25; y++) for (let x = -25; x <= 25; x++) {
      const sx = x * f, hit = at(sx * co + y * si, -sx * si + y * co);
      if (hit) rect(Math.round(cx + x), Math.round(cy + y), 1, 1, c(hit[0]), { z: hit[2], e: hit[1] });
    }
    // The way it came, two fading lines behind the sweep.
    if (st === "sweep") for (const back2 of [10, 16, 22, 28]) { const q = a.path[Math.floor(a.at) - back2]; if (q) rect(Math.round(q.x), Math.round(q.y - 3), 2, 1, SILVER_LIT, { z: 0.16, e: 0.5 - back2 * 0.013 }); }
  }
  if (st === "shimmer") {
    // The shimmer: a star climbs the fold line and flares at its head; then glints mark the curve.
    const k = clamp(t / 20), y = cy + 10 - 20 * k, r = t < 20 ? 2 : 3 + (t >> 2) % 2, e = t < 30 ? 1.1 : 1.1 - (t - 30) * 0.05;
    if (e > 0.1) { rect(Math.round(cx) - r, Math.round(y), r * 2 + 1, 1, GLINT, { z: 0.145, e }); rect(Math.round(cx), Math.round(y) - r, 1, r * 2 + 1, GLINT, { z: 0.145, e }); }
    const g = t - MIRROR_MOTH.tell + MIRROR_MOTH.glints;
    if (g > 0) {
      // Dashes of silver along the whole curve, a bright head running down it, and a mark where it ends.
      const n = a.path.length, shown = n * clamp(g / 12), head = n * ((g % 12) / 12);
      for (let i = 8; i < shown; i++) if (i % 8 < 4) {
        const q = a.path[i], near = Math.abs(i - head) < 7;
        rect(Math.round(q.x), Math.round(q.y), near ? 2 : 1, near ? 2 : 1, near ? GLINT : SILVER_LIT, { z: 0.146, e: near ? 1.0 : 0.5 });
      }
      if (shown >= n) { const q = a.path[n - 1], x = Math.round(q.x), y2 = Math.round(q.y); for (const [ox, oy, w, h] of [[-3, 0, 2, 1], [2, 0, 2, 1], [0, -3, 1, 2], [0, 2, 1, 2]]) rect(x + ox, y2 + oy, w, h, GLINT, { z: 0.146, e: 0.8 }); }
    }
  }
}

export function gardensActorLights(room) {
  const out = [], cool = [0.80, 0.86, 1.0];
  for (const a of room.actors ?? []) {
    if (!a.alive) continue;
    if (a.kind === "glass-sentry") {
      out.push({ x: a.x, y: a.feet - 20, radius: 44, color: cool, intensity: 0.5, shadow: false });
      if (a.state === "tell") out.push({ x: a.x + a.face * 14, y: a.feet - 16, radius: 22, color: cool, intensity: 0.9 * clamp(a.timer / (a.draw ?? SENTRY.tell)), shadow: false });
    }
    if (a.kind === "mirror-moth" && a.state !== "folded" && a.state !== "away") out.push({ x: a.x, y: a.b.y + 7, radius: 34, color: cool, intensity: a.state === "shimmer" ? 0.4 * clamp(a.timer / 20) : a.state === "fold" ? 0.15 : 0.3, shadow: false });
  }
  return out;
}
