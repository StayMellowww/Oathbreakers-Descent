// What Aurelia's attacks do to the air and the stone. Two languages, never mixed: a calm white
// light invites (the corbel she names), and a trembling copper one harms (stone that is about to
// sound, or is sounding). Everything is a pure function of the actor and its age, so a staged
// capture, a film and play all show the same thing. The shapes come from aureliaMark/Hazards.
import { A, aureliaHazards, aureliaMark, fromWall } from "./aurelia.js";
import { hash } from "./materials.js";

// Colours drawn only while a shape can hurt. The proofs find live ink by these very objects.
const HOT = [1, 0.68, 0.44], COPPER = [1, 0.42, 0.30], WIND = [0.99, 0.91, 0.80];
export const LIVE = new Set([HOT, COPPER, WIND]);
const EMBER = [0.86, 0.36, 0.26], WARNING = [1, 0.58, 0.38];                  // stone about to sound
const WHITE = [1, 0.985, 0.95], PALE = [0.80, 0.80, 0.92];                    // the invitation
const DUST = [0.74, 0.70, 0.80], DUST_LIT = [0.92, 0.88, 0.92], CHIP = [0.46, 0.43, 0.54];
const SHADOW = [0.035, 0.03, 0.06];
const PLUME = [0.80, 0.63, 0.34], PLUME_LIT = [0.98, 0.85, 0.55], CREAM = [0.96, 0.90, 0.80];

const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
const m = (e, z = 0.145) => ({ z, e });

// A standing wave along a line, as a struck string shows it: pinned nodes, swinging bellies.
function wave(rect, x0, x1, y, amp, t, color, e, { length = 14, gap = 0, seed = 0, h = 1 } = {}) {
  const swing = Math.cos(t * 0.9 + seed) * amp, drift = amp * 0.7, at = x => Math.round(y + Math.sin((x - x0) / length * Math.PI) * swing + Math.sin(x * 0.11 - t * 0.35) * drift);
  for (let x = x0; x < x1;) {
    const v = at(x); let n = 1;
    while (x + n < x1 && n < 12 && at(x + n) === v) n++;
    if (!gap || hash(x, seed, 5) >= gap) rect(x, v, n, h, color, m(e));
    x += n;
  }
}
// A cloud of dust: a disc that thins to a checker as it fades.
function puff(rect, cx, cy, r, fade, floor, lit = false) {
  const ry = r * 0.55;
  for (let j = -Math.round(ry); j <= Math.round(ry); j++) {
    const y = Math.round(cy + j); if (y >= floor) continue;
    const w = Math.round(1.35 * r * Math.sqrt(Math.max(0, 1 - (j / ry) ** 2))), color = j < -r * 0.3 || lit ? DUST_LIT : DUST;
    if (fade < 0.18) rect(Math.round(cx) - w, y, w * 2 + 1, 1, color, m(0.12));
    else for (let x = Math.round(cx) - w; x <= cx + w; x++) if ((x + y & 1) === 0 && (fade < 0.75 || (x & 3) < 2)) rect(x, y, 1, 1, color, m(0.1));
  }
}
// One loose feather, rocking as it falls.
function feather(rect, x, y, k, color = PLUME) {
  const turn = Math.sin(k), n = Math.abs(turn) > 0.5 ? 6 : 4;
  for (let i = 0; i < n; i++) rect(Math.round(x + i), Math.round(y + i * turn * 0.6), 1, i > 0 && i < n - 1 ? 2 : 1, i < 2 ? PLUME_LIT : color, m(0.24));
}
// A ring of sound: broken solid arcs, never past the side walls.
function ring(rect, cx, cy, rx, ry, color, e, gap = 0, half = false) {
  const n = Math.max(12, Math.round(rx * 6));
  for (let i = 0; i < n; i++) {
    const w = i / n * Math.PI * 2, x = Math.round(cx + Math.cos(w) * rx); if (x < A.left || x >= A.right) continue;
    if (half && Math.sin(w) > 0.05 || hash(Math.floor(i / n * 18), Math.round(cx), 9) < gap) continue;
    rect(x, Math.round(cy + Math.sin(w) * ry), 1, 1, color, m(e));
  }
}
function glint(rect, [x, y], k, color = WHITE) {
  const n = Math.round(6 * k); x = Math.round(x); y = Math.round(y);
  if (n < 1) return;
  rect(x - n, y, n * 2 + 1, 1, color, m(0.9 * k)); rect(x, y - n, 1, n * 2 + 1, color, m(0.9 * k)); rect(x - 1, y - 1, 3, 3, color, m(1.2 * k));
}
// Struck stone, sounding: it erupts. Jets of grit and heat stand off it at ragged, changing
// heights, and rings of sound swell out of it between them, all of it inside the true box. The
// tallest jet always marks how far the sound reaches. dir 1 hangs the same thing from a roof.
function field(rect, b, t, { dir = -1, every = 6, source = 56, life = 1 } = {}) {
  const lo = b.y, hi = b.y + b.h, root = dir < 0 ? hi : lo, n = Math.round(b.w / every), burst = clamp(t / 5);
  const put = (x, d, w, h, c, e) => { // d: how far from the stone the piece starts
    const x0 = clamp(Math.round(x), Math.round(b.x), Math.round(b.x + b.w) - 1), x1 = clamp(Math.round(x + w), x0 + 1, Math.round(b.x + b.w));
    const y = dir < 0 ? hi - d - h : lo + d, y0 = clamp(Math.round(y), lo, hi - 1), y1 = clamp(Math.round(y + h), y0 + 1, hi);
    rect(x0, y0, x1 - x0, y1 - y0, c, m(e * life));
  };
  for (let i = 0; i < n; i++) {
    const beat = t + hash(i, 1) * 9 >> 3, tall = i === Math.floor(hash(beat, 2, t >> 3) * n) || i === (t >> 3) % n;
    const high = tall ? b.h : b.h * (0.14 + 0.62 * hash(i, beat, 3) ** 1.6) * (0.5 + 0.5 * burst), x = b.x + (i + 0.5) * every + (hash(i, beat, 4) - 0.5) * 4;
    // A quivering string of sound: it swings between its nodes and frays as it rises.
    for (let d = 0; d < high; d++) {
      const q = d / high, sway = Math.sin(d * 0.3) * Math.cos(t * 1.3 + i * 2.1) * 2.4, w = q < 0.18 ? 2 : 1;
      if (q > 0.35 && hash(i, (d + t * 2) >> 2, 5) < (q - 0.2) * 0.95) continue;
      put(x + sway - w / 2, d, w, 1, q < 0.25 ? HOT : COPPER, 0.4 - 0.2 * q);
    }
    if (tall) put(x, b.h - 2, 1, 2, COPPER, 0.35);
  }
  // Swelling rings, row by row, thinning as they leave the stone.
  const sources = Math.max(1, Math.round(b.w / source));
  for (let i = 0; i < sources; i++) for (let j = 0; j < 4; j++) {
    const r = (t * 2 + hash(i, 6) * 60 + j * 18) % 72, cx = b.x + (i + 0.5) * b.w / sources + (sources > 1 ? (hash(i, j, 12) - 0.5) * 44 : 0);
    if (r > t * 4 + 8 || r < 4) continue;
    for (let d = 0; d < Math.min(r, b.h); d++) {
      if (hash(i + j * 9, d >> 2, 7) < 0.06 + r / 190) continue;
      const w0 = Math.sqrt(r * r - d * d), w1 = Math.sqrt(Math.max(0, r * r - (d + 1) ** 2)), run = Math.max(r < 44 ? 2 : 1, w0 - w1);
      for (const s of [-1, 1]) { const x = cx + s * w0 - (s > 0 ? run : 0); if (x >= b.x && x + run <= b.x + b.w) put(x, d, run, r < 30 && d + 2 <= b.h ? 2 : 1, r < 30 ? HOT : COPPER, 0.45 * (1 - r / 84)); }
    }
  }
  // Grit thrown out of it and back.
  for (let i = 0; i < b.w / 6; i++) {
    const beat = 20 + Math.floor(hash(i, 14) * 14), q = ((t + hash(i, 15) * beat) % beat) / beat, u = hash(i, 16) * b.w + (hash(i, 17) - 0.5) * 14 * q;
    put(b.x + u, dir < 0 ? 4 * q * (1 - q) * (14 + 40 * hash(i, 18)) : q * q * (b.h - 2), hash(i, 19) > 0.5 ? 2 : 1, hash(i, 20) > 0.6 ? 2 : 1, i % 3 ? CHIP : DUST_LIT, 0.12);
  }
  // The stone's own edge burns, broken, from end to end.
  for (let x = b.x; x < b.x + b.w; x += 4) put(x, 0, 4, hash(x, t >> 1, 8) > 0.5 ? 2 : 1, hash(x, t >> 1, 10) > 0.35 ? HOT : COPPER, 0.5);
}
// After it sounds: grit rains back, dust rolls off the stone, and the heat leaves its lip.
function fallSilent(rect, x0, x1, y, age) {
  const w = x1 - x0, k = age / 34; if (k >= 1) return;
  for (let x = x0; x < x1; x += 3) if (hash(x, 141) > k * 1.2) rect(x, y, Math.min(3, x1 - x), 1, CREAM, m(0.6 * (1 - k) ** 2));
  for (let i = 0; i < w / 5; i++) {
    const from = 10 + 46 * hash(i, 142), fall = from - 0.11 * age * age * (0.5 + hash(i, 143)); if (fall <= 0) continue;
    rect(Math.round(x0 + hash(i, 144) * (w - 2)), Math.round(y - 1 - fall), hash(i, 145) > 0.6 ? 2 : 1, age > 4 ? 2 : 1, i % 3 ? DUST : CHIP, m(0.12));
  }
  for (let i = 0; i < w / 9; i++) { const q = age / (20 + 14 * hash(i, 146)); if (q < 1) puff(rect, x0 + hash(i, 147) * w + (hash(i, 148) - 0.5) * 16 * q, y - 2 - q * 10 * hash(i, 149), 3 + 4 * q, q, y); }
}
// Stone about to sound: its lip trembles copper, grains hop on it, dust drops from below it.
function quiver(rect, x0, x1, y, k, t, { under = 0, down = false } = {}) {
  wave(rect, x0, x1, down ? y : y - 1, k * 2.2, t, k > 0.6 ? WARNING : EMBER, 0.3 + k * 0.7, { gap: 0.5 * (1 - k), seed: 2, h: k > 0.8 ? 2 : 1 });
  const n = Math.round((x1 - x0) / 7);
  for (let i = 0; i < n; i++) {
    if (hash(i, 21) > k * 1.2) continue;
    const beat = 12 + Math.floor(hash(i, 22) * 8), q = ((t + hash(i, 23) * beat) % beat) / beat, hop = 4 * q * (1 - q) * (3 + 14 * k * hash(i, 24));
    const x = Math.round(x0 + hash(i, 25) * (x1 - x0 - 2));
    if (!down) rect(x, Math.round(y - 2 - hop), hash(i, 26) > 0.7 ? 2 : 1, 1, hash(i, 27) > 0.5 ? DUST_LIT : WARNING, m(0.3));
    if (under) { const d = (t * (0.7 + hash(i, 28)) + hash(i, 29) * 40) % 40; if (d < 34) rect(x, Math.round(y + under + d), 1, d > 12 ? 2 : 1, DUST, m(0.06)); }
  }
}
// The corbel she names: steady white along its lip and its gilt brace, light standing up from it.
function invitation(rect, side, y, k, t) {
  const x0 = Math.min(fromWall(side, 0), fromWall(side, A.ledge)), breathe = 0.85 + 0.15 * Math.sin(t * 0.08), e = k * breathe;
  rect(x0, y, A.ledge, 2, WHITE, m(1.1 * e));
  for (let j = -5; j < 24; j++) { const w = Math.max(2, Math.round(35 * (1 - Math.max(0, j) / 24) ** 1.25)), q = fromWall(side, w); rect(side < 0 ? q - 2 : q, y + 7 + j, 2, 1, WHITE, m(0.7 * e)); }
  // Soft light standing on it, thinning upward, and motes rising through.
  for (let j = 1; j < 9 * k; j++) for (let u = (j & 1) * 2; u < A.ledge; u += 4) if (hash(u >> 3, 31) * 9 + 3 * Math.sin(t * 0.04 + (u >> 3)) > j) rect(x0 + u, y - j, j < 5 ? 2 : 1, 1, PALE, m(0.14 * e * (1 - j / 20)));
  for (let i = 0; i < 14; i++) { const rise = (t * 0.25 + hash(i, 32) * 26) % 26; rect(Math.round(x0 + hash(i, 33) * 46), Math.round(y - 3 - rise), 1, 1, WHITE, m(0.8 * e * (1 - rise / 28))); }
}
// A hard landing: a flat shock along the stone, dust to both sides, chips. Never copper: it is past.
function impact(rect, x, y, age, size = 1) {
  if (age < 12) for (const [s, w] of [[0, 1], [4, 0.6]]) if (age > s) ring(rect, x, y - 1, (age - s) * 4.2 * size, (age - s) * 1.1, CREAM, 0.9 * w * (1 - age / 12), age / 16, true);
  if (age < 9) for (let j = 0; j < 4; j++) { const w = (20 + age * 5 - j * 6) * size * (1 - age / 14); if (w > 0) rect(Math.round(clamp(x - w, A.left, A.right)), y - 1 - j, Math.round(clamp(x + w, A.left, A.right)) - Math.round(clamp(x - w, A.left, A.right)), 1, j < 2 ? WHITE : CREAM, m(0.7 * (1 - age / 9))); }
  for (let i = 0; i < 12; i++) {
    const s = i & 1 ? 1 : -1, k = age / (22 + hash(i, 41) * 12); if (k >= 1) continue;
    puff(rect, x + s * (6 + (1 - (1 - k) ** 2) * (16 + hash(i, 42) * 26) * size), y - 2 - k * hash(i, 43) * 12, 2 + 3.5 * k * (0.6 + hash(i, 44)), k, y);
  }
  for (let i = 0; i < 18; i++) {
    const vx = (hash(i, 45) - 0.5) * 5 * size, vy = -1.6 - hash(i, 46) * 2.6, cy = y - 2 + vy * age + 0.13 * age * age;
    if (cy < y) rect(Math.round(x + vx * age), Math.round(cy), hash(i, 47) > 0.6 ? 2 : 1, 1, CHIP, m(0.08));
  }
}
// The air a wing has swept: feather-fine streaks behind its tips from angle w0 to w1, densest
// where the wing is now, dithered from the first and gone in a few ticks.
function smear(rect, cx, cy, r0, r1, w0, w1, color, fade) {
  for (let r = r0; r <= r1; r += 1) {
    const from = 0.15 + 0.6 * hash(r, 52), n = Math.round(Math.abs(w1 - w0) * r); if (hash(r, 53) < 0.35 + fade * 0.5) continue;
    for (let i = Math.round(n * from); i < n; i++) {
      const q = (i / n - from) / (1 - from), w = lerp(w0, w1, i / n), x = Math.round(cx + Math.cos(w) * r), y = Math.round(cy + Math.sin(w) * r);
      if ((x + y & 1) === 0 && hash(i >> 2, r, 54) < q * (1.1 - fade)) rect(x, y, 1, 1, color, m(0.08));
    }
  }
}
const lerp = (a, b, k) => a + (b - a) * k;

// ---- The moves --------------------------------------------------------------------------------------
// How near the old stone is to sounding: it steps up at the half and at three quarters.
function dread(a) {
  const from = A.hymn.cue[a.phase - 1] + 8, k = (a.timer - from) / (a.deadline - from);
  return k <= 0 ? 0 : k < 0.5 ? 0.35 + 0.2 * k : k < 0.75 ? 0.65 : 0.9 + 0.4 * (k - 0.75);
}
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
    for (let j = 1; j < top; j++) if (hash(u - t * 8 >> 2, j, 71) < 0.62) rect(X(u, w), b.y + b.h - 1 - j, w, 1, j < 3 ? COPPER : WIND, m(j < 3 ? 0.6 : 0.38));
  }
  // Its crest: a curl of air leaning forward.
  for (let j = 0; j < b.h; j++) { const u = Math.round(clamp(crest - 5 + Math.sin(j / (b.h - 1) * Math.PI * 0.8) * 5, 0, b.w - 3)); rect(X(u, 3), b.y + b.h - 1 - j, 3, 1, j > b.h - 4 ? HOT : WIND, m(0.9)); }
  rect(b.x, b.y + b.h - 1, b.w, 1, COPPER, m(0.7));
  // Dust it lifts over itself.
  for (let i = 0; i < 9; i++) { const u = hash(i, 75) * crest; puff(rect, X(u, 0), b.y - 1 - hash(i, 76) * 5 * t / 8, 2 + 3 * hash(i, 77) * Math.min(1, t / 4), 0.5, a.surface); }
}
function wingAfter(rect, s, age) {
  const y = s.surface, over = age - s.live;
  if (age < 10) for (const d of [-1, 1]) smear(rect, s.x + d * 5, s.feet - 42, 36, 56, d > 0 ? -1.25 : Math.PI + 1.25, d > 0 ? 0.3 : Math.PI - 0.3, DUST_LIT, age / 10);
  if (over > 0 && over < 16) for (let i = 0; i < 34; i++) {
    const q = over / 16, x = s.x + s.face * (48 + hash(i, 78) * 22 + over * (1.2 + 2 * hash(i, 79))), up = (2 + 12 * hash(i, 80)) * (1 - q * 0.5);
    if (hash(i, 77) > q && x > A.left && x < A.right - 3) rect(Math.round(x), Math.round(y - up), 2 + Math.floor(3 * hash(i, 76) * (1 - q)), 1, i % 3 ? DUST_LIT : CREAM, m(0.3 * (1 - q)));
  }
  if (over > 0) for (let i = 0; i < 16; i++) {
    const k = (over + hash(i, 81) * 5) / (26 + hash(i, 82) * 16); if (k >= 1) continue;
    puff(rect, s.x + s.face * (10 + hash(i, 83) * 60 + (1 - (1 - k) ** 2) * 30), y - 3 - k * (5 + 12 * hash(i, 84)), 2 + 4 * k, k, y);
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
  const warn = dread(a);
  if (warn > 0) { const b = aureliaMark(a); quiver(rect, b.x, b.x + b.w, a.surface, warn, t, { under: floor ? 0 : 8 }); }
}
function claimed(rect, c, age, bell) {
  if (age > 44) return;
  if (age < 26) for (let i = 0; i < 26; i++) {
    const w = hash(i, 94) * Math.PI * 2, r = 12 + 26 * hash(i, 95), x = bell[0] + Math.cos(w) * r + (hash(i, 96) - 0.5) * age * 1.2, y = bell[1] + Math.sin(w) * r * 0.9 + 0.1 * age * age;
    if (hash(i, 97) > age / 26 && x > A.left && x < A.right - 4) for (let j = 0; j < 4; j++) rect(Math.round(x + j), Math.round(y + j * Math.cos(w + age * 0.1) * 0.8), 1, 1, WHITE, m(0.9 * (1 - age / 28)));
  }
  const x0 = Math.min(fromWall(c.side, 0), fromWall(c.side, A.ledge)), k = 1 - age / 44;
  rect(x0, c.y, A.ledge, 2, WHITE, m(1.6 * k));
  if (age < 18) ring(rect, c.x, c.y - 1, 4 + age * 2.4, 2 + age * 1.2, WHITE, 1 - age / 18, age / 24, true);
  for (let i = 0; i < 14; i++) rect(Math.round(x0 + hash(i, 91) * 47), Math.round(c.y - 3 - age * (0.3 + 0.6 * hash(i, 92))), 1, hash(i, 93) > 0.6 ? 2 : 1, i % 3 ? WHITE : PALE, m(0.9 * k));
}
// Cantor's Dive. Dust runs down a plumb line from the bell; the brackets on the stone close to
// the width of her fall. Then she is a streak, and the bell strikes.
function diveTell(rect, a, bell) {
  const t = a.timer, k = warm(a), y = a.surface, half = A.folded[0] / 2, floor = y === A.floor;
  const lo = floor ? A.left : Math.min(fromWall(a.side, 0), fromWall(a.side, A.ledge)), hi = floor ? A.right : lo + A.ledge;
  const strip = (x0, x1, yy, h, c, e) => { x0 = Math.round(clamp(x0, lo, hi)); x1 = Math.round(clamp(x1, lo, hi)); if (x1 > x0) rect(x0, yy, x1 - x0, h, c, m(e)); };
  const at = half + (1 - k) ** 1.5 * 16;                                     // wide and faint, then exactly hers
  for (let j = 0; j < 3; j++) for (let x = Math.round(a.x - at); x < a.x + at; x++) {
    const u = Math.abs(x - a.x) / at; if (u * u + (j / 3) ** 2 > 1) continue;
    if (u < 0.3 + 0.3 * k && j < 2 || (x + j & 1) === 0) strip(x, x + 1, y + j, 1, SHADOW, 0);
  }
  const heat = clamp((k - 0.12) / 0.7);
  for (let x = Math.round(a.x - half); x < a.x + half; x += 4) if (hash(x, t >> 1, 151) < heat * 1.2) strip(x, Math.min(x + 4, a.x + half), y - (hash(x, t >> 1, 152) < heat * 0.5 ? 2 : 1), 1, k > 0.7 ? WARNING : EMBER, 0.3 + 0.7 * heat);
  for (let i = 0; i < 18; i++) { // dust driven out from under her
    const s = i & 1 ? 1 : -1, q = (t * 0.035 + hash(i, 153)) % 1; if (hash(i, 154) > 0.3 + k) continue;
    strip(a.x + s * (half * 0.5 + q * 26), a.x + s * (half * 0.5 + q * 26) + 2, Math.round(y - 2 - Math.sin(q * Math.PI) * (2 + 5 * hash(i, 155))), 1, DUST_LIT, 0.2);
  }
  const g = clamp((t - 6) / 8) * (0.6 + 0.4 * Math.sin(t * 0.5)) * (k > 0.8 ? 1.4 : 0.8); glint(rect, bell, clamp(g, 0, 1.3));
}
function streaks(rect, a, length, count = 12) {
  const { vx = 0, vy = 1 } = a.flown ?? {}, s = Math.hypot(vx, vy) || 1, ux = vx / s, uy = vy / s;
  for (let i = 0; i < count; i++) {
    const off = (hash(i, a.age >> 1, 101) - 0.5) * 34, back = 10 + hash(i, a.age >> 1, 102) * 16, n = length * (0.5 + 0.5 * hash(i, a.age >> 1, 103)), color = i % 3 ? DUST : PLUME;
    for (let q = 0; q < n; q += 2) rect(Math.round(a.x - uy * off - ux * (back + q)), Math.round(a.feet - 16 + ux * off - uy * (back + q)), Math.abs(ux) > 0.6 ? 2 : 1, Math.abs(uy) > 0.6 ? 2 : 1, color, m(0));
  }
}
// The bell's mouth, heated through: a flared lip and a hot throat, no box about it.
const tip = (rect, b, t) => {
  const x = Math.round(b.x), y = Math.round(b.y);
  for (const [j, w] of [2, 2, 4, 4, 4, 6].entries()) rect(x + 3 - w / 2, y + j, w, 1, j > 1 && j < 5 && (j + t & 1) ? HOT : COPPER, m(0.75));
  for (let i = 0; i < 3; i++) rect(x + 1 + Math.floor(hash(i, t >> 1, 171) * 4), y + 4, 1, 1, HOT, m(1));
};
// The bell comes down on half a ledge: ragged jets fan out of the one struck point.
function struckHalf(rect, b, t) {
  const cx = b.x + b.w / 2, base = b.y + b.h;
  const put = (x, d, w, c, e) => { x = Math.round(x - w / 2); if (x >= b.x && x + w <= b.x + b.w && d < b.h) rect(x, base - 1 - d, w, 1, c, m(e)); };
  for (let i = 0; i < 11; i++) {
    const lean = (i - 5) / 5, beat = t + i >> 1, high = i === 5 ? b.h : b.h * (0.95 - 0.6 * Math.abs(lean)) * (0.35 + 0.65 * hash(i, beat, 181));
    for (let d = 0; d < high; d++) {
      const q = d / high; if (i !== 5 && q > 0.3 && hash(i, d >> 1, beat) < q * 0.8 || i === 5 && q > 0.5 && d < high - 2 && hash(d >> 1, beat, 182) < 0.5) continue;
      put(cx + lean * (2 + d * 0.42) + Math.sin(d * 0.35 + t) * 0.8, d, q < 0.3 ? 2 : 1, q < 0.35 ? HOT : COPPER, 0.6 - 0.35 * q);
    }
  }
  for (let x = b.x; x < b.x + b.w; x += 2) { const near = 1 - Math.abs(x - cx) / 13; rect(x, base - 1, 2, 1, near > 0.4 ? HOT : COPPER, m(0.3 + 0.6 * near)); }
}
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
  for (let i = 0; i < 150; i++) {
    if (hash(i, 121) > k * 1.15) continue;
    const d = (hash(i, 122) * b.h + t * (0.6 + 0.9 * hash(i, 123))) % b.h;
    rect(b.x + Math.floor(hash(i, 124) * (b.w - 1)), Math.round(b.y + d), 1, d > 20 ? 2 : 1, i % 4 ? DUST : EMBER, m(i % 4 ? 0.08 : 0.5 * k));
  }
  for (const side of [-1, 1]) { const x0 = Math.min(fromWall(side, 0), fromWall(side, A.ledge)); quiver(rect, x0, x0 + A.ledge, A.high, 0.2 + 0.8 * k, t, { under: 8 }); }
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
  const s = a.struck, since = s ? a.age - (s.landed ?? s.at + s.live) : Infinity;
  if (s && s.move !== "wing" && !live && since >= 0 && since < 18 && !out.some(q => q.side === s.side && q.y === s.surface)) ledge(s.side, s.surface, 0.8 * (1 - since / 18));
  if (a.state === "phase") out.push({ bell: true });
  return out;
}
// Half her health gone: the ring of light splits, and its splinters fly.
function ringBreaks(rect, head, t) {
  if (t < 16 || t > 44) return;
  const age = t - 16;
  if (age < 4) glint(rect, head, 1.6);
  ring(rect, head[0], head[1], 12 + age * 2.6, 12 + age * 2.6, WHITE, 0.9 * (1 - age / 28), 0.15 + age / 34);
  for (let i = 0; i < 14; i++) {
    const w = hash(i, 161) * Math.PI * 2, v = 1 + hash(i, 162) * 1.6, x = head[0] + Math.cos(w) * (11 + v * age), y = head[1] + Math.sin(w) * (11 + v * age) + 0.04 * age * age;
    if (hash(i, 163) > age / 30 && x > A.left && x < A.right - 2) rect(Math.round(x), Math.round(y), i % 3 ? 1 : 2, 2, WHITE, m(1.1 * (1 - age / 30)));
  }
}

export function drawAureliaEffects(rect, a, bell, head) {
  const telling = a.state === "tell" || a.state === "build", live = aureliaHazards(a), t = a.timer, s = a.struck;
  if (a.alive && telling) ({ wing: wingTell, hymn: hymnTell, dive: diveTell, reply: replyTell, descent: descentTell })[a.move](rect, a, bell);
  if (s) {
    const age = a.age - s.at;
    if (s.move === "wing") wingAfter(rect, s, age);
    if ((s.move === "hymn" || s.move === "reply") && a.alive && a.state !== "active" && age >= s.live - 1) {
      const floor = s.surface === A.floor, u = s.move === "reply" ? [s.half * 24, s.half * 24 + 24] : [0, A.ledge], e = floor ? [A.left, A.right] : u.map(v => fromWall(s.side, v)).sort((p, q) => p - q);
      fallSilent(rect, e[0], e[1], s.surface, age - s.live + 1);
    }
    if (s.landed !== undefined) {
      const since = a.age - s.landed; if (since < 40) impact(rect, s.x, s.surface, since, s.move === "descent" ? 1.25 : 1);
      if (s.move === "descent" && since < 60) for (let i = 0; i < 110; i++) {
        const q = since - hash(i, 191) * 14, y = A.roof + 2 + hash(i, 192) * 30 + 0.05 * q * q; if (q < 0 || hash(i, 193) < since / 60) continue;
        rect(Math.round(A.left + hash(i, 194) * (A.right - A.left - 2)), Math.round(y), 1, q > 12 ? 2 : 1, i % 4 ? DUST : CHIP, m(0.1));
      }
    }
  }
  if (a.claim && a.alive) claimed(rect, a.claim, a.age - a.claim.at, bell);
  if (a.state === "phase") ringBreaks(rect, head, t);
  if (!live.length) return;
  if (a.move === "wing") gust(rect, a);
  if (a.move === "hymn") {
    field(rect, live[0], t, { life: clamp((A.hymn.active + 6 - t) / 18, 0.45, 1) });
    for (let i = 0; i < 3; i++) { const q = (t + i * 12) % 36; ring(rect, bell[0], bell[1], 6 + q * 1.3, 6 + q * 1.3, WARNING, 0.7 * (1 - q / 36), 0.2 + q / 60); }
  }
  if (a.move === "reply") { struckHalf(rect, live[0], t); if (t < 6) ring(rect, live[0].x + 12, a.surface - 8, t * 5, t * 5, CREAM, 0.6, 0.3, true); }
  if (a.move === "descent") field(rect, live[0], t, { dir: 1, every: 9, source: 72, life: 0.75 });
  if (a.move === "dive" || a.move === "descent") { streaks(rect, a, a.move === "dive" ? 64 : 40, a.move === "dive" ? 15 : 12); }
}
// The mouth of her bell, white-hot while it can strike: painted over her, on the bell itself.
export function drawAureliaTip(rect, a) {
  if (a.move === "dive" || a.move === "descent") for (const b of aureliaHazards(a).slice(-1)) {
    tip(rect, b, a.timer);
    // Sparks it sheds along its path.
    const { vx = 0, vy = 1 } = a.flown ?? {}, s = Math.hypot(vx, vy) || 1;
    for (let i = 0; i < 7; i++) { const q = (a.timer * 0.13 + hash(i, 172)) % 1, d = 5 + q * 22; rect(Math.round(b.x + 3 - vx / s * d + (hash(i, 173) - 0.5) * 8 * q), Math.round(b.y + 2 - vy / s * d + (hash(i, 174) - 0.5) * 8 * q), 1, 1, WARNING, m(0.8 * (1 - q))); }
  }
}

// The light each beat throws on the stone.
export function aureliaEffectLights(a, bell) {
  const out = [], t = a.timer, add = (x, y, radius, color, intensity) => out.push({ x, y, radius, color, intensity, shadow: false });
  if (!a.alive || !a.move) return out;
  const telling = a.state === "tell" || a.state === "build", live = a.state === "active";
  if (a.move === "hymn" && telling && t > 8) add(fromWall(a.side, 24), a.surface - A.step - 8, 64, WHITE, 1.1 * clamp((t - 8) / 14));
  if (a.move === "hymn" && live) (a.surface === A.floor ? [100, 250, 390, 540] : [fromWall(a.side, 24)]).forEach(x => add(x, a.surface - 14, 110, COPPER, 1.1));
  if (a.move === "hymn" && telling && dread(a) > 0) (a.surface === A.floor ? [100, 250, 390, 540] : [fromWall(a.side, 24)]).forEach(x => add(x, a.surface - 6, 80, COPPER, 0.7 * dread(a)));
  if (a.move === "reply") add(fromWall(a.side, a.half * 24 + 12), a.surface - 16, 60, COPPER, live ? 2 : telling ? 0.8 * warm(a) : 0);
  if (a.move === "wing" && live) add(a.x + a.face * 34, a.surface - 10, 60, WIND, 0.35);
  if (a.move === "descent" && (telling || live)) for (const x of [120, 320, 520]) add(x, 46, 130, COPPER, live ? 0.8 : 0.5 * warm(a));
  if (telling && bell) add(bell[0], bell[1], 44, WHITE, 0.7 * clamp(t / 20));
  const s = a.struck; if (s?.landed !== undefined && a.age - s.landed < 16) add(s.x, s.surface - 8, 80, CREAM, 0.5 * (1 - (a.age - s.landed) / 16));
  return out.filter(l => l.intensity > 0);
}
