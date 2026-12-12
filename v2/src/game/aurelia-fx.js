// What Aurelia's attacks do to the air and the stone. Two languages, never mixed: a calm white
// light invites (the corbel she names), and a trembling copper one harms (stone that is about to
// sound, or is sounding). Everything is a pure function of the actor and its age, so a staged
// capture, a film and play all show the same thing. The shapes come from aureliaMark/Hazards.
import { A, aureliaHazards, aureliaMark, fromWall } from "./aurelia.js";
import { hash } from "./materials.js";

// Colours drawn only while a shape can hurt. The proofs find live ink by these very objects.
const HOT = [1, 0.84, 0.62], COPPER = [1, 0.46, 0.24], WIND = [0.99, 0.91, 0.80];
export const LIVE = new Set([HOT, COPPER, WIND]);
const EMBER = [0.86, 0.40, 0.24], WARNING = [1, 0.64, 0.40];                  // stone about to sound
const WHITE = [1, 0.985, 0.95], PALE = [0.80, 0.80, 0.92];                    // the invitation
const DUST = [0.74, 0.70, 0.80], DUST_LIT = [0.92, 0.88, 0.92], CHIP = [0.46, 0.43, 0.54];
const PLUME = [0.80, 0.63, 0.34], PLUME_LIT = [0.98, 0.85, 0.55], CREAM = [0.96, 0.90, 0.80];

const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
const m = (e, z = 0.145) => ({ z, e });

// A standing wave along a line, as a struck string shows it: pinned nodes, swinging bellies.
function wave(rect, x0, x1, y, amp, t, color, e, { length = 14, gap = 0, seed = 0, lo = -Infinity, hi = Infinity, h = 1 } = {}) {
  const swing = Math.cos(t * 0.9 + seed) * amp, at = x => Math.round(clamp(y + Math.sin((x - x0) / length * Math.PI) * swing, lo, hi - h));
  for (let x = x0; x < x1;) {
    const v = at(x); let n = 1;
    while (x + n < x1 && n < 12 && at(x + n) === v) n++;
    if (!gap || hash(x, seed, 5) >= gap) rect(x, v, n, h, color, m(e));
    x += n;
  }
}
// A cloud of dust: a disc that thins to a checker as it fades.
function puff(rect, cx, cy, r, fade, floor, lit = false) {
  for (let j = -Math.round(r); j <= Math.round(r); j++) {
    const y = Math.round(cy + j); if (y >= floor) continue;
    const w = Math.round(Math.sqrt(Math.max(0, r * r - j * j))), color = j < -r * 0.3 || lit ? DUST_LIT : DUST;
    if (fade < 0.18) rect(Math.round(cx) - w, y, w * 2 + 1, 1, color, m(0.12));
    else for (let x = Math.round(cx) - w; x <= cx + w; x++) if ((x + y & 1) === 0 && (fade < 0.75 || (x & 3) < 2)) rect(x, y, 1, 1, color, m(0.1));
  }
}
// One loose feather, rocking as it falls.
function feather(rect, x, y, k, color = PLUME) {
  const turn = Math.sin(k), n = Math.abs(turn) > 0.5 ? 6 : 4;
  for (let i = 0; i < n; i++) rect(Math.round(x + i), Math.round(y + i * turn * 0.6), 1, i > 0 && i < n - 1 ? 2 : 1, i < 2 ? PLUME_LIT : color, m(0.24));
}
function ring(rect, cx, cy, rx, ry, color, e, gap = 0, half = false) {
  const n = Math.max(12, Math.round(rx * 4));
  for (let i = 0; i < n; i++) {
    const w = i / n * Math.PI * 2; if (half && Math.sin(w) > 0.05 || hash(i, Math.round(rx), 9) < gap) continue;
    rect(Math.round(cx + Math.cos(w) * rx), Math.round(cy + Math.sin(w) * ry), 1, 1, color, m(e));
  }
}
function glint(rect, [x, y], k, color = WHITE) {
  const n = Math.round(6 * k); x = Math.round(x); y = Math.round(y);
  if (n < 1) return;
  rect(x - n, y, n * 2 + 1, 1, color, m(0.9 * k)); rect(x, y - n, 1, n * 2 + 1, color, m(0.9 * k)); rect(x - 1, y - 1, 3, 3, color, m(1.2 * k));
}
// Sound standing in the air over a struck surface: the box filled with waves climbing from it.
function field(rect, b, t, { dir = -1, step = 9, length = 14, speed = 1.6, life = 1 } = {}) {
  const lo = b.y, hi = b.y + b.h, from = dir < 0 ? hi : lo, n = Math.ceil(b.h / step);
  for (let i = 0; i < n; i++) {
    const d = (i * step + t * speed) % b.h, near = 1 - d / b.h, y = from + dir * d;
    wave(rect, b.x, b.x + b.w, y, 1 + 2.4 * near, t, near > 0.78 ? HOT : COPPER, (0.2 + 0.6 * near) * life, { length, seed: i, gap: 0.5 - near * 0.5, lo, hi, h: near > 0.6 ? 2 : 1 });
  }
  for (let i = 0; i < b.w * b.h / 130; i++) {
    const beat = t + i >> 2, d = hash(i, beat, 11) ** 1.7 * b.h, w = 2 + Math.floor(hash(i, beat, 12) * 6);
    rect(b.x + Math.floor(hash(i, beat, 13) * (b.w - w)), Math.round(clamp(from + dir * d, lo, hi - 1)), w, 1, COPPER, m(0.35 * life * (1 - d / b.h)));
  }
  // Grit the stone throws off, out of the sound and back.
  for (let i = 0; i < b.w / 6; i++) {
    const beat = 20 + Math.floor(hash(i, 14) * 14), q = ((t + hash(i, 15) * beat) % beat) / beat, u = hash(i, 16) * b.w + (hash(i, 17) - 0.5) * 14 * q;
    const d = dir < 0 ? 4 * q * (1 - q) * (14 + 34 * hash(i, 18)) : q * q * b.h, y = clamp(from + dir * d, lo, hi - 2);
    rect(Math.round(clamp(b.x + u, b.x, b.x + b.w - 2)), Math.round(y), hash(i, 19) > 0.5 ? 2 : 1, hash(i, 20) > 0.6 ? 2 : 1, i % 3 ? CHIP : DUST_LIT, m(0.12));
  }
  // The struck stone's own edge, and the last wave at the limit of the sound.
  wave(rect, b.x, b.x + b.w, dir < 0 ? hi - 1 : lo, 0, t, HOT, 1.1 * life, { lo, hi });
  wave(rect, b.x, b.x + b.w, dir < 0 ? lo : hi - 1, 0, t, COPPER, 0.5 * life, { lo, hi, gap: 0.55, seed: t >> 2 });
  for (const x of [b.x, b.x + b.w - 4]) rect(x, dir < 0 ? lo : hi - 1, 4, 1, COPPER, m(0.5 * life));
  for (let i = 0; i < b.w / 8; i++) {
    const d = (hash(i, 3) * b.h + t * (1.5 + hash(i, 4))) % (b.h - 3);
    rect(b.x + Math.floor(hash(i, 5) * (b.w - 1)), Math.round(dir < 0 ? hi - 3 - d : lo + d), 1, 3, COPPER, m(0.6 * life));
  }
}
// Stone about to sound: its lip trembles copper, grains hop on it, dust drops from below it.
function quiver(rect, x0, x1, y, k, t, { under = 0, down = false } = {}) {
  wave(rect, x0, x1, down ? y : y - 1, k * 2.2, t, k > 0.75 ? WARNING : EMBER, 0.2 + k * 0.7, { gap: 0.55 * (1 - k), seed: 2 });
  const n = Math.round((x1 - x0) / 7);
  for (let i = 0; i < n; i++) {
    if (hash(i, 21) > k * 1.2) continue;
    const beat = 12 + Math.floor(hash(i, 22) * 8), q = ((t + hash(i, 23) * beat) % beat) / beat, hop = 4 * q * (1 - q) * (3 + 9 * k * hash(i, 24));
    const x = Math.round(x0 + hash(i, 25) * (x1 - x0 - 2));
    if (!down) rect(x, Math.round(y - 2 - hop), hash(i, 26) > 0.7 ? 2 : 1, 1, hash(i, 27) > 0.5 ? DUST_LIT : WARNING, m(0.3));
    if (under) { const d = (t * (0.7 + hash(i, 28)) + hash(i, 29) * 40) % 40; if (d < 34) rect(x, Math.round(y + under + d), 1, d > 12 ? 2 : 1, DUST, m(0.06)); }
  }
}
// The corbel she names: steady white along its lip and its gilt brace, light standing up from it.
function invitation(rect, side, y, k, t) {
  const x0 = Math.min(fromWall(side, 0), fromWall(side, A.ledge)), breathe = 0.85 + 0.15 * Math.sin(t * 0.08), e = k * breathe;
  rect(x0, y, A.ledge, 2, WHITE, m(1.1 * e));
  for (let j = 0; j < 24; j++) { const w = Math.max(2, Math.round(35 * (1 - j / 24) ** 1.25)), q = fromWall(side, w); rect(side < 0 ? q - 2 : q, y + 7 + j, 2, 1, WHITE, m(0.8 * e)); }
  for (let i = 0; i < 16; i++) {
    const u = hash(i, 33) * 46, h = Math.round((2 + 8 * hash(i, 31) * (0.6 + 0.4 * Math.sin(t * 0.06 + i))) * e), rise = (t * 0.25 + hash(i, 32) * 18) % 18;
    rect(Math.round(x0 + u), y - h, hash(i, 34) > 0.6 ? 2 : 1, h, PALE, m(0.16 * e));
    if (rise < 15) rect(Math.round(x0 + u), Math.round(y - 3 - rise), 1, 1, WHITE, m(0.7 * e * (1 - rise / 18)));
  }
}
// A hard landing: a flat shock along the stone, dust to both sides, chips. Never copper: it is past.
function impact(rect, x, y, age, size = 1) {
  if (age < 12) for (const [s, w] of [[0, 1], [4, 0.6]]) if (age > s) ring(rect, x, y - 1, (age - s) * 4.2 * size, (age - s) * 1.1, CREAM, 0.9 * w * (1 - age / 12), age / 16, true);
  if (age < 5) rect(Math.round(x - 14 * size), y - 2, Math.round(28 * size), 2, WHITE, m(1.3 * (1 - age / 6)));
  for (let i = 0; i < 12; i++) {
    const s = i & 1 ? 1 : -1, k = age / (22 + hash(i, 41) * 12); if (k >= 1) continue;
    puff(rect, x + s * (6 + (1 - (1 - k) ** 2) * (16 + hash(i, 42) * 26) * size), y - 2 - k * hash(i, 43) * 12, 2 + 3.5 * k * (0.6 + hash(i, 44)), k, y);
  }
  for (let i = 0; i < 9; i++) {
    const vx = (hash(i, 45) - 0.5) * 4 * size, vy = -1.6 - hash(i, 46) * 2, cy = y - 2 + vy * age + 0.13 * age * age;
    if (cy < y) rect(Math.round(x + vx * age), Math.round(cy), hash(i, 47) > 0.6 ? 2 : 1, 1, CHIP, m(0.08));
  }
}
// The air a wing has swept: a solid crescent about (cx, cy) from angle w0 to w1, thick where the
// wing is and tapering back to where it was, breaking into a checker as it fades.
function smear(rect, cx, cy, r0, r1, w0, w1, color, fade) {
  const lo = Math.min(w0, w1), hi = Math.max(w0, w1);
  for (let y = -r1; y <= r1; y++) for (let x = -r1, from = null; x <= r1 + 1; x++) {
    const r = Math.hypot(x, y); let w = Math.atan2(y, x); if (w < lo - 0.01) w += Math.PI * 2;
    const k = (w - w0) / (w1 - w0), inside = x <= r1 && w >= lo && w <= hi && r <= r1 && r >= r1 - (r1 - r0) * k * k;
    if (inside && from === null) from = x;
    if (!inside && from !== null) {
      if (fade < 0.4) rect(Math.round(cx + from), Math.round(cy + y), x - from, 1, color, m(0.35 * (1 - fade)));
      else for (let i = from; i < x; i++) if ((i + y & 1) === 0 && hash(i >> 1, y >> 1, 52) > fade - 0.3) rect(Math.round(cx + i), Math.round(cy + y), 1, 1, color, m(0.3 * (1 - fade)));
      from = null;
    }
  }
}
const lerp = (a, b, k) => a + (b - a) * k;

// ---- The moves --------------------------------------------------------------------------------------
const warm = (a, key = "tell") => clamp(a.timer / A[a.move][key][a.phase - 1]);
// Wingbeat. Her raised wings draw the dust of the lane in toward her; then the downbeat rolls it out.
function wingTell(rect, a) {
  const b = aureliaMark(a), y = a.surface, t = a.timer, k = warm(a);
  wave(rect, b.x, b.x + b.w, y - 1, k, t, WARNING, 0.15 + 0.45 * k, { gap: 0.6 * (1 - k), seed: 3 });
  for (let i = 0; i < 22; i++) {
    if (hash(i, 61) > 0.25 + k) continue;
    const q = (hash(i, 62) + t * (0.008 + 0.022 * k)) % 1, u = (1 - q) * b.w, lift = q * q * (4 + 12 * hash(i, 63)) * k;
    rect(Math.round(a.x + a.face * u), Math.round(y - 2 - lift), hash(i, 64) > 0.6 ? 3 : 2, 1, hash(i, 65) > 0.5 ? DUST_LIT : DUST, m(0.14));
  }
}
function gust(rect, a) {
  const b = aureliaMark(a), t = a.timer, crest = Math.min(b.w, 14 + t / 4 * b.w), X = (u, w) => Math.round(a.face > 0 ? b.x + u : b.x + b.w - u - w);
  // Torn air: ragged along its top, running out from under her wing, copper where it scours the stone.
  for (let u = 0; u < b.w; u += 2) {
    const top = u < crest ? (0.35 + 0.65 * Math.abs(Math.sin(u * 0.19 - t * 1.3))) * b.h : 2, w = Math.min(2, b.w - u);
    for (let j = 1; j < top; j++) if (hash(u - t * 8 >> 2, j, 71) < 0.62) rect(X(u, w), b.y + b.h - 1 - j, w, 1, j < 3 ? COPPER : WIND, m(j < 3 ? 0.5 : 0.22));
  }
  // Its crest: a curl of air leaning forward.
  for (let j = 0; j < b.h; j++) { const u = Math.round(clamp(crest - 5 + Math.sin(j / (b.h - 1) * Math.PI * 0.8) * 5, 0, b.w - 3)); rect(X(u, 3), b.y + b.h - 1 - j, 3, 1, j > b.h - 4 ? HOT : WIND, m(0.6)); }
  rect(b.x, b.y + b.h - 1, b.w, 1, COPPER, m(0.7));
  // Dust it lifts over itself.
  for (let i = 0; i < 9; i++) { const u = hash(i, 75) * crest; puff(rect, X(u, 0), b.y - 1 - hash(i, 76) * 5 * t / 8, 2 + 3 * hash(i, 77) * Math.min(1, t / 4), 0.5, a.surface); }
}
function wingAfter(rect, s, age) {
  const y = s.surface, over = age - s.live;
  if (age < 10) for (const d of [-1, 1]) smear(rect, s.x + d * 5, s.feet - 42, 36, 56, d > 0 ? -1.25 : Math.PI + 1.25, d > 0 ? 0.3 : Math.PI - 0.3, age < 4 ? CREAM : DUST_LIT, age / 10);
  if (over > 0) for (let i = 0; i < 16; i++) {
    const k = (over + hash(i, 81) * 5) / (26 + hash(i, 82) * 16); if (k >= 1) continue;
    puff(rect, s.x + s.face * (10 + hash(i, 83) * 60 + k * 14), y - 3 - k * (5 + 12 * hash(i, 84)), 2 + 4 * k, k, y);
  }
  for (let i = 0; i < 9; i++) {
    const q = age - hash(i, 85) * 8, fall = 0.28 + 0.16 * hash(i, 86); if (q < 0) continue;
    const fy = s.feet - 34 - 16 * hash(i, 87) - 14 * Math.sin(clamp(q / 18) * Math.PI / 2) + q * fall; if (fy > y - 2 || q > 190) continue;
    feather(rect, s.x + (i & 1 ? 1 : -1) * (26 + 44 * hash(i, 88)) + s.face * 14 * clamp(q / 20) + Math.sin(q * 0.07 + i) * 5, fy, q * 0.09 + i);
  }
}
// Hymn of Precedence. White rings leave the bell and light the corbel she names; the stone she
// stands over begins to tremble, and sounds if nobody answers.
function hymnTell(rect, a, bell) {
  const t = a.timer, cue = A.hymn.cue[a.phase - 1]; if (t < cue) return;
  const top = a.surface - A.step, k = clamp((t - cue) / 14), floor = a.surface === A.floor;
  invitation(rect, a.side, top, k, t);
  const age = t - cue;
  for (let i = 0; i < 3; i++) { const q = (age - i * 15) % 45; if (age >= i * 15) ring(rect, bell[0], bell[1], 5 + q * 0.95, 5 + q * 0.95, WHITE, 0.75 * (1 - q / 45), 0.1 + q / 60); }
  // Notes drift from the bell to the named lip.
  const to = [fromWall(a.side, A.ledge / 2), top - 4];
  for (let i = 0; i < 7; i++) {
    const q = (age / 44 + i / 7) % 1; if (age / 44 + i / 7 < 1 && q < i / 7) continue;
    rect(Math.round(lerp(bell[0], to[0] + (i - 3) * 6, q)), Math.round(lerp(bell[1], to[1], q) - Math.sin(q * Math.PI) * 12), 2, 1, WHITE, m(0.9 * (1 - q * 0.6)));
  }
  const warn = clamp((t - A.hymn.tell[a.phase - 1] * 0.6) / (a.deadline - A.hymn.tell[a.phase - 1] * 0.6));
  if (warn > 0) { const b = aureliaMark(a); quiver(rect, b.x, b.x + b.w, a.surface, 0.15 + 0.85 * warn * warn, t, { under: floor ? 0 : 8 }); }
}
function claimed(rect, c, age) {
  if (age > 44) return;
  const x0 = Math.min(fromWall(c.side, 0), fromWall(c.side, A.ledge)), k = 1 - age / 44;
  rect(x0, c.y, A.ledge, 2, WHITE, m(1.6 * k));
  if (age < 18) ring(rect, c.x, c.y - 1, 4 + age * 2.4, 2 + age * 1.2, WHITE, 1 - age / 18, age / 24, true);
  for (let i = 0; i < 14; i++) rect(Math.round(x0 + hash(i, 91) * 47), Math.round(c.y - 3 - age * (0.3 + 0.6 * hash(i, 92))), 1, hash(i, 93) > 0.6 ? 2 : 1, i % 3 ? WHITE : PALE, m(0.9 * k));
}
// Cantor's Dive. Dust runs down a plumb line from the bell; the brackets on the stone close to
// the width of her fall. Then she is a streak, and the bell strikes.
function diveTell(rect, a, bell) {
  const t = a.timer, k = warm(a), y = a.surface, half = A.folded[0] / 2, at = half + (1 - clamp(k * 1.25) ** 2) * 22;
  for (const d of [-1, 1]) {
    const x = Math.round(a.x + d * at); rect(d > 0 ? x - 5 : x, y - 1, 5, 1, WARNING, m(0.3 + 0.7 * k)); rect(d > 0 ? x - 1 : x, y - 4, 1, 3, WARNING, m(0.3 + 0.7 * k));
  }
  if (k > 0.75) wave(rect, Math.round(a.x - half), Math.round(a.x + half), y - 1, 1, t, EMBER, 0.6);
  for (let q = bell[1] + 8; q < y - 3; q += 4) { const s = (q - t * 1.5) % 12; if (Math.abs(s) < 5) rect(Math.round(a.x), Math.round(q), 1, 2, WARNING, m(0.25 + 0.35 * k)); }
  const g = clamp((t - 6) / 8) * (0.6 + 0.4 * Math.sin(t * 0.5)) * (k > 0.8 ? 1.4 : 0.8); glint(rect, bell, clamp(g, 0, 1.3));
}
function streaks(rect, a, length, count = 12) {
  const { vx = 0, vy = 1 } = a.flown ?? {}, s = Math.hypot(vx, vy) || 1, ux = vx / s, uy = vy / s;
  for (let i = 0; i < count; i++) {
    const off = (hash(i, a.age >> 1, 101) - 0.5) * 34, back = 10 + hash(i, a.age >> 1, 102) * 16, n = length * (0.5 + 0.5 * hash(i, a.age >> 1, 103)), color = i % 3 ? CREAM : PLUME_LIT;
    for (let q = 0; q < n; q += 2) rect(Math.round(a.x - uy * off - ux * (back + q)), Math.round(a.feet - 16 + ux * off - uy * (back + q)), Math.abs(ux) > 0.6 ? 2 : 1, Math.abs(uy) > 0.6 ? 2 : 1, color, m(0.18 * (1 - q / n)));
  }
}
const tip = (rect, b) => { // the ringing mouth of the bell, the part of it that strikes
  rect(b.x, b.y, b.w, b.h, COPPER, m(0.8)); rect(b.x + 1, b.y + 1, b.w - 2, b.h - 2, HOT, m(1.3));
};
// Bell Reply. She answers a claim: one half of the ledge trembles, and the bell comes down on it.
function replyTell(rect, a, bell) {
  const b = aureliaMark(a), k = warm(a), t = a.timer;
  quiver(rect, b.x, b.x + b.w, a.surface, 0.35 + 0.65 * k, t, { under: 8 });
  rect(b.x, a.surface, b.w, 1, WARNING, m(0.4 + 0.5 * k));
  for (let i = 0; i < 8; i++) { const d = (t * (0.6 + k) + hash(i, 111) * 40) % 40; rect(b.x + Math.floor(hash(i, 112) * b.w), Math.round(a.surface - 4 - d), 1, 2, EMBER, m(0.5 * k * (1 - d / 40))); }
  glint(rect, bell, k * (0.7 + 0.3 * Math.sin(t * 0.6)), WARNING);
}
// Cantor's Descent. The vault shakes out its dust and its ribs quiver; then the whole roof sounds
// for as long as she is in the air.
function descentTell(rect, a, bell) {
  const t = a.timer, k = warm(a), b = aureliaMark(a);
  quiver(rect, b.x, b.x + b.w, b.y + 1, 0.2 + 0.8 * k, t, { down: true });
  for (let i = 0; i < 90; i++) {
    if (hash(i, 121) > k * 1.15) continue;
    const d = (hash(i, 122) * b.h + t * (0.6 + 0.9 * hash(i, 123))) % b.h;
    rect(b.x + Math.floor(hash(i, 124) * (b.w - 1)), Math.round(b.y + d), 1, d > 20 ? 2 : 1, i % 4 ? DUST : EMBER, m(i % 4 ? 0.08 : 0.5 * k));
  }
  for (const side of [-1, 1]) { const x0 = Math.min(fromWall(side, 0), fromWall(side, A.ledge)); quiver(rect, x0, x0 + A.ledge, A.high, 0.2 + 0.8 * k, t, { under: 8 }); }
  // How far down the sound will reach.
  if (k > 0.35) wave(rect, b.x, b.x + b.w, b.y + b.h - 1, 0, t, EMBER, 0.5 * k, { gap: 0.6 });
  for (let i = 0; i < 2; i++) { const q = (t + i * 18) % 36; ring(rect, bell[0], bell[1], 34 - q * 0.85, 34 - q * 0.85, WARNING, 0.5 * q / 36, 0.4); }
}

// Stone that moves: how far each surface jumps this tick, for the room to draw it there.
export function aureliaTremor(a, tick) {
  if (!a?.alive) return [];
  const on = (a.state === "tell" || a.state === "build"), live = a.state === "active", out = [];
  const jump = (k, seed) => (hash(tick >> 1, seed, 131) < k ? (hash(tick >> 1, seed, 132) > 0.5 ? 1 : -1) : 0);
  const ledge = (side, y, k) => { if (y < A.floor) out.push({ side, y, dx: jump(k * 0.6, y + side), dy: jump(k, y + side + 7) }); };
  if (a.move === "hymn" && (on || live)) ledge(a.side, a.surface, live ? 0.95 : clamp((a.timer - 24) / (a.deadline - 24)) * 0.8);
  if (a.move === "reply" && (on || live)) ledge(a.side, a.surface, live ? 0.95 : warm(a) * 0.6);
  if (a.move === "descent" && (on || live)) { for (const side of [-1, 1]) ledge(side, A.high, live ? 0.9 : warm(a) * 0.8); out.push({ roof: true, dx: 0, dy: jump(live ? 0.8 : warm(a) * 0.7, 3) }); }
  return out;
}

export function drawAureliaEffects(rect, a, bell) {
  const telling = a.state === "tell" || a.state === "build", live = aureliaHazards(a), t = a.timer, s = a.struck;
  if (a.alive && telling) ({ wing: wingTell, hymn: hymnTell, dive: diveTell, reply: replyTell, descent: descentTell })[a.move](rect, a, bell);
  if (s) {
    const age = a.age - s.at;
    if (s.move === "wing") wingAfter(rect, s, age);
    if (s.landed !== undefined) {
      const since = a.age - s.landed; if (since < 40) impact(rect, s.x, s.surface, since, s.move === "descent" ? 1.25 : 1);
      if (s.move === "descent" && since < 16) for (let i = 0; i < 4; i++) wave(rect, A.left, A.right, A.roof + 8 + i * 18, 1.5 * (1 - since / 16), t, PALE, 0.35 * (1 - since / 16), { gap: 0.4 + since / 30, seed: i });
    }
  }
  if (a.claim && a.alive) claimed(rect, a.claim, a.age - a.claim.at);
  if (!live.length) return;
  if (a.move === "wing") gust(rect, a);
  if (a.move === "hymn") {
    field(rect, live[0], t, { life: clamp((A.hymn.active + 6 - t) / 18, 0.45, 1) });
    for (let i = 0; i < 3; i++) { const q = (t + i * 12) % 36; ring(rect, bell[0], bell[1], 6 + q * 1.3, 6 + q * 1.3, WARNING, 0.7 * (1 - q / 36), 0.2 + q / 60); }
  }
  if (a.move === "reply") { field(rect, live[0], t, { step: 7, length: 8, speed: 5 }); if (t < 6) ring(rect, live[0].x + 12, a.surface - 8, t * 5, t * 5, CREAM, 0.6, 0.3, true); }
  if (a.move === "descent") field(rect, live[0], t, { dir: 1, step: 15, length: 18, speed: 0.9, life: 0.8 });
  if (a.move === "dive" || a.move === "descent") { streaks(rect, a, a.move === "dive" ? 64 : 40, a.move === "dive" ? 26 : 16); tip(rect, live.at(-1)); }
}

// The light each beat throws on the stone.
export function aureliaEffectLights(a, bell) {
  const out = [], t = a.timer, add = (x, y, radius, color, intensity) => out.push({ x, y, radius, color, intensity, shadow: false });
  if (!a.alive || !a.move) return out;
  const telling = a.state === "tell" || a.state === "build", live = a.state === "active";
  if (a.move === "hymn" && telling && t > 8) add(fromWall(a.side, 24), a.surface - A.step - 8, 64, WHITE, 1.1 * clamp((t - 8) / 14));
  if (a.move === "hymn" && live) (a.surface === A.floor ? [100, 250, 390, 540] : [fromWall(a.side, 24)]).forEach(x => add(x, a.surface - 14, 110, COPPER, 1.1));
  if (a.move === "reply") add(fromWall(a.side, a.half * 24 + 12), a.surface - 16, 60, COPPER, live ? 2 : telling ? 0.8 * warm(a) : 0);
  if (a.move === "wing" && live) add(a.x + a.face * 34, a.surface - 10, 70, WIND, 1.2);
  if (a.move === "descent" && (telling || live)) for (const x of [120, 320, 520]) add(x, 46, 130, COPPER, live ? 0.8 : 0.5 * warm(a));
  if (telling && bell) add(bell[0], bell[1], 44, WHITE, 0.7 * clamp(t / 20));
  const s = a.struck; if (s?.landed !== undefined && a.age - s.landed < 12) add(s.x, s.surface - 8, 90, CREAM, 1.1 * (1 - (a.age - s.landed) / 12));
  return out.filter(l => l.intensity > 0);
}
