import assert from "node:assert/strict";
import { mkdir, writeFile } from "node:fs/promises";
import { dirname, resolve } from "node:path";
import { parseArgs } from "node:util";
import { Camera } from "../src/engine/camera.js";
import { GameClock } from "../src/engine/clock.js";
import { Input } from "../src/engine/input.js";
import { TileMap, rect, LEGACY_SCALE } from "../src/engine/physics.js";
import { Practice } from "../src/game/practice.js";
import { TileMap as V1TileMap, rect as v1Rect } from "../../src/engine/physics.js";
import { newCampaign as v1State } from "../../src/engine/storage.js";
import { Player as V1Player } from "../../src/game/player.js";

const { values } = parseArgs({ options: { out: { type: "string" } } });
const close = (actual, expected, context) =>
  assert(Math.abs(actual - expected) < 1e-7, `${context}: expected ${expected}, got ${actual}`);

function tracePosition(game) {
  const { tick, player, camera, room } = game;
  return { tick, room: room.id, x: player.x, feet: player.feet, vy: player.b.vy,
    grounded: player.b.grounded, action: player.action?.kind ?? null, relics: player.wornCount,
    soul: player.soul, health: player.hp, camera: { x: camera.x, y: camera.y } };
}

function traverse() {
  const game = new Practice();
  const replay = [];
  const checkpoints = [];
  let deepestFall = null;

  function input(ticks, move = 0, edge = {}) {
    replay.push({ fromTick: game.tick + 1, ticks, move, firstTick: edge });
    for (let i = 0; i < ticks; i++) {
      game.step({ move, ...(i === 0 ? edge : {}) });
      const landing = game.lastLanding;
      if (landing && (!deepestFall || landing.distance > deepestFall.distance)) deepestFall = landing;
    }
  }

  function walk(x) {
    const dx = x - game.player.x;
    input(Math.round(Math.abs(dx) / 2), Math.sign(dx));
  }

  function leap(x, delay = 0) {
    assert(game.player.b.grounded, "A route jump must start on a surface");
    if (delay) input(delay, 0, { jump: true });
    const dx = x - game.player.x;
    const distance = Math.round(Math.abs(dx) / 2);
    if (distance > 0) input(distance, Math.sign(dx), delay ? {} : { jump: true });
    else if (!delay) input(1, 0, { jump: true });
    input(38);
  }

  function mark(label, room, feet) {
    const state = tracePosition(game);
    assert.equal(state.room, room, label);
    close(state.feet, feet, label);
    assert(state.grounded, label);
    assert.equal(state.relics, 0, label);
    assert.equal(state.health, 3, label);
    assert.equal(state.soul, 0, label);
    checkpoints.push({ label, ...state });
  }

  mark("Chamber spawn", "chamber", 312);
  input(274, 1);
  mark("Shaft portal arrival", "shaft", 312);
  walk(558);
  mark("Shaft catch floor", "shaft", 520);
  leap(600);
  mark("East lower shelf", "shaft", 472);
  leap(620);
  mark("East upper shelf", "shaft", 432);
  leap(658, 9);
  mark("East deck", "shaft", 392);
  walk(882);
  mark("East turnaround marker", "shaft", 392);
  assert.equal(game.camera.x, 320);

  walk(368);
  input(30);
  mark("West staircase foot", "shaft", 520);
  assert.equal(game.camera.y, 216);
  for (const [x, height] of [[368, 480], [330, 432], [318, 384], [276, 344], [232, 312]]) {
    leap(x, height === 312 ? 8 : 0);
    mark(`West return y${height}`, "shaft", height);
  }
  input(110, -1);
  mark("Chamber portal return", "chamber", 312);
  assert.equal(game.camera.x, 0);
  assert.equal(game.camera.y, 0);
  assert(deepestFall.distance >= 100 && deepestFall.shake > 0, "Long falls should rattle the camera");
  return { replay, checkpoints, deepestFall };
}

function pogo() {
  const game = new Practice();
  const replay = [];
  const input = (ticks, move, edge = {}) => {
    replay.push({ fromTick: game.tick + 1, ticks, move, firstTick: edge });
    for (let i = 0; i < ticks; i++) game.step({ move, ...(i === 0 ? edge : {}) });
  };
  input(125, 1);
  input(21, 0, { jump: true });
  input(8, 0, { down: true, command: "attack" });
  assert.equal(game.player.action?.kind, "recoil");
  const contact = tracePosition(game);
  close(contact.feet, 288, "Static anchor contact");
  input(3, 0);
  input(10, 1);
  input(16, 0);
  const ledge = tracePosition(game);
  close(ledge.feet, 232, "Pogo ledge");
  assert(ledge.grounded);
  assert.equal(ledge.relics, 0);
  return { replay, contact, ledge };
}

function fixedInputs() {
  const game = new Practice();
  const previous = v1State();
  previous.gates = [...game.player.state.gates];
  previous.hp = 3;
  previous.soul = 0;
  const v1 = new V1Player(previous, () => {}, () => {});
  const legacyRoom = { map: new V1TileMap(), anchors: [] };
  legacyRoom.map.fill(0, 27, 120, 4);
  v1.place(game.player.x / LEGACY_SCALE, 216);
  const moves = [];
  let apex = 312;
  for (let i = 0; i < 85; i++) {
    const actions = { move: i < 8 ? 0 : i < 19 ? 1 : i < 31 ? -1 : i < 67 ? 1 : 0,
      jump: i === 8 || i === 43, release: i === 48, command: i === 67 ? "dash" : undefined };
    const fromX = game.player.x;
    v1.step(actions, legacyRoom);
    game.step(actions);
    const current = tracePosition(game);
    close(current.x, v1.x * LEGACY_SCALE, `V1 scaled X at input ${i}`);
    close(current.feet - 312, (v1.feet - 216) * LEGACY_SCALE, `V1 scaled Y at input ${i}`);
    assert.equal(current.grounded, v1.b.grounded);
    assert.equal(current.action, v1.action?.kind ?? null);
    if (i === 19) close(current.x - fromX, -2, "Air reversal");
    apex = Math.min(apex, current.feet);
    moves.push({ input: actions, v1: { x: v1.x, feet: v1.feet }, v2: current });
  }
  close(312 - apex, 64, "Uncut jump height");
  const earlyRelease = 312 - Math.min(...moves.slice(43, 67).map(item => item.v2.feet));
  assert(earlyRelease > 30 && earlyRelease < 48, "Early release must shorten the jump");
  return { moves, fullJumpHeight: 312 - apex, releasedJumpHeight: earlyRelease };
}

function coyoteAndBuffer() {
  function atEdge() {
    const game = new Practice();
    game.enter("shaft");
    game.player.place(258, 312);
    for (let i = 0; i < 4; i++) game.step({ move: 1 });
    assert(!game.player.b.grounded);
    return game;
  }
  const coyote = atEdge();
  coyote.step({ move: 1, jump: true });
  assert(coyote.player.b.vy < 0, "Coyote jump should launch after walking off");
  const late = atEdge();
  for (let i = 0; i < 7; i++) late.step({ move: 1 });
  late.step({ move: 1, jump: true });
  assert(late.player.b.vy > 0, "Expired coyote jump should fall");

  const buffer = new Practice();
  buffer.player.place(150, 294);
  buffer.player.b.grounded = false;
  buffer.player.b.vy = 4;
  buffer.step({ move: 0, jump: true });
  assert(buffer.player.b.vy > 0, "Air press must buffer with zero Relics");
  let launched = false;
  for (let i = 0; i < 9; i++) {
    buffer.step({ move: 0 });
    if (buffer.player.b.vy < 0) launched = true;
  }
  assert(launched, "Buffered input must launch after landing");
  return { coyoteMs: 100, bufferMs: 120, coyoteLaunch: true, expiredCoyoteRejected: true, bufferedLaunch: true };
}

function cornerCorrection() {
  const fixtures = [
    { label: "Right-first tie", w: 2, solid: [0.5, 0, 1, 10], correction: 2 },
    { label: "Maximum right shift", w: 10, solid: [-20, 0, 24, 10], correction: 4 },
    { label: "Maximum left shift", w: 10, solid: [6, 0, 24, 10], correction: -4 },
    { label: "Over limit", w: 10, solid: [-20, 0, 24.25, 10], correction: 0, ceiling: true },
    { label: "Gate blocks right shift", w: 2, solid: [0.5, 0, 1, 10], gate: [2.25, 10, 2, 4], correction: -2 },
    { label: "Flat ceiling", w: 10, solid: [-40, 0, 90, 10], correction: 0, ceiling: true },
  ];
  return fixtures.map(fixture => {
    const legacy = new V1TileMap();
    const map = new TileMap();
    const raw = [fixture.solid, ...(fixture.gate ? [fixture.gate] : [])];
    legacy.solids = raw.map(dimensions => v1Rect(...dimensions));
    map.solids = [rect(...fixture.solid.map(value => value * LEGACY_SCALE))];
    if (fixture.gate) map.movingSolids = [rect(...fixture.gate.map(value => value * LEGACY_SCALE))];
    const a = { x: 0, y: 10, w: fixture.w, h: 4 };
    const b = Object.fromEntries(Object.entries(a).map(([key, value]) => [key, value * LEGACY_SCALE]));
    const before = legacy.move(a, 0, -6);
    const after = map.move(b, 0, -6 * LEGACY_SCALE);
    assert.deepEqual(after, before, fixture.label);
    assert.equal(after.ceiling, fixture.ceiling ?? false);
    close(b.x, fixture.correction * LEGACY_SCALE, fixture.label);
    close(b.y, a.y * LEGACY_SCALE, fixture.label);
    return { fixture: fixture.label, v1Shift: a.x, v2Shift: b.x, ceiling: after.ceiling };
  });
}

function clockAndFeedback() {
  for (const hz of [60, 120, 144]) {
    const clock = new GameClock();
    let ticks = 0;
    for (let i = 0; i <= hz; i++) clock.advance(i * 1000 / hz, () => { ticks++; });
    assert.equal(ticks, 60, `60 ticks at ${hz} Hz`);
  }
  const game = new Practice();
  game.player.place(482, 312);
  game.step({ move: 0, command: "attack" });
  const stops = [];
  for (let i = 0; i < 40; i++) {
    const stop = game.step({ move: 0 });
    if (stop) stops.push(stop);
  }
  assert.deepEqual(stops, [45, 85], "Oathblade hit and practice target counter");
  for (const stop of stops) {
    let ticks = 0;
    const clock = new GameClock();
    const tick = () => ++ticks === 1 ? stop : 0;
    clock.advance(0, tick);
    clock.advance(1000 / 60, tick);
    clock.advance(1000 / 60 + stop / 2, tick);
    clock.advance(1000 / 60 + stop - 1, tick);
    assert.equal(ticks, 1, `No simulation during ${stop} ms impact`);
    clock.advance(2000 / 60 + stop + 1e-6, tick);
    assert.equal(ticks, 2, `Resume after ${stop} ms impact`);
  }
  const clock = new GameClock();
  let ticks = 0;
  const tick = () => ++ticks === 1 ? 45 : 0;
  clock.advance(0, tick);
  clock.advance(1000 / 60, tick);
  clock.pause();
  clock.advance(5000, tick);
  clock.advance(5044, tick);
  assert.equal(ticks, 1, "Hidden time must preserve the pending hit-stop");
  clock.advance(5062, tick);
  assert.equal(ticks, 2);
  const camera = new Camera();
  assert.equal(camera.land(15), 0);
  assert(camera.land(140) > 0);
  camera.animate(0, true);
  assert.deepEqual([camera.shakeX, camera.shakeY], [0, 0]);
  return { refreshHz: [60, 120, 144], ticksPerSecond: 60, hitStopMs: stops };
}

function gamepad() {
  let current = [];
  const input = new Input(() => current);
  const game = new Practice();
  const buttons = Array.from({ length: 17 }, () => ({ pressed: false, value: 0 }));
  const pad = { index: 0, connected: true, mapping: "standard", id: "Xbox", axes: [0, 0], buttons };
  const poll = tick => {
    for (const event of input.poll(tick)) input.queuePad(event);
    game.step(input.sample());
  };
  const start = game.player.x;
  current = [pad];
  pad.axes = [0.1, 0];
  poll(0);
  close(game.player.x, start, "Stick dead zone");
  buttons[0].pressed = buttons[15].pressed = true;
  poll(8);
  close(game.player.x, start + 2, "D-pad movement");
  assert(game.player.b.vy < 0);
  assert.equal(input.device, "xbox");
  buttons[0].pressed = false;
  poll(16);
  assert(game.player.b.vy > -5, "Pad release should cut the jump");
  const before = game.player.x;
  current = [];
  poll(24);
  close(game.player.x, before, "Disconnect neutralizes movement");
  assert.equal(input.device, "keyboard");
  return { standardMapping: true, deadZone: true, jumpRelease: true, disconnect: true };
}

const result = {
  route: traverse(), pogo: pogo(), scaledComparison: fixedInputs(),
  movementWindows: coyoteAndBuffer(), corners: cornerCorrection(),
  clock: clockAndFeedback(), gamepad: gamepad(),
};
if (values.out) {
  const path = resolve(values.out);
  await mkdir(dirname(path), { recursive: true });
  await writeFile(path, JSON.stringify(result, null, 2) + "\n");
}
console.log(`Verified ${result.route.checkpoints.length} traversal checkpoints, pogo ledge, ${result.scaledComparison.moves.length} V1/V2 input ticks, ${result.corners.length} corner cases, controller input and impact timing.`);
