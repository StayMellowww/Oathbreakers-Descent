// The Vault's enemies, drawn in code from their locks (refs/locked/vault-bailiff.png and
// vault-scarab.png with their notes; Milestone 4.6c).
//   Brass Bailiff  a squat ledger-black guard under a dull-brass bucket helm with an unlit coin-slot
//                  visor, a great coin for a shield and a spiked coin-ball flail. Three beats: guard
//                  behind the shield, the flail overhead, the flail in the floor with the shield
//                  swung back.
//   Coin Scarab    a black beetle under a shell of banded coin, two dim amber eyes. Its tell is the
//                  only tall shape it makes: reared on its back legs, the shell split open.
// Rims catch a little light so both read on the dark vault floors.
import { BAILIFF, SCARAB, flailBox } from "./vault-actors.js";

const FLASH = [0.95, 0.93, 1.0];
const INK = [0.07, 0.06, 0.10], CLOTH = [0.14, 0.12, 0.20], CLOTH_LIT = [0.26, 0.23, 0.34];
const BRASS = [0.60, 0.46, 0.22], BRASS_LIT = [0.90, 0.74, 0.40], BRASS_DARK = [0.32, 0.23, 0.10];
const COIN = [0.74, 0.56, 0.24], COIN_LIT = [0.98, 0.84, 0.48], COIN_DARK = [0.40, 0.28, 0.10];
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
    disc(bx, bh, 4, COIN_DARK, M(0.2)); disc(bx, bh, 3, COIN, M(0.3 + lit));
    px(bx - 1, bh + 2, 2, COIN_LIT, M(0.5 + lit));
    for (const [sx, sh] of [[0, 6], [5, 2], [-5, 1], [3, -5], [-4, -4]]) px(bx + sx, bh + sh, 1, BRASS_LIT, M(0.4 + lit));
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

  // Behind the body: the shield swung back while open.
  const shield = (cx, ch, r, tilt) => {
    disc(cx, ch, r, BRASS_DARK, M(0.12)); disc(cx, ch, r - 1, BRASS, M(0.25));
    for (let y = -r + 2; y <= r - 2; y += 2) px(cx - r + 2 + Math.abs(y) / 3, ch + y, 1, BRASS_LIT, M(0.35));
    disc(cx + tilt, ch, 3, BRASS_LIT, M(0.45)); px(cx + tilt, ch, 1, BRASS_DARK, m);
    for (let i = 0; i < 6; i++) { const ang = i * Math.PI / 3; px(cx + Math.round(Math.cos(ang) * (r - 3)), ch + Math.round(Math.sin(ang) * (r - 3)), 1, BRASS_DARK, m); }
  };
  if (open) shield(-12, 18 + bent, 11, -2);

  // Legs and body: ledger-black cloth over a brass-plated trunk.
  for (const [lx, lift] of [[-5, walk], [2, 1 - walk]]) { px(lx, 10 + lift, 4, CLOTH, m, 9); px(lx - 1, 2 + lift, 6, BRASS_DARK, m, 2); px(lx - 1, 2 + lift, 6, BRASS, M(0.15)); }
  const trunk = (dx, h, w, rows) => { px(dx, h, w, CLOTH, m, rows); px(dx, h, 1, INK, m, rows); px(dx + w - 1, h, 1, CLOTH_LIT, M(0.1), rows); };
  trunk(-7 + bent, 28 - bent, 15, 18);
  for (let h = 26 - bent; h > 12; h -= 4) px(-6 + bent, h, 13, BRASS_DARK, m);                    // brass bands
  px(-8 + bent, 14, 17, BRASS, M(0.15), 2);                                                      // belt
  // Pauldrons and the helm: a dull-brass bucket, its visor an unlit coin slot with a brass lip.
  disc(-6 + bent, 28 - bent, 4, BRASS, M(0.25)); disc(7 + bent, 28 - bent, 4, BRASS, M(0.25));
  px(6 + bent, 31 - bent, 2, BRASS_LIT, M(0.4));
  // A rounded bucket, its face plate darker, the slot standing clear above the shield's rim.
  const hx = -6 + bent * 2, hh = 41 - bent * 2;
  for (let r = 0; r < 12; r++) {
    // An iron bucket (only its rim and the slot's lip are brass), rounded at both ends.
    const inset = r <= 1 ? 2 - r : r >= 9 ? r - 8 : 0, w = 14 - inset * 2;
    px(hx + inset, hh - r, w, INK, m);
    if (w > 2) px(hx + inset + 1, hh - r, w - 2, r > 1 && r < 9 ? IRON : CLOTH, M(0.15));
    if (w > 4) px(hx + inset + w - 2, hh - r, 1, CLOTH_LIT, M(0.25));                             // lit front edge
  }
  px(hx + 7, hh - 2, 6, BRASS_DARK, m, 8);                                                       // the face plate
  px(hx + 6, hh - 3, 8, BRASS_LIT, M(0.35));                                                     // the slot's lip
  px(hx + 7, hh - 4, 6, INK, m, 2);                                                              // the coin slot, unlit
  px(hx - 1, hh - 1, 16, BRASS_LIT, M(0.3));                                                     // the rim
  px(hx + 1, hh - 3, 2, BRASS_DARK, m, 6);

  // Arm and flail.
  line(2 + bent, 27 - bent, fist[0], fist[1], CLOTH, m, 3);
  px(fist[0] - 1, fist[1] + 1, 4, BRASS_DARK, m, 3);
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
    shield(9, 21 + walk, 13, 2);
    if (a.ward > 0) for (let i = -6; i <= 6; i++) px(14 + Math.round(Math.abs(i) * 0.3), 21 + i, 1, GLINT, M(0.4 + a.ward * 0.08));
  }
}

// ---- Coin Scarab ---------------------------------------------------------------------------------

export function drawScarab(rect, a) {
  if (!a.alive && Math.floor(a.dying / 3) % 2) return;
  const st = a.state ?? "patrol", t = a.timer, flash = a.flash > 0 || !a.alive;
  const { px, line, disc } = pen(rect, a, flash);
  const m = { z: 0.15 }, M = e => ({ z: 0.15, e });
  // Three legs a side, black, jointed; they scuttle in alternation (fast while rolling).
  const legs = (hip, sway, up = false) => {
    for (const [i, lx] of [[0, -7], [1, -1], [2, 5]]) {
      const k = (Math.floor(a.age / (st === "roll" ? 2 : 5)) + i) % 2;
      if (up) { line(lx, hip, lx + (k ? 3 : -2), hip + 4, INK, m, 2); line(lx + (k ? 3 : -2), hip + 4, lx + (k ? 2 : -3), hip + 8, INK, m); }
      else { const fx = lx + sway + (k ? 3 : -2); line(lx, hip, lx + (k ? 1 : -1) + sway, hip + 3, INK, m, 2); line(lx + (k ? 1 : -1) + sway, hip + 3, fx, 0, INK, m); px(fx - 1, 1, 3, CLOTH_LIT, m); }
    }
  };
  // The shell: bands of coin, each lit along its upper edge, its crown catching the light.
  const shell = (cx, ch, w, h, open = 0) => {
    for (let y = 0; y < h; y++) {
      const k = y / h, hw = Math.round(w / 2 * Math.sqrt(1 - k * k)), band = y % 3, col = band === 0 ? COIN_DARK : band === 2 ? COIN_LIT : COIN;
      const mat = M(band === 2 ? 0.42 : 0.25);
      if (open) {
        const gap = Math.round(open * (2 + y * 0.6));
        px(cx - hw - gap, ch + y, hw, col, mat); px(cx + gap + 1, ch + y, hw, col, mat);
      } else px(cx - hw, ch + y, hw * 2 + 1, col, mat);
    }
    px(cx - Math.round(w / 2) - 1, ch, w + 3, COIN_DARK, m);                                        // the rim
    if (!open) for (const dx of [-4, 1, 6]) px(cx + dx, ch + h - 3, 1, GLINT, M(0.5));                // coin-face glints
  };
  const head = (hx, hh) => { disc(hx, hh, 4, INK, m); px(hx + 1, hh + 1, 1, EYE, M(0.55)); px(hx + 3, hh + 1, 1, EYE, M(0.55)); px(hx + 4, hh - 1, 2, INK, m); };

  if (st === "tell") {
    // Reared on its back legs, pivoting up over 10 ticks about its hind end: the only tall shape it
    // makes. The whole beetle turns as one; the shell's two halves part along the middle as wing
    // cases lifting from the shoulder, each still joined to the body, coin glinting in the gap.
    const r = Math.min(1, t / 10), tilt = r * 1.05, c = Math.cos(tilt), s = Math.sin(tilt);
    const at = (u, v) => [Math.round(-9 + (u + 9) * c - v * s), Math.round((u + 9) * s + v * c)];
    for (const lx of [-9, -6]) { line(lx, 5, lx - 2, 0, INK, m, 2); px(lx - 3, 1, 3, CLOTH_LIT, m); }  // the hind legs it stands on
    for (let u = -9; u <= 9; u++) for (let v = 3; v <= 7; v++) { const [bx, bh] = at(u, v); px(bx, bh, 1, INK, m); } // the body
    for (let u = -10; u <= 10; u++) {
      const top = Math.round(10 * Math.sqrt(1 - (u / 11) ** 2)), part = Math.round(r * 6 * (1 - Math.abs(u) / 11));
      for (let v = 5; v <= 5 + top; v++) {
        const band = (v - 5) % 3, split = v > 5 + top - part - 1 && v > 7;          // the parting seam along its crown
        const [bx, bh] = at(u, v + (split ? part : 0));
        if (split && v === 5 + top - part) for (let k = 0; k < part; k++) { const [gx, gh] = at(u, v + k); px(gx, gh, 1, INK, m); } // the dark body in the gap
        px(bx, bh, 1, split && v === 5 + top ? GLINT : band === 0 ? COIN_DARK : band === 2 ? COIN_LIT : COIN, M(split ? 0.8 : band === 2 ? 0.42 : 0.25));
      }
    }
    const [hx, hh] = at(13, 6); head(hx, hh);
    for (const [i, u] of [[0, 2], [1, 7]]) { const [ax, ah] = at(u, 3); line(ax, ah, ax + 4 + i * 2, ah - 4 + ((t >> 2) + i) % 2 * 3, INK, m, 2); }
    if (t > SCARAB.tell - 10) { const g = 2 + ((t >> 1) % 2); px(hx + 3 - g, hh + 6, g * 2 + 1, GLINT, M(1.0)); for (let i = -g; i <= g; i++) px(hx + 3, hh + 6 + i, 1, GLINT, M(1.0)); }
  } else if (st === "skid" || st === "right") {
    // On its back, the shell against the floor, legs pawing the air; it rocks as it slides.
    const wob = st === "skid" ? Math.round(Math.sin(t * 0.5) * 1.5) : 0, rise = st === "right" ? Math.round(6 * Math.min(1, Math.max(0, t - 1) / (SCARAB.right - 1))) : 0;
    // Upside down the shell is a bowl: narrow where it rests on the floor, widest under the belly.
    for (let y = 0; y < 9; y++) {
      const hw = Math.round(10 * Math.sqrt(1 - ((8 - y) / 9) ** 2)), band = y % 3;
      px(-hw + wob, 1 + y + rise, hw * 2 + 1, band === 0 ? COIN_DARK : band === 2 ? COIN_LIT : COIN, M(band === 2 ? 0.42 : 0.25));
    }
    px(-8 + wob, 10 + rise, 17, INK, m, 3);                                                         // its belly
    legs(12 + rise, 0, true);
    head(11 + wob, 4 + rise);
    if (st === "skid" && t < 16) for (let k = 0; k < 3; k++) px(-14 - k * 5, 1 + (k % 2), 2, COIN_LIT, M(0.5));
  } else {
    const roll = st === "roll", bob = !roll && a.b.vx ? Math.floor(a.age / 6) % 2 : 0;
    if (roll) {
      // Tucked and low: legs drawn in, the shell 3 px lower, its bands sliding round as it spins.
      for (const lx of [-6, 0, 5]) px(lx, 2, 3, INK, m, 2);
      for (let y = 0; y < 9; y++) {
        const k = y / 9, hw = Math.round(10 * Math.sqrt(1 - k * k)), band = (y + (a.age >> 1)) % 3;
        px(-2 - hw, 2 + y, hw * 2 + 1, band === 0 ? COIN_DARK : band === 2 ? COIN_LIT : COIN, M(band === 2 ? 0.45 : 0.25));
      }
      px(-13, 2, 23, INK, m);
      head(9, 4);
    } else {
      legs(6, 0);
      shell(-2, 4 + bob, 20, 10);
      px(-13, 4 + bob, 23, INK, m);                                                                   // a dark line under the shell
      head(10, 6 + bob);
    }
    if (roll) for (let k = 0; k < 4; k++) { px(-16 - k * 5, 5 + k * 2, 7 - k, COIN_DARK, M(0.3 - k * 0.05)); if (k % 2) px(-18 - k * 5, 3 + k, 1, COIN_LIT, M(0.5)); }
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
