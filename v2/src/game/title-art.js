// The title screen's lettering and menu (owner, 2026-12-06: "something a little more modern, big
// and prominent"). It is drawn as pixel art over the descent art: system serif type is rasterised,
// thresholded to hard edges, then shaded in banded gold with a dark outline and a drop shadow, so the
// letters sit on the same pixel grid as the game. The logo is built once at the game's 640 × 360 and
// shown at 2× on a 1280 × 720 canvas; the smaller type (subtitle, menu, hints) is drawn directly at
// 1280 × 720 so it stays legible. Layout is in logical pixels (640 × 360). The descent art is
// cropped so its beam of light runs down the centre line, through the logo and between the menu.

import { CONFIG } from "../config.js";
export const TITLE_W = 640, TITLE_H = 360, TITLE_SCALE = 2;
const SERIF = `"Palatino Linotype", "Book Antiqua", Palatino, Georgia, serif`;
// The Vessel follows the descent the seven took before it (owner, 2026-12-06).
export const TAGLINE = "SEVEN WENT BEFORE";
export const VERSION = CONFIG.IS_DEMO ? "V2 · DEMO: THE NARTHEX AND WRATH" : "V2 · PRACTICE BUILD";

// Menu rows (logical px): centre y of each option, and the clickable band around it.
export const MENU = { y: 172, step: 22, width: 150, height: 18 };
export const menuRow = i => ({ x: TITLE_W / 2 - MENU.width / 2, y: MENU.y + i * MENU.step - MENU.height / 2, w: MENU.width, h: MENU.height });

// Gold, light to dark, for the banded letter faces; ink for outlines and shadow.
const GOLD = ["#fff1c8", "#f1d79a", "#ddb672", "#c0904f", "#9a6a3a", "#76492a"];
const INK = "#120c1a", SHADOW = "rgba(5, 3, 10, 0.78)";

function canvas(w, h) {
  const c = typeof OffscreenCanvas !== "undefined" ? new OffscreenCanvas(w, h) : Object.assign(document.createElement("canvas"), { width: w, height: h });
  return c;
}

// Rasterise text to a hard-edged mask: { w, h, data: Uint8Array of 0/1 }.
function mask(text, font, spacing, w, h, x, y, align = "center") {
  const c = canvas(w, h), g = c.getContext("2d", { willReadFrequently: true });
  g.font = font;
  g.textAlign = align;
  g.textBaseline = "alphabetic";
  if ("letterSpacing" in g) g.letterSpacing = `${spacing}px`;
  g.fillStyle = "#fff";
  g.fillText(text, x, y);
  const px = g.getImageData(0, 0, w, h).data, data = new Uint8Array(w * h);
  for (let i = 0; i < data.length; i++) data[i] = px[i * 4 + 3] >= 128 ? 1 : 0;
  return { w, h, data };
}

const at = (m, x, y) => x >= 0 && y >= 0 && x < m.w && y < m.h && m.data[y * m.w + x] === 1;

// Paint a mask as shaded pixel lettering into g at 1:1: shadow, 1 px ink outline, banded gold face
// (light at the top of each word band, dark at the bottom), a bright top edge and a dark lower lip.
function paint(g, m, top, bottom, { shadow = 3, outline = 1, bands = GOLD } = {}) {
  const span = Math.max(1, bottom - top);
  const near = (x, y, r) => { for (let dy = -r; dy <= r; dy++) for (let dx = -r; dx <= r; dx++) if (at(m, x + dx, y + dy)) return true; return false; };
  g.fillStyle = SHADOW;
  for (let y = 0; y < m.h; y++) for (let x = 0; x < m.w; x++) if (near(x, y - shadow, outline)) g.fillRect(x, y, 1, 1);
  g.fillStyle = INK;
  for (let y = 0; y < m.h; y++) for (let x = 0; x < m.w; x++) if (!at(m, x, y) && near(x, y, outline)) g.fillRect(x, y, 1, 1);
  for (let y = 0; y < m.h; y++) for (let x = 0; x < m.w; x++) {
    if (!at(m, x, y)) continue;
    const t = Math.min(0.999, Math.max(0, (y - top) / span));
    let band = Math.floor(t * (bands.length - 1)) + 1;
    if (!at(m, x, y - 1)) band = 0;                         // lit top edge
    else if (!at(m, x, y + 1)) band = bands.length - 1;     // dark lower lip
    g.fillStyle = bands[Math.min(band, bands.length - 1)];
    g.fillRect(x, y, 1, 1);
  }
}

// The logo at logical scale: "OATHBREAKER'S" over a large "DESCENT", with ruled tagline below.
let logoCache = null;
export function logo() {
  if (logoCache) return logoCache;
  const c = canvas(TITLE_W, TITLE_H), g = c.getContext("2d");
  const upper = mask("OATHBREAKER’S", `600 20px ${SERIF}`, 5, TITLE_W, TITLE_H, TITLE_W / 2 + 2.5, 58);
  const main = mask("DESCENT", `700 66px ${SERIF}`, 5, TITLE_W, TITLE_H, TITLE_W / 2 + 2.5, 118);
  paint(g, upper, 43, 58, { shadow: 2 });
  paint(g, main, 70, 118, { shadow: 3 });
  logoCache = c;
  return c;
}

// Draw the whole title layer into a 1280 × 720 context.
// state: { choice, canContinue, keys: [chooseLabel, selectLabel], tick, reduced }
export function drawTitle(g, { choice = 0, canContinue = false, keys = ["↑ ↓", "SPACE"], tick = 0, reduced = false } = {}) {
  const S = TITLE_SCALE, W = TITLE_W * S, H = TITLE_H * S;
  g.clearRect(0, 0, W, H);
  g.imageSmoothingEnabled = false;
  // Soft glow where the beam meets the logo, and a dark band behind the menu so the beam passes
  // behind it rather than through the words.
  const glow = g.createRadialGradient(W / 2, 90 * S, 4 * S, W / 2, 90 * S, 170 * S);
  glow.addColorStop(0, "rgba(190, 175, 255, 0.22)");
  glow.addColorStop(1, "rgba(190, 175, 255, 0)");
  g.fillStyle = glow;
  g.fillRect(0, 0, W, H);
  const bandTop = (MENU.y - 17) * S, bandH = (MENU.step + 34) * S;
  const band = g.createLinearGradient(0, 0, W, 0);
  band.addColorStop(0, "rgba(6, 4, 12, 0)");
  band.addColorStop(0.34, "rgba(6, 4, 12, 0.6)");
  band.addColorStop(0.66, "rgba(6, 4, 12, 0.6)");
  band.addColorStop(1, "rgba(6, 4, 12, 0)");
  g.fillStyle = band;
  g.fillRect(0, bandTop, W, bandH);
  rule(g, bandTop, 0.34, 0.66);
  rule(g, bandTop + bandH - S, 0.34, 0.66);
  g.drawImage(logo(), 0, 0, W, H);
  // Tagline between two rules.
  const ty = 141 * S;
  text(g, TAGLINE, W / 2, ty, 11 * S, { color: "#e3c27f", spacing: 3 * S, weight: 600 });
  const half = measure(g, TAGLINE, 11 * S, 3 * S) / 2 + 10 * S;
  rule(g, ty - 4 * S, 0.5 - 150 / 640, 0.5 - half / W, true);
  rule(g, ty - 4 * S, 0.5 + half / W, 0.5 + 150 / 640, true);
  // Menu.
  const options = ["NEW GAME", "CONTINUE"];
  options.forEach((label, i) => {
    const y = (MENU.y + i * MENU.step) * S, chosen = i === choice, off = i === 1 && !canContinue;
    const color = off ? (chosen ? "#8c8499" : "#5f586c") : chosen ? "#fff3d0" : "#b9b0c8";
    text(g, label, W / 2, y + 5 * S, 13 * S, { color, spacing: 3 * S, weight: 600 });
    if (chosen) {
      const w = measure(g, label, 13 * S, 3 * S) / 2, bob = reduced ? 0 : Math.round(Math.sin(tick / 20)) * S;
      cursor(g, W / 2 - w - 14 * S + bob, y, 1, off);
      cursor(g, W / 2 + w + 12 * S - bob, y, -1, off);
    }
  });
  // Key hints, bottom right; version, bottom left.
  hints(g, keys, W - 14 * S, H - 14 * S);
  text(g, VERSION, 14 * S, H - 10 * S, 8 * S, { color: "#7d7590", spacing: 1 * S, align: "left", outline: false });
}

function rule(g, y, a, b, fade = false) {
  const W = g.canvas.width, x0 = Math.round(W * a), x1 = Math.round(W * b);
  const grad = g.createLinearGradient(x0, 0, x1, 0);
  grad.addColorStop(0, fade ? "rgba(216, 182, 112, 0)" : "rgba(216, 182, 112, 0)");
  grad.addColorStop(0.5, "rgba(216, 182, 112, 0.85)");
  grad.addColorStop(1, "rgba(216, 182, 112, 0)");
  g.fillStyle = grad;
  g.fillRect(x0, Math.round(y), x1 - x0, TITLE_SCALE);
}

function measure(g, s, size, spacing) {
  g.font = `600 ${size}px ${SERIF}`;
  return g.measureText(s).width + spacing * (s.length - 1);
}

// Hard-edged text at the 1280 × 720 scale with a 1 px ink outline and shadow.
const textCache = new Map();
function text(g, s, x, y, size, { color, spacing = 0, weight = 600, align = "center", outline = true }) {
  const key = [s, size, color, spacing, weight, align, outline].join("|");
  let c = textCache.get(key);
  if (!c) { c = renderText(g, s, size, { color, spacing, weight, align, outline }); textCache.set(key, c); }
  const ox = align === "center" ? x - c.width / 2 : x - size, oy = y - size * 1.4;
  g.drawImage(c, Math.round(ox), Math.round(oy));
}

// Rasterise and shade one label (cached by text()).
function renderText(g, s, size, { color, spacing, weight, align, outline }) {
  const w = Math.ceil(measure(g, s, size, spacing)) + size * 2, h = Math.ceil(size * 2);
  const m = mask(s, `${weight} ${size}px ${SERIF}`, spacing, w, h, align === "center" ? w / 2 + spacing / 2 : size, size * 1.4, align);
  const c = canvas(w, h), cg = c.getContext("2d");
  if (outline) paint(cg, m, 0, h, { shadow: 2, outline: 1, bands: [color, color, color] });
  else { cg.fillStyle = color; for (let yy = 0; yy < h; yy++) for (let xx = 0; xx < w; xx++) if (at(m, xx, yy)) cg.fillRect(xx, yy, 1, 1); }
  return c;
}

// A pixel arrowhead with a short tail, pointing at the menu row (dir 1 points right).
function cursor(g, x, y, dir, dim) {
  const S = TITLE_SCALE, px = (dx, dy, c) => { g.fillStyle = c; g.fillRect(Math.round(x + dir * dx * S - (dir < 0 ? S : 0)), Math.round(y + dy * S), S, S); };
  const light = dim ? "#8c8499" : "#f1d79a", mid = dim ? "#6b6480" : "#c0904f", dark = dim ? "#4a4258" : "#76492a";
  const head = [[0, -3], [0, -2], [0, -1], [0, 0], [0, 1], [0, 2], [0, 3], [1, -2], [1, -1], [1, 0], [1, 1], [1, 2], [2, -1], [2, 0], [2, 1], [3, 0]];
  for (const [dx, dy] of head) for (const [ox, oy] of [[-1, 0], [1, 0], [0, -1], [0, 1]]) px(dx + ox - 3, dy + oy, INK);
  for (const [dx, dy] of head) px(dx - 3, dy, dy < 0 ? light : dy > 0 ? dark : mid);
  for (const dx of [-6, -5]) { px(dx, -1, INK); px(dx, 1, INK); px(dx, 0, mid); }
  px(-8, 0, dark);
}

// Key caps and labels: [choose, select].
function hints(g, [choose, select], right, y) {
  const S = TITLE_SCALE, size = 8 * S;
  const items = [[choose, "CHOOSE"], [select, "SELECT"]];
  let x = right;
  for (const [key, label] of items.reverse()) {
    const lw = measure(g, label, size, S), kw = measure(g, key, size, 0) + 8 * S;
    x -= lw;
    text(g, label, x + lw / 2, y + 4 * S, size, { color: "#a79fbd", spacing: S, outline: false });
    x -= 5 * S + kw;
    g.fillStyle = "rgba(10, 8, 18, 0.85)";
    g.fillRect(Math.round(x), y - 6 * S, Math.round(kw), 13 * S);
    g.fillStyle = "#6b5f84";
    g.fillRect(Math.round(x), y - 6 * S, Math.round(kw), S);
    g.fillRect(Math.round(x), y + 6 * S, Math.round(kw), S);
    g.fillRect(Math.round(x), y - 6 * S, S, 13 * S);
    g.fillRect(Math.round(x + kw - S), y - 6 * S, S, 13 * S);
    text(g, key, x + kw / 2, y + 4 * S, size, { color: "#e6dcc4", outline: false });
    x -= 14 * S;
  }
}
