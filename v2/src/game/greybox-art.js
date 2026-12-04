// The grey box uses the collision data for every solid outline.
const palette = {
  sky: [0.08, 0.10, 0.15],
  haze: [0.115, 0.14, 0.20],
  distant: [0.14, 0.17, 0.23],
  middle: [0.10, 0.125, 0.18],
  recess: [0.10, 0.12, 0.16],
  masonry: [0.17, 0.19, 0.24],
  edge: [0.48, 0.52, 0.58],
  ledge: [0.34, 0.38, 0.47],
  dark: [0.045, 0.06, 0.09],
  metal: [0.34, 0.39, 0.45],
  cloak: [0.19, 0.32, 0.42],
  ice: [0.57, 0.91, 0.97],
  linen: [0.82, 0.84, 0.84],
  steel: [0.44, 0.62, 0.69],
  portal: [0.37, 0.68, 0.72],
  gold: [0.88, 0.66, 0.38],
  hot: [0.95, 0.43, 0.30],
  warningShade: [0.22, 0.18, 0.17],
  strikeShade: [0.32, 0.15, 0.16],
};
const roomLips = new WeakMap();

function exposedLips(room) {
  if (roomLips.has(room)) return roomLips.get(room);
  const floorsByBottom = new Map();
  for (const tile of room.drawSolids) {
    const bottom = tile.y + tile.h;
    if (!floorsByBottom.has(bottom)) floorsByBottom.set(bottom, []);
    floorsByBottom.get(bottom).push(tile);
  }
  for (const row of floorsByBottom.values()) row.sort((a, b) => a.x - b.x);
  const lips = [];
  for (const tile of room.drawSolids) {
    const end = tile.x + tile.w;
    let exposed = tile.x;
    for (const cover of floorsByBottom.get(tile.y) ?? []) {
      if (cover.x >= end) break;
      if (cover.x + cover.w <= exposed) continue;
      if (cover.x > exposed) lips.push({ x: exposed, y: tile.y, w: cover.x - exposed });
      exposed = cover.x + cover.w;
      if (exposed >= end) break;
    }
    if (exposed < end) lips.push({ x: exposed, y: tile.y, w: end - exposed });
  }
  roomLips.set(room, lips);
  return lips;
}

function paintDepth(batch, x, y, width, height) {
  batch.rect(0, 0, width, height, palette.sky);
  batch.rect(0, Math.round(70 - y * 0.08), width, height, palette.haze);
  const far = ((Math.round(x * 0.14) % 94) + 94) % 94;
  const middle = ((Math.round(x * 0.30) % 156) + 156) % 156;
  for (let column = -far; column < width + 36; column += 94) {
    const top = Math.round(64 - y * 0.10);
    batch.rect(column + 22, top, 13, height - top, palette.distant);
    batch.rect(column + 13, top + 2, 31, 5, palette.distant);
    batch.rect(column + 34, top + 61, 88, 3, palette.recess);
  }
  for (let column = -middle; column < width + 24; column += 156) {
    const top = Math.round(120 - y * 0.23);
    batch.rect(column + 10, top, 18, height - top, palette.middle);
    batch.rect(column + 7, top + 3, 24, 5, palette.middle);
    batch.rect(column + 28, top + 50, 110, 2, palette.recess);
  }
}

function pixelLine(rect, x1, y1, x2, y2, size, color) {
  const steps = Math.max(Math.ceil(Math.abs(x2 - x1)), Math.ceil(Math.abs(y2 - y1)), 1);
  for (let i = 0; i <= steps; i++) {
    rect(x1 + (x2 - x1) * i / steps, y1 + (y2 - y1) * i / steps, size, size, color);
  }
}

function paintDoor(rect, portal) {
  const { x, y, w, h } = portal.box ?? portal;
  rect(x + 2, y + 5, w - 4, h - 5, palette.dark);
  rect(x, y + 10, 3, h - 10, palette.metal);
  rect(x + w - 3, y + 10, 3, h - 10, palette.metal);
  rect(x + 3, y + 5, 3, 6, palette.metal);
  rect(x + w - 6, y + 5, 3, 6, palette.metal);
  rect(x + 6, y + 2, w - 12, 3, palette.portal);
  const center = x + w / 2;
  const direction = portal.direction ?? 1;
  rect(center - 5, y + 18, 10, 2, palette.portal);
  rect(center + direction * 2 - 1, y + 16, 2, 6, palette.portal);
  rect(center + direction * 4 - 1, y + 17, 2, 4, palette.portal);
}

function paintGoal(rect, { x, feet }) {
  rect(x - 2, feet - 32, 4, 32, palette.dark);
  rect(x - 1, feet - 30, 2, 30, palette.metal);
  rect(x - 6, feet - 36, 12, 8, palette.dark);
  rect(x - 4, feet - 34, 8, 4, palette.portal);
}

function paintReturnGuide(rect, { x, feet }) {
  const y = feet - 10;
  rect(x - 8, y - 17, 16, 17, palette.dark);
  rect(x - 4, y - 11, 8, 2, palette.portal);
  rect(x - 2, y - 13, 4, 2, palette.portal);
  rect(x - 1, y - 15, 2, 2, palette.portal);
  rect(x - 1, y - 9, 2, 5, palette.portal);
  rect(x - 1, y, 2, 10, palette.metal);
}

function paintTarget(rect, target) {
  const { x, y, w, h } = target.box;
  const center = x + w / 2;
  const facing = target.direction ?? 1;
  const lit = target.flash > 0 ? palette.ice : target.active ? palette.hot : palette.gold;
  if (target.tell) {
    const zone = target.tell.box ?? target.tell;
    if (zone.w > 0 && zone.h > 0) {
      rect(zone.x, zone.y, zone.w, zone.h, palette.warningShade);
      rect(zone.x, zone.y + zone.h - 2, zone.w, 2, palette.gold);
      rect(zone.x, zone.y, 2, zone.h, palette.gold);
      rect(zone.x + zone.w - 2, zone.y, 2, zone.h, palette.gold);
      for (let i = 0; i < zone.w; i += 8) {
        rect(zone.x + i, zone.y, Math.min(4, zone.w - i), 2, palette.gold);
      }
    }
  }
  if (target.active) {
    const zone = target.active.box ?? target.active;
    const middle = zone.y + Math.round(zone.h * 0.42);
    rect(zone.x, zone.y, zone.w, zone.h, palette.strikeShade);
    rect(zone.x, middle, zone.w, 4, palette.hot);
    rect(zone.x + zone.w * 0.18, middle - 5, zone.w * 0.62, 1, palette.gold);
    rect(zone.x + zone.w * 0.28, middle + 5, zone.w * 0.55, 1, palette.hot);
  }
  rect(center - 6, y + h - 3, 12, 3, palette.dark);
  rect(center - 2, y + 9, 4, h - 10, palette.metal);
  rect(x + 2, y + 2, w - 4, h - 7, palette.dark);
  rect(x + 3, y + 4, w - 6, 5, palette.metal);
  rect(x + 4, y + 10, w - 8, 9, palette.metal);
  rect(x + 5, y + 15, w - 10, 2, lit);
  rect(center + facing * 4 - 1, y + 5, 3, 2, lit);
  if (target.flash > 0) {
    const spread = 8 - target.flash;
    rect(center - 10 - spread, y + 10 - spread, 4, 1, palette.ice);
    rect(center + 9 + spread, y + 9 - spread, 3, 2, palette.ice);
    rect(center + 6 + spread, y + 16 + spread, 2, 2, palette.linen);
    rect(center - 4, y + 8, 8, 7, palette.ice);
  }
}

function paintVessel(rect, x, feet, body, action, travel, tick, ghost = false) {
  const facing = action?.face ?? body.facing;
  const dash = action?.kind === "dash";
  const run = body.grounded && Math.abs(travel) > 0.1;
  const stride = run ? Math.round(Math.sin(tick * 0.43) * 3) : 0;
  const lean = (dash ? 6 : run ? 2 : 0) * facing;
  const hood = x + lean;
  const main = ghost ? palette.cloak : palette.linen;
  const bright = ghost ? palette.cloak : palette.ice;
  rect(x - 7, feet - 23, 14, 18, palette.dark);
  rect(x - 5 - facing * (dash ? 5 : 2), feet - 17, 10 + (dash ? 4 : 0), 12, palette.cloak);
  rect(hood - 6, feet - 27, 12, 13, palette.dark);
  rect(hood - 4, feet - 27, 8, 2, main);
  rect(hood - 5, feet - 25, 10, 7, main);
  rect(hood - 3, feet - 18, 6, 2, main);
  const eye = hood + (facing > 0 ? 0 : -4);
  rect(eye - 1, feet - 24, 6, 4, palette.dark);
  rect(eye, feet - 23, 4, 2, bright);
  rect(x - 4 + stride, feet - 8, 3, 8, palette.dark);
  rect(x + 1 - stride, feet - (body.grounded ? 8 : 10), 3, body.grounded ? 8 : 7, palette.dark);
  rect(x - 4 + stride, feet - 6, 2, 5, ghost ? palette.cloak : palette.steel);
  rect(x + 1 - stride, feet - (body.grounded ? 6 : 8), 2, 5, ghost ? palette.cloak : palette.steel);
  if (ghost) return;

  const handX = x + 3 * facing;
  const handY = feet - 14;
  const sword = action?.kind === "slash" ? Math.min(action.age / Math.max(action.length * 0.72, 1), 1) : 0;
  const down = action?.kind === "pogo";
  const up = action?.up;
  const angle = down ? Math.PI / 2 : (up ? -1.8 : -0.9) + sword * 1.95;
  const tipX = handX + Math.cos(angle) * facing * 23;
  const tipY = handY + Math.sin(angle) * 23;
  pixelLine(rect, handX, handY, tipX, tipY, 3, palette.dark);
  pixelLine(rect, handX + facing * 2, handY, tipX, tipY, 1.5, bright);
  rect(handX - 1, handY - 1, 3, 3, main);
  if (action?.kind !== "slash" || sword < 0.24 || sword >= 1) return;
  for (let i = 0; i < 11; i++) {
    const arc = angle - i * 0.11;
    const radius = 25 + (i < 4 ? 1 : 0);
    rect(handX + Math.cos(arc) * facing * radius, handY + Math.sin(arc) * radius,
      i < 5 ? 4 : 3, i < 5 ? 4 : 2, i < 6 ? bright : palette.portal);
  }
}

function outline(rect, shape, color) {
  const { x, y, w, h } = shape;
  rect(x, y, w, 1, color);
  rect(x, y + h - 1, w, 1, color);
  rect(x, y, 1, h, color);
  rect(x + w - 1, y, 1, h, color);
}

export function paintGreybox(batch, game, width, height) {
  const { room, player, camera } = game;
  const x = camera.x + (camera.shakeX ?? 0);
  const y = camera.y + (camera.shakeY ?? 0);
  const rect = (left, top, w, h, color) => {
    const px = Math.round(left - x), py = Math.round(top - y);
    const right = Math.round(left + w - x), bottom = Math.round(top + h - y);
    if (px < width && py < height && right > 0 && bottom > 0) batch.rect(px, py, right - px, bottom - py, color);
  };
  paintDepth(batch, x, y, width, height);
  for (const extent of room.portals ?? []) paintDoor(rect, extent);
  for (const tile of room.drawSolids) {
    rect(tile.x, tile.y, tile.w, tile.h, palette.masonry);
  }
  for (const lip of exposedLips(room)) rect(lip.x, lip.y, lip.w, 2, palette.edge);
  for (const shelf of room.map.shelves) {
    if (shelf.absent) continue;
    rect(shelf.x, shelf.y, shelf.w, Math.min(shelf.h ?? 5, 5), palette.ledge);
    rect(shelf.x, shelf.y, shelf.w, 1, palette.edge);
  }
  for (const spike of room.spikes ?? []) {
    for (let offset = 0; offset < spike.w; offset += 8) {
      rect(spike.x + offset + 3, spike.y, 2, spike.h, palette.hot);
      rect(spike.x + offset + 1, spike.y + spike.h / 2, 6, spike.h / 2, palette.hot);
    }
  }
  for (const anchor of room.anchors ?? []) {
    rect(anchor.x - 8, anchor.y, 16, 2, palette.gold);
    rect(anchor.x - 5, anchor.y + 2, 10, 7, palette.dark);
    rect(anchor.x - 3, anchor.y + 3, 6, 4, palette.gold);
    rect(anchor.x - 1, anchor.y + 8, 2, 3, palette.portal);
  }
  if (room.goal) paintGoal(rect, room.goal);
  if (room.returnGuide) paintReturnGuide(rect, room.returnGuide);
  if (room.target?.hp > 0) paintTarget(rect, room.target);
  for (const ghost of player.ghosts ?? []) {
    paintVessel(rect, ghost.x, ghost.feet, ghost.b, ghost.action, 0, game.tick, true);
  }
  paintVessel(rect, player.x, player.feet, player.b, player.action, player.travel ?? 0, game.tick);
  if (game.debug) {
    for (const tile of room.drawSolids) outline(rect, tile, palette.metal);
    outline(rect, player.b, palette.ice);
    if (room.target?.hp > 0) outline(rect, room.target.box, palette.gold);
  }
}
