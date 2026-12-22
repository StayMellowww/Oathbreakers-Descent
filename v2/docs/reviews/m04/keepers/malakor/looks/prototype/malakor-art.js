// Malakor drawn in code (Milestone 3.6), from the locked studies (refs/locked/malakor-turn.png
// for the body and gear, malakor-tells.png and the 3.3 motion clips for the poses) and their lock
// notes: a pointed hood with a wide amber visor slit (never a dot), riveted slate plate with a
// great rounded pauldron, an oxblood tabard torn at the hem, one square hammer in one fist, a
// chain dragging in every view, and a short branding iron at the hip. No generated pixels: the
// figure is a posable rig of polygons rasterized to pixel spans, each part shaded by its exposed
// edges (lit tops, dark undersides and rims) and given its detail (rivets, plate seams, mail,
// folds, ember cracks) on top, at 1:6 to the Vessel (64×96 standing, 64×36 charging).
import { sculptMalakor } from "./malakor-sculpt.js";
import { hash } from "./materials.js";
import { ARENA, M } from "./malakor.js";

// ---- Palette ----------------------------------------------------------------------------------
const PLATE = { base: [0.30, 0.30, 0.42], lit: [0.62, 0.60, 0.76], dark: [0.10, 0.10, 0.15], seam: [0.15, 0.15, 0.22] };
const HOOD = { base: [0.23, 0.23, 0.32], lit: [0.52, 0.50, 0.64], dark: [0.07, 0.07, 0.10] };
const SABATON = { base: [0.24, 0.24, 0.32], lit: [0.56, 0.54, 0.68], dark: [0.08, 0.08, 0.12] };
const MAIL = { base: [0.24, 0.24, 0.33], lit: [0.46, 0.45, 0.58], dark: [0.09, 0.09, 0.13] };
const TABARD = { base: [0.48, 0.12, 0.13], lit: [0.70, 0.24, 0.20], dark: [0.24, 0.05, 0.06] };
const LEATHER = { base: [0.34, 0.21, 0.14], lit: [0.54, 0.36, 0.24], dark: [0.14, 0.08, 0.05] };
const IRONHEAD = { base: [0.40, 0.40, 0.48], lit: [0.74, 0.72, 0.84], dark: [0.14, 0.14, 0.18] };
const HAFT = { base: [0.28, 0.18, 0.13], lit: [0.46, 0.32, 0.22], dark: [0.10, 0.07, 0.05] };
const CHAIN = [0.52, 0.50, 0.64], CHAIN_DARK = [0.18, 0.18, 0.24], RIVET = [0.86, 0.82, 0.94];
const AMBER = [1.0, 0.60, 0.20], HOT = [1.0, 0.86, 0.60], WHITE = [1.0, 0.96, 0.90], SLAG = [0.62, 0.26, 0.07];
const DEAD = [0.20, 0.18, 0.21], DEAD_SLIT = [0.07, 0.06, 0.07]; // cold iron, once the claim has drawn his Sin out
const RIM = 0.14; // the lit edges glow faintly so he reads against the dim hall, as the Warden does
const VOID = [0.015, 0.012, 0.02];

// ---- Geometry helpers ---------------------------------------------------------------------------
const rot = ([x, y], a) => [x * Math.cos(a) - y * Math.sin(a), x * Math.sin(a) + y * Math.cos(a)];
const add = ([x, y], [u, v]) => [x + u, y + v];
const lerp = (a, b, t) => a + (b - a) * t;
function circle(cx, cy, rx, ry = rx, n = 12) {
  return Array.from({ length: n }, (_, i) => [cx + Math.cos((i / n) * Math.PI * 2) * rx, cy + Math.sin((i / n) * Math.PI * 2) * ry]);
}
// A limb or rod from p to q, w wide.
function segment(p, q, w) {
  const dx = q[0] - p[0], dy = q[1] - p[1], l = Math.hypot(dx, dy) || 1, nx = (-dy / l) * (w / 2), ny = (dx / l) * (w / 2);
  return [[p[0] + nx, p[1] + ny], [q[0] + nx, q[1] + ny], [q[0] - nx, q[1] - ny], [p[0] - nx, p[1] - ny]];
}
// Two-bone reach from a to b with bones l1, l2; the joint bends toward side (+1 forward / -1 back).
function ik(a, b, l1, l2, side) {
  const dx = b[0] - a[0], dy = b[1] - a[1], d = Math.min(Math.hypot(dx, dy), l1 + l2 - 0.01);
  const along = (d * d + l1 * l1 - l2 * l2) / (2 * d), up = Math.sqrt(Math.max(0, l1 * l1 - along * along));
  const ux = dx / (Math.hypot(dx, dy) || 1), uy = dy / (Math.hypot(dx, dy) || 1);
  return [a[0] + ux * along - uy * up * side, a[1] + uy * along + ux * up * side];
}

// The drawing context: world placement (centre x, feet, facing) and a span rasterizer.
function painter(rect, cx, feet, face, sx = 1, z = 0.15, flash = false) {
  const X = lx => cx + face * sx * lx, Y = ly => feet + ly;
  const tone = c => (flash ? [0.86, 0.84, 0.95] : c);
  // Fill a local polygon with a 3-tone material: lit on exposed tops and the light side, dark
  // on exposed undersides and the far side, base inside. Returns the covered rows for details.
  function poly(pts, mat, { e = 0, outline = true, z: pz = z } = {}) {
    const w = pts.map(([x, y]) => [X(x), Y(y)]);
    let y0 = Infinity, y1 = -Infinity;
    for (const [, y] of w) { y0 = Math.min(y0, y); y1 = Math.max(y1, y); }
    y0 = Math.round(y0); y1 = Math.round(y1);
    const rows = [];
    for (let y = y0; y < y1; y++) {
      const cy = y + 0.5, xs = [];
      for (let i = 0; i < w.length; i++) {
        const [ax, ay] = w[i], [bx, by] = w[(i + 1) % w.length];
        if ((ay <= cy && by > cy) || (by <= cy && ay > cy)) xs.push(ax + ((cy - ay) / (by - ay)) * (bx - ax));
      }
      xs.sort((p, q) => p - q);
      const spans = [];
      for (let i = 0; i + 1 < xs.length; i += 2) { const a = Math.round(xs[i]), b = Math.round(xs[i + 1]); if (b > a) spans.push([a, b]); }
      rows.push({ y, spans });
    }
    const covered = (r, x) => r && r.spans.some(([a, b]) => x >= a && x < b);
    const m = e ? { z: pz, e } : { z: pz };
    rows.forEach((r, i) => {
      const up = rows[i - 1], down = rows[i + 1];
      for (const [a, b] of r.spans) {
        // Run-length by class along the span.
        let start = a, cls = null;
        const classOf = x => {
          if (!outline) return "base";
          if (!covered(up, x)) return "lit";
          if (!covered(down, x)) return "dark";
          if (x === a) return face * sx > 0 ? "lit" : "dark";
          if (x === b - 1) return face * sx > 0 ? "dark" : "lit";
          return "base";
        };
        for (let x = a; x <= b; x++) {
          const c = x < b ? classOf(x) : null;
          if (c !== cls) {
            if (cls) rect(start, r.y, x - start, 1, tone(mat[cls]), cls === "lit" ? { ...m, ny: -0.7, e: Math.max(m.e ?? 0, outline === true ? RIM : 0) } : m);
            start = x; cls = c;
          }
        }
      }
    });
    return rows;
  }
  const px = (lx, ly, w, h, c, m = { z }) => rect(Math.round(face * sx > 0 ? X(lx) : X(lx) - w + 1), Math.round(Y(ly)), w, h, tone(c), m);
  const dot = (p, c, m) => px(p[0], p[1], 1, 1, c, m);
  return { poly, px, dot, X, Y, tone };
}

// ---- Poses -------------------------------------------------------------------------------------
// Every pose is a few numbers: crouch (hip height), lean of the torso about the hip, the head's
// bow, where the two hands are (local, unrotated), the hammer's angle, the feet, and flags.
const STAND_HIP = 38;
function poseOf(a, tick) {
  const s = a.state, t = a.timer, breathe = Math.sin(tick * 0.05);
  const p = {
    hip: STAND_HIP, lean: 0.03 + breathe * 0.01, bow: 0.05, front: [17, -42], back: [-13, -42],
    hammer: 1.25, feet: [8, -7], lift: [0, 0], chain: "drag", brand: "hip", kneel: false, squash: 1,
  };
  const walking = s === "ready" && a.walked;
  if (walking) { const k = Math.sin(a.x * 0.25); p.feet = [8 + k * 6, -7 - k * 6]; p.lift = [Math.max(0, k) * 3, Math.max(0, -k) * 3]; }
  switch (s) {
    case "dormant": {
      // The strike lands on the block in front of him on the anvil cue (every 48 ticks).
      const c = t % 48, raise = c < 6 ? 0 : c < 38 ? (c - 6) / 32 : 1 - (c - 38) / 10;
      Object.assign(p, { kneel: true, hip: 24, lean: 0.38, bow: 0.35, front: [16 + raise * 4, -28 - raise * 22], hammer: 1.4 - raise * 2.2, back: [8, -20], chain: "coil", block: c });
      break;
    }
    case "reveal": {
      const R = M.reveal;
      if (t < R.stop) Object.assign(p, { kneel: true, hip: 24, lean: 0.38, bow: 0.35, front: [16, -28], hammer: 1.4, back: [8, -20], chain: "coil" });
      else if (t < R.rise) {
        const k = (t - R.stop) / (R.rise - R.stop);
        Object.assign(p, { kneel: k < 0.55, hip: lerp(24, STAND_HIP, k), lean: lerp(0.38, 0.03, k), bow: lerp(0.35, 0.05, k), front: [17, lerp(-28, -42, k)], hammer: lerp(1.4, 1.25, k), chain: "coil" });
      } else if (t < R.turn) {
        const k = (t - R.rise) / (R.turn - R.rise);
        p.squash = Math.max(0.35, Math.abs(Math.cos(k * Math.PI)));
      } else Object.assign(p, { lean: -0.06, bow: -0.08 });
      break;
    }
    case "turn": p.squash = Math.max(0.35, Math.abs(Math.cos((t / M.turn) * Math.PI))); p.feet = [5, -5]; break;
    case "sweepTell": {
      const k = Math.min(1, t / 14);
      // The chain hand goes up above the hood and swings the loop; he leans back and lifts the
      // hammer off the floor.
      Object.assign(p, { lean: lerp(0.03, -0.24, k), bow: -0.06, back: [lerp(-13, -42, k), lerp(-42, -96, k)], front: [lerp(17, 14, k), lerp(-42, -50, k)], hammer: lerp(1.25, 0.9, k), chain: "loop", litArm: true, glow: t / (a.chainSecond ? M.sweep.retell : M.sweep.tell), feet: [12, -10] });
      if (a.chainSecond) Object.assign(p, { back: [lerp(-13, 12, k), lerp(-42, -104, k)], lean: lerp(0.03, 0.12, k) });
      break;
    }
    case "sweep": {
      const second = a.chain && a.chain.side !== a.face;
      Object.assign(p, { lean: second ? -0.12 : 0.16, back: second ? [-26, -36] : [26, -38], chain: "sweep", litArm: true, feet: [14, -12] });
      break;
    }
    case "gather": Object.assign(p, { lean: 0.08, back: [6, -40], chain: "gather" }); break;
    case "slamTell": {
      const k = Math.min(1, t / 12);
      Object.assign(p, { hip: lerp(STAND_HIP, 24, k), lean: lerp(0.03, -0.12, k), bow: -0.1, front: [lerp(17, -40, k), lerp(-42, -90, k)], back: [lerp(-13, -43, k), lerp(-42, -86, k)], hammer: lerp(1.25, -2.4, k), litArm: true, feet: [13, -11] });
      break;
    }
    case "leap": {
      const k = t / M.slam.leap, swing = Math.max(0, (k - 0.7) / 0.3);
      Object.assign(p, { hip: 30, lean: lerp(-0.1, 0.35, swing), bow: -0.05, front: [lerp(-20, 22, swing), lerp(-98, -50, swing)], back: [lerp(-24, 18, swing), lerp(-96, -52, swing)], hammer: lerp(-2.3, 0.9, swing), feet: [12, -8], lift: [6, 4], chain: "hang" });
      break;
    }
    case "leapPause": case "pull": {
      const tug = s === "pull" ? Math.sin(t * 0.5) * 0.05 : 0;
      Object.assign(p, { hip: 24, lean: 0.62 + tug, bow: 0.2, front: [26, -26], back: [20, -28], hammer: 0.42, feet: [14, -12], chain: "drag" });
      break;
    }
    case "chargeTell": {
      const scrape = (t > 8 && t < 16) || (t > 20 && t < 28) ? Math.sin(t * 1.1) * 5 : 0;
      Object.assign(p, { hip: 28, lean: 0.5, bow: -0.15, front: [24, -30], back: [-20, -36], hammer: 3.6, brand: "hand", feet: [12 + scrape, -12], lift: [scrape ? 2 : 0, 0], glow: t / M.charge.tell });
      break;
    }
    case "charge": {
      const k = Math.sin(a.x * 0.3);
      // Bent double like a ram: the hood forward along his facing, all of him inside 36-40 px.
      Object.assign(p, { hip: 18, lean: 1.42, bow: -0.2, front: [40, -16], back: [-24, -20], hammer: 3.3, brand: "hand", feet: [14 + k * 9, -12 - k * 9], lift: [Math.max(0, k) * 4, Math.max(0, -k) * 4], glow: 1, charge: true });
      break;
    }
    case "stun": {
      const wob = Math.sin(t * 0.35) * 0.08;
      // Reeling off the wall: slumped forward, the hammer hanging from his fist, the helmet ringing.
      Object.assign(p, { hip: 34, lean: 0.14 + wob, bow: 0.35, front: [6, -34], back: [-16, -34], hammer: Math.PI / 2 + 0.25, feet: [3, -14], ring: t, dim: Math.floor(t / 6) % 2 === 0 });
      break;
    }
    case "hackTell": { const k = Math.min(1, t / 8); Object.assign(p, { lean: lerp(0.03, 0.12, k), front: [lerp(17, 2, k), lerp(-42, -74, k)], hammer: lerp(1.25, -2.2, k), back: [-12, -44] }); break; }
    case "hack": Object.assign(p, { lean: -0.05, front: [-20, -46], hammer: Math.PI - 0.9, back: [-8, -42], smear: t }); break;
    case "roar": Object.assign(p, { lean: -0.24, bow: -0.35, front: [24, -66], hammer: -1.2, back: [-26, -62], roar: t }); break;
    case "kneel": Object.assign(p, { kneel: true, hip: 24, lean: 0.3, bow: 0.35, front: [22, -24], hammer: 1.0, back: [6, -18], dim: true, stagger: t }); break;
    case "defeated": {
      const k = Math.min(1, (a.age - (a.defeatAge ??= a.age)) / 40);
      Object.assign(p, { kneel: true, hip: lerp(STAND_HIP, 24, k), lean: lerp(0.1, 0.18, k), bow: lerp(0.1, 0.6, k), front: [12, -22], back: [4, -22], hammer: 0, hammerFlat: k >= 1, chain: "coil" });
      break;
    }
  }
  return p;
}

// ---- The figure ---------------------------------------------------------------------------------
export function drawMalakor(rect, a, tick) {
  const pose = poseOf(a, tick), F = Math.round(a.feet), cx = Math.round(a.x);
  const heat = a.phase === 2 ? 1 : Math.max(0, 1 - a.hp / a.maxHp) * 0.8;
  sculptMalakor(rect, cx, a.face, F, pose, heat, tick); return;
  const flash = a.flash > 0 && a.alive;
  const P = painter(rect, cx, F, a.face, pose.squash, 0.15, flash);
  const { poly, px, dot } = P;
  const hip = [0, -pose.hip];
  const T = p => add(hip, rot(p, pose.lean)); // torso frame to local
  const neck = T([1, -30]);
  // The head frame. It never tips more than about 0.5 rad, except the charge's ram, so the slit
  // keeps its width.
  const headAngle = pose.charge ? 1.15 : Math.max(-0.5, Math.min(0.5, pose.lean + pose.bow));
  const H = p => add(neck, rot(p, headAngle));
  const shoulder = T([2, -24]), shoulderFar = T([-4, -25]);

  // The chain from the back hand: dragging behind, looped and glowing in the sweep's tell, along
  // the floor in the sweep, gathered, or coiled at rest.
  const backHand = pose.back;
  const chainLinks = pts => {
    let k = 0;
    for (let i = 0; i + 1 < pts.length; i++) {
      const [x0, y0] = pts[i], [x1, y1] = pts[i + 1], n = Math.max(1, Math.round(Math.hypot(x1 - x0, y1 - y0) / 3));
      for (let j = 0; j < n; j++, k++) {
        const x = lerp(x0, x1, j / n), y = lerp(y0, y1, j / n);
        const glow = pose.glow && pose.chain === "loop" ? pose.glow : 0;
        const base = pose.chain === "sweep" ? CHAIN_DARK : k % 3 === 0 ? RIVET : CHAIN;
        const c = glow > 0.4 ? (glow > 0.8 ? WHITE : HOT) : base, m = glow > 0.4 ? { z: 0.15, e: 0.4 + glow } : { z: 0.15 };
        if (k % 2) px(x - 1, y - 1, 3, 2, c, m); else px(x, y - 1, 1, 2, k % 4 === 0 ? CHAIN_DARK : c, m);
      }
    }
  };
  const chainPath = () => {
    const h = backHand;
    switch (pose.chain) {
      case "loop": {
        const pts = [h];
        for (let i = 0; i <= 16; i++) { const ang = (i / 16) * Math.PI * 2 + tick * 0.25; pts.push([h[0] - 12 + Math.cos(ang) * 12, h[1] - 2 + Math.sin(ang) * 10]); }
        pts.push([h[0] - 18, h[1] + 30], [h[0] - 20, -1], [-44, -1]);
        return pts;
      }
      case "sweep": {
        const c = a.chain, d = c ? c.d : 0, side = c && c.side !== a.face ? -1 : 1;
        const edge = side * (M.w / 2), wave = i => Math.round(Math.sin(i * 0.9 + tick * 0.8) * 3);
        // Only the still part comes back as a path; the whipping end is drawn on its own.
        const still = Math.max(0, d - M.sweep.whip);
        return [h, [edge, -2], [edge + side * still, -1]];
      }
      case "hang": return [h, [h[0] - 8, h[1] + 22], [h[0] - 14, 8], [h[0] - 24, 18]];
      case "gather": return [h, [18, -2], [34, -1], [26, -4], [40, -1]];
      case "coil": return [h, [h[0] + 2, -4], [-6, -1], [-20, -2], [-12, -4], [-28, -1]];
      default: return [h, [h[0] - 6, -10], [h[0] - 14, -1], [-38, -1], [-50, -2]];
    }
  };

  // At his work: an iron block with a brand heating on it, sparks on each strike.
  if (pose.block !== undefined) {
    px(20, -8, 18, 8, IRONHEAD.dark); px(20, -8, 18, 1, IRONHEAD.lit); px(22, -2, 14, 2, IRONHEAD.base);
    px(25, -10, 8, 2, AMBER, { z: 0.15, e: 0.9 }); px(28, -10, 2, 1, HOT, { z: 0.15, e: 1.3 });
    if (pose.block < 6) for (let i = 0; i < 6; i++) {
      const t = pose.block + 1, ang = -Math.PI / 2 + (hash(i, a.age >> 6) - 0.5) * 2.4, v = 1 + hash(i, 3) * 1.8;
      dot([29 + Math.cos(ang) * v * t, -11 + Math.sin(ang) * v * t + 0.15 * t * t], i % 2 ? HOT : WHITE, { z: 0.14, e: 1.4 });
    }
  }
  // Far side first: the far pauldron and arm, the back leg, the back of the tabard.
  const leg = (foot, lift, far) => {
    const hipJ = T([far ? -5 : 4, -2]);
    let knee, footP = [foot, -lift];
    if (pose.kneel && far) { knee = [-6, -4]; footP = [-22, -2]; }
    else if (pose.kneel) { footP = [18, 0]; knee = [18, -22]; }
    else { knee = ik(hipJ, footP, 21, 20, 1); knee[1] = Math.min(knee[1], -6); }
    const mat = far ? { base: PLATE.seam, lit: PLATE.base, dark: PLATE.dark } : PLATE;
    poly(segment(hipJ, knee, 12), far ? { base: MAIL.dark, lit: MAIL.base, dark: VOID } : MAIL);
    poly(segment(knee, footP, 11), mat);
    poly(circle(knee[0] + 1, knee[1], 5, 5, 10), mat);                       // knee cop
    const toe = pose.kneel && far ? -1 : 1;
    poly([[footP[0] - 7 * toe, footP[1] + 1], [footP[0] - 7 * toe, footP[1] - 7], [footP[0] + 3 * toe, footP[1] - 7], [footP[0] + 10 * toe, footP[1] - 2], [footP[0] + 10 * toe, footP[1] + 1]].map(([x, y]) => [x, Math.min(y, 0)]), far ? { base: SABATON.dark, lit: SABATON.base, dark: VOID } : SABATON);
    px(footP[0] - 6 * toe, footP[1] - 6, 3, 1, far ? LEATHER.dark : LEATHER.base); // the strap
    if (!far) px(footP[0] + 2 * toe, footP[1] - 5, 1, 1, RIVET);
  };
  leg(pose.feet[1], pose.lift[1], true);
  // Back of the tabard, hanging from the belt behind.
  const tabard = (x0, x1, len, far) => {
    const top0 = T([x0, -6]), top1 = T([x1, -6]);
    const sway = Math.sin(tick * 0.06 + x0) * 2 - pose.lean * 6;
    const hemY = Math.min(-6, Math.max(top0[1], top1[1]) + len);
    const pts = [top0, top1];
    // A ragged hem at the knee: strips 3-8 px deep with gaps cut between them.
    const n = 10;
    for (let i = 0; i <= n; i++) {
      const x = lerp(top1[0], top0[0], i / n) + sway, jag = i % 2 ? 3 + hash(x0 * 7 + i, 3) * 5 : -2;
      pts.push([x, Math.min(-12, hemY + jag)]);
    }
    poly(pts, far ? { base: TABARD.dark, lit: TABARD.base, dark: VOID } : TABARD);
    if (!far) for (const fx of [0.3, 0.62]) {
      const tx = lerp(top0[0], top1[0], fx), bx = tx + sway;
      for (let y = Math.round(top0[1]) + 3; y < hemY; y += 2) px(Math.round(lerp(tx, bx, (y - top0[1]) / Math.max(1, hemY - top0[1]))), y, 1, 1, TABARD.dark);
    }
  };
  tabard(-17, -5, 22, true);
  // Far arm (holds the chain) behind the body.
  const arm = (sh, hand, far) => {
    const elbow = ik(sh, hand, 17, 16, -1);
    const dim = far && !pose.litArm;
    const mat = dim ? { base: MAIL.dark, lit: MAIL.base, dark: VOID } : MAIL;
    poly(segment(sh, elbow, 10), mat);
    poly(segment(elbow, hand, 9), dim ? { base: PLATE.seam, lit: PLATE.base, dark: PLATE.dark } : PLATE);
    poly(circle(hand[0], hand[1], 5, 4.5, 10), dim ? { base: PLATE.seam, lit: PLATE.base, dark: PLATE.dark } : PLATE); // gauntlet
    return elbow;
  };
  chainLinks(chainPath());
  if (pose.chain === "sweep" && a.chain) whip(P, a, tick);
  arm(shoulderFar, backHand, true);
  poly(circle(shoulderFar[0] - 2, shoulderFar[1] - 1, 11, 9), { base: PLATE.seam, lit: PLATE.base, dark: PLATE.dark });

  // The near leg, the front tabard, the cuirass and belt.
  leg(pose.feet[0], pose.lift[0], false);
  const cuirass = [[-15, -4], [14, -4], [18, -13], [19, -21], [16, -28], [-16, -28], [-17, -16]].map(T);
  poly(cuirass, PLATE);
  // Plate seams and the lames over the belly.
  // Two stepped lames over the belly: a dark seam with a lit lip below it, riveted at the front.
  for (const y of [-9, -15]) {
    poly(segment(T([-14, y]), T([18, y]), 1), { base: PLATE.seam, lit: PLATE.seam, dark: PLATE.seam }, { outline: false });
    poly(segment(T([-13, y + 1]), T([17, y + 1]), 1), { base: PLATE.lit, lit: PLATE.lit, dark: PLATE.lit }, { outline: false });
  }
  for (const [x, y] of [[-12, -24], [-4, -26], [6, -25], [16, -12], [17, -18], [15, -24], [16, -6]]) dot(T([x, y]), RIVET);
  // Ember cracks: brighter as he takes damage; in phase two the chestplate has burst open.
  // Cold (his Sin drawn out by the claim, 3.7): the cracks are dead iron and the slit a dull line.
  const fading = a.cold ? 0 : a.state === "defeated" ? Math.max(0, 1 - (a.age - (a.defeatAge ?? a.age)) / 60) : pose.dim ? 0.4 : 1;
  const crackE = (0.25 + heat * 1.1) * fading;
  const crack = pts => { for (let i = 0; i + 1 < pts.length; i++) for (const q of segmentDots(T(pts[i]), T(pts[i + 1]))) dot(q, a.cold ? DEAD : heat > 0.6 && fading > 0.5 ? HOT : fading < 0.5 ? SLAG : AMBER, { z: 0.15, e: crackE }); };
  crack([[6, -23], [8, -19], [7, -16]]); crack([[8, -19], [12, -17]]);   // a Y across the breast
  crack([[-5, -22], [-3, -19], [-4, -16], [-1, -13]]);                  // a single jagged split lower down
  if (a.phase === 2) {
    poly([[0, -23], [10, -24], [14, -17], [8, -10], [1, -13]].map(T), { base: SLAG, lit: HOT, dark: AMBER }, { e: 0.9 + 0.3 * Math.sin(tick * 0.2) });
    for (const [x, y] of [[-2, -24], [15, -22], [12, -9]]) dot(T([x, y]), HOT, { z: 0.15, e: 1.2 });
  }
  poly([[-16, -2], [15, -2], [15, -7], [-16, -7]].map(T), LEATHER);
  poly([[6, -2], [11, -2], [11, -7], [6, -7]].map(T), IRONHEAD);
  // The branding iron at the hip (or in the fist for the charge).
  const brandGlow = pose.glow ?? 0;
  tabard(-4, 15, 24, false);
  // The branding iron on the front hip, over the tabard: a banded haft and the sigil head.
  if (pose.brand === "hip") {
    const top = T([12, -5]), end = T([15, 9]);
    poly(segment(top, end, 3), IRONHEAD);
    const band = [lerp(top[0], end[0], 0.35), lerp(top[1], end[1], 0.35)];
    px(band[0] - 1, band[1], 3, 1, IRONHEAD.base);
    brandHead(P, end, a.cold ? 0 : 0.25 + heat * 0.5, false, a.cold);
  }
  // Gorget, then the hood: pointed, the cowl's mouth black, the wide amber slit across it. With
  // the hammer overhead the arms pass behind the hood, so it is drawn after them.
  const drawHead = () => {
  poly([[-8, -27], [9, -27], [8, -32], [-7, -32]].map(T), PLATE);
  const hood = [[-13, 3], [-16, -7], [-14, -17], [-10, -24], [-5, -32], [1, -28], [8, -21], [14, -13], [17, -5], [16, 3]].map(H);
  poly(hood, HOOD);
  for (let i = 0; i < 3; i++) poly(segment(H([-11 + i * 4, -12 - i * 5]), H([-12 + i * 4, 1]), 1), { base: HOOD.dark, lit: HOOD.dark, dark: HOOD.dark }, { outline: false });
  // The cowl's mouth: black, with a lit lip along its top and front edge, the slit set inside it.
  const mouth = [[3, -18], [11, -14], [15, -7], [15, 2], [5, 2], [2, -8]].map(H);
  poly(mouth, { base: VOID, lit: HOOD.lit, dark: VOID });
  for (const q of segmentDots(H([11, -14]), H([16, -6]))) dot(q, HOOD.lit, { z: 0.15, e: RIM });
  // A lit rim along the hood's crown, so the point holds against arms raised behind it.
  for (const [p0, p1] of [[[-14, -17], [-10, -24]], [[-10, -24], [-5, -32]], [[-5, -32], [1, -28]]]) for (const q of segmentDots(H(p0), H(p1))) dot(q, HOOD.lit, { z: 0.15, e: RIM * 1.5 });
  const dying = a.state === "defeated" ? (a.age - (a.defeatAge ?? a.age)) / 60 : 0;
  const slitE = a.cold ? 0.04 : a.state === "defeated" ? Math.max(0.12, 1.2 - dying) : pose.dim ? 0.45 : a.alive ? 1.2 + heat * 0.4 : 0.2;
  // The slit runs level across the mouth (8 px), whatever the hood's tilt.
  const s0 = H([5, -9]);
  for (let i = 0; i < 8; i++) px(s0[0] + i, s0[1], 1, 2, a.cold ? DEAD_SLIT : i > 5 ? HOT : AMBER, { z: 0.15, e: a.cold ? 0 : slitE });
  };

  // The near arm with the hammer (or the brand), and the great pauldron over it.
  // The back-hack's arc: a solid crescent on the trailing side of the blow, drawn under the hammer.
  if (pose.smear !== undefined && pose.smear <= 4) for (let i = 0; i <= 16; i++) {
    const ang = Math.PI - 0.9 + (i / 16) * 1.2;
    for (let r = 34; r <= 46; r += 2) {
      const q = [pose.front[0] + Math.cos(ang) * r, pose.front[1] + Math.sin(ang) * r];
      if (q[1] < -1) px(q[0], q[1], 2, 2, r > 42 ? WHITE : HOT, { z: 0.15, e: (r > 42 ? 1.4 : 0.9) * (1 - pose.smear / 6) });
    }
  }
  const fh = pose.front;
  if (pose.brand === "hand") {
    const tip = add(fh, rot([16, 0], pose.lean * 0.5 + 0.35));
    poly(segment(fh, tip, 3), HAFT, { outline: false });
    const g = 0.6 + brandGlow * 1.2;
    brandHead(P, tip, g, true);
    if (brandGlow > 0.4 && hash(tick, 1) > 0.4) dot(add(tip, [3 + hash(tick, 2) * 6, -2 - hash(tick, 3) * 5]), HOT, { z: 0.15, e: 1.2 });
    // The hammer slung in the far hand behind him.
    hammer(P, add(backHand, [0, 0]), pose.hammer, heat, pose);
  } else if (pose.hammerFlat) {
    hammer(P, [10, -4], 0, heat, pose, true);
  } else hammer(P, fh, pose.hammer, heat, pose);
  arm(shoulder, fh, false);
  // The pauldron: a rounded dome with two lames below, riveted along its rim.
  // The pauldron sits back on the shoulder, so the cuirass front shows beneath the hood.
  const pc = add(shoulder, rot([-6, -5], pose.lean));
  poly(circle(pc[0], pc[1], 10.5, 8.5, 16), PLATE);
  poly(segment(add(pc, [-9, 7]), add(pc, [9, 7]), 4), PLATE);
  poly(segment(add(pc, [-7, 10.5]), add(pc, [8, 10.5]), 3), PLATE);
  for (let i = 0; i < 7; i++) { const ang = Math.PI + (i / 6) * Math.PI; dot([pc[0] + Math.cos(ang) * 8.5, pc[1] + Math.sin(ang) * 6.5], RIVET); }
  px(pc[0] - 5, pc[1] - 6, 5, 1, PLATE.lit, { z: 0.15, ny: -0.9 });
  if (heat > 0.5 && !a.cold) dot(add(pc, [3, 2]), AMBER, { z: 0.15, e: crackE });
  drawHead();
  // The fist that holds the hammer stays in front of the hood and chest.
  if (pose.brand !== "hand" && !pose.hammerFlat) poly(circle(fh[0], fh[1], 5, 4.5, 10), PLATE);

  // The stun: his helmet rings, stars circling above the hood for the whole stun.
  if (pose.ring !== undefined) {
    const top = H([1, -38]);
    for (let i = 0; i < 4; i++) {
      const ang = pose.ring * 0.12 + (i / 4) * Math.PI * 2;
      let lx = top[0] + Math.cos(ang) * 14;
      const wx = P.X(lx), bound = Math.max(ARENA.left + 2, Math.min(ARENA.right - 4, wx));
      if (wx !== bound) lx += (bound - wx) / (a.face * pose.squash);
      px(lx, top[1] + Math.sin(ang) * 4, 2, 2, i % 2 ? AMBER : WHITE, { z: 0.14, e: 1.3 });
    }
  }
  // The stagger: sparks shaken off the armour as he goes down.
  if (pose.stagger !== undefined && pose.stagger < 24) for (let i = 0; i < 8; i++) {
    const t = pose.stagger, ang = -Math.PI / 2 + (hash(i, 11) - 0.5) * 2.8, v = 0.8 + hash(i, 12) * 1.6, c = T([4, -16]);
    const q = [c[0] + Math.cos(ang) * v * t, c[1] + Math.sin(ang) * v * t + 0.08 * t * t];
    if (q[1] < 0) dot(q, i % 2 ? AMBER : WHITE, { z: 0.14, e: 1.2 * (1 - t / 24) });
  }
  // The roar: the chestplate bursts in a shower of sparks.
  if (pose.roar !== undefined && pose.roar < 50) {
    const c = T([8, -18]);
    for (let i = 0; i < 26; i++) {
      const ang = -Math.PI / 2 + (hash(i, 9) - 0.5) * 2.6, v = 1 + hash(i, 4) * 2.2, t = pose.roar;
      const q = [c[0] + Math.cos(ang) * v * t, c[1] + Math.sin(ang) * v * t + 0.06 * t * t];
      if (q[1] < 0) dot(q, i % 3 ? AMBER : HOT, { z: 0.14, e: 1.4 * (1 - t / 50) });
    }
  }
  // Overheated: embers rising off the armour.
  if (a.phase === 2 && a.alive) for (let i = 0; i < 6; i++) {
    const life = (tick * (0.6 + hash(i, 5) * 0.6) + i * 17) % 60;
    dot([hash(i, 7) * 40 - 20, -40 - life * 0.9 - hash(i, 2) * 30], AMBER, { z: 0.14, e: 1.0 * (1 - life / 60) });
  }
}

// The brand's head: a ring with a bar through it, like the sigils it burns into the floor.
function brandHead(P, c, glow, hot, dead = false) {
  const { px } = P, m = { z: 0.15, e: glow }, ring = dead ? DEAD : hot ? HOT : AMBER, x = c[0] - 2, y = c[1] - 2;
  px(x + 1, y, 2, 1, ring, m); px(x + 1, y + 3, 2, 1, ring, m); px(x, y + 1, 1, 2, ring, m); px(x + 3, y + 1, 1, 2, ring, m);
  px(x - 1, y + 1.5, 6, 1, dead ? DEAD : hot ? WHITE : SLAG, { z: 0.15, e: glow * (hot ? 1.2 : 0.8) });
}

// The sweep's whipping end: lifted off the floor, bright links, a white-hot hook at the tip and a
// short smear behind it. The still chain behind it lies flat and dark.
function whip(P, a, tick) {
  const { px } = P, c = a.chain, side = c.side !== a.face ? -1 : 1, edge = side * (M.w / 2);
  const near = Math.max(0, c.d - M.sweep.whip), tall = c.dir > 0 ? M.sweep.out : M.sweep.back;
  for (let x = near; x <= c.d; x += 3) {
    const k = (x - near) / Math.max(1, c.d - near), y = -2 - Math.round(Math.sin(k * Math.PI) * (tall - 4) + Math.sin(x * 0.7 + tick) * 1.5);
    px(edge + side * x, y - 1, 2, 2, k > 0.8 ? WHITE : k > 0.4 ? HOT : CHAIN, { z: 0.15, e: k > 0.4 ? 0.6 + k : 0.1 });
  }
  const tip = edge + side * c.d;
  px(tip - 1, -6, 4, 4, IRONHEAD.lit, { z: 0.15, e: 0.4 }); px(tip, -5, 2, 2, WHITE, { z: 0.15, e: 1.4 }); // the hook
  const trail = c.dir > 0 ? -side : side; // the smear trails behind the hook's motion
  for (let i = 1; i <= 3; i++) px(tip + trail * (3 + i * 3), -4, 3, 1, HOT, { z: 0.14, e: 0.9 - i * 0.25 });
}

// One pixel per step along a line (for cracks).
function segmentDots(p, q) {
  const n = Math.max(1, Math.round(Math.max(Math.abs(q[0] - p[0]), Math.abs(q[1] - p[1]))));
  return Array.from({ length: n + 1 }, (_, i) => [lerp(p[0], q[0], i / n), lerp(p[1], q[1], i / n)]);
}

// The square hammer: a riveted iron head on a long iron-banded haft, gripped at hand; angle is
// the direction from the grip to the head (0 points forward, π/2 down). Flat: laid on the floor.
function hammer(P, hand, angle, heat, pose, flat = false) {
  const { poly, dot } = P;
  const dir = [Math.cos(angle), Math.sin(angle)], perp = [-dir[1], dir[0]];
  let head = add(hand, [dir[0] * 40, dir[1] * 40]);
  const pommel = add(hand, [-dir[0] * 9, -dir[1] * 9]);
  if (flat) head = [hand[0] + 38, -9];
  // A hammer resting or pulled keeps its head on (or in) the floor.
  if (!flat && head[1] > -9) head = [head[0], -9];
  poly(segment(pommel, head, 4), HAFT);
  for (const k of [0.2, 0.5]) { const b = [lerp(pommel[0], head[0], k), lerp(pommel[1], head[1], k)]; poly(segment(add(b, [-dir[0], -dir[1]]), add(b, [dir[0], dir[1]]), 6), IRONHEAD, { outline: false }); }
  const hw = 9, hl = 11; // half the head across the haft, half along it
  const d2 = flat ? [0, 1] : dir, p2 = flat ? [1, 0] : perp; // flat: laid on its side
  const corner = (u, v) => [head[0] + d2[0] * u + p2[0] * v, head[1] + d2[1] * u + p2[1] * v];
  poly([corner(-hw, -hl), corner(hw, -hl), corner(hw, hl), corner(-hw, hl)], IRONHEAD);
  poly([corner(-hw + 3, -hl + 3), corner(hw - 3, -hl + 3), corner(hw - 3, hl - 3), corner(-hw + 3, hl - 3)], { base: IRONHEAD.base, lit: IRONHEAD.dark, dark: IRONHEAD.lit });
  for (const [u, v] of [[-5, -7], [5, -7], [-5, 7], [5, 7]]) dot(corner(u, v), RIVET);
  dot(corner(1, -2), IRONHEAD.dark); dot(corner(2, -1), IRONHEAD.dark); dot(corner(-1, 3), IRONHEAD.dark);
  if (heat > 0.6) dot(corner(0, hl - 1), AMBER, { z: 0.15, e: 0.8 });
}

// ---- Effects in the arena ------------------------------------------------------------------------
// Drawn under the figure: the slam's marked landing, shockwaves, the landing's dust and cracks,
// the wall impact, phase two's drops and pools, the brand sigils and their columns.
export function drawMalakorEffects(rect, a, tick) {
  const F = ARENA.floor, m = e => ({ z: 0.16, e });
  // The slam's landing: a 2 px band across the 72 px it will strike, solid at the ends, with a
  // bracket at each end rising and brightening through the tell and held at full in the leap.
  if ((a.state === "slamTell" || a.state === "leap") && a.target !== null) {
    const k = a.state === "leap" ? 1 : Math.min(1, a.timer / a.tell), w = M.slam.landW, x0 = Math.round(a.target - w / 2);
    for (let x = 0; x < w; x += 2) {
      const end = x < 6 || x >= w - 6;
      if (end || hash(x, Math.floor(tick / 3)) > 0.4 - 0.4 * k) rect(x0 + x, F - 2, 2, 2, end || x % 6 === 0 ? AMBER : SLAG, m(0.4 + 0.9 * k));
    }
    const h = 2 + Math.round(k * 4);
    for (const bx of [x0, x0 + w - 2]) rect(bx, F - 2 - h, 2, h, k > 0.8 ? HOT : AMBER, m(0.6 + 0.9 * k));
  }
  if (a.landing && a.landing.t < 40) {
    const t = a.landing.t, x = a.landing.x;
    for (let i = 0; i < 14; i++) {
      const dir = i % 2 ? 1 : -1, d = 6 + hash(i, 1) * 30 * Math.min(1, t / 8), up = Math.max(0, 10 - t * 0.4) * hash(i, 2);
      rect(Math.round(x + dir * d), Math.round(F - 2 - up), 2, 2, [0.36, 0.33, 0.40], { z: 0.14 });
    }
    if (t < 8) rect(x - M.slam.landW / 2, F - 2, M.slam.landW, 2, HOT, m(1.6 * (1 - t / 8)));
    for (let i = 0; i < 5; i++) { const cx = x - 30 + i * 15; rect(cx, F, 1, 3 + (i % 2) * 2, AMBER, m(0.9 * (1 - t / 40))); }
  }
  for (const w of a.waves) {
    const x = Math.round(w.x);
    for (let i = 0; i < 4; i++) rect(x - 3 + i * 2 - (w.dir > 0 ? 0 : 0), F - 3 - [3, 8, 11, 6][i], 2, [3, 8, 11, 6][i], i === 2 ? HOT : AMBER, m(0.8 + 0.3 * (i === 2)));
    rect(x - 8 * w.dir, F - 2, 10, 2, SLAG, m(0.6));
  }
  if (a.impact && a.impact.t < 16) {
    const x = a.impact.side > 0 ? ARENA.right : ARENA.left, t = a.impact.t;
    for (let i = 0; i < 16; i++) {
      const ang = (a.impact.side > 0 ? Math.PI : 0) + (hash(i, 3) - 0.5) * 2.4, v = 1.5 + hash(i, 8) * 2.5;
      rect(Math.round(x + Math.cos(ang) * v * t), Math.round(F - 24 + Math.sin(ang) * v * t + 0.1 * t * t), 1, 1, i % 2 ? AMBER : WHITE, m(1.3 * (1 - t / 16)));
    }
  }
  for (const d of a.drops) {
    const [chainX, tip] = [d.x, d.tip];
    if (d.t < M.rain.mark) {
      const k = d.t / M.rain.mark, pulse = 0.6 + 0.4 * Math.sin(d.t * 0.7);
      rect(d.x - M.rain.w / 2, F - 1, M.rain.w, 2, SLAG, m(0.5 + 0.8 * k * pulse));
      rect(d.x - 3, F - 1, 6, 2, AMBER, m(0.6 + 1.0 * k));
      const size = 1 + Math.round(k * 3);
      rect(chainX - Math.floor(size / 2), tip + 3, size, size + 1, HOT, m(0.8 + k));
      const fall = Math.max(0, (d.t - (M.rain.mark - 10)) / 10);
      if (fall > 0) { const y = tip + 4 + (F - tip - 4) * fall * fall; rect(chainX - 1, Math.round(y) - 6, 3, 6, HOT, m(1.5)); }
    } else {
      const age = d.t - M.rain.mark, life = 1 - age / M.rain.pool;
      if (age < 6) for (const k of [-1, 1]) rect(d.x + k * (2 + age * 2), F - 3 - (6 - age), 1, 1, HOT, m(1.2));
      rect(d.x - M.rain.w / 2, F - 3, M.rain.w, 3, SLAG, m(0.7 * life + 0.2));
      rect(d.x - M.rain.w / 2 + 2, F - 4, M.rain.w - 4, 1, AMBER, m(0.9 * life + 0.2));
      if (hash(d.x, Math.floor(tick / 6)) > 0.5) rect(d.x - 4 + Math.floor(hash(tick, d.x) * 8), F - 5, 1, 1, HOT, m(life));
    }
  }
  for (const s of a.sigils) {
    const t = s.t, x = s.x;
    if (t < M.leap.sigil) {
      const k = t / M.leap.sigil, pulse = 0.5 + 0.5 * Math.sin(t * (0.3 + k * 0.6));
      // The brand burned into the stone: a ring with a bar through it.
      for (let i = 0; i < 12; i++) { const ang = (i / 12) * Math.PI * 2; rect(Math.round(x + Math.cos(ang) * 9), F - 1, 1, 1, AMBER, m(0.6 + k * pulse)); }
      rect(x - 6, F - 2, 13, 1, HOT, m(0.4 + 0.9 * k * pulse));
      rect(x - 1, F - 2, 3, 2, HOT, m(0.8 + k));
    } else {
      const c = (t - M.leap.sigil) / M.leap.columnTicks, h = M.leap.column * Math.min(1, c * 3), w = M.leap.columnW;
      rect(x - w / 2, F - h, w, h, SLAG, m(1.0 * (1 - c) + 0.3));
      rect(x - w / 2 + 4, F - h, w - 8, h, AMBER, m(1.3 * (1 - c) + 0.3));
      rect(x - 2, F - h, 4, h, HOT, m(1.6 * (1 - c) + 0.2));
      for (let i = 0; i < 6; i++) rect(Math.round(x - 10 + hash(i, t) * 20), Math.round(F - h - hash(t, i) * 12), 1, 1, HOT, m(1.2));
    }
  }
}

// Lights for the fight, in world space.
export function malakorLights(a) {
  const F = ARENA.floor, out = [], FORGE = [1.0, 0.42, 0.14], EMBER = [1.0, 0.5, 0.2];
  const slit = { x: a.x + a.face * 8, y: a.feet - 80 };
  if (a.alive) out.push({ x: slit.x, y: slit.y, radius: 34, color: EMBER, intensity: 0.7, shadow: false });
  if (a.phase === 2 && a.alive) out.push({ x: a.x + a.face * 6, y: a.feet - 58, radius: 70, color: FORGE, intensity: 1.3, shadow: false });
  if (a.state === "chargeTell" || a.state === "charge") out.push({ x: a.x + a.face * 36, y: a.feet - 24, radius: 60, color: EMBER, intensity: 1.2, shadow: false });
  if (a.state === "sweepTell") out.push({ x: a.x - a.face * 22, y: a.feet - 70, radius: 50, color: [1, 0.9, 0.75], intensity: 1.4 * (a.timer / M.sweep.tell), shadow: false });
  if (a.state === "slamTell" && a.target !== null) out.push({ x: a.target, y: F - 4, radius: 50, color: FORGE, intensity: 1.2 * (a.timer / a.tell), shadow: false });
  if (a.landing && a.landing.t < 12) out.push({ x: a.landing.x, y: F - 10, radius: 110, color: FORGE, intensity: 2.2 * (1 - a.landing.t / 12), shadow: false });
  if (a.impact && a.impact.t < 12) out.push({ x: a.impact.side > 0 ? ARENA.right - 8 : ARENA.left + 8, y: F - 24, radius: 90, color: [1, 0.8, 0.6], intensity: 2.0 * (1 - a.impact.t / 12), shadow: false });
  for (const s of a.sigils) out.push({ x: s.x, y: F - (s.t >= M.leap.sigil ? 24 : 2), radius: s.t >= M.leap.sigil ? 80 : 40, color: FORGE, intensity: s.t >= M.leap.sigil ? 2.0 : 0.8, shadow: false });
  for (const d of a.drops.slice(0, 3)) out.push({ x: d.x, y: F - 3, radius: 40, color: FORGE, intensity: d.t < M.rain.mark ? 0.6 + d.t / M.rain.mark : 0.9, shadow: false });
  return out;
}
