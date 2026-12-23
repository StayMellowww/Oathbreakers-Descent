// Render every Vessel pose and effect to a PNG sheet without a browser, for review against
// refs/owner-concepts/vessel-simplified.png.
// Usage: node v2/tools/rig-sheet.mjs [--out file.png] [--scale 6] [--bg dark|mist]
import { writeFileSync } from "node:fs";
import { parseArgs } from "node:util";
import { deflateSync, crc32 } from "node:zlib";
import { POSES, drawVessel, drawVesselEffects } from "../src/game/vessel-rig.js";

const { values } = parseArgs({ options: {
  out: { type: "string", default: "v2/docs/reviews/m02b/rig/rig-sheet.png" },
  scale: { type: "string", default: "6" },
  bg: { type: "string", default: "dark" },
} });
const scale = +values.scale;
// Dark matches the concept sheet; mist matches the grey-box rooms.
const BG = values.bg === "mist" ? [0.30, 0.32, 0.38] : [0.075, 0.07, 0.10];
const FLOOR = values.bg === "mist" ? [0.14, 0.15, 0.19] : [0.16, 0.14, 0.22];
const FULL = { wings: true, aegis: true, lantern: true };
const NONE = { wings: false, aegis: false, lantern: false };

const cell = 36, rows = [];
const ids = Object.keys(POSES);
// 1: the concept's five frames: idle, crescent slash, cast, dash, focus aura.
rows.push([
  { id: "idle" },
  { id: "strike", fx: { kind: "crescent", t: 1, fade: 0, dir: 0 } },
  { id: "cast", fx: { kind: "cast", age: 2 } },
  { id: "dash", fx: { kind: "dash", age: 6 } },
  { id: "focus", fx: { kind: "aura", age: 30 } },
  { id: "focusAir", fx: { kind: "aura", age: 30 } },
].map(p => ({ ...p, fit: FULL })));
// 2–3: every pose, full and stripped.
rows.push(ids.map(id => ({ id, fit: FULL })));
rows.push(ids.map(id => ({ id, fit: NONE })));
// 4: the slash growing and fading, the up-slash and the pogo.
rows.push([
  ...[0.25, 0.5, 0.75, 1].map(t => ({ id: "strike", fx: { kind: "crescent", t, fade: 0, dir: 0 } })),
  ...[0.4, 0.8].map(fade => ({ id: "strike", fx: { kind: "crescent", t: 1, fade, dir: 0 } })),
  { id: "upstrike", fx: { kind: "crescent", t: 1, fade: 0, dir: -Math.PI / 2 } },
  { id: "pogo", fx: { kind: "crescent", t: 1, fade: 0, dir: Math.PI / 2 } },
].map(p => ({ ...p, fit: FULL })));
// 5: eight phases of one run stride, then the look-around with blinks.
rows.push([
  ...[0, 1, 2, 3, 4, 5, 6, 7].map(k => ({ id: "run", phase: k / 8 * 2 * Math.PI })),
  ...[["side"], ["sideBack"], ["front"], ["back"], ["backFwd"], ["side", true], ["front", true]].map(([look, blink]) => ({ id: "idle", look, blink })),
].map(p => ({ ...p, fit: FULL })));

// 6: hand over hand up a ladder, by eighths.
rows.push([0, 1, 2, 3, 4, 5, 6, 7].map(k => ({ id: "climb", phase: k / 8 * 2 * Math.PI, fit: FULL })));

const width = cell * Math.max(...rows.map(r => r.length)), height = cell * rows.length;
const px = new Uint8Array(width * height * 3);
const fill = (x, y, w, h, c) => {
  for (let yy = Math.max(0, y); yy < Math.min(height, y + h); yy++)
    for (let xx = Math.max(0, x); xx < Math.min(width, x + w); xx++) {
      const i = (yy * width + xx) * 3; px[i] = c[0] * 255; px[i + 1] = c[1] * 255; px[i + 2] = c[2] * 255;
    }
};
fill(0, 0, width, height, BG);
rows.forEach((row, r) => row.forEach((p, c) => {
  const x = c * cell + 15, feet = r * cell + 31;
  fill(c * cell, feet, cell, 2, FLOOR);
  drawVesselEffects(fill, x, feet, 1, p.fx, 30, "back");
  drawVessel(fill, x, feet, 1, p, p.fit);
  drawVesselEffects(fill, x, feet, 1, p.fx, 30, "front");
}));

const Wd = width * scale, Hd = height * scale;
const raw = Buffer.alloc((Wd * 3 + 1) * Hd);
for (let y = 0; y < Hd; y++) for (let x = 0; x < Wd; x++) {
  const s = (Math.floor(y / scale) * width + Math.floor(x / scale)) * 3, d = y * (Wd * 3 + 1) + 1 + x * 3;
  raw[d] = px[s]; raw[d + 1] = px[s + 1]; raw[d + 2] = px[s + 2];
}
const chunk = (type, data) => {
  const head = Buffer.alloc(8); head.writeUInt32BE(data.length); head.write(type, 4);
  const crc = Buffer.alloc(4); crc.writeUInt32BE(crc32(Buffer.concat([Buffer.from(type), data])));
  return Buffer.concat([head, data, crc]);
};
const ihdr = Buffer.alloc(13); ihdr.writeUInt32BE(Wd); ihdr.writeUInt32BE(Hd, 4); ihdr[8] = 8; ihdr[9] = 2;
writeFileSync(values.out, Buffer.concat([Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]),
  chunk("IHDR", ihdr), chunk("IDAT", deflateSync(raw)), chunk("IEND", Buffer.alloc(0))]));
console.log(`Wrote ${values.out}: ${rows.length} rows, ${ids.length} poses, ${values.bg} backdrop at ${scale}×`);
