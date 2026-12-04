// Render the live, spring-driven Vessel through a scripted sequence to one PNG strip, for review of
// motion (lag, overshoot, squash) rather than poses. Each cell is one sampled tick.
// Usage: node v2/tools/rig-motion.mjs [--out file.png] [--scale 5] [--every 2]
import { writeFileSync } from "node:fs";
import { parseArgs } from "node:util";
import { deflateSync, crc32 } from "node:zlib";
import { Practice } from "../src/game/practice.js";
import { VesselRig, drawVesselEffects, vesselFittings } from "../src/game/vessel-rig.js";

const { values } = parseArgs({ options: {
  out: { type: "string", default: "v2/docs/reviews/m02b/rig/rig-motion.png" },
  scale: { type: "string", default: "5" },
  every: { type: "string", default: "2" },
} });
const scale = +values.scale, every = +values.every;

// Script: idle, run off, stop, turn, full jump, land, slash, dash, idle. One entry per tick.
const script = [
  ...Array(10).fill({}), ...Array(30).fill({ move: 1 }), ...Array(14).fill({}),
  ...Array(14).fill({ move: -1 }), ...Array(8).fill({}),
  { jump: true }, ...Array(44).fill({}), ...Array(6).fill({}),
  { command: "attack" }, ...Array(20).fill({}),
  { move: 1, command: "dash" }, ...Array(24).fill({ move: 1 }), ...Array(16).fill({}),
];
const game = new Practice();
game.player.state.gates = [];
game.player.place(240, 312);
const rig = new VesselRig();
rig.sync(game.player, game.tick);
const frames = [];
const BG = [0.30, 0.32, 0.38], FLOOR = [0.14, 0.15, 0.19];
const cellW = 40, cellH = 72;
script.forEach((step, i) => {
  game.step({ move: 0, ...step });
  const pose = rig.sync(game.player, game.tick);
  if (i % every) return;
  const cells = [];
  const rect = (x, y, w, h, c) => cells.push([x, y, w, h, c]);
  const facing = game.player.action?.face ?? game.player.b.facing;
  const ox = game.player.x, feet = game.player.feet;
  drawVesselEffects(rect, ox, feet, facing, pose.fx, game.tick, "back");
  rig.draw(rect, game.player, facing, vesselFittings(game.player));
  drawVesselEffects(rect, ox, feet, facing, pose.fx, game.tick, "front");
  // Centre each cell on the body; keep the floor line fixed so jumps read as height.
  frames.push({ cells, cx: Math.round(ox), floor: 312, label: pose.id });
});

const cols = 16, rows = Math.ceil(frames.length / cols);
const width = cols * cellW, height = rows * cellH;
const px = new Float32Array(width * height * 3);
const fill = (x, y, w, h, c) => {
  for (let yy = Math.max(0, y); yy < Math.min(height, y + h); yy++)
    for (let xx = Math.max(0, x); xx < Math.min(width, x + w); xx++) px.set(c, (yy * width + xx) * 3);
};
fill(0, 0, width, height, BG);
frames.forEach((f, i) => {
  const left = (i % cols) * cellW, top = Math.floor(i / cols) * cellH, base = top + cellH - 4;
  fill(left, base, cellW, 4, FLOOR);
  fill(left + cellW - 1, top, 1, cellH, FLOOR);
  for (const [x, y, w, h, c] of f.cells) {
    const lx = left + cellW / 2 + (x - f.cx), ly = base + (y - f.floor);
    for (let yy = ly; yy < ly + h; yy++) for (let xx = lx; xx < lx + w; xx++)
      if (xx >= left && xx < left + cellW - 1 && yy >= top && yy < top + cellH) fill(xx, yy, 1, 1, c);
  }
});

const Wd = width * scale, Hd = height * scale, raw = Buffer.alloc((Wd * 3 + 1) * Hd);
for (let y = 0; y < Hd; y++) for (let x = 0; x < Wd; x++) {
  const s = (Math.floor(y / scale) * width + Math.floor(x / scale)) * 3, d = y * (Wd * 3 + 1) + 1 + x * 3;
  for (let k = 0; k < 3; k++) raw[d + k] = Math.round(Math.min(1, px[s + k]) * 255);
}
const chunk = (type, data) => {
  const head = Buffer.alloc(8); head.writeUInt32BE(data.length); head.write(type, 4);
  const crc = Buffer.alloc(4); crc.writeUInt32BE(crc32(Buffer.concat([Buffer.from(type), data])));
  return Buffer.concat([head, data, crc]);
};
const ihdr = Buffer.alloc(13); ihdr.writeUInt32BE(Wd); ihdr.writeUInt32BE(Hd, 4); ihdr[8] = 8; ihdr[9] = 2;
writeFileSync(values.out, Buffer.concat([Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]),
  chunk("IHDR", ihdr), chunk("IDAT", deflateSync(raw)), chunk("IEND", Buffer.alloc(0))]));
console.log(`Wrote ${values.out}: ${frames.length} frames (every ${every} ticks): ${[...new Set(frames.map(f => f.label))].join(", ")}`);
