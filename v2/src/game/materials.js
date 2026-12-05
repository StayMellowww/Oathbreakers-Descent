// Material drawing modules for the cathedral: stone, iron, banner cloth, wax and pale flora.
// Each draws coded pixels through rect(x, y, w, h, rgb, material) in world space. A material sets
// emissive (e), a surface normal (nx, ny; up is ny < 0), layer depth (z) and light occlusion (o).
// Cloth, chains, flames and flora advance on the simulation tick, never on wall-clock time.

export const STONE = {
  base: [0.20, 0.19, 0.31], light: [0.24, 0.23, 0.36], dark: [0.12, 0.11, 0.20],
  mortar: [0.09, 0.085, 0.15], lip: [0.60, 0.56, 0.80], lipShade: [0.36, 0.34, 0.52],
};
export const IRON = { base: [0.09, 0.09, 0.12], light: [0.27, 0.27, 0.33], dark: [0.04, 0.04, 0.06] };
export const CLOTH = { base: [0.48, 0.10, 0.15], dark: [0.28, 0.05, 0.09], light: [0.62, 0.18, 0.20], sigil: [0.78, 0.48, 0.42] };
export const WAX = { base: [0.86, 0.80, 0.66], dark: [0.62, 0.55, 0.44], flame: [1.0, 0.50, 0.16], core: [1.0, 0.78, 0.42] };
export const FLORA = { stem: [0.46, 0.48, 0.60], bloom: [0.84, 0.86, 0.96] };

// Deterministic hash in [0, 1).
export function hash(a, b = 0, c = 0) {
  let h = (a * 374761393 + b * 668265263 + c * 2147483647) | 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}

// Masonry block: coursed bricks with mortar joints, a pale lavender lip on top, bevelled sides and
// a shaded underside. Brick faces vary by hash. o defaults to 1: solid stone occludes light.
export function masonry(rect, { x, y, w, h }, { z = 0.2, o = 1, lip = true, seed = 0, tone = STONE, course = 8 } = {}) {
  const m = (extra = {}) => ({ z, o, ...extra });
  rect(x, y, w, h, tone.base, m());
  for (let row = 0, cy = y + (lip ? 3 : 0); cy < y + h - 1; row++, cy += course) {
    const rowH = Math.min(course, y + h - 1 - cy);
    rect(x, cy + rowH - 1, w, 1, tone.mortar, m({ ny: 0.4 }));
    const offset = row % 2 ? 8 : 0;
    for (let bx = x - offset, i = 0; bx < x + w; bx += 16, i++) {
      const left = Math.max(x, bx), right = Math.min(x + w, bx + 16);
      if (bx + 15 > x && bx + 15 < x + w) rect(bx + 15, cy, 1, rowH - 1, tone.mortar, m({ nx: 0.4 }));
      const v = hash(seed, row, i);
      if (v > 0.62 && right - left > 4) rect(left + 1, cy, right - left - 3, Math.max(1, rowH - 3), tone.light, m({ ny: -0.2 }));
      else if (v < 0.18 && right - left > 4) rect(left + 2, cy + 1, right - left - 5, Math.max(1, rowH - 3), tone.dark, m());
    }
  }
  rect(x, y, 1, h, tone.dark, m({ nx: -0.6 }));
  rect(x + w - 1, y, 1, h, tone.dark, m({ nx: 0.6 }));
  if (lip) {
    rect(x, y, w, 2, tone.lip, m({ ny: -0.85 }));
    rect(x, y + 2, w, 1, tone.lipShade, m({ ny: -0.4 }));
  }
}

// A heavy corbelled stone tier: pale lip, a coursed fascia, stepped corbels every 24 px and
// hanging drips. The top two rows are the walkable edge; the rest hangs below it.
export function slab(rect, { x, y, w }, { z = 0.2, seed = 0 } = {}) {
  const m = extra => ({ z, o: 1, ...extra });
  rect(x, y, w, 2, STONE.lip, m({ ny: -0.85 }));
  rect(x, y + 2, w, 1, STONE.lipShade, m({ ny: -0.4 }));
  rect(x, y + 3, w, 6, STONE.base, m());
  for (let bx = x + (seed % 2) * 8; bx < x + w; bx += 16) rect(bx, y + 3, 1, 5, STONE.mortar, m());
  rect(x, y + 8, w, 1, STONE.mortar, m({ ny: 0.4 }));
  rect(x, y + 9, w, 1, STONE.dark, m({ ny: 0.7 }));
  rect(x, y, 1, 10, STONE.dark, m({ nx: -0.6 }));
  rect(x + w - 1, y, 1, 10, STONE.dark, m({ nx: 0.6 }));
  for (let cx = x + 6; cx < x + w - 6; cx += 24) {
    rect(cx - 3, y + 10, 7, 2, STONE.base, m());
    rect(cx - 2, y + 12, 5, 2, STONE.dark, m({ ny: 0.6 }));
    rect(cx - 1, y + 14, 3, 2, STONE.dark, m({ ny: 0.7 }));
  }
  for (let dx = 2; dx < w - 2; dx += 5) {
    const len = Math.floor(hash(seed, dx) * 6);
    if (len > 1) rect(x + dx, y + 10, 1, len, STONE.dark, m());
  }
}

// Hanging chain from (x, top) to bottom: 2×3 links alternating with 1-px connectors.
export function chain(rect, x, top, bottom, { z = 0.22, o = 0 } = {}) {
  for (let y = top, i = 0; y < bottom; i++) {
    if (i % 2) { rect(x, y, 1, 2, IRON.base, { z, o }); y += 2; }
    else {
      rect(x - 1, y, 3, 3, IRON.base, { z, o });
      rect(x - 1, y, 1, 1, IRON.light, { z, o, nx: -0.6 });
      y += 3;
    }
  }
}

// A chain lantern swings as a pendulum about its anchor (x, top): the whole chain tilts with the
// lantern, longer chains swing slower, and the bottom travels about 3 px either way. Posts stand.
// l: { x, top, at, kind: "chain" | "post", phase }.
export function swingLantern(l, tick) {
  if (l.kind === "post") return { x: l.x, y: l.at };
  const len = l.at - l.top;
  const a = Math.sin(tick * 0.18 / Math.sqrt(len) + (l.phase ?? l.x)) * Math.min(0.06, 3 / len);
  return { x: Math.round(l.x + Math.sin(a) * len), y: Math.round(l.top + Math.cos(a) * len) };
}

// The chain from (x0, y0) to (x1, y1), links laid along the line so a swinging chain stays joined.
export function slantChain(rect, x0, y0, x1, y1, { z = 0.22, o = 0 } = {}) {
  const len = Math.hypot(x1 - x0, y1 - y0) || 1;
  for (let s = 0, i = 0; s < len; i++) {
    const x = Math.round(x0 + (x1 - x0) * s / len), y = Math.round(y0 + (y1 - y0) * s / len);
    if (i % 2) { rect(x, y, 1, 2, IRON.base, { z, o }); s += 2; }
    else {
      rect(x - 1, y, 3, 3, IRON.base, { z, o });
      rect(x - 1, y, 1, 1, IRON.light, { z, o, nx: -0.6 });
      s += 3;
    }
  }
}

// A lantern on its chain or post, swinging (see swingLantern).
export function hangingLantern(rect, l, tick) {
  const p = swingLantern(l, tick);
  if (l.kind === "chain") slantChain(rect, l.x, l.top, p.x, p.y - 2);
  else rect(l.x - 1, p.y + 10, 2, l.top - p.y - 10, IRON.base, { z: 0.22 });
  lantern(rect, p.x, p.y);
  return p;
}

// Lantern centred at (x, y) = the top of its cap. Glass glows when lit.
// Lantern glass sits under its own light, and lighting multiplies albedo by (light + emissive), so
// the glass albedo is kept dark to stay amber instead of clipping to yellow.
const LANTERN = { glass: [0.34, 0.12, 0.03], core: [0.44, 0.25, 0.09] };
export function lantern(rect, x, y, lit = true, { z = 0.22 } = {}) {
  const glass = lit ? LANTERN.glass : [0.2, 0.17, 0.15];
  rect(x - 1, y - 2, 2, 2, IRON.base, { z });
  rect(x - 4, y, 8, 2, IRON.base, { z, ny: -0.6 });
  rect(x - 3, y + 2, 6, 8, glass, { z, e: lit ? 0.9 : 0 });
  if (lit) rect(x - 1, y + 4, 2, 4, LANTERN.core, { z, e: 1.2 });
  rect(x - 4, y + 2, 1, 8, IRON.base, { z });
  rect(x + 3, y + 2, 1, 8, IRON.base, { z });
  rect(x - 1, y + 2, 1, 8, IRON.base, { z });
  rect(x - 4, y + 10, 8, 1, IRON.base, { z });
  rect(x - 2, y + 11, 4, 1, IRON.base, { z });
  rect(x - 1, y + 12, 2, 1, IRON.base, { z });
}

// Banner hanging from (x, y): sways from the top with a travelling wave, ends in a swallowtail.
export function banner(rect, x, y, w, length, tick, seed = 0, { z = 0.24 } = {}) {
  rect(x - 2, y - 1, w + 4, 1, IRON.base, { z });
  for (let j = 0; j < length; j++) {
    const k = j / length;
    const sway = Math.round(Math.sin(tick * 0.035 + seed - j * 0.16) * 1.6 * k);
    const tail = j > length - w / 2 ? j - (length - w / 2) : 0;
    const left = x + sway, row = y + j;
    if (tail) {
      const gap = Math.min(w / 2, tail);
      rect(left, row, Math.max(0, w / 2 - gap + 1), 1, CLOTH.base, { z });
      rect(left + w / 2 + gap - 1, row, Math.max(0, w / 2 - gap + 1), 1, CLOTH.base, { z });
      continue;
    }
    rect(left, row, w, 1, CLOTH.base, { z });
    rect(left, row, 1, 1, CLOTH.dark, { z, nx: -0.5 });
    rect(left + w - 1, row, 1, 1, CLOTH.dark, { z, nx: 0.5 });
    if (j > 3 && j < 5) rect(left + 1, row, w - 2, 1, CLOTH.light, { z });
  }
  // Sigil: a thorned chevron.
  const cx = x + Math.floor(w / 2), sy = y + Math.floor(length * 0.35);
  const sway = Math.round(Math.sin(tick * 0.035 + seed - (length * 0.35) * 0.16) * 1.6 * 0.35);
  for (let i = 0; i < 4; i++) {
    rect(cx - 1 - i + sway, sy + i, 1, 1, CLOTH.sigil, { z });
    rect(cx + i + sway, sy + i, 1, 1, CLOTH.sigil, { z });
  }
  rect(cx - 1 + sway, sy - 3, 2, 3, CLOTH.sigil, { z });
}

// Candle standing on (x, y): wax column with a flame that flickers on the tick.
export function candle(rect, x, y, height, tick, seed = 0, { z = 0.22 } = {}) {
  rect(x, y - height, 2, height, WAX.base, { z });
  rect(x + 1, y - height, 1, height, WAX.dark, { z, nx: 0.5 });
  const tall = hash(seed, Math.floor((tick + seed * 7) / 5)) > 0.4 ? 3 : 2;
  rect(x, y - height - tall, 2, tall, WAX.flame, { z, e: 1 });
  rect(x, y - height - 1, 1, 1, WAX.core, { z, e: 1 });
}

// Pale flora tufts along a ledge top from x to x + w at y, swaying slightly.
export function flora(rect, x, y, w, tick, seed = 0, { z = 0.21, density = 0.55 } = {}) {
  for (let i = 0; i < w; i += 3) {
    const v = hash(seed, i);
    if (v < 1 - density) continue;
    const h = 2 + Math.floor(v * 5);
    const lean = Math.round(Math.sin(tick * 0.03 + i * 0.7 + seed) * 0.6);
    rect(x + i, y - h, 1, h - 1, FLORA.stem, { z });
    rect(x + i + lean, y - h - 1, 1, 1, FLORA.bloom, { z, e: 0.35 });
    if (v > 0.8) rect(x + i + lean + 1, y - h, 1, 1, FLORA.bloom, { z, e: 0.25 });
  }
}

// Row spans [left, right) of a pointed gothic arch opening w wide and h tall, top row first.
export function archSpans(w, h) {
  const spans = [];
  const r = w * 0.8; // two arcs of radius r centred inside opposite springers
  const spring = Math.min(h, Math.round(Math.sqrt(r * r - (r - w / 2) ** 2)));
  for (let j = 0; j < h; j++) {
    const fromTop = spring - j;
    if (fromTop <= 0) { spans.push([0, w]); continue; }
    const half = Math.sqrt(Math.max(0, r * r - fromTop * fromTop)) - (r - w / 2);
    if (half <= 0) { spans.push(null); continue; }
    spans.push([Math.round(w / 2 - half), Math.round(w / 2 + half)]);
  }
  return spans;
}

// Fill a pointed arch shape (frame color) and optionally its inset opening.
export function arch(rect, x, y, w, h, color, material, inset = 0, insetColor = null, insetMaterial = material) {
  archSpans(w, h).forEach((span, j) => { if (span) rect(x + span[0], y + j, span[1] - span[0], 1, color, material); });
  if (!inset) return;
  archSpans(w - inset * 2, h - inset).forEach((span, j) => {
    if (span) rect(x + inset + span[0], y + inset + j, span[1] - span[0], 1, insetColor, insetMaterial);
  });
}

// Gothic spire: tower, pointed roof and two pinnacles, with a lit slit when glow is set.
export function spire(rect, cx, base, w, h, color, material, glow = null) {
  const roof = Math.round(w * 1.8);
  rect(cx - w / 2, base - h, w, h, color, material);
  for (let j = 0; j < roof; j++) {
    const half = Math.max(0.5, (w / 2) * (j / roof));
    rect(Math.round(cx - half), base - h - roof + j, Math.max(1, Math.round(half * 2)), 1, color, material);
  }
  for (const side of [-1, 1]) {
    const px = cx + side * (w / 2 + 1);
    rect(px - 1, base - h + 4, 2, 6, color, material);
    rect(px - 0.5, base - h, 1, 4, color, material);
  }
  if (glow) rect(cx - 0.5, base - h + Math.round(h * 0.3), 1, 4, glow.color, glow.material);
}
