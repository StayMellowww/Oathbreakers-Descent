// Narthex hub routes, replayed with the production controller and zero Relics, zero Soul and
// the Oathblade. Starts on the Ring deck and visits every door, NPC station and trial arch, then
// returns to the Ring. Rises beyond a base jump use wall jumps on the faces named in rooms.js.
import assert from "node:assert/strict";
import { MOVE, TileMap, stepBody, perTick } from "../src/engine/physics.js";
import { MAX_ROOM_ROWS, buildRoom } from "../src/game/rooms.js";
import { Practice } from "../src/game/practice.js";

export const HUB_ROOMS = ["ring", "west-walk", "east-walk", "choir-gallery", "undercroft", "door-hall"];
const DECEL = MOVE.runDecel / 3600;

// `soulFree`: Soul gained on the way (from fighting) does not fail a checkpoint.
export function hubDriver(game = new Practice(() => {}, "ring"), { soulFree = false, worn = 0 } = {}) {
  const checkpoints = [], replay = [], cameraYs = new Set(), doors = [];
  let wallJumps = 0;
  const p = () => game.player;
  function input(ticks, move = 0, edge = {}) {
    replay.push({ room: game.room.id, fromTick: game.tick + 1, ticks, move, firstTick: edge });
    for (let i = 0; i < ticks; i++) {
      const before = game.room.id;
      game.step({ move, ...(i === 0 ? edge : {}) });
      cameraYs.add(game.camera.y);
      if (p().b.kicked) wallJumps++;
      if (game.room.id !== before) doors.push({ tick: game.tick, from: before, to: game.room.id });
    }
  }
  function steer(x, air) {
    const { vx } = p().b, dx = x - p().x;
    const brake = vx * vx / (2 * DECEL * (air ? MOVE.airMult : 1));
    if (Math.abs(dx) < 0.75) return 0;
    return Math.sign(vx) === Math.sign(dx) && Math.abs(dx) <= brake ? 0 : Math.sign(dx);
  }
  function settle() { for (let i = 0; i < 200 && !(p().b.grounded && Math.abs(p().b.vx) < 1e-6); i++) input(1, 0); }
  function walk(x) {
    const room = game.room.id;
    for (let i = 0; i < 900; i++) {
      if (game.room.id !== room) return;
      const move = p().b.grounded ? steer(x, false) : 0;
      if (!move && p().b.grounded && Math.abs(p().b.vx) < 1e-6) return;
      input(1, move);
    }
    throw new Error(`walk(${x}) in ${room} did not settle at ${p().x},${p().feet}`);
  }
  function leap(x) {
    assert(p().b.grounded, `A route jump in ${game.room.id} must start on a surface (at ${p().x},${p().feet})`);
    input(1, steer(x, false), { jump: true });
    for (let i = 0; i < 160 && !p().b.grounded; i++) input(1, steer(x, true));
    walk(p().x);
  }
  // A tapped jump (released on the third tick, 18 px) for low steps under a shelf.
  function hop(edge, x) {
    walk(edge);
    input(1, steer(x, false), { jump: true });
    for (let i = 1; i < 160 && !p().b.grounded; i++) input(1, steer(x, true), i === 2 ? { release: true } : {});
    walk(p().x);
  }
  // Walk to the edge, then jump for x.
  function climb(edge, x) { walk(edge); leap(x); }
  // Walk toward x, dropping through each fall, until standing at feet.
  function descend(x, feet) {
    for (let i = 0; i < 16 && Math.abs(p().feet - feet) > 1e-6; i++) { walk(x); input(40); }
  }
  // Wall climb: stand against a face (side 1 = wall to the right), jump, then kick off the wall
  // at each slide until the body clears the lip at top, holding into the wall throughout. Above the
  // lip it stops kicking, so it lands on a ledge whose wall goes on.
  function wallClimb(side, top) {
    assert(p().b.grounded, "A wall climb starts on a surface");
    input(1, side, { jump: true });
    for (let i = 0; i < 600; i++) {
      const b = p().b;
      if (b.grounded && Math.abs(p().feet - top) < 1e-6) break;
      const touching = !b.grounded && game.room.map.wallAt(b, side);
      input(1, side, touching && b.vy > -0.5 && p().feet > top ? { jump: true } : {});
      if (b.grounded && p().feet > top + 1e-6) input(1, side, { jump: true });
    }
    settle();
  }
  function enter() { settle(); input(1, 0, { up: true }); input(2, 0); }
  // Up at the lift's cage: ride it to the other end and wait until the Vessel is free.
  function ride(to) {
    settle();
    const from = game.room.id;
    input(1, 0, { up: true });
    assert(game.ride, `Up at the cage in ${from} starts the ride`);
    for (let i = 0; i < 400 && game.ride; i++) input(1, 0);
    assert.equal(game.room.id, to, `The lift from ${from} arrives in ${to}`);
  }
  function through(dir) { for (let i = 0; i < 200 && !doors.length; i++) input(1, dir); }
  function mark(label, room, feet, x = null) {
    settle();
    assert.equal(game.room.id, room, `${label}: in ${game.room.id}`);
    assert(Math.abs(p().feet - feet) < 1e-6, `${label}: feet ${p().feet}, expected ${feet}`);
    if (x !== null) assert(Math.abs(p().x - x) <= 12, `${label}: x ${p().x}, expected ${x}`);
    assert.equal(p().wornCount, worn, label);
    if (!soulFree) assert.equal(p().soul, 0, label);
    checkpoints.push({ label, room, x: +p().x.toFixed(2), feet: p().feet, tick: game.tick });
  }
  function door(fn, to) {
    const count = doors.length;
    fn();
    for (let i = 0; i < 30 && doors.length === count; i++) input(1, 0);
    assert(doors.length > count, `Expected a door into ${to} from ${game.room.id} at ${p().x},${p().feet}`);
    assert.equal(game.room.id, to);
  }
  return { game, input, walk, leap, hop, climb, descend, wallClimb, enter, mark, door, ride, settle, checkpoints, replay, cameraYs, doors, get wallJumps() { return wallJumps; } };
}

export function hubRoute() {
  const d = hubDriver();
  const { walk, leap, hop, climb, descend, wallClimb, enter, mark, door, ride, input } = d;
  mark("Ring deck", "ring", 280);
  // Ring → West Walk through the terrace door.
  walk(128); wallClimb(-1, 224); mark("Ring terrace by wall jumps", "ring", 224);
  door(() => walk(10), "west-walk");
  mark("West Walk arrival", "west-walk", 224, 912);
  descend(600, 296); walk(600);
  mark("Cassian's forge station", "west-walk", 296, 600);
  // Maelis's ladder: up it, off the top, down it again from the landing, and off it with a jump halfway.
  const ladder = (dir, feet) => { for (let i = 0; i < 260 && !(d.game.player.b.grounded && Math.abs(d.game.player.feet - feet) < 1e-6 && i > 4); i++) input(1, 0, { [dir]: true }); };
  walk(318); ladder("up", 152); mark("Maelis's landing by the ladder", "west-walk", 152, 318);
  ladder("down", 296); mark("The hall floor by the ladder", "west-walk", 296, 318);
  for (let i = 0; i < 50; i++) input(1, 0, { up: true });
  assert(d.game.player.ladder, "Halfway up, the Vessel is on the ladder");
  const high = d.game.player.feet; input(30, 0); assert.equal(d.game.player.feet, high, "It holds still when nothing is pressed");
  input(1, 1, { jump: true }); assert(!d.game.player.ladder && d.game.player.b.vy < 0 && d.game.player.b.vx > 0, "Jump springs off it");
  for (let i = 0; i < 200 && !d.game.player.b.grounded; i++) input(1, 0);
  walk(300);
  wallClimb(-1, 152);
  mark("Pier top by wall jumps", "west-walk", 152);
  walk(96);
  mark("Maelis's confessional station", "west-walk", 152, 96);
  // Back down and the slab route up: floor → slab (48 px, kick off the pier) is optional, so
  // the return is the stair.
  walk(280); descend(330, 296);
  walk(312); leap(356); mark("Floating slab", "west-walk", 264);
  descend(700, 296);
  // Stairs walk like slopes: one-tile risers are climbed by walking, with no jump.
  walk(850); mark("West terrace by walking up the stair", "west-walk", 224);
  door(() => walk(950), "ring");
  mark("Ring from the West Walk", "ring", 224);
  // Ring → East Walk: down to the deck and up the east stair.
  descend(300, 280);
  walk(504); mark("Ring east stair, walked", "ring", 224);
  door(() => walk(630), "east-walk");
  mark("East Walk arrival", "east-walk", 224, 48);
  // Down the rubble stair to the bridge and Lust's arch, then up the faces by wall jumps.
  descend(300, 288); walk(476);
  mark("Lust's arch", "east-walk", 288, 476);
  walk(630); wallClimb(1, 232); mark("Mid ledge by wall jumps", "east-walk", 232);
  walk(696); wallClimb(1, 168); mark("Statue tier by wall jumps", "east-walk", 168);
  climb(826, 850); mark("Top step", "east-walk", 152);
  walk(920); mark("Greed's arch", "east-walk", 152, 920);
  // Optional loop west across the hanging slabs from the tier.
  descend(712, 168); walk(708);
  leap(640); mark("Hanging slab 160", "east-walk", 160);
  climb(580, 500); mark("Hanging platform 152", "east-walk", 152);
  descend(600, 288); walk(240);
  walk(116); mark("East entry terrace by walking up the rubble stair", "east-walk", 224);
  door(() => walk(10), "ring");
  mark("Ring from the East Walk", "ring", 224);
  // Ring → Choir Gallery through Vespera's stair on the upper west walk.
  descend(300, 280);
  walk(128); wallClimb(-1, 224); mark("Ring terrace again", "ring", 224);
  climb(112, 140); mark("Ring shelf 200", "ring", 200);
  leap(140); mark("Ring west walk 168", "ring", 168);
  climb(190, 200); mark("Ring shelf 144", "ring", 144);
  leap(200); mark("Ring upper west walk", "ring", 112);
  walk(140);
  door(enter, "choir-gallery");
  mark("Choir Gallery west door", "choir-gallery", 288, 36);
  walk(104); wallClimb(1, 160); mark("Pride's tier by wall jumps", "choir-gallery", 160);
  walk(160); mark("Pride's arch", "choir-gallery", 160, 160);
  // Stepping stones over the flooded basin: the stubs of the fallen spans' piers.
  climb(212, 260); mark("Pier stub A", "choir-gallery", 168);
  // A deliberate fall into the basin: one mask lost, back on the stub it left from.
  walk(262); input(14, 1); input(90, 0);
  assert.equal(d.game.player.hp, 2, "Drowning costs one mask");
  assert(d.game.lastDrown, "The fall into the basin drowns");
  // The return spot has ground 8 px either side (stub A spans 248-272), never the lip it fell from.
  assert(Math.abs(d.game.lastDrown.at.x - 260) <= 4, `Drowning returns to firm ground, got x ${d.game.lastDrown.at.x}`);
  mark("Drowned, back on pier stub A", "choir-gallery", 168);
  climb(274, 316); mark("Pier stub B", "choir-gallery", 144);
  climb(324, 384); mark("Bridge from the stones", "choir-gallery", 120);
  assert.equal(d.game.player.hp, 2, "Only the deliberate fall drowns");
  walk(480); mark("Vespera's perch station", "choir-gallery", 120, 480);
  climb(552, 584); mark("High slab", "choir-gallery", 88);
  descend(552, 120); mark("Back on the bridge", "choir-gallery", 120);
  climb(596, 644); mark("Pier stub C", "choir-gallery", 152);
  climb(652, 712); mark("Envy's tier", "choir-gallery", 184);
  walk(748); mark("Envy's arch", "choir-gallery", 184, 748);
  descend(860, 288); walk(872); mark("Roland's desk station", "choir-gallery", 288, 872);
  walk(924);
  door(enter, "ring");
  mark("Ring upper east loft", "ring", 112, 612);
  // Ring → Undercroft through the public stair on the deck.
  descend(164, 280); walk(164);
  door(enter, "undercroft");
  mark("Undercroft stair foot", "undercroft", 200, 36);
  descend(400, 288); walk(524); mark("Gluttony's arch", "undercroft", 288, 524); walk(400);
  walk(336); leap(336); mark("Water slab 256", "undercroft", 256);
  descend(560, 288);
  climb(570, 600); mark("Quay step", "undercroft", 256);
  climb(620, 650); mark("Quay", "undercroft", 232);
  walk(756); mark("Sloth's arch", "undercroft", 232, 756);
  // The Abyssal lift (4.2) runs from the start: down to the Great Door hall, across the bridge and up
  // the walked stair to the Door, which reads its locks, then back to the cage and up.
  walk(900); mark("Abyssal lift's cage", "undercroft", 232, 900);
  ride("door-hall"); mark("Door hall: out of the cage", "door-hall", 280, 84);
  walk(780); mark("Door hall: across the bridge", "door-hall", 280, 780);
  walk(1056); mark("The Great Door's dais, by walking up the stair", "door-hall", 240, 1056);
  input(1, 0, { up: true });
  assert.equal(d.game.talk?.id, "great-door", "Up at the Great Door reads it");
  input(1, 0, { command: "dash" }); input(2, 0);
  assert(!d.game.talk, "Dash leaves the Door's account");
  walk(84); mark("Door hall: back at the cage, down the stair and over the bridge", "door-hall", 280, 84);
  ride("undercroft"); mark("Undercroft: back from the Door", "undercroft", 232, 900);
  descend(250, 288);
  walk(100); mark("Undercroft stair top, walked", "undercroft", 200);
  walk(36);
  door(enter, "ring");
  mark("Ring deck from the Undercroft", "ring", 280, 164);
  input(10);
  assert(d.cameraYs.size === 1 && d.cameraYs.has(0), "The camera must never move vertically in the hub");
  assert.equal(d.game.player.hp, 2, "No Ward is lost in the hub but to the deliberate fall");
  return { checkpoints: d.checkpoints, doors: d.doors, wallJumps: d.wallJumps, replay: d.replay };
}

// Wall cling and wall jump numbers, tick by tick against a test wall.
export function wallJumpProfile() {
  const map = new TileMap(8);
  map.fill(0, 40, 60, 1);
  map.fill(20, 0, 1, 40);
  const body = { x: 152, y: 304, w: 8, h: 16, vx: 0, vy: 0, grounded: true, holding: false, coyote: 0, buffer: 0 };
  stepBody(body, map, { move: 1, jump: true });
  let slide = 0, slid = 0;
  for (let i = 0; i < 120 && slid < 12; i++) {
    stepBody(body, map, { move: 1 });
    if (body.sliding) { slide = Math.max(slide, body.vy); slid++; }
  }
  assert(Math.abs(slide - perTick(MOVE.wallSlide)) < 1e-9, `Wall slide caps at ${MOVE.wallSlide} px/s, got ${slide * 60}`);
  assert(map.wallAt(body, 1), "The sliding body stays on the wall");
  stepBody(body, map, { move: 1, jump: true });
  assert.equal(body.kicked, 1, "Jump on a wall kicks off it");
  assert(Math.abs(body.vx * 60 + MOVE.wallKick) < 1e-9, "The kick leaves at 140 px/s away from the wall");
  const vx = [];
  for (let i = 0; i < MOVE.wallLock; i++) { stepBody(body, map, { move: 1 }); vx.push(body.vx); }
  assert(vx.every(v => Math.abs(v * 60 + MOVE.wallKick) < 1e-9), "Steering stays locked for the kick");
  // A single face is climbable: count the kicks to scale a 240 px wall.
  const climb = { x: 152, y: 304, w: 8, h: 16, vx: 0, vy: 0, grounded: true, holding: false, coyote: 0, buffer: 0 };
  const tall = new TileMap(8);
  tall.fill(0, 40, 60, 1); tall.fill(20, 10, 3, 30); tall.fill(0, 0, 60, 1);
  let kicks = 0, ticks = 0;
  for (; ticks < 600 && !(climb.grounded && climb.y + climb.h <= 80 + 1e-6); ticks++) {
    const touching = !climb.grounded && tall.wallAt(climb, 1);
    const jump = ticks === 0 || (touching && climb.vy > -0.5);
    if (jump && ticks) kicks++;
    stepBody(climb, tall, { move: 1, jump });
  }
  assert(climb.grounded && Math.abs(climb.y + climb.h - 80) < 1e-6, "A 240 px face is climbable by wall jumps");
  return { slide: MOVE.wallSlide, kick: MOVE.wallKick, jump: MOVE.wallJump, lockTicks: MOVE.wallLock, climb240: { kicks, ticks } };
}

export function hubRooms() {
  return HUB_ROOMS.map(id => {
    const room = buildRoom(id);
    assert(room.height <= MAX_ROOM_ROWS * 8, `${id} exceeds one screen`);
    for (const d of room.doors) {
      const target = buildRoom(d.to);
      if (d.mode === "lift") assert(target.doors.find(t => t.id === d.door)?.ride === -d.ride, `${id}'s lift rides the other way from ${d.to}`);
      const back = target.doors.find(t => t.id === d.door);
      assert(back, `${id} door ${d.id} leads to a missing door ${d.to}#${d.door}`);
      assert.equal(back.to, id, `${d.to}#${d.door} must lead back to ${id}`);
    }
    for (const n of room.npcs) {
      for (let x = n.x - 20; x <= n.x + 20; x += 4) {
        assert(room.map.embedded({ x: x - 4, y: n.feet + 1, w: 8, h: 1 }), `${n.name}'s station needs floor at ${x}`);
        assert(!room.map.embedded({ x: x - 4, y: n.feet - 24, w: 8, h: 24 }), `${n.name}'s station needs headroom at ${x}`);
      }
    }
    return { id, cols: room.width / 8, rows: room.height / 8, doors: room.doors.length, npcs: room.npcs.map(n => n.id), arches: room.arches.map(a => a.id) };
  });
}
