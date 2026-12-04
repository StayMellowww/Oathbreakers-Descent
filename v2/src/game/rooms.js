import { CONFIG } from "../config.js";
import { rect, TileMap } from "../engine/physics.js";
import { chamberGrid, ringGrid, shaftFloorGrid, shaftHeadGrid } from "./greybox-grids.js";

export const ROOM_SEED = 0;
const size = CONFIG.tileSize;
export const MAX_ROOM_ROWS = CONFIG.height / size;
// Stacked rooms share world x. "below" and "above" name the room across the bottom or top edge.
const layouts = {
  chamber: { name: "Practice Chamber", grid: chamberGrid, link: "shaft", direction: 1 },
  shaft: {
    name: "Shaft Head", grid: shaftHeadGrid, link: "chamber", direction: -1, below: "shaft-floor",
  },
  "shaft-floor": {
    name: "Shaft Floor", grid: shaftFloorGrid, above: "shaft",
    returnGuide: { x: 188, feet: 328 },
  },
  // Milestone 2b: the lit hub crossing. The walk doors are sealed until the Narthex is built.
  ring: { name: "Reliquary Ring", grid: ringGrid, art: "ring" },
};
export const ROOM_IDS = Object.keys(layouts);

function targetAt(x, feet) {
  return {
    x, feet, box: rect(x - 10, feet - 32, 20, 32), hp: 24,
    flash: 0, timer: 0, reset: 0, tell: null, active: null, lane: null,
  };
}

export function buildRoom(id) {
  const layout = layouts[id];
  const rows = layout.grid.trim().split("\n");
  const width = rows[0].length * size;
  const height = rows.length * size;
  if (rows.length > MAX_ROOM_ROWS) throw new Error(`Room ${id} is ${rows.length} rows tall; the limit is ${MAX_ROOM_ROWS}`);
  const map = new TileMap(size);
  const room = {
    id, name: layout.name, width, height, map, seed: ROOM_SEED,
    drawSolids: [], anchors: [], spikes: [], portals: [], target: null, goal: null,
    returnGuide: layout.returnGuide, above: layout.above, below: layout.below, art: layout.art ?? null,
  };

  for (const [row, line] of rows.entries()) {
    if (line.length * size !== width) throw new Error("Inconsistent room grid width");
    for (const match of line.matchAll(/#+|=+|[ASPTF]/g)) {
      const [glyph] = match;
      const x = match.index * size;
      const y = row * size;
      const center = x + size / 2;
      const cellWidth = glyph.length * size;
      switch (glyph[0]) {
        case "#":
          map.fill(match.index, row, glyph.length, 1);
          room.drawSolids.push(rect(x, y, cellWidth, size));
          break;
        case "=": map.shelves.push(rect(x, y, cellWidth, 4)); break;
        case "A": room.anchors.push({ x: center, y, radius: 32 / 3 }); break;
        case "S": room.spawn = { x: center, feet: y + size }; break;
        case "P": room.portals.push({
          x: center - 12, y: y + size - 52, w: 24, h: 52,
          feet: y + size, center, destination: layout.link, direction: layout.direction,
        }); break;
        case "T": room.target = targetAt(center, y + size); break;
        case "F": room.goal = { x: center, feet: y + size }; break;
      }
    }
  }
  return room;
}

export function portalAt(room, player) {
  return room.portals.find(portal =>
    Math.abs(portal.feet - player.feet) < 12 && portal.direction * (player.x - portal.center) >= 0
  );
}

// The whole body must leave the room before it crosses into the stacked neighbour.
export function verticalExitAt(room, player) {
  const { b } = player;
  if (room.below && b.y > room.height) return { destination: room.below, edge: "bottom" };
  if (room.above && b.y + b.h < 0) return { destination: room.above, edge: "top" };
  return null;
}
