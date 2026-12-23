import { paintRing } from "./ring-art.js";
import { paintHub } from "./hub-art.js";
import { ACTOR_ART, paintQuarry } from "./quarry-art.js";
import { paintOutside } from "./outside-art.js";
import { vesselHidden } from "./ending-art.js";
import { VESSEL_PALETTE, VesselRig, drawVessel, drawVesselEffects, vesselFittings } from "./vessel-rig.js";
import { chakram } from "./greed-art.js";
import { groundChime } from "./sloth-art.js";
import { drawFlap } from "./flap-art.js";
import { drawClaim } from "./altar-art.js";
import { shadowEcho } from "./envy-art.js";
import { grooveFull } from "./armory.js";
import { drawBreaking, drawNehushtarEffects } from "./nehushtar-art.js";
import { paintLanternReach, paintSkyFront, paintStones } from "./ascent-art.js";
import { paintOpenSky, skyLighting } from "./sky-art.js";
import { fireRing, witheredRing } from "./lust-art.js";
import { lampreyReady, lampreySpill, leechDraught } from "./gluttony-art.js";

// The grey box uses the collision data for every solid outline.
const palette = {
  // Misty backdrop, darker foreground: the ink-dark Vessel reads by value against the haze.
  sky: [0.30, 0.32, 0.38],
  haze: [0.37, 0.39, 0.44],
  distant: [0.27, 0.29, 0.35],
  middle: [0.21, 0.23, 0.29],
  recess: [0.19, 0.21, 0.26],
  masonry: [0.14, 0.15, 0.19],
  edge: [0.40, 0.42, 0.47],
  ledge: [0.26, 0.28, 0.34],
  dark: [0.06, 0.07, 0.09],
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

// The Vessel rig lives in vessel-rig.js. Here: blink while invulnerable and layer its effects
// (focus aura behind the body; crescent, sparkles and dash streaks in front).
// The rig is cosmetic state kept beside the player; it advances its springs once per tick.
function paintVessel(rect, player, tick, ground = rect, ease = 0) {
  const rig = player.vesselRig ??= new VesselRig();
  const pose = rig.sync(player, tick);
  const facing = player.action?.face ?? player.b.facing;
  paintEchoes(ground, player, rig, facing, ease);
  // The Cinder-Thorn Scythe's ring of fire, and its cinders after the third burn, behind the Vessel (4.9e).
  for (const e of player.effects ?? []) if (e.kind === "fireRing" || (e.kind === "cinders" && e.age >= 26)) fireRing(ground, e);
  // Seen through the blinking after a hit, which it always comes with (4.10e).
  if (player.spiltAt && player.tick - player.spiltAt < 20) lampreySpill(rect, player, player.tick - player.spiltAt);
  if (player.invul > 0 && Math.floor(player.invul / 4) % 2) return;
  drawVesselEffects(rect, player.x, player.feet, facing, pose.fx, tick, "back");
  rig.draw(rect, player, facing, vesselFittings(player));
  drawVesselEffects(rect, player.x, player.feet, facing, pose.fx, tick, "front");
  paintTechniques(rect, player);
}

// The Twin-Spear's shadows (4.8e), behind the Vessel: each keeps the shape the Vessel had when it was cast,
// and its place: on stairs the Vessel's own smoothing (ease) never moves it.
const echoBodies = new WeakMap();
function paintEchoes(rect, player, rig, facing, ease) {
  for (const e of player.effects ?? []) {
    if (e.kind !== "echo" || e.done) continue;
    let body = echoBodies.get(e);
    if (!body) {
      const own = new Set(), K = VESSEL_PALETTE, halo = new Set([K.x, K.X, K.z]), x = Math.round(player.x), y = Math.round(player.feet);
      rig.draw((px, py, w, h, c) => { if (!halo.has(c)) for (let i = 0; i < w; i++) for (let j = 0; j < h; j++) own.add(`${px + i - x},${py + j - y}`); }, player, facing, { wings: false, aegis: false, lantern: false });
      const cells = [...own].map(k => { const [i, j] = k.split(",").map(Number); return [i, j, !own.has(`${i + 1},${j}`) || !own.has(`${i - 1},${j}`) || !own.has(`${i},${j - 1}`)]; });
      echoBodies.set(e, body = { x: Math.round(e.x), y: y + Math.round(e.y - player.centerY + ease), ease: Math.round(ease), cells });
    }
    shadowEcho(rect, e, body);
  }
}

// Technique entities in flight (one drawing per weapon as its wing is built): the Oathblade's seal
// splinter, a violet shard; the Chain-Whip's lash, the chain run out from the Vessel's hand to a hot
// hook and drawn back; the Wing-Blades' two angled feathers, gilt with a violet wake; the Aureate
// Chakram spinning out and back.
const LASH = { link: [0.62, 0.60, 0.72], rim: [0.90, 0.88, 0.98], hot: [1.0, 0.84, 0.62] };
function paintTechniques(rect, player) {
  for (const e of player.effects ?? []) {
    if (e.done) continue;
    if (e.kind === "splinter") {
      const x = Math.round(e.x), y = Math.round(e.y), f = e.face;
      rect(x - (f > 0 ? 4 : 0), y, 5, 1, [0.80, 0.64, 1.0], { z: 0.14, e: 1 });
      rect(x - (f > 0 ? 2 : -1), y - 1, 2, 3, [0.58, 0.38, 0.93], { z: 0.141, e: 0.8 });
      for (let k = 1; k <= 3; k++) rect(x - f * (4 + k * 3), y, 2, 1, [0.36, 0.18, 0.66], { z: 0.141, e: 0.6 - k * 0.15 });
    }
    if (e.kind === "feather") {
      const n = Math.hypot(e.vx, e.vy) || 1, ux = e.vx / n, uy = e.vy / n, seen = new Set();
      const put = (u, v, c, glow) => { const px = Math.round(e.x + ux * u - uy * v), py = Math.round(e.y + uy * u + ux * v), key = `${px},${py}`; if (seen.has(key)) return; seen.add(key); rect(px, py, 1, 1, c, { z: 0.14, e: glow }); };
      for (let u = 5; u >= -6; u -= 0.5) { put(u, 0, [1.0, 0.94, 0.76], 1); if (u < 3 && u > -5) for (const s of [-1, 1]) { put(u, s, [0.96, 0.76, 0.40], 0.7); if (u < 1 && u > -4 && Math.round(u) % 2) put(u, s * 2, [0.62, 0.44, 0.24], 0.4); } }
      for (let k = 0; k < 5; k++) if ((k + e.age) % 3) put(-8 - k * 2, 0, [0.58, 0.38, 0.93], 0.7 - k * 0.13);
    }
    // The Bell-Staff's ground chime (4.7e).
    if (e.kind === "chime") groundChime(rect, e);
    // The ring of fire's cinders where no floor takes it (4.9e).
    if (e.kind === "wither") witheredRing(rect, e);
    if (e.kind === "chakram") {
      // The Aureate Chakram thrown (4.6e): the gilt ring spinning out and back, a short gold wake.
      const x = Math.round(e.x), y = Math.round(e.y), dir = e.returning ? Math.sign(player.x - e.x) || -e.face : e.face;
      for (let k = 1; k <= 4; k++) rect(x - dir * (6 + k * 3), y + ((k + e.age) % 2), 2, 1, k < 3 ? [1.0, 0.93, 0.70] : [0.58, 0.38, 0.93], { z: 0.141, e: 0.8 - k * 0.15 });
      chakram(rect, x, y, e.age * 0.55 * e.face, 0.3, 4, 0.14);
    }
    if (e.kind === "lash") {
      // Open oval links alternating with edge-on ones, sagging between the hand and the hook, so it
      // reads as a chain and never as a rake's even teeth.
      const from = player.x + e.face * 3, to = Math.round(e.x), y = Math.round(e.y), dir = Math.sign(to - from) || e.face;
      const span = Math.max(1, Math.abs(to - from));
      let n = 0;
      for (let x = from; dir > 0 ? x < to - dir * 3 : x > to - dir * 3; x += dir * 3.5, n++) {
        const px = Math.round(x), py = y + Math.round(Math.sin(Math.abs(x - from) / span * Math.PI) * 3);
        if (n % 2) rect(px - 1, py, 3, 1, LASH.rim, { z: 0.14, e: 0.55 });
        else {
          rect(px - 1, py - 1, 3, 1, LASH.rim, { z: 0.14, e: 0.55 }); rect(px - 1, py + 1, 3, 1, LASH.link, { z: 0.14, e: 0.3 });
          rect(px - 2, py, 1, 1, LASH.link, { z: 0.14, e: 0.35 }); rect(px + 2, py, 1, 1, LASH.link, { z: 0.14, e: 0.35 });
        }
      }
      // The hook: a hot shank curling back toward the Vessel, its barb pointed home.
      rect(to - dir * 2, y, 3, 1, LASH.hot, { z: 0.139, e: 1.2 });
      rect(to + dir, y - 3, 1, 3, LASH.hot, { z: 0.139, e: 1.2 });
      rect(to, y - 4, 1, 1, LASH.hot, { z: 0.139, e: 1 }); rect(to - dir, y - 3, 1, 1, LASH.hot, { z: 0.139, e: 0.9 });
    }
  }
  if (player.weapon === 3 && grooveFull(player) && !(player.action && player.tick - player.fedAt > 22)) lampreyReady(rect, player, player.tick - player.fedAt, player.b.facing);
  // What its bite drank, running back to the Vessel.
  if (player.leechFrom && player.leech > 0 && player.tick - player.leech < 13) leechDraught(rect, player, player.leech - player.tick, player.leechFrom);
}

// The grey-box stand-in for an actor kind without its own art: an ink body with a pale eye slit
// on its facing side, white while hit, flickering out as it dies.
function paintActor(rect, actor) {
  if (!actor.alive && Math.floor(actor.dying / 3) % 2) return;
  const { x, y, w, h } = actor.box;
  const body = actor.flash > 0 ? palette.ice : actor.alive ? palette.dark : palette.masonry;
  rect(x, y, w, h, body);
  rect(x, y, w, 1, palette.metal);
  const eye = actor.face > 0 ? x + w - 6 : x + 2;
  if (actor.alive) rect(eye, y + 4, 4, 1, palette.hot);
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
  // The camera shake is applied when the frame is presented (renderer.js), not to the art.
  const { x, y } = camera;
  const rect = (left, top, w, h, color, material) => {
    const px = Math.round(left - x), py = Math.round(top - y);
    const right = Math.round(left + w - x), bottom = Math.round(top + h - y);
    if (px < width && py < height && right > 0 && bottom > 0) batch.rect(px, py, right - px, bottom - py, color, material);
  };
  const paintPlayer = () => {
    if (vesselHidden(game)) return;   // sealed in the gate, or not there (5.6)
    // Actors stand in the play layer, behind the Vessel. Kinds with their own art draw it.
    for (const actor of room.actors ?? []) (actor.spec.draw ?? ACTOR_ART[actor.kind] ?? paintActor)(rect, actor, game.tick);
    if ([2, 5, 6].includes(game.claim?.wing)) drawClaim(rect, game);
    for (const ghost of player.ghosts ?? []) {
      const fit = { wings: ghost.worn?.includes("wings"), aegis: ghost.worn?.includes("aegis"), lantern: ghost.worn?.includes("lantern") };
      drawVessel(rect, ghost.x, ghost.feet, ghost.b.facing, { id: "dash" }, fit, palette.cloak);
    }
    // Stairs: on the ground the drawn Vessel follows the smoothed surface, so one-tile risers walk
    // as a slope instead of popping a tile.
    // Riding the lift, the Vessel is drawn with the cage (lift.js); its body stays on the cage floor.
    const ease = (player.b.grounded ? room.map.smoothGround(player.x, player.feet) - player.feet : 0) + (game.rideOffset ?? 0);
    if (player.swallowed) return;   // inside Vorag (4.10d)
    drawFlap(rect, player, player.feet + ease, player.action?.face ?? player.b.facing, game.returned, game.tick);
    paintVessel(ease ? (l, t, w, h, c, m) => rect(l, t + ease, w, h, c, m) : rect, player, game.tick, rect, ease);
  };
  // Lit rooms have their own art module and return a lighting record; the grey box stays unlit.
  if (room.art === "ring") return paintRing({ batch, rect, game, lips: exposedLips(room), paintPlayer });
  if (room.art === "outside") return paintOutside({ batch, rect, game, paintPlayer });
  if (room.art === "hub") return paintHub({ batch, rect, game, lips: exposedLips(room), paintPlayer });
  if (room.art === "quarry" || room.art === "spire" || room.art === "vault" || room.art === "cloister" || room.art === "gardens" || room.art === "sanctum" || room.art === "maw" || room.art === "beyond") return paintQuarry({ batch, rect, game, lips: exposedLips(room), paintPlayer });
  if (room.sky) { paintOpenSky(batch, game); batch.layer(0.2, 0); } else paintDepth(batch, x, y, width, height);
  for (const extent of room.portals ?? []) paintDoor(rect, extent);
  for (const tile of room.drawSolids) {
    rect(tile.x, tile.y, tile.w, tile.h, palette.masonry);
  }
  for (const lip of exposedLips(room)) rect(lip.x, lip.y, lip.w, 2, palette.edge);
  for (const shelf of room.map.shelves) {
    if (shelf.absent || shelf.stone) continue;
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
  if (room.sky) {
    if (room.rest) { rect(room.rest.x - 5, room.rest.feet - 22, 10, 22, palette.recess); rect(room.rest.x - 1, room.rest.feet - 18, 2, 10, palette.gold); rect(room.rest.x - 3, room.rest.feet - 15, 6, 2, palette.gold); }
    if (!room.sealed) for (const d of room.doors) paintDoor(rect, { x: d.x - 12, y: d.feet - 40, w: 24, h: 40 });
    paintLanternReach(rect, game);
    paintStones(rect, game);
  }
  if (room.goal) paintGoal(rect, room.goal);
  if (room.returnGuide) paintReturnGuide(rect, room.returnGuide);
  if (room.target?.hp > 0) paintTarget(rect, room.target);
  paintPlayer();
  for (const a of room.actors ?? []) if (a.kind === "nehushtar") { drawNehushtarEffects(rect, a, game.tick, camera.y); drawBreaking(rect, a); }
  if (room.sky) paintSkyFront(rect, game, width, height);
  if (game.debug) {
    for (const tile of room.drawSolids) outline(rect, tile, palette.metal);
    outline(rect, player.b, palette.ice);
    if (room.target?.hp > 0) outline(rect, room.target.box, palette.gold);
  }
  if (room.sky) return skyLighting(game);
}
