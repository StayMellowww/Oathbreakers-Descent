import assert from "node:assert/strict";
import { existsSync } from "node:fs";
import { mkdir, writeFile } from "node:fs/promises";
import { dirname, resolve } from "node:path";
import { parseArgs } from "node:util";
import { availableParallelism } from "node:os";
import { Worker, isMainThread, parentPort } from "node:worker_threads";
import { releaseChecks } from "./release-routes.mjs";
import { Camera, SHAKE_FALL_START } from "../src/engine/camera.js";
import { MAX_ROOM_ROWS, buildRoom } from "../src/game/rooms.js";
import { GameClock } from "../src/engine/clock.js";
import { Input } from "../src/engine/input.js";
import { JUMP_RISE, TileMap, rect, MOVE, perTick } from "../src/engine/physics.js";
import { DOOR_FADE_IN, DOOR_FADE_OUT, EDGE_VEIL, Practice } from "../src/game/practice.js";
import { ANVIL_REACH, BEDS, CathedralAudio, HUB_FIRST_GAP, HUB_GAP, HUB_LAYERS, MUSIC_TITLE, SAMPLES } from "../src/engine/audio.js";
import { HAMMER_CYCLE, HAMMER_IMPACT, WRITE_CYCLE } from "../src/game/npc-rig.js";
import { POSES, VESSEL_PALETTE, VesselRig, drawVessel, vesselFittings, vesselPose } from "../src/game/vessel-rig.js";
import { paintGreybox } from "../src/game/greybox-art.js";
import { hubRooms, hubRoute, wallJumpProfile } from "./hub-routes.mjs";
import { WRATH_ROOMS, wrathRooms, wrathRoute, wrathTeachers } from "./wrath-routes.mjs";
import { SPIRE_ROOMS, spireEnemies, spireRooms, spireRoute, spireMachines } from "./spire-routes.mjs";
import { malakorChecks } from "./malakor-routes.mjs";
import { aureliaChecks } from "./aurelia-routes.mjs";
import { altarChecks } from "./altar-routes.mjs";
import { prideChecks } from "./pride-routes.mjs";
import { forgeChecks } from "./forge-routes.mjs";
import { cueChecks } from "./cue-routes.mjs";
import { spireCueChecks } from "./spire-cue-routes.mjs";
import { vaultCueChecks } from "./vault-cue-routes.mjs";
import { cloisterCueChecks } from "./cloister-cue-routes.mjs";
import { gardensCueChecks } from "./gardens-cue-routes.mjs";
import { sanctumCueChecks } from "./sanctum-cue-routes.mjs";
import { mawCueChecks } from "./maw-cue-routes.mjs";
import { finaleCueChecks } from "./finale-cue-routes.mjs";
import { spireCampaign, spireRespawn } from "./spire-campaign.mjs";
import { vaultRespawn } from "./vault-campaign.mjs";
import { beyondChecks, beyondRoute } from "./beyond-routes.mjs";
import { ascentChecks, ascentRoute, climbRoute } from "./ascent-routes.mjs";
import { BEYOND_ROOMS } from "../src/game/rooms.js";
import { MAW_ROOMS, mawCistern, mawEnemies, mawLatch, mawRooms, mawRoute } from "./maw-routes.mjs";
import { SANCTUM_ROOMS, sanctumEnemies, sanctumRooms, sanctumRoute } from "./sanctum-routes.mjs";
import { GARDENS_ROOMS, gardensEnemies, gardensLatch, gardensMirrors, gardensRooms, gardensRoute } from "./gardens-routes.mjs";
import { cloisterRespawn } from "./cloister-campaign.mjs";
import { gardensRespawn } from "./gardens-campaign.mjs";
import { sanctumRespawn } from "./sanctum-campaign.mjs";
import { parryChecks } from "./parry-routes.mjs";
import { mawCampaign, mawRespawn } from "./maw-campaign.mjs";
import { VAULT_ROOMS, vaultEnemies, vaultLatch, vaultMachines, vaultRooms, vaultRoute } from "./vault-routes.mjs";
import { CLOISTER_ROOMS, cloisterEnemies, cloisterLatch, cloisterMachines, cloisterRooms, cloisterRoute } from "./cloister-routes.mjs";
import { midasChecks, midasPace } from "./midas-routes.mjs";
import { obediahChecks, obediahPace } from "./obediah-routes.mjs";
import { syrinxChecks, syrinxPace } from "./syrinx-routes.mjs";
import { ignisChecks, ignisPace } from "./ignis-routes.mjs";
import { heightsChecks, heightsFights, heightsPace, heightsPaceChecks, heightsSpotChecks } from "./nehushtar-heights-routes.mjs";
import { nehushtarChecks, nehushtarFights, nehushtarPace, nehushtarPaceChecks, nehushtarSpotChecks, tearingChecks } from "./nehushtar-routes.mjs";
import { vesperaChecks, vesperaFights, vesperaPace, vesperaPaceChecks, vesperaSpotChecks } from "./vespera-routes.mjs";
import { oathChecks, oathRun } from "./oath-routes.mjs";
import { endingChecks } from "./ending-routes.mjs";
import { voragChecks, voragFights, voragPaceChecks, voragPace } from "./vorag-routes.mjs";
import { greedChecks } from "./greed-routes.mjs";
import { slothChecks } from "./sloth-routes.mjs";
import { envyChecks } from "./envy-routes.mjs";
import { lustChecks } from "./lust-routes.mjs";
import { careless as greatswordCareless, gluttonyChecks, run as gluttonyRun } from "./gluttony-routes.mjs";
import { extentChecks } from "./malakor-extent.mjs";
import { campaignRoute } from "./campaign-routes.mjs";
import { doorChecks, liftChecks, oldSaveChecks, openingChecks } from "./door-routes.mjs";
import { ASK, CONFESSIONS, FINAL_WARNING, NAMES, ROLAND_CONFESSION_RESPONSES } from "../src/game/narrative.js";
import { FADE_MS, PROLOGUE, Prologue, TITLE_OPTIONS } from "../src/game/prologue.js";
import { menuRow, TITLE_W } from "../src/game/title-art.js";
import { pogoChecks } from "./pogo-routes.mjs";
import { ICONS, icon, soulGlass, wards } from "../src/game/ui-art.js";
import { Inventory, KEEPERS, PLACES, TABS, board, entries, owned, stats, toward } from "../src/game/inventory.js";
import { FIGURES, drawNpc } from "../src/game/npc-rig.js";
import { conversation, speakerX } from "../src/game/npcs.js";
import { PREVIOUS_KEY, SAVE_KEY, START_ROOM, Saves, memoryStore, newCampaign, validate } from "../src/engine/storage.js";
import { caps } from "../src/game/progression.js";
import { DEATH_TICKS, KINDS, actorKey, spawnActors } from "../src/game/actors.js";
import { played } from "./seeded.mjs";
import { carelessWeapon, focusWait } from "./balance.mjs";
import { WEAPONS } from "../src/game/armory.js";

const { values } = parseArgs({ args: isMainThread ? undefined : [], options: { out: { type: "string" }, serial: { type: "boolean" }, times: { type: "boolean" } } });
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
  const landings = [];
  const cameraYs = new Set();

  function input(ticks, move = 0, edge = {}) {
    replay.push({ fromTick: game.tick + 1, ticks, move, firstTick: edge });
    for (let i = 0; i < ticks; i++) {
      game.step({ move, ...(i === 0 ? edge : {}) });
      cameraYs.add(game.camera.y);
      const landing = game.lastLanding;
      if (landing && landing.tick === game.tick) landings.push(landing);
      if (landing && (!deepestFall || landing.distance > deepestFall.distance)) deepestFall = landing;
    }
  }

  // Closed-loop steering: hold toward x, and let go once the run deceleration would stop on it.
  const DECEL = MOVE.runDecel / 3600;
  function steer(x, air) {
    const { vx } = game.player.b, dx = x - game.player.x;
    const brake = vx * vx / (2 * DECEL * (air ? MOVE.airMult : 1));
    if (Math.abs(dx) < 0.75) return 0;
    return Math.sign(vx) === Math.sign(dx) && Math.abs(dx) <= brake ? 0 : Math.sign(dx);
  }
  function walk(x) {
    for (let i = 0; i < 600; i++) {
      const move = game.player.b.grounded ? steer(x, false) : 0;
      if (!move && game.player.b.grounded && Math.abs(game.player.b.vx) < 1e-6) return;
      input(1, move);
    }
    throw new Error(`walk(${x}) did not settle`);
  }
  // Walk toward x, dropping through each fall, until the body stands at the given feet.
  function descend(x, feet) {
    for (let i = 0; i < 12 && Math.abs(game.player.feet - feet) > 1e-6; i++) { walk(x); input(60); }
  }

  function leap(x) {
    assert(game.player.b.grounded, "A route jump must start on a surface");
    input(1, steer(x, false), { jump: true });
    for (let i = 0; i < 160 && !game.player.b.grounded; i++) input(1, steer(x, true));
    walk(game.player.x);
  }
  function climb(edge, x) { walk(edge); leap(x); }

  function assertStill(label) {
    const x = game.camera.x;
    input(20, 1);
    input(20, -1);
    assert.equal(game.camera.x, x, `${label} is one screen wide and keeps the camera still`);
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
  for (let i = 0; i < 400 && game.room.id === "chamber"; i++) input(1, 1);
  input(12);
  mark("Shaft head portal arrival", "shaft", 312);
  assertStill("Shaft head");
  walk(300);
  input(20);
  mark("Pit shelf", "shaft", 344);
  walk(340);
  input(90);
  mark("Shaft floor catch", "shaft-floor", 328);
  walk(558);
  leap(560);
  mark("East step y296", "shaft-floor", 296);
  leap(620);
  mark("East step y264", "shaft-floor", 264);
  climb(590, 570);
  mark("East step y232", "shaft-floor", 232);
  climb(604, 660);
  mark("East deck", "shaft-floor", 200);
  walk(882);
  mark("East turnaround marker", "shaft-floor", 200);
  assert.equal(game.camera.x, 320);

  descend(232, 328);
  mark("Floor return", "shaft-floor", 328);
  walk(232);
  mark("West stair foot", "shaft-floor", 328);
  // The stair zig-zags across the column at x 144, then rises straight up under the ceiling gap.
  // Its last step stays 24 px below the seam so a jump that pokes into the head room falls back onto it.
  for (const [edge, x, height] of [[200, 184, 296], [148, 138, 264], [140, 152, 232], [148, 138, 200], [140, 152, 168],
    [148, 138, 136], [140, 152, 104], [210, 210, 72], [240, 240, 40], [268, 268, 24]]) {
    climb(edge, x);
    mark(`West stair y${height}`, "shaft-floor", height);
  }
  climb(290, 290);
  mark("Climb into head pit shelf", "shaft", 344);
  climb(262, 236);
  mark("Head ledge return", "shaft", 312);
  for (let i = 0; i < 400 && game.room.id === "shaft"; i++) input(1, -1);
  input(12);
  mark("Chamber portal return", "chamber", 312);
  assert.equal(game.camera.x, 0);
  assert.equal(game.camera.y, 0);
  assert(deepestFall.distance >= 320 && deepestFall.shake > 0, "The largest drop must still rattle the camera");
  for (const landing of landings) {
    if (landing.distance <= SHAKE_FALL_START) assert.equal(landing.shake, 0, `No shake for a ${landing.distance} px fall`);
  }
  assert(cameraYs.size === 1 && cameraYs.has(0), "The camera must never move vertically");
  return { replay, checkpoints, deepestFall, landings: landings.map(({ distance, shake }) => ({ distance, shake })) };
}

function pogo() {
  const game = new Practice();
  const replay = [];
  const input = (ticks, move, edge = {}) => {
    replay.push({ fromTick: game.tick + 1, ticks, move, firstTick: edge });
    for (let i = 0; i < ticks; i++) game.step({ move, ...(i === 0 ? edge : {}) });
  };
  // The anchor sits over the chamber floor; the shelf beyond it is 48 px up, out of jump reach.
  while (game.player.x < 316) input(1, 1);
  input(20, 0);
  input(1, 0, { jump: true });
  input(16, 0);
  input(1, 0, { down: true, command: "attack" });
  for (let i = 0; i < 40 && game.player.action?.kind !== "recoil"; i++) input(1, 0, { down: true });
  assert.equal(game.player.action?.kind, "recoil");
  const contact = tracePosition(game);
  close(contact.feet, 288, "Static anchor contact");
  for (let i = 0; i < 60 && !(game.player.b.grounded && game.player.b.vy === 0 && i > 2); i++) input(1, game.player.x < 380 ? 1 : 0);
  input(20, 0);
  const ledge = tracePosition(game);
  close(ledge.feet, 264, "Pogo ledge");
  assert(ledge.grounded);
  assert.equal(ledge.relics, 0);
  return { replay, contact, ledge };
}

// The measured Emberwick movement profile (docs/reference/emberwick.md), tick by tick.
function profile() {
  const fresh = () => { const g = new Practice(); g.player.place(200, 312); return g; };
  const vx = [];
  let game = fresh();
  for (let i = 0; i < 8; i++) { game.step({ move: 1 }); vx.push(game.player.b.vx); }
  assert.deepEqual(vx.map(v => +(v * 60).toFixed(3)), [20, 40, 60, 80, 100, 120, 120, 120], "Run ramps to 120 px/s on the 6th tick");
  const stop = [];
  for (let i = 0; i < 7; i++) { game.step({ move: 0 }); stop.push(Math.round(game.player.b.vx * 60)); }
  assert.deepEqual(stop, [97, 73, 50, 27, 3, 0, 0], "Release decays 120 to 0 in 6 ticks");
  const skid = [];
  for (let i = 0; i < 8; i++) game.step({ move: 1 });
  for (let i = 0; i < 6; i++) { game.step({ move: -1 }); skid.push(Math.round(game.player.b.vx * 60)); }
  assert.deepEqual(skid, [90, 60, 30, 0, -20, -40], "Reversal brakes at 1800 px/s², then ramps");
  const jump = release => {
    const g = fresh();
    let apex = 312, ticks = 0;
    g.step({ move: 0, jump: true });
    for (let i = 1; i < 90 && !g.player.b.grounded; i++) {
      apex = Math.min(apex, g.player.feet); ticks = i;
      g.step({ move: 0, release: i === release });
    }
    return { rise: 312 - apex, air: ticks + 1 };
  };
  const full = jump(-1), tap = jump(3);
  assert(Math.abs(full.rise - 43) <= 1 && Math.abs(full.air - 41) <= 1, `Full jump ${full.rise} px over ${full.air} ticks; measured 43 px over 41`);
  assert(Math.abs(tap.rise - 18) <= 1.5 && Math.abs(tap.air - 21) <= 1, `Tapped jump ${tap.rise} px over ${tap.air} ticks; measured 18 px over 21`);
  game = fresh();
  game.step({ move: 1, command: "dash" });
  const dash = [];
  for (let i = 0; i < 18; i++) { dash.push(+game.player.x.toFixed(2)); game.step({ move: 1 }); }
  const freeze = dash.slice(0, 3).every(x => x === dash[0]);
  assert(freeze, `Dash must hold still for its freeze ticks: ${dash}`);
  close(dash[14] - dash[2], 56, "Dash covers 56 px in 12 ticks");
  // Air dash with zero Relics: once per airtime, level, refreshed on landing.
  game = fresh();
  assert.equal(game.player.wornCount, 0);
  game.step({ move: 0, jump: true });
  for (let i = 0; i < 8; i++) game.step({ move: 0 });
  game.step({ move: 1, command: "dash" });
  assert.equal(game.player.action?.kind, "dash", "A zero-Relic Vessel dashes in the air");
  const airFeet = game.player.feet;
  for (let i = 0; i < 14; i++) game.step({ move: 1 });
  close(game.player.feet, airFeet, "The air dash stays level");
  for (let i = 0; i < 30 && game.player.action; i++) game.step({ move: 0 });
  game.step({ move: 1, command: "dash" });
  assert.notEqual(game.player.action?.kind, "dash", "Only one air dash per airtime");
  return { run: vx, stop, skid, full, tap, dash: dash[14] - dash[2], airDash: true };
}

function coyoteAndBuffer() {
  function atEdge() {
    const game = new Practice();
    game.enter("shaft");
    game.player.place(322, 344);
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
  return { coyoteMs: MOVE.coyoteMs, bufferMs: MOVE.bufferMs, coyoteLaunch: true, expiredCoyoteRejected: true, bufferedLaunch: true };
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
    const map = new TileMap();
    map.solids = [rect(...fixture.solid)];
    if (fixture.gate) map.movingSolids = [rect(...fixture.gate)];
    const body = { x: 0, y: 10, w: fixture.w, h: 4 };
    const after = map.move(body, 0, -6);
    assert.equal(after.ceiling, fixture.ceiling ?? false, fixture.label);
    close(body.x, fixture.correction, fixture.label);
    close(body.y, fixture.ceiling ? 10 : 4, fixture.label);
    return { fixture: fixture.label, shift: body.x, ceiling: after.ceiling };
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
  assert.equal(camera.land(JUMP_RISE), 0, "A standing full jump landing does not shake");
  assert.equal(camera.land(SHAKE_FALL_START), 0, "Shake starts only past a standing full jump");
  assert(camera.land(JUMP_RISE + 4) >= 1, "Any deeper fall shakes visibly");
  assert(camera.land(64) < camera.land(140) && camera.land(140) < camera.land(240), "Deeper falls shake harder");
  assert.equal(camera.land(400), 7, "The shake is capped");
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
  close(game.player.x, start + perTick(MOVE.runAccel) / 60, "D-pad movement");
  assert(game.player.b.vy < 0);
  assert.equal(input.device, "xbox");
  buttons[0].pressed = false;
  poll(16);
  assert(game.player.b.vy > -perTick(MOVE.jumpSpeed) * MOVE.jumpCut, "Pad release should cut the jump");
  const before = Math.abs(game.player.b.vx);
  current = [];
  poll(24);
  assert(Math.abs(game.player.b.vx) < before, "Disconnect neutralizes the stick, so the body decelerates");
  assert.equal(input.device, "keyboard");
  return { standardMapping: true, deadZone: true, jumpRelease: true, disconnect: true };
}

function roomHeights() {
  return ["chamber", "shaft", "shaft-floor"].map(id => {
    const room = buildRoom(id);
    assert(room.height <= MAX_ROOM_ROWS * 8, `${id} exceeds one screen`);
    return { id, rows: room.height / 8, cols: room.width / 8 };
  });
}

// Reliquary Ring: one fixed screen, every standing surface reachable by a 32 px rise from one
// below it, and the art returns a bounded lighting record. The Ring itself is on the Great Door now,
// so the crossing casts no socket lights whatever the Relics.
function ringCrossing() {
  const room = buildRoom("ring");
  assert.equal(room.width, 640, "The Ring crossing is one fixed screen wide");
  assert(room.height <= MAX_ROOM_ROWS * 8, "The Ring crossing exceeds one screen");
  const solid = (x, y) => room.map.solid?.(x, y) ?? room.drawSolids.some(t => x >= t.x && x < t.x + t.w && y >= t.y && y < t.y + t.h);
  const tops = [];
  for (const t of room.drawSolids) {
    for (let x = t.x; x < t.x + t.w; x += 8) if (!solid(x + 4, t.y - 4)) tops.push({ x, y: t.y, w: 8 });
  }
  for (const shelf of room.map.shelves) tops.push({ x: shelf.x, y: shelf.y, w: shelf.w });
  // Merge touching tops at one height into continuous surfaces.
  tops.sort((a, b) => a.y - b.y || a.x - b.x);
  for (let i = tops.length - 1; i > 0; i--) {
    const [a, b] = [tops[i - 1], tops[i]];
    if (a.y === b.y && a.x + a.w >= b.x) { a.w = Math.max(a.w, b.x + b.w - a.x); tops.splice(i, 1); }
  }
  const deck = Math.max(...tops.map(t => t.y));
  const surfaces = tops.filter(t => t.y < deck && t.x > 8 && t.x < 624);
  for (const s of surfaces) {
    const below = tops.some(t => t.y > s.y && t.y - s.y <= 32 && t.x <= s.x + s.w + 24 && t.x + t.w >= s.x - 24);
    assert(below, `Surface at ${s.x},${s.y} has no standing place within a 32 px rise`);
  }
  const game = new Practice(() => {}, "ring");
  const paint = () => {
    const depths = [];
    let rects = 0;
    const batch = { layer() {}, rect(x, y, w, h, c, m) { rects++; if (m?.z !== undefined) depths.push(m.z); } };
    const lighting = paintGreybox(batch, game, 640, 360);
    assert(depths.every(z => z >= 0 && z <= 1), "Material depth outside 0..1");
    return { lighting, rects };
  };
  const zero = paint();
  assert(zero.lighting && zero.lighting.lights.length <= 32, "The Ring must return at most 32 lights");
  game.player.state.gates = [];
  const full = paint();
  assert.equal(zero.lighting.lights.length, full.lighting.lights.length,
    "No socket lights in the crossing: the Ring is on the Great Door; the Vessel's own light in both states");
  const own = l => l.lights.find(light => light.personal);
  assert(own(zero.lighting) && own(full.lighting).radius > own(zero.lighting).radius, "The Lantern enlarges the Vessel's always-on light");
  return { rows: room.height / 8, surfaces: surfaces.length, lights: { zero: zero.lighting.lights.length, full: full.lighting.lights.length }, rects: full.rects };
}

// Each hub room paints at both camera clamps with at most 32 lights, in-range depths, and a
// personal Lantern light only while the Lantern is worn.
function hubArt(ids = ["west-walk", "east-walk", "choir-gallery", "undercroft", "door-hall"]) {
  return ids.map(id => {
    const game = new Practice(() => {}, id);
    const counts = [];
    for (const x of [16, game.room.width - 16]) {
      game.player.place(x, game.player.feet);
      game.camera.reset(game.room, game.player);
      for (const worn of [false, true]) {
        game.player.state.gates = worn ? [] : ["censer", "wings", "chalice", "aegis", "crown", "veil", "lantern"];
        let rects = 0;
        const batch = { layer() {}, rect(x, y, w, h, c, m) { rects++; if (m?.z !== undefined) assert(m.z >= 0 && m.z <= 1, `${id}: depth ${m.z}`); } };
        const lighting = paintGreybox(batch, game, 640, 360);
        assert(lighting && lighting.lights.length <= 32, `${id}: at most 32 lights`);
        const own = lighting.lights.filter(l => l.personal);
        assert.equal(own.length, 1, `${id}: the Vessel always carries one light`);
        assert.equal(own[0].radius > 60, worn, `${id}: the Lantern enlarges it only while worn`);
        counts.push({ cameraX: game.camera.x, worn, rects, lights: lighting.lights.length });
      }
    }
    return { id, counts };
  });
}

// Every pose composes; fittings vanish with their Relic; a pose never changes within one tick.
function vesselRig() {
  const colours = (pose, fit) => {
    const seen = new Set(), bounds = { top: 0, bottom: -99 };
    drawVessel((x, y, w, h, c) => { seen.add(c); bounds.top = Math.min(bounds.top, y); bounds.bottom = Math.max(bounds.bottom, y); }, 0, 0, 1, pose, fit);
    return { seen, bounds };
  };
  const full = { wings: true, aegis: true, lantern: true }, none = { wings: false, aegis: false, lantern: false };
  for (const id of Object.keys(POSES)) {
    const pose = { id };
    const lit = colours(pose, full), bare = colours(pose, none);
    assert(lit.seen.has(VESSEL_PALETTE.E) === !POSES[id].back && lit.seen.has(VESSEL_PALETTE.x), `${id}: an eye unless seen from behind, and the halo`);
    assert(!bare.seen.has(VESSEL_PALETTE.x) && bare.seen.has(VESSEL_PALETTE.z), `${id}: stripped halo must replace the full halo`);
    if (POSES[id].ground) assert(lit.bounds.bottom === -1, `${id}: feet must rest on the floor line`);
  }
  const game = new Practice();
  game.player.state.gates = [];
  const phases = new Set();
  const rig = new VesselRig();
  let cells = 0, lagged = false;
  rig.sync(game.player, game.tick); // settle on the idle pose first
  for (let i = 0; i < 40; i++) {
    game.step({ move: 1 });
    const a = vesselPose(game.player, game.tick), b = vesselPose(game.player, game.tick);
    assert.deepEqual(a, b, "Pose must be pure for a tick");
    if (a.id === "run") phases.add(Math.floor((a.phase / (2 * Math.PI) % 1) * 8));
    rig.sync(game.player, game.tick);
    // The hood point and back hem trail the body while it speeds up.
    // (The run lowers the point, so it lags in y: still above its run target two ticks in.)
    if (i === 2 && rig.tipY.x < POSES.run.tip[1] - 0.3) lagged = true;
    rig.draw((x, y, w, h) => {
      assert([x, y, w, h].every(Number.isFinite), "Rig produced a non-finite rect");
      cells += w * h;
    }, game.player, 1, { wings: true, aegis: true, lantern: true });
  }
  assert.equal(phases.size, 8, `A 40-tick run should pass every eighth of the stride, saw ${[...phases]}`);
  assert(lagged, "The hood point must lag behind its run target while the body accelerates");
  assert(cells / 40 > 80 && cells / 40 < 400, `Rig drew ${cells / 40} cells per frame`);
  assert.deepEqual(vesselFittings(game.player), { wings: true, aegis: true, lantern: true });
  // Idle look-around: standing still cycles side, front, back and back to side, passing through front.
  const looks = [];
  for (let i = 0; i < 520; i++) {
    game.step({ move: 0 });
    const p = vesselPose(game.player, game.tick);
    if (!p.look) continue; // still settling from the run
    const view = p.look.replace(/Back$|Fwd$/, ""); // eye-slide lead-ins count as their base view
    if (view !== looks.at(-1)) looks.push(view);
  }
  assert.deepEqual(looks.slice(0, 6), ["side", "front", "back", "front", "side", "front"], `Look-around order: ${looks}`);
  for (let i = 1; i < looks.length; i++) assert(looks[i] === "front" || looks[i - 1] === "front", "Turns must pass through the front view");
  // Effects: a slash shows the crescent during its active ticks and a dash shows streaks.
  const fx = new Practice();
  fx.player.state.gates = [];
  fx.step({ move: 0 });
  fx.step({ move: 0, command: "attack" });
  const kinds = new Set();
  for (let i = 0; i < 20; i++) { fx.step({ move: 0 }); const p = vesselPose(fx.player, fx.tick); if (p.fx) kinds.add(p.fx.kind); }
  fx.step({ move: 1, command: "dash" });
  for (let i = 0; i < 4; i++) { fx.step({ move: 1 }); const p = vesselPose(fx.player, fx.tick); if (p.fx) kinds.add(p.fx.kind); }
  assert(kinds.has("crescent") && kinds.has("dash"), `Effects seen: ${[...kinds]}`);
  return { poses: Object.keys(POSES).length, runPhases: phases.size, looks: looks.length, effects: [...kinds] };
}

// NPCs: each figure is drawn on the actor layer at about its listed height; Up beside it opens the
// conversation without moving the Vessel or opening a door; Jump finishes the typed page, then
// turns it; every topic plays; Leave and Dash both close it without a jump; Up reopens it. The
// standing questions together tell the plot.
function conversations() {
  const npcs = [["west-walk", "cassian"], ["west-walk", "maelis"], ["choir-gallery", "vespera"], ["choir-gallery", "roland"]];
  const report = [];
  for (const [room, id] of npcs) {
    for (const worn of [true, false]) {
      const game = new Practice(() => {}, room);
      // "worn": a new campaign. Otherwise every Relic has been given (the campaign record).
      if (!worn) Object.assign(game.campaign, { gates: ["censer", "wings", "chalice", "aegis", "crown", "veil", "lantern"], kills: ["wrath", "pride", "gluttony", "sloth", "greed", "envy"] });
      const npc = game.room.npcs.find(n => n.id === id);
      // The figure: actor depth, height within 2 px of its listing, feet on its mark.
      let top = Infinity, bottom = -Infinity;
      drawNpc((x, y, w, h, c, m) => { assert(Math.abs(m.z - 0.15) < 0.011, `${id} draws on the actor layer`); top = Math.min(top, y); bottom = Math.max(bottom, y + h); }, npc, { tick: 0, player: null });
      const f = FIGURES[id];
      assert(Math.abs(bottom - top - f.height) <= 3, `${id} figure is ${bottom - top} px tall, listed ${f.height}`);
      assert.equal(bottom, npc.feet - (f.rise ?? 0), `${id} stands on its mark`);
      // Talk.
      const side = f.work > 0 ? -1 : 1;
      game.player.place(speakerX(npc) + side * 16, npc.feet);
      for (let i = 0; i < 30; i++) game.step({ move: 0 });
      const at = { x: game.player.x, feet: game.player.feet, room: game.room.id };
      game.step({ move: 0, up: true });
      const talk = game.talk;
      assert(talk && talk.name === NAMES[id], `Up beside ${id} opens the conversation`);
      assert.equal(game.room.id, at.room, `Up at ${id} opens no door`);
      assert.equal(game.player.b.facing, -side, `The Vessel turns to ${id}`);
      const expected = conversation(id, game.campaign);
      assert.equal(expected.pages.length, worn ? 1 : 2, `${id}: a sacrifice line only once Relics are given`);
      let pages = 0, guard = 0;
      while (!talk.menu && guard++ < 50) {
        game.step({ move: 0, up: true, jump: true });
        assert(talk.typed || talk.menu, `${id}: Jump finishes the typed page`);
        game.step({ move: 0, up: true });
        game.step({ move: 0, up: true, jump: true });
        pages++;
      }
      assert(talk.menu && pages === expected.pages.length, `${id}: ${pages} greeting pages, then the topics`);
      assert.equal(talk.topics.at(-1)[0], "Leave");
      for (const [label] of ASK[id].filter(([, , when]) => !when)) assert(talk.topics.some(t => t[0] === label), `${id} offers "${label}"`);
      // Play every topic in order, then Leave.
      for (let i = 0; i < talk.topics.length - 1; i++) {
        while (talk.choice !== i) { game.step({ move: 0, down: true }); game.step({ move: 0 }); }
        game.step({ move: 0, jump: true });
        assert(!talk.menu && talk.page === talk.topics[i][1], `${id}: topic ${i} shows its line`);
        while (!talk.typed) game.step({ move: 0 });
        game.step({ move: 0, jump: true });
        assert(talk.menu, `${id}: back to the topics`);
        game.step({ move: 0 });
      }
      assert.equal(talk.heard.size, talk.topics.length - 1, `${id}: every topic heard`);
      while (talk.choice !== talk.topics.length - 1) { game.step({ move: 0, down: true }); game.step({ move: 0 }); }
      game.step({ move: 0, jump: true });
      assert.equal(game.talk, null, `${id}: Leave closes`);
      for (let i = 0; i < 20; i++) game.step({ move: 0 });
      assert(game.player.b.grounded && Math.abs(game.player.x - at.x) < 0.01 && game.player.feet === at.feet, `${id}: the Vessel never moved or jumped`);
      game.step({ move: 0, up: false });
      game.step({ move: 0, up: true });
      assert(game.talk, `${id}: a fresh Up reopens`);
      game.step({ move: 0, up: true, command: "dash" });
      assert.equal(game.talk, null, `${id}: Dash leaves`);
      for (let i = 0; i < 20; i++) game.step({ move: 0, up: true });
      assert.equal(game.talk, null, `${id}: a held Up does not reopen`);
      if (worn) report.push({ id, topics: talk.topics.length - 1, pages, height: bottom - top });
    }
  }
  // After the seventh Keeper, Vespera's perch holds only her warning.
  const late = conversation("vespera", { kills: [0, 1, 2, 3, 4, 5, 6], gates: [], pages: [], presented: [] });
  assert.deepEqual([late.pages, late.topics.length], [[FINAL_WARNING], 0]);
  // Trust (owner, 2026-12-06): at a first meeting the NPCs keep to the Church's version, so the
  // prologue holds; topics open as Keepers fall and Confessions are found, and by late game the
  // NPCs together tell the whole plot.
  const ids = ["vespera", "cassian", "roland", "maelis"];
  const said = campaign => ids.map(id => { const c = conversation(id, campaign); return [...c.pages, ...c.topics.map(t => t[1])].join(" "); }).join(" ").toLowerCase();
  const stage = (k, p, loss = 0) => ({ kills: Array.from({ length: k }, (_, i) => i), gates: ["censer", "wings", "chalice", "aegis", "crown", "veil", "lantern"].slice(0, loss), pages: Array.from({ length: p }, (_, i) => i), presented: [] });
  const first = said(stage(0, 0));
  for (const secret of ["demon", "not traitors", "usurper", "no man", "pours them out", "countersign", "alive when", "thing on the archbishop's throne"])
    assert(!first.includes(secret), `At a first meeting no NPC gives away "${secret}"`);
  const ladder = [stage(0, 0), stage(1, 0, 1), stage(1, 1, 1), stage(2, 2, 2), stage(4, 4, 4), stage(6, 7, 7)];
  for (const id of ids) {
    // Roland moves only with the pages presented to him, so his ladder presents what was found.
    const counts = ladder.map(c => conversation(id, id === "roland" ? { ...c, presented: c.pages.slice(0, 6) } : c).topics.length);
    assert(counts.every((n, i) => i === 0 || n >= counts[i - 1]) && counts.at(-1) > counts[0], `${id} opens up as the Vessel progresses: ${counts.join(", ")} topics`);
  }
  assert(!said(stage(1, 1, 1)).includes("demon"), "One Keeper and one page do not yet reveal the demon");
  // A player who kills Keepers but finds no Confessions earns no one's confidence.
  for (const [k, loss] of [[1, 1], [4, 4], [6, 7]]) {
    const lines = said(stage(k, 0, loss));
    for (const secret of ["demon", "not traitors", "usurper", "no man", "thing behind", "thing on the archbishop's throne", "false miracles", "countersign", "never asked why", "can no longer make the word fit"])
      assert(!lines.includes(secret), `With ${k} Keepers and no Confessions, no NPC gives away "${secret}"`);
  }
  assert(said(stage(2, 2, 2)).includes("demon"), "Two Keepers and two pages earn Vespera's truth");
  const told = said(stage(6, 7, 7));
  for (const idea of ["abyss", "archbishop", "demon", "seven heroes", "sins", "great door", "keepers", "relic", "weaker", "vanguard", "alive", "oathbreak", "warrant", "remembrance", "confessions", "countersign", "roland", "cannot disobey"])
    assert(told.includes(idea), `Late in the game the NPCs explain "${idea}"`);
  assert(!/[“”]/.test(Object.values(ASK).flat().map(t => t[1]).join("")), "Dialogue carries no quotation marks");
  for (const lines of [...Object.values(ASK).flat().map(t => t[1])]) assert(lines.length <= 260, `Line fits the box: ${lines.slice(0, 40)}`);
  return report;
}

// The inventory shell: tabs, entries from the Vessel's state and the campaign, and navigation.
function inventoryCheck() {
  assert.deepEqual(KEEPERS.map(k => k.sin.toLowerCase()), CONFESSIONS.map(c => c.sin), "Keepers follow the wing order");
  const fresh = { gates: [], spent: {}, slots: [0, null] }, none = { gates: [], pages: [], presented: [], kills: [] };
  const relics = entries("relics", fresh, none), armory = entries("armory", fresh, none);
  assert.equal(relics.length, 7);
  assert(relics.every(e => e.status === "Worn" && e.lore && e.effect.startsWith("Grants")), "A new Vessel wears all seven Relics");
  assert.equal(armory.length, 8);
  assert.equal(armory[0].status, "Equipped · Slot I");
  assert(armory.slice(1).every(e => e.status === "Unforged" && e.note), "Only the Oathblade is owned at the start");
  assert(armory.every(e => e.measures.length === 4 && e.measures.every(m => m.value > 0 && m.value <= 1)), "Weapon measures are scaled to the best");
  assert.equal(entries("records", fresh, none).length, 0);
  // Every page shows all it can hold, found or not, each in its own place and with its own picture.
  const pages = TABS.map(t => board(t.id, fresh, none));
  assert.deepEqual(pages.map(p => p.length), [7, 8, 14]);
  assert(pages.every((p, i) => p.length === PLACES[TABS[i].id].length && p.every(c => c.entry.title && c.entry.status && (c.icon || c.wing !== null))), "Every pane has a name, a state and a picture");
  assert(pages[0].every(c => c.lit) && pages[1].filter(c => c.lit).length === 1 && !pages[2].some(c => c.lit || c.icon), "What is lit is what the Vessel has");
  assert.match(pages[2][7].entry.effect, /carved saint/, "An empty Confession says where such pages are");
  for (const id of ICONS) assert.match(icon(id, 3), /^<svg .*<\/svg>$/, `${id} is drawn`);
  const later = { gates: ["censer"], spent: { 0: "weapon", 1: "ember" }, slots: [0, 1] };
  const story = { gates: ["censer"], pages: [0, 4], presented: [4], kills: [0, 1] };
  assert.match(entries("relics", later, story)[0].status, /Impaled · Wrath arch/);
  assert(owned(later, 1) && !owned(later, 2), "A forged Remembrance owns its weapon");
  assert.equal(entries("armory", later, story)[1].status, "Equipped · Slot II");
  const records = entries("records", later, story);
  assert.deepEqual(records.map(e => e.status), ["Unpresented", "Presented to Roland", "Forged", "Burned"]);
  assert(records[0].lore === CONFESSIONS[0].text, "A found Confession can be read in full");
  const now = board("records", later, story);
  assert.deepEqual(now.map(c => c.had ? c.lit ? 2 : 1 : 0), [1, 1, 0, 0, 0, 0, 0, 2, 0, 0, 0, 1, 0, 0], "Spent and presented things stay on the page, dark");
  const nav = new Inventory(), counts = { relics: 7, armory: 8, records: 14 }, count = id => counts[id];
  for (let i = 0; i < 6; i++) nav.step({ right: true }, count);
  assert(nav.tab === 0 && nav.selection[0] === 6, "Along the window's lights from the first Relic to the last");
  const back = new Inventory(); back.step({ left: true }, count);
  assert.equal(TABS[back.tab].id, "records", "Left of the first light the page turns");
  nav.step({ prev: true }, count);
  assert.equal(TABS[nav.tab].id, "records", "Pages wrap");
  nav.step({ down: true }, count); nav.step({ right: true }, count);
  assert.equal(nav.selection[2], 8, "Down to the Confessions and one along");
  for (let i = 0; i < 6; i++) nav.step({ right: true }, count);
  assert(TABS[nav.tab].id === "relics" && nav.selection[2] === 13 && nav.selection[0] === 6, "Past the page's edge it turns, and each page keeps its own place");
  // Every pane can be reached from the first by the directions alone.
  for (const { id } of TABS) {
    const seen = new Set([0]), next = [0];
    while (next.length) { const at = next.pop(); for (const [x, y] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const to = toward(id, at, x, y); if (to !== null && !seen.has(to)) { seen.add(to); next.push(to); } } }
    assert.equal(seen.size, PLACES[id].length, `Every pane of ${id} can be reached`);
  }
  assert.equal((wards({ hp: 3, most: 5, was: 5 }).match(/ward-break/g) ?? []).length, 2, "Two Wards lost, two break");
  assert(soulGlass({ soul: 0, most: 99, cost: 33 }) !== soulGlass({ soul: 40, most: 99, cost: 33 }), "The glass fills");
  nav.pickTab = 1; nav.pick = 3;
  nav.step({}, count);
  assert(nav.tab === 1 && nav.selection[1] === 3, "Clicks pick a tab and an entry");
  nav.step({ close: true }, count);
  assert(nav.closed);
  assert.equal(stats({ state: fresh, hp: 3, soul: 0, wornCount: 7 }).length, 4);
  const practice = new Practice();
  const played = entries("relics", practice.player.state, practice.campaign);
  assert(played.every(e => e.status === "Stripped (practice)" && e.note), "The practice build's stripped Relics are not shown as given");
  return { tabs: TABS.length, relics: relics.length, weapons: armory.length };
}

// Prologue: a press during the fade finishes it, the next press turns the panel; the closing charge
// gives way to the title screen; cancel skips to it. It tells the Church's version and ends with the Vessel's orders.
// Seven Confessions, one per wing, each with Roland's reply.
function prologueCheck() {
  // Title layout (owner, 2026-12-06): the menu sits between the logo and the Vessel's halo, on the
  // centre line where the recentred descent art's beam of light falls, and inside the 640 x 360 stage.
  const rows = TITLE_OPTIONS.map((_, i) => menuRow(i));
  assert(rows.every(r => Math.abs(r.x + r.w / 2 - TITLE_W / 2) < 0.5 && r.y > 140 && r.y + r.h < 214), "The title menu is centred between the logo and the halo");
  assert(rows.every((r, i) => i === 0 || r.y >= rows[i - 1].y + rows[i - 1].h), "Title rows do not overlap");
  const p = new Prologue();
  p.step({}, FADE_MS / 3);
  assert(p.alpha > 0 && p.alpha < 1, "The first panel fades in");
  p.step({ confirm: true }, 16);
  assert.equal(p.index, 0, "A press during the fade finishes it");
  assert.equal(p.alpha, 1);
  let presses = 1;
  while (!p.title && presses < 40) { p.step({ confirm: true }, 16); p.step({ confirm: true }, 16); presses += 2; }
  assert(p.title && !p.done && p.panel.final, "After the closing charge the title screen shows over the descent art");
  p.instant = true;
  p.step({ down: true }, 16);
  assert.equal(TITLE_OPTIONS[p.choice], "continue", "Down moves to Continue");
  p.step({ confirm: true }, 16);
  assert(!p.done, "Continue is unavailable without a save");
  p.step({ down: true }, 16);
  assert.equal(TITLE_OPTIONS[p.choice], "settings", "Settings comes last");
  p.step({ confirm: true }, 16);
  assert(!p.done && p.settings, "Settings opens over the title without starting anything");
  p.settings = false;
  p.step({ down: true }, 16);
  assert.equal(TITLE_OPTIONS[p.choice], "new", "The menu wraps");
  p.step({ confirm: true }, 16);
  assert(p.done && p.result === "new", "New Game starts the game");
  const back = new Prologue(PROLOGUE, { title: true, canContinue: true });
  assert(back.title && back.index === PROLOGUE.length - 1, "A returning player opens on the title screen");
  back.instant = true;
  back.pick = TITLE_OPTIONS.indexOf("continue");
  back.step({}, 16);
  assert(back.done && back.result === "continue", "A click on Continue works once a save exists");
  const skip = new Prologue();
  skip.step({ cancel: true }, 16);
  assert(!skip.done && skip.confirmSkip, "The first cancel asks before skipping");
  skip.step({ confirm: true }, 16);
  assert(!skip.confirmSkip, "A press dismisses the skip prompt");
  skip.step({ cancel: true }, 16);
  skip.step({ cancel: true }, 16);
  assert(skip.title && !skip.done, "A second cancel skips to the title screen");
  const told = PROLOGUE.map(x => x.text.toLowerCase()).join(" ");
  for (const idea of ["heaven and hell", "mankind", "miracle", "archbishop", "seven", "traitor", "great door", "ten years", "vessel", "fulfil the purpose"])
    assert(told.includes(idea), `The prologue tells "${idea}"`);
  assert(PROLOGUE.at(-1).final && !told.includes("demon on the throne"), "The prologue keeps the Church's version");
  for (const { art } of PROLOGUE) if (art) assert(existsSync(new URL(`../assets/prologue/${art}.webp`, import.meta.url)), `Prologue art ${art}.webp exists`);
  assert.equal(CONFESSIONS.length, 7);
  assert.deepEqual(CONFESSIONS.map(c => c.sin), ["wrath", "pride", "gluttony", "sloth", "greed", "envy", "lust"]);
  assert.equal(ROLAND_CONFESSION_RESPONSES.length, 7);
  return { panels: PROLOGUE.length, confessions: CONFESSIONS.length };
}

// Hub ambience: door and room-edge fades, Cassian's anvil on his hammer's strike, the landing
// cue's fall depth, and a bed for every hub room.
function ambienceCheck() {
  const cues = [];
  const game = new Practice((cue, detail) => cues.push({ cue, detail, tick: game.tick }), "west-walk");
  const settle = n => { for (let i = 0; i < n; i++) game.step({ move: 0 }); };
  // Cassian works while the Vessel is away from him; each strike sounds once, on the impact tick.
  game.player.place(game.room.spawn.x, game.room.spawn.feet);
  settle(HAMMER_CYCLE * 3);
  const anvils = cues.filter(c => c.cue === "anvil");
  assert.equal(anvils.length, 3, "One clang per hammer cycle");
  for (const a of anvils) assert.equal(a.tick % HAMMER_CYCLE, HAMMER_IMPACT, "The clang lands on the hammer's strike");
  assert(anvils.every(a => a.detail.distance > 0 && a.detail.distance < ANVIL_REACH * 2), "The clang carries the Vessel's distance from the anvil");
  const cassian = game.room.npcs.find(n => n.id === "cassian");
  game.player.place(cassian.x, cassian.feet);
  cues.length = 0;
  settle(HAMMER_CYCLE * 2);
  assert.equal(cues.filter(c => c.cue === "anvil").length, 0, "Cassian stops hammering when the Vessel is beside him");

  // A door fades to black, the room changes at black, then fades back in.
  const door = game.room.doors.find(d => d.mode === "walk");
  game.player.place(door.x - door.face * 24, door.feet);
  settle(4);
  cues.length = 0;
  const from = game.room.id, veils = [];
  for (let i = 0; i < 60 && !cues.some(c => c.cue === "door"); i++) game.step({ move: door.face });
  assert(cues.some(c => c.cue === "door"), "The door sounds as the Vessel reaches it");
  let changedAt = -1;
  for (let i = 0; i < DOOR_FADE_OUT + DOOR_FADE_IN + 4; i++) {
    veils.push(game.veil);
    if (game.room.id !== from && changedAt < 0) changedAt = i;
    game.step({ move: 0 });
  }
  assert(changedAt >= DOOR_FADE_OUT - 2, `The room changes only after the fade-out (${changedAt})`);
  assert.equal(Math.max(...veils), 1, "The door fade reaches black");
  assert(veils.slice(0, changedAt).every((v, i, a) => i === 0 || v >= a[i - 1]), "The fade-out only darkens");
  assert.equal(game.veil, 0, "The fade-in clears");

  // Roland's quill: one scratch per writing cycle at its start, silent while he faces the Vessel.
  const desk = new Practice((cue, detail) => cue === "quill" && cues.push({ tick: desk.tick, detail }), "choir-gallery");
  const roland = desk.room.npcs.find(n => n.id === "roland");
  desk.player.place(roland.x - 200, roland.feet);
  cues.length = 0;
  for (let i = 0; i < WRITE_CYCLE * 3; i++) desk.step({ move: 0 });
  assert.equal(cues.length, 3, "One quill stroke per writing cycle");
  assert(cues.every(c => c.tick % WRITE_CYCLE === 0 && c.detail.distance > 0), "The stroke starts with the cycle and carries distance");
  desk.player.place(roland.x - 10, roland.feet);
  cues.length = 0;
  for (let i = 0; i < WRITE_CYCLE * 2; i++) desk.step({ move: 0 });
  assert.equal(cues.length, 0, "Roland stops writing when the Vessel is beside him");

  // A stacked-room edge dips without stopping play.
  const fall = new Practice(() => {}, "shaft");
  fall.cross("shaft-floor", "bottom");
  assert.equal(fall.veil, EDGE_VEIL, "An edge crossing dips");
  for (let i = 0; i < 20; i++) fall.step({ move: 0 });
  assert.equal(fall.veil, 0, "The edge dip clears");

  // The landing cue carries the fall depth (audio.js picks the heavy landing from it).
  const drop = new Practice((cue, detail) => cue === "land" && cues.push(detail), "chamber");
  cues.length = 0;
  drop.player.b.y -= 120;
  for (let i = 0; i < 90 && !cues.length; i++) drop.step({ move: 0 });
  assert(cues[0]?.distance > 100 && cues[0].shake > 0, "A deep landing reports its depth and shake");

  for (const id of ["ring", "west-walk", "east-walk", "choir-gallery", "undercroft"]) assert(BEDS[id], `${id} has an ambience bed`);
  for (const name of SAMPLES) assert(existsSync(new URL(`../assets/audio/${name}.ogg`, import.meta.url)), `${name}.ogg exists`);
  return { anvils: anvils.length, doorFade: changedAt, beds: Object.keys(BEDS).length, samples: SAMPLES.length };
}

// Saves (Milestone 3.1): the campaign record validates, round-trips, falls back to the previous
// copy when damaged, refuses a stale revision, and the story Vessel saves at checkpoints, respawns
// there on death and resumes there on Continue. New Game over a save needs a second press.
function savesCheck() {
  const store = memoryStore(), saves = new Saves(store);
  assert(!saves.exists, "No save at first");
  const record = newCampaign();
  assert.equal(record.checkpoint.room, START_ROOM);
  assert(saves.write(record).ok && record.revision === 1, "A new campaign saves");
  assert.equal(saves.load().revision, 1);
  const stale = { ...newCampaign(), revision: 0 };
  assert(!saves.write(stale).ok, "A stale revision is refused, not overwritten");
  record.gates[0] = "censer"; record.kills = [0]; record.spent = { 0: "weapon" }; record.slots = [0, 1]; record.pages = [0];
  assert(saves.write(record).ok, "A Wrath victory with a forged whip saves");
  const back = saves.load();
  assert.deepEqual([back.gates[0], back.kills, back.spent, back.slots, back.pages], ["censer", [0], { 0: "weapon" }, [0, 1], [0]], "The record round-trips");
  assert.equal(back.hp, caps(back).hp, "Wards are clamped to the cap for the Relics given");
  store.setItem(SAVE_KEY, "{ not json");
  const recovered = saves.load();
  assert(recovered?.recovered && recovered.revision === 1, "A damaged save falls back to the previous copy");
  for (const bad of [
    r => { r.gates[1] = "censer"; r.gates[0] = "censer"; },  // one Relic given twice
    r => { r.kills = [3]; },                                   // a Keeper killed behind an unpaid gate
    r => { r.spent = { 2: "weapon" }; },                       // a Remembrance never earned
    r => { r.slots = [0, 4]; },                                // an unforged weapon equipped
    r => { r.presented = [1]; },                               // a page presented but not found
    r => { r.checkpoint = { room: "nowhere", x: null, feet: null }; },
  ]) {
    const r = newCampaign(); bad(r);
    assert.throws(() => validate(r), /could not be validated/, "An impossible record is rejected");
  }
  // The story Vessel: every Relic worn, saved on arriving in the Narthex, back at the checkpoint on death.
  const disk = new Saves(memoryStore());
  const persist = r => disk.write(r);
  const game = new Practice(() => {}, "chamber", { campaign: newCampaign(), persist });
  assert(game.room.id === START_ROOM && game.player.wornCount === 7, "A new campaign starts in the Narthex with every Relic worn");
  assert.equal(game.player.hp, caps(game.campaign).hp);
  game.save();
  const door = game.room.doors.find(d => d.to === "west-walk");
  game.fade = { kind: "out", age: DOOR_FADE_OUT - 1, length: DOOR_FADE_OUT, door };
  game.step({ move: 0 });
  assert.equal(game.room.id, "west-walk");
  const saved = disk.load();
  assert(saved.checkpoint.room === "west-walk" && Math.abs(saved.checkpoint.x - game.player.x) < 1e-9, "Arriving in a hub room saves the checkpoint");
  game.player.place(game.player.x + 120, game.player.feet);
  game.player.hp = 0;
  game.step({ move: 0 });
  assert(game.room.id === "west-walk" && Math.abs(game.player.x - saved.checkpoint.x) < 1e-9, "Death returns the Vessel to the checkpoint");
  assert(game.player.hp === caps(game.campaign).hp && disk.load().deaths === 1, "The respawn restores Wards and the death is saved");
  const resumed = new Practice(() => {}, "chamber", { campaign: disk.load(), persist });
  assert(resumed.room.id === "west-walk" && Math.abs(resumed.player.x - saved.checkpoint.x) < 1e-9, "Continue resumes at the checkpoint");
  assert(resumed.campaign.elapsedTicks > 0, "Play time is kept");
  const title = new Prologue(PROLOGUE, { title: true, canContinue: true });
  title.step({}, 5000);
  title.step({ confirm: true }, 16);
  assert(!title.done && title.confirmNew, "New Game over a save asks first");
  title.step({ down: true }, 16);
  assert(!title.confirmNew, "Moving the cursor cancels the question");
  title.step({ up: true }, 16);
  title.step({ confirm: true }, 16);
  title.step({ confirm: true }, 16);
  assert(title.done && title.result === "new", "A second press starts over");
  const practice = new Practice();
  assert(!practice.story && practice.player.wornCount === 0, "The practice build keeps its stripped Vessel and saves nothing");
  return { keys: [SAVE_KEY, PREVIOUS_KEY], deaths: disk.load().deaths };
}

// Combat foundation (Milestone 3.2): actors take the Vessel's strikes and pogo like the practice
// target, are knocked back, hurt on contact, die, stay cleared for the life and come back on a
// respawn. Each replay drives the real controller.
function actorsCheck() {
  const run = (game, input, ticks) => { for (let i = 0; i < ticks; i++) game.step(typeof input === "function" ? input(i) : input); };
  const fresh = () => {
    const game = new Practice(() => {}, "chamber");
    game.target = game.room.target = null; // the practice target stays out of these replays
    for (let i = 0; i < 10; i++) game.step({ move: 0 });
    return game;
  };
  // Hit: a slash lands 20 (the fixed Oathblade power) and knocks the actor away.
  const hit = fresh(), p = hit.player;
  const dummy = hit.addActor({ id: "d", kind: "dummy", x: p.x + 20, feet: p.feet, face: -1 });
  run(hit, { move: 0 }, 4);
  const x0 = dummy.x;
  hit.step({ move: 0, command: "attack" });
  run(hit, { move: 0 }, 14);
  assert.equal(dummy.hp, KINDS.dummy.hp - 20, "A slash takes 20 from an actor");
  assert(dummy.x > x0 + 4, "A hit knocks the actor away from the Vessel");
  assert.equal(dummy.recentHits(hit.tick), 1, "The hit is logged for stagger");
  // Contact: walking into it costs one Ward, then hurt immunity covers the overlap.
  const hp0 = p.hp;
  run(hit, { move: 1 }, 40);
  assert.equal(p.hp, hp0 - 1, "Touching an actor costs exactly one Ward");
  // Trade: two actors, one slash hits both.
  const trade = fresh(), q = trade.player;
  const a = trade.addActor({ id: "a", kind: "dummy", x: q.x + 18, feet: q.feet }), b = trade.addActor({ id: "b", kind: "dummy", x: q.x + 26, feet: q.feet });
  run(trade, { move: 0 }, 4);
  trade.step({ move: 0, command: "attack" });
  run(trade, { move: 0 }, 14);
  assert(a.hp < KINDS.dummy.hp && b.hp < KINDS.dummy.hp, "One slash strikes every actor it touches");
  // Pogo: falling onto an actor's head with down + attack bounces the Vessel and hits it.
  const pogo = fresh(), v = pogo.player;
  const under = pogo.addActor({ id: "u", kind: "dummy", x: v.x, feet: v.feet });
  run(pogo, { move: 0 }, 4);
  v.place(v.x, under.box.y - 20);
  v.b.grounded = false;
  let bounced = false;
  run(pogo, i => ({ move: 0, down: true, command: i === 0 ? "attack" : undefined }), 1);
  for (let i = 0; i < 30 && !bounced; i++) { pogo.step({ move: 0, down: true }); bounced = v.b.vy < 0; }
  assert(bounced && under.hp === KINDS.dummy.hp - 20, "A pogo off an actor's head bounces and lands a hit");
  // Death and the reset rule: a dead actor fades, stays cleared through re-entry, and returns on a respawn.
  const death = new Practice(() => {}, "chamber", { campaign: (() => { const r = newCampaign(); r.checkpoint = { room: "chamber", x: null, feet: null }; return r; })(), persist: () => ({ ok: true }) });
  death.room.target = death.target = null;
  const walker = death.addActor({ id: "w1", kind: "walker", x: death.player.x + 24, feet: death.player.feet, face: -1 });
  walker.hp = 1; walker.lastHp = 1;
  death.player.hurt = () => false; // keep the Vessel standing for this replay
  run(death, { move: 0 }, 2);
  for (let i = 0; i < 60 && walker.alive; i++) death.step({ move: 0, command: i % 20 === 0 ? "attack" : undefined });
  assert(!walker.alive, "An actor at zero HP dies");
  assert(death.cleared.has(actorKey("chamber", "w1")), "A dead actor is cleared for this life");
  run(death, { move: 0 }, DEATH_TICKS + 1);
  assert(!death.room.actors.includes(walker), "The body leaves once it has faded");
  // Authored actors: spawning a room this life leaves the dead one out; a respawn brings it back.
  const authored = { id: "chamber", actorSpecs: [{ id: "w1", kind: "walker", x: 300, feet: 312 }, { id: "w2", kind: "dummy", x: 400, feet: 312 }] };
  assert.deepEqual(spawnActors(authored, death.cleared).map(x => x.id), ["w2"], "A cleared actor stays gone when the room is entered again");
  death.respawn(true);
  assert.equal(death.cleared.size, 0, "Dying clears the record");
  assert.deepEqual(spawnActors(authored, death.cleared).map(x => x.id), ["w1", "w2"], "After a respawn every authored actor returns");
  // Patrol: a walker turns at a wall or ledge instead of walking off.
  const patrol = fresh();
  const w = patrol.addActor({ id: "p", kind: "walker", x: patrol.player.x - 60, feet: patrol.player.feet, face: -1 });
  const turned = []; let face = w.face;
  for (let i = 0; i < 600 && turned.length < 1; i++) { patrol.player.hurt = () => false; patrol.step({ move: 0 }); if (w.face !== face) { turned.push(patrol.tick); face = w.face; } }
  const back = w.x;
  for (let i = 0; i < 60; i++) patrol.step({ move: 0 });
  assert(turned.length === 1 && w.x > back + 20 && Math.abs(w.feet - patrol.player.feet) < 1, "A walker turns at the wall and walks on along its floor");
  return { kinds: Object.keys(KINDS).length, replays: ["hit", "contact", "trade", "pogo", "death", "patrol"] };
}

// Music scheduling against a stand-in audio context (WebAudio is not available in Node): the title
// theme plays only on the title, and hub layers take turns with long gaps between them.
function musicCheck() {
  const param = () => ({ value: 0, setValueAtTime() {}, linearRampToValueAtTime() {}, cancelScheduledValues() {} });
  const node = extra => ({ connect: x => x, disconnect() {}, ...extra });
  const context = { currentTime: 0, state: "running", createGain: () => node({ gain: param() }),
    createBufferSource: () => node({ start() { this.started = true; }, stop(t) { this.stopAt = t; } }) };
  const audio = new CathedralAudio();
  Object.assign(audio, { context, musicBus: context.createGain() });
  audio.samples = { [MUSIC_TITLE.name]: { duration: 85 }, ...Object.fromEntries(HUB_LAYERS.map(n => [n, { duration: 60 }])) };
  context.state = "suspended";
  audio.setScene("title");
  assert(!audio.music, "Nothing starts while the audio context is suspended");
  context.state = "running";
  audio.setScene("title");
  assert(audio.music?.source.loop, "The title theme loops on the title screen");
  const title = audio.music;
  audio.setScene("title");
  assert.equal(audio.music, title, "The title theme does not start twice");
  audio.setScene("hub");
  assert(!audio.music && title.source.stopAt > 0, "The title theme fades out when the game starts");
  assert(!audio.layer, "Hub music does not start at once");
  const first = audio.nextLayerAt;
  assert(first >= HUB_FIRST_GAP[0] && first <= HUB_FIRST_GAP[1], "The first hub layer waits");
  context.currentTime = first;
  audio.setScene("hub");
  assert.equal(audio.layer?.name, HUB_LAYERS[0], "A hub layer drifts in");
  const end = audio.layer.end;
  assert(audio.nextLayerAt - end >= HUB_GAP[0] && audio.nextLayerAt - end <= HUB_GAP[1], "The next layer waits a long gap after this one ends");
  context.currentTime = end + 1;
  audio.setScene("hub");
  assert(!audio.layer, "Only one layer plays, and silence follows it");
  context.currentTime = audio.nextLayerAt;
  audio.setScene("hub");
  assert.equal(audio.layer?.name, HUB_LAYERS[1], "The layers take turns");
  const layer = audio.layer;
  audio.setScene(null);
  assert(!audio.layer && layer.source.stopAt > 0, "Leaving the hub fades its music out");
  const due = audio.nextLayerAt;
  context.currentTime += 1;
  audio.setScene("hub");
  assert(audio.nextLayerAt >= due && !audio.layer, "Stepping out of the hub and back keeps the long gap");
  // With one layer missing, the other still comes round.
  delete audio.samples[HUB_LAYERS[0]];
  for (let turn = 0; turn < 2; turn++) {
    context.currentTime = audio.nextLayerAt;
    audio.setScene("hub");
    assert.equal(audio.layer?.name, HUB_LAYERS[1], "A missing layer is skipped, not waited on");
    context.currentTime = audio.layer.end;
    audio.setScene("hub");
  }
  return { layers: HUB_LAYERS.length };
}

// Every section stands alone, so they are shared out over worker threads (5.1): each runs once, in some worker, and any
// failure fails the run. --serial runs them here in order, as before.
// The seven-boss run plays the six-boss run first, that the five-boss run, that the four-boss run, and that the three-boss run, each with its own checks.
const sections = {
  mawCampaign: () => mawCampaign(), focusWait: () => focusWait(),
  ...Object.fromEntries(WEAPONS.map((_, i) => [`careless${i}`, () => carelessWeapon(i)])),
  profile: () => profile(), rooms: () => roomHeights(), route: () => traverse(), pogo: () => pogo(), pogoAny: () => pogoChecks(),
  movementWindows: () => coyoteAndBuffer(), corners: () => cornerCorrection(),
  clock: () => clockAndFeedback(), gamepad: () => gamepad(), ring: () => ringCrossing(), vessel: () => vesselRig(),
  wallJump: () => wallJumpProfile(), hubRooms: () => hubRooms(), hub: () => hubRoute(), hubArt: () => hubArt(), npcs: () => conversations(), prologue: () => prologueCheck(), inventory: () => inventoryCheck(),
  ambience: () => ambienceCheck(),
  music: () => musicCheck(),
  saves: () => savesCheck(),
  actors: () => actorsCheck(),
  wrathRooms: () => wrathRooms(), wrath: () => wrathRoute(), teachers: () => wrathTeachers(), wrathArt: () => hubArt(WRATH_ROOMS),
  malakor: () => malakorChecks(), aurelia: () => aureliaChecks(),
  altar: () => altarChecks(),
  forge: () => forgeChecks(),
  cues: () => cueChecks(),
  spireCues: () => spireCueChecks(),
  vaultCues: () => vaultCueChecks(),
  cloisterCues: () => cloisterCueChecks(),
  gardensCues: () => gardensCueChecks(),
  sanctumCues: () => sanctumCueChecks(),
  mawCues: () => mawCueChecks(),
  finaleCues: () => finaleCueChecks(),
  release: () => releaseChecks(),
  spireCampaign: () => spireCampaign(),
  spireRespawn: () => spireRespawn(),
  cloisterRespawn: () => cloisterRespawn(),
  gardensRespawn: () => gardensRespawn(),
  sanctumRespawn: () => sanctumRespawn(),
  mawRespawn: () => mawRespawn(),
  parry: () => parryChecks(),
  vaultRespawn: () => vaultRespawn(),
  malakorBody: () => extentChecks(),
  campaign: () => campaignRoute(),
  lift: () => liftChecks(),
  door: () => doorChecks(),
  oldSaves: () => oldSaveChecks(),
  opening: () => openingChecks(),
  oath: () => oathChecks(), oathRun: () => oathRun(),
  heights: () => heightsChecks(), heightsFights: () => heightsFights(), heightsPace: () => heightsPaceChecks(), heightsSpotsa: () => heightsSpotChecks(0), heightsSpotsb: () => heightsSpotChecks(1), heightsSpotsc: () => heightsSpotChecks(2),
  nehushtar: () => nehushtarChecks(), nehushtarFights: () => nehushtarFights(), nehushtarPace: () => nehushtarPaceChecks(), tearing: () => tearingChecks(),
  ...Object.fromEntries([1, 2].flatMap(phase => [0, 1, 2].map(part => [`nehushtarSpots${phase}${"abc"[part]}`, () => nehushtarSpotChecks(phase, part)]))),
  ascent: () => ascentRoute(), climb: () => climbRoute(), ascentChecks: () => ascentChecks(),
  beyond: () => beyondRoute(), beyondChecks: () => beyondChecks(), beyondArt: () => hubArt(BEYOND_ROOMS),
  spireRooms: () => spireRooms(), spire: () => spireRoute(), spireEnemies: () => spireEnemies(), spireArt: () => hubArt(SPIRE_ROOMS),
  vaultRooms: () => vaultRooms(), vault: () => vaultRoute(), vaultLatch: () => vaultLatch(), vaultArt: () => hubArt(VAULT_ROOMS), vaultEnemies: () => vaultEnemies(), vaultMachines: () => vaultMachines(), spireMachines: () => spireMachines(), cloisterMachines: () => cloisterMachines(), midas: () => midasChecks(), greed: () => greedChecks(),
  mawRooms: () => mawRooms(), maw: () => mawRoute(), mawCistern: () => mawCistern(), mawLatch: () => mawLatch(), mawEnemies: () => mawEnemies(), mawArt: () => hubArt(MAW_ROOMS),
  sanctumRooms: () => sanctumRooms(), sanctum: () => sanctumRoute(), sanctumEnemies: () => sanctumEnemies(), sanctumArt: () => hubArt(SANCTUM_ROOMS), cloisterRooms: () => cloisterRooms(), cloister: () => cloisterRoute(), cloisterLatch: () => cloisterLatch(), cloisterArt: () => hubArt(CLOISTER_ROOMS), gardensRooms: () => gardensRooms(), gardens: () => gardensRoute(), gardensLatch: () => gardensLatch(), gardensMirrors: () => gardensMirrors(), gardensEnemies: () => gardensEnemies(), gardensArt: () => hubArt(GARDENS_ROOMS), cloisterEnemies: () => cloisterEnemies(), obediah: () => obediahChecks(), syrinx: () => syrinxChecks(), ignis: () => ignisChecks(), ending: () => endingChecks(), vespera: () => vesperaChecks(), vesperaFights: () => vesperaFights(), vesperaSpots1: () => vesperaSpotChecks(1), vesperaSpots2: () => vesperaSpotChecks(2), vesperaPace: () => vesperaPaceChecks(), vorag: () => voragChecks(), voragFights: () => voragFights(), voragPace: () => voragPaceChecks(), sloth: () => slothChecks(), envy: () => envyChecks(), lust: () => lustChecks(), gluttony: () => gluttonyChecks(), gluttonyRun: () => gluttonyRun(), greatswordCareless: () => greatswordCareless(),
  pride: () => prideChecks(),
};
// The practised clears, one job a seed (seeded.mjs), each played before the section that judges them.
const SEEDS = [11, 222, 3333, 44444, 555555, 6666, 77, 888], FEW = [11, 222, 3333, 44444, 77];
const clears = Object.fromEntries([
  ["syrinx", "syrinx/true", SEEDS, seeds => syrinxPace({ seeds })], ["syrinx", "syrinx/false", FEW, seeds => syrinxPace({ seeds, breaking: false })],
  ["ignis", "ignis/true", SEEDS, seeds => ignisPace({ seeds })], ["ignis", "ignis/false", FEW, seeds => ignisPace({ seeds, bells: false })],
  ["obediah", "obediah", SEEDS, seeds => obediahPace(seeds)], ["midas", "midas", SEEDS, seeds => midasPace(seeds)], ["voragPace", "vorag/any", SEEDS, seeds => voragPace({ seeds })],
  ["heightsPace", "heights", FEW, seeds => ({ runs: seeds.map(seed => heightsPace(seed)) })],
  ["nehushtarPace", "nehushtar", FEW, seeds => ({ runs: seeds.map(seed => nehushtarPace(seed)) })],
  ["vesperaPace", "vespera/always", SEEDS, seeds => vesperaPace({ seeds, leash: "always" })], ["vesperaPace", "vespera/any", SEEDS, seeds => vesperaPace({ seeds })],
].flatMap(([section, key, seeds, run]) => seeds.map(seed => [`${key}/${seed}`, { section, run: () => run([seed]).runs[0] }])));
if (!isMainThread) {
  parentPort.on("message", async ({ name, given }) => {
    for (const [key, value] of Object.entries(given)) played.set(key, value);
    // A section that fails is told of with the rest, once all have run.
    try { parentPort.postMessage({ name, value: JSON.stringify(await (clears[name]?.run ?? sections[name])()) ?? "null" }); }
    catch (e) { parentPort.postMessage({ name, value: "null", failed: String(e.stack).slice(0, 700) }); }
  });
  await new Promise(() => {});
}
const ran = {}, took = {}, failures = [];
if (values.serial) for (const [name, run] of Object.entries(sections)) ran[name] = JSON.parse(JSON.stringify(await run()) ?? "null");
else {
  // Longest first: the whole-game run, the clears, the whole fights, then the rest.
  const FIRST = ["mawCampaign"], NEXT = ["oathRun", "syrinx", "ignis", "obediah", "midas", "vorag", "voragFights", "nehushtarFights", "heightsFights", "heightsSpotsa", "heightsSpotsb", "heightsSpotsc", "nehushtarSpots1a", "nehushtarSpots1b", "nehushtarSpots1c", "nehushtarSpots2a", "nehushtarSpots2b", "nehushtarSpots2c", "vesperaFights", "vesperaSpots1", "vesperaSpots2", "finaleCues", "cloisterCues", "mawCues", "sanctumCues", "gardensCues", "malakor", "malakorBody", "campaign"];
  const queue = [...FIRST, ...Object.keys(clears), ...NEXT, ...Object.keys(sections).filter(n => !FIRST.includes(n) && !NEXT.includes(n))], at = {}, idle = [];
  const needs = name => Object.keys(clears).filter(key => clears[key].section === name);
  const total = queue.length; let finished = 0;
  await new Promise((done, fail) => {
    const workers = Array.from({ length: Math.max(1, availableParallelism() - 4) }, () => new Worker(new URL(import.meta.url)));
    const deal = () => {
      while (idle.length) {
        const i = queue.findIndex(name => needs(name).every(key => key in ran)); if (i < 0) return;
        const [name] = queue.splice(i, 1), w = idle.pop();
        w.now = name; at[name] = performance.now(); w.postMessage({ name, given: Object.fromEntries(needs(name).map(key => [key, ran[key]])) });
      }
    };
    for (const w of workers) {
      w.on("message", ({ name, value, failed }) => {
        if (failed) { failures.push(name); console.error(`Section ${name} failed: ${failed}\n`); }
        ran[name] = JSON.parse(value); took[name] = performance.now() - at[name]; idle.push(w);
        if (++finished === total) Promise.all(workers.map(x => x.terminate())).then(done); else deal();
      });
      w.on("error", e => { console.error(`Section ${w.now} failed`); fail(e); });
      idle.push(w);
    }
    deal();
  });
  for (const name of [...Object.keys(sections), ...Object.keys(clears)]) assert(name in ran, `${name} never ran`);
}
if (failures.length) { console.error(`${failures.length} failed: ${failures.join(", ")}`); process.exit(1); }
const sevenBosses = ran.mawCampaign, sixBosses = sevenBosses.sanctum, fiveBosses = sixBosses.gardens, fourBosses = fiveBosses.cloister;
// The shorter story runs are played inside the seven-boss run, with all their own checks.
const result = { ...Object.fromEntries(Object.keys(sections).map(name => [name, ran[name]])), vaultCampaign: fourBosses.vault, cloisterCampaign: fourBosses, gardensCampaign: fiveBosses, sanctumCampaign: sixBosses, mawCampaign: sevenBosses };
if (values.times) console.log(Object.entries(took).sort((a, b) => b[1] - a[1]).slice(0, 15).map(([n, t]) => `${n} ${(t / 1000).toFixed(1)}s`).join(", "));
if (values.out) {
  const path = resolve(values.out);
  await mkdir(dirname(path), { recursive: true });
  await writeFile(path, JSON.stringify(result, null, 2) + "\n");
}
console.log(`Verified ${result.rooms.length} rooms within ${MAX_ROOM_ROWS} rows, ${result.route.checkpoints.length} traversal checkpoints, a fixed camera row, the ${result.route.deepestFall.distance} px drop shake, pogo ledge, the measured run, jump and dash profile, ${result.corners.length} corner cases, controller input, impact timing, ${result.vessel.poses} Vessel poses, the lit Ring crossing (${result.ring.surfaces} raised surfaces, ${result.ring.lights.zero}/${result.ring.lights.full} lights), the wall jump (${result.wallJump.climb240.kicks} kicks up a 240 px face), the Narthex hub route (${result.hub.checkpoints.length} checkpoints, ${result.hub.doors.length} doors, ${result.hub.wallJumps} wall jumps, zero Relics) and ${result.npcs.length} NPC conversations (${result.npcs.map(n => `${n.id} ${n.topics} topics`).join(", ")}), the ${result.prologue.panels}-panel prologue, the inventory shell (${result.inventory.tabs} tabs), ${result.prologue.confessions} Confessions, and hub ambience (${result.ambience.samples} recorded sounds, ${result.ambience.beds} room beds, anvil on the hammer's strike, ${DOOR_FADE_OUT}-tick door fades), music (title theme, ${result.music.layers} hub layers), saves (round-trip, recovery, checkpoint respawn, Continue), actors (${result.actors.replays.join(", ")}), and the Wrath wing route both ways (${result.wrathRooms.length} rooms, ${result.wrath.checkpoints.length} checkpoints, ${result.wrath.climbs.length} named wall climbs, ${result.wrath.wallJumps} kicks, zero Relics, ${result.wrath.teachers.filter(t => t.warden).length} Warden duels and ${result.wrath.teachers.filter(t => t.cart).length} cart pogoes without a Ward lost) with its quarry art lit within the light budget, and the wing teachers replayed (${result.teachers.wardens.length} Slag Wardens placed clear, tell ${result.teachers.wardenTell.tell} ticks, ${result.teachers.drips.length} drips, the slag cart, the shrine kindled on arrival, rest and respawn in story and practice), and Malakor (the seal and the reveal, every move's tell and punish traced, avoidance in both phases and the Back-Hack without a Ward lost, and the zero-Relic win in ${result.malakor.win.hits} hits with ${result.malakor.win.staggers} stagger${result.malakor.win.staggers === 1 ? "" : "s"}, ${result.malakor.win.lost} Wards lost), and the altar and claim (the arch barred until a Relic is impaled, the choice and its cost, the ritual saved first and uninterruptible for ${result.altar.rite.ticks} ticks, a failed save giving nothing, paid-gate resume and retry, the claim saved at its first frame and run for ${result.altar.claim.ticks} ticks, a reload during the claim, the lock on the Ring breaking once, and Malakor kneeling spent), and the forge, Armory and first Confession (both forge choices saved before the ${result.forge.weapon.ticks}-tick forging and kept across a reload, the Chain-Whip equipped to slot II and swung, the Ember raising maximum Soul to ${result.forge.ember.soul}, nothing spent twice or on a failed save, Yseld's Tally saved as the saint's face swings and read in the inventory, and presented to Roland and kept), and the cues (all ${result.cues.emitted} cues the game emits voiced, ${result.cues.foley} new Milestone 3 voices, ${result.cues.recorded} of them recorded over their fallbacks, a bed in each of the wing's ${result.cues.wingBeds} rooms, the lock's crack on its snap, and in a full Malakor fight the seal, the reveal and the fall in order and every blow preceded by its tell's sound, at least ${Math.min(...Object.values(result.cues.leads))} ticks ahead), and Malakor's body box on his drawn back (${result.malakorBody.back} px behind his centre, drawn ${result.malakorBody.drawnBack}) and front (${result.malakorBody.front}, drawn ${result.malakorBody.drawnFront}), and the whole first boss in one story run (New Game from the title, the Censer given at the Wrath altar, the wing, Malakor and the claim, down to the Great Door as his lock breaks, then the lift home to the Narthex: ${result.campaign.checkpoints} checkpoints, ${result.campaign.seconds} s, no Ward lost, then Continue finding it all saved), and the Abyssal lift from a New Game (down to the Great Door hall in ${result.lift.leave} + ${result.lift.arrive} ticks and back, the Vessel held in the cage, the arrival saved and reloaded) and the Great Door drawn from the save in ${result.door.states.length} states (sockets, locks, chains, medallions, lights and its plain account), and the Ring moved to the Door (each claim fades to the Door, where its lock breaks once; a Milestone 3 save loads with its lock broken, and a claim saved before 4.3 breaks its lock the first time the Door is in view), and the Door opening (a seven-lock save before the Door opens it in ${result.opening.ticks} ticks, blaze, split and swing in order, the Vessel held, saved once and drawn open after a reload; never with six locks; the seventh lock first; practice too), and the Gilded Spire route both ways (${result.spireRooms.length} rooms, ${result.spire.checkpoints.length} checkpoints, ${result.spire.climbs.length} named wall climbs, ${result.spire.wallJumps} kicks, zero Relics, up the Bell Shaft and round the Choir Archive loop, the Choir Sentinel and the Bell Moth felled without a Ward lost) with its art lit within the light budget, and the Spire's enemies replayed (Sentinel tell ${result.spireEnemies.sentinel.tell} ticks, Moth tell ${result.spireEnemies.moth.tell}, both placed clear of the shrine, the ladder and the climb).`);
console.log(`Verified the finale in grey (5.4c): the Ascent played from three Wards to eight in ${(result.ascent.ticks / 60).toFixed(0)} s with every Relic returned, the six platforms and the climb in ${(result.climb.climbTicks / 60).toFixed(0)} s ahead of the void, falls and curtains costing a Ward, and a death on his stage waking at the shrine ${(result.ascentChecks.back / 60).toFixed(1)} s away.`);
console.log(`Verified the rooms beyond the Great Door (5.4): Up at the open Door and no other, ${result.beyond.checkpoints.length} checkpoints down to the sealed gate and back at zero Relics, ${(result.beyondChecks.runback / 60).toFixed(1)} s from the shrine to the hall after a death, saves held to an open Door, and Vespera's words right for ${result.beyondChecks.records} states of the seven Confessions.`);
console.log(`Verified Aurelia across ${result.aurelia.standing} standing positions, ${result.aurelia.claims.climbs} claims, ${result.aurelia.thresholds} threshold cases and ${result.aurelia.clears.length} zero-Ward-loss clears; a practised clear takes ${result.aurelia.pace} s. Shrine retry ${result.aurelia.retryTicks} ticks.`);
console.log(`Verified Pride's altar, Aurelia's claim from ${result.pride.claim.cases} endings (her win kept when the Vessel leaves or falls), Ansel's Hymnal, the Wing-Blades' forging and two beats, and the second boss in one story run (${result.pride.run.checkpoints} checkpoints, ${result.pride.run.seconds} s).`);
console.log(`Verified the Spire's sounds: a bed in each of its ${result.spireCues.beds} rooms, her theme replacing the drone once decoded, her Hymn's held note always stopped, and in ${result.spireCues.fights} whole fights (${result.spireCues.cues} cues) the seal, the reveal and the fall in order and every blow after its tell, at least ${Math.min(...Object.values(result.spireCues.leads))} ticks ahead.`);
console.log(`Verified the Vault's sounds: a bed in each of its ${result.vaultCues.beds} rooms, Midas-Vane's theme looping once decoded and stopping when he falls, and in ${result.vaultCues.fights} whole fights (${result.vaultCues.cues} cues) the seal, the reveal and the fall in order and every blow after its tell, at least ${Math.min(...Object.values(result.vaultCues.leads))} ticks ahead.`);
console.log(`Verified the Cloister's sounds: a bed in each of its ${result.cloisterCues.beds} rooms, Obediah's theme looping once decoded and stopping when he falls, in ${result.cloisterCues.fights} whole fights and two avoidance runs (${result.cloisterCues.cues} cues) the seal, the reveal and the fall in order and every blow after its tell, at least ${Math.min(...Object.values(result.cloisterCues.leads))} ticks ahead, and the Custodian's ${result.cloisterCues.swings} swings each after its tell, its weight landing after the swing.`);
console.log(`Verified the Gardens' sounds (4.8f): a bed in each of its ${result.gardensCues.beds} rooms, Syrinx's theme looping once decoded, lifting on the tick the great mirror bursts and stopping when she falls, in a whole fight and two avoidance runs (${result.gardensCues.cues} cues) the seal, the reveal and the fall in order and every blow after its tell, at least ${Math.min(...Object.values(result.gardensCues.leads))} ticks ahead, and the Sentry's ${result.gardensCues.thrusts} thrusts and the Moth's ${result.gardensCues.sweeps} sweeps each after its own.`);
console.log(`Verified the Sanctum's sounds (4.9f): a bed in each of its ${result.sanctumCues.beds} rooms, Ignis's theme looping once decoded, lifting on the tick the great heart opens, silent through each Hush (${result.sanctumCues.hushes}) and lifted again after it, and stopping when she falls, in a whole fight and two avoidance runs (${result.sanctumCues.cues} cues) the seal, the reveal, the heart and the fall in order and every blow after its tell, at least ${Math.min(...Object.values(result.sanctumCues.leads))} ticks ahead, and the Penitent's ${result.sanctumCues.slams} slams and the Moth's ${result.sanctumCues.swings} swings each after its own.`);
console.log(`Verified the Maw's sounds (4.10f): a bed in each of its ${result.mawCues.beds} rooms, Vorag's theme looping once decoded, lifting on the tick the tide comes in, silent with the room's bed through each Great Draught (${result.mawCues.draughts}) and lifted again after it, and stopping when he falls, in a whole fight, two avoidance runs and a swallowing (${result.mawCues.cues} cues) the seal, the reveal, the tide and the fall in order and every blow after its tell, at least ${Math.min(...Object.values(result.mawCues.leads))} ticks ahead, the Crawler's ${result.mawCues.snaps} bites and the Leech's ${result.mawCues.lunges} lunges each after its own, the cistern heard once on the pull, and the Greatsword's own swing, its groove filling on blow ${result.mawCues.groove} and its draught on the tick the Ward comes back.`);
console.log(`Verified the Vault of Gilded Sorrow route both ways (${result.vaultRooms.length} rooms, ${result.vault.checkpoints.length} checkpoints, ${result.vault.climbs.length} named wall climbs, ${result.vault.wallJumps} kicks, zero Relics, the Brass Bailiff felled twice and the Coin Scarab once without a Ward lost) with its art lit within the light budget, the Vault's enemies replayed (Bailiff tell ${result.vaultEnemies.bailiff.tell} ticks, its flail landing wherever it is raised at a Vessel standing still, the shield turning a strike from the front and not one from behind, the Chain-Whip piercing it; Scarab tell ${result.vaultEnemies.scarab.tell} ticks, its roll never leaving the landing, harmless on its back), and the assay flue walked both ways to the Assayer's Loft; in the story the Loft's hatch stays barred until the Vessel comes through from the Vault, saved at once (${result.vaultLatch.latched.join(", ")}) and kept across a reload.`);
console.log(`Verified Midas-Vane (4.6d): the seal and the reveal with its first ${result.midas.collection ? 4 : 0} coins, every move's tell and punish traced, avoidance in both phases and the Back Tally without a Ward lost, a full Collection of 16 coins cleared from ${result.midas.collection.spots} floor spots and both ledges, ${result.midas.rests.tried} knocked coins all come to rest on the open floor, a Vessel over or inside him never struck as he rises from a kneel (${result.midas.rise.length} cases, pushed out onto the open walk), the zero-Relic win in ${result.midas.win.hits} hits with ${result.midas.win.staggers} stagger${result.midas.win.staggers === 1 ? "" : "s"} and ${result.midas.win.lost} Wards lost, and a practised clear of ${result.midas.pace.mean} s (${result.midas.pace.range.join("–")}).`);
console.log(`Verified Greed's rewards (4.6e): Greed's altar (the arch barred until a Relic is impaled, any Relic opening it, kept across a reload), Midas-Vane's claim from ${result.greed.claim.cases} endings (on the floor, on both ledges, running for the door, dying on the last blow, and R in story and practice) saved at its first frame with his lock breaking once at the Great Door, him kneeling spent after, Odile's Ledger reached at zero Relics on the Ledger Room's loft and presented to Roland, the Bent Penny forged into the Aureate Chakram or burned for an Ember, the chakram striking once in the hand and ${result.greed.chakram.hits} times thrown, and the third boss in one story run (${result.greed.run.checkpoints} checkpoints, ${result.greed.run.seconds} s, no Ward lost).`);
console.log(`Verified both bosses in one story run: New Game, Malakor and home (${result.spireCampaign.first.seconds} s), then Continue, the Wings given at Pride's altar, the Spire, Aurelia, her claim and the lift home (${result.spireCampaign.checkpoints} checkpoints, ${result.spireCampaign.doors} doors, ${result.spireCampaign.wallJumps} wall jumps, ${result.spireCampaign.seconds} s, no Ward lost), and Continue again finding both Keepers down, both locks broken and both Remembrances unspent; the Spire's Sentinel and Moth stay down through doors and return on a rest or a death (${result.spireRespawn.length} cases).`);
console.log(`Verified three bosses in one story run: the first two as above (${result.vaultCampaign.first} s and ${result.vaultCampaign.second} s), then Continue, the Crown given at Greed's altar, the Vault with its Bailiff and Scarab, the assay flue both ways, Midas-Vane fought to his knees in ${(result.vaultCampaign.fight.ticks / 60).toFixed(1)} s, his claim and the lift home (${result.vaultCampaign.checkpoints} checkpoints, ${result.vaultCampaign.doors} doors, ${result.vaultCampaign.wallJumps} wall jumps, ${result.vaultCampaign.seconds} s, no Ward lost), and Continue again finding all three Keepers down, their locks broken and three Remembrances unspent; the Vault's Bailiff and Scarab stay down through doors and return on a rest or a death (${result.vaultRespawn.length} cases).`);
console.log(`Verified four bosses in one story run: the three above, then Continue, the Aegis given at Sloth's altar, the Cloister with its Custodian and Bell Moth, the rope walk both ways, Obediah fought to his fall in ${(result.cloisterCampaign.fight.ticks / 60).toFixed(1)} s, his claim and the lift home (${result.cloisterCampaign.checkpoints} checkpoints, ${result.cloisterCampaign.doors} doors, ${result.cloisterCampaign.wallJumps} wall jumps, ${result.cloisterCampaign.seconds} s, no Ward lost), and Continue again finding all four Keepers down, their locks broken and four Remembrances unspent; the Cloister's Custodian and Bell Moth stay down through doors and return on a rest or a death (${result.cloisterRespawn.length} cases).`);
console.log(`Verified five bosses in one story run: the four above, then Continue, the Veil given at Envy's altar, the Gardens with their Sentry and Moth, the false mirror, the silvered corridor both ways, Syrinx fought to her fall in ${(result.gardensCampaign.fight.ticks / 60).toFixed(1)} s, her claim and the lift home (${result.gardensCampaign.checkpoints} checkpoints, ${result.gardensCampaign.doors} doors, ${result.gardensCampaign.wallJumps} wall jumps, ${result.gardensCampaign.seconds} s, no Ward lost), and Continue again with all five down, their locks broken, five Relics given and five Remembrances unspent; the Gardens' enemies stay felled through the doors and come back on a rest or a death (${result.gardensRespawn.join(", ")}).`);
console.log(`Verified six bosses in one story run: the five above, then Continue, the Lantern given at Lust's altar, the Sanctum with its Penitent and Censer Moth, the niche, Ignis fought to her fall in ${(result.sanctumCampaign.fight.ticks / 60).toFixed(1)} s, her claim and the lift home (${result.sanctumCampaign.checkpoints} checkpoints, ${result.sanctumCampaign.doors} doors, ${result.sanctumCampaign.wallJumps} wall jumps, ${result.sanctumCampaign.seconds} s, no Ward lost), and Continue again with all six down, their locks broken, the Great Door still shut, six Relics given and six Remembrances unspent; the Sanctum's enemies stay felled through doors and return on a rest or a death (${result.sanctumRespawn.length} cases).`);
console.log(`Verified all seven bosses in one story run: the six above, then Continue, the Chalice, the last Relic, given at Gluttony's altar, the Maw with its Rib Crawler, Vorag fought to his fall in ${(result.mawCampaign.fight.ticks / 60).toFixed(1)} s, his claim, the seventh lock and the Great Door opening by itself (${result.mawCampaign.opening} ticks), saved open; then, with no Relic, back through the Maw for the lever, the Leech and Brann's Count, and home (${result.mawCampaign.checkpoints} checkpoints, ${result.mawCampaign.doors} doors, ${result.mawCampaign.seconds} s, no Ward lost), and Continue again with all seven down, the Door open and not opening twice, and seven Remembrances unspent; the Maw's enemies stay felled through doors and return on a rest or a death, the cistern staying dry (${result.mawRespawn.length} cases).`);
console.log(`Verified the Aegis's parry against all ${result.parry.length} foes with a blow it can turn: a parry turns the whole blow (up to ${Math.max(...result.parry.map(r => r.contact))} ticks on the Vessel), from the side it faces and no other, and an unblockable blow still lands (${result.parry.reduce((n, r) => n + r.parries, 0)} parries).`);
console.log(`Verified the Clockwork Cloister route both ways (${result.cloisterRooms.length} rooms, ${result.cloister.checkpoints.length} checkpoints, ${result.cloister.climbs.length} named wall climbs, ${result.cloister.wallJumps} kicks, zero Relics, the Clockwork Custodian felled twice and the Bell Moth once without a Ward lost) with its art lit within the light budget, the Custodian replayed (tell ${result.cloisterEnemies.custodian.tell} ticks, its weight landing wherever it winds at a Vessel standing still and never off the court floor, ${result.cloisterEnemies.custodian.answers.under} steps in under the arc and ${result.cloisterEnemies.custodian.answers.out} back out past it without a Ward lost), the Bell Moth returned under the alcove and clear of the climb, and the rope walk crossed both ways between the Counterweight tower (${result.cloisterLatch.cloisterEnd.x},${result.cloisterLatch.cloisterEnd.feet}) and the Pilgrims' buttress (${result.cloisterLatch.spireEnd.x},${result.cloisterLatch.spireEnd.feet}); in the story the Spire's gate stays barred until the Vessel comes across from the Cloister, saved at once (${result.cloisterLatch.latched.join(", ")}) and kept across a reload, and Sloth's arch stays a paid gate.`);
console.log(`Verified the Osseous Maw route both ways (${result.mawRooms.length} rooms, ${result.maw.checkpoints.length} checkpoints, ${new Set(result.maw.climbs.map(c => `${c.room} ${c.name}`)).size} named wall climbs, ${result.maw.wallJumps} wall jumps, ${result.maw.ticks} ticks) at zero Relics and full Wards, with the cistern full and with it drained; every room's art within 32 lights. The lever empties the cistern in ${result.mawCistern.ticks} ticks, once and for good. The linen cartway opens from the Rib Walk, and none of the ${result.mawLatch.passages.length} passage ends opens into a wing whose arch is unpaid (4.10b). The Rib Crawler, felled twice, and the Cistern Leech, once, cost no Ward: the Crawler's shut ribs turn every blow, and its bite, after ${result.mawEnemies.crawler.tell} ticks of tell, takes all ${result.mawEnemies.crawler.bites} places left in its mouth and none of ${result.mawEnemies.crawler.steps} steps back out of it; the Leech cannot be touched under the water, is met only once the cistern is dry, and its lunge is jumped in all ${result.mawEnemies.leech.answers} tries from ${result.mawEnemies.leech.lunges} places (4.10c).`);
console.log(`Verified the Ruby Sanctum route both ways (${result.sanctumRooms.length} rooms, ${result.sanctum.checkpoints.length} checkpoints, ${new Set(result.sanctum.climbs.map(c => `${c.room} ${c.name}`)).size} named wall climbs, ${result.sanctum.wallJumps} wall jumps, ${result.sanctum.ticks} ticks) at zero Relics and full Wards: the candle-wheels, both stacked flights, the wax buttress and its cleft, the Votive Niche, the trough and both forge ledges; every room's art within 32 lights (4.9b). The Wax Penitent, felled twice, and the Censer Moth, once, cost no Ward: the Penitent hears a blow, a dash and a landing but never a step, its ${result.sanctumEnemies.penitent.blows} blows each land where the sound was after ${result.sanctumEnemies.penitent.tell} ticks of tell and are stepped out of or jumped; the Moth's censer is jumped from ${result.sanctumEnemies.moth.woke} places on its platform after ${result.sanctumEnemies.moth.tell}, and it wakes for nobody off it (4.9c).`);
console.log(`Verified the Mirror-Spire Gardens route both ways (${result.gardensRooms.length} rooms, ${result.gardens.checkpoints.length} checkpoints, ${result.gardens.climbs.length} named wall climbs, ${result.gardens.wallJumps} wall kicks) and the silvered corridor between the court and the terrace, latched open from the corridor once in the story, with zero Relics; the true mirrors always reflect the Vessel and the false one never does; the Glass Sentry and the Mirror Moth each tell before every blow (${result.gardensEnemies.sentry.thrusts} thrusts, ${result.gardensEnemies.moth.woke} sweeps replayed) and are felled with no Ward lost`);
console.log(`Verified Obediah (4.7d): the seal and the waking, the clock tightening unhit to ${result.obediah.clock.floor} ticks a beat and slowed 3 a blow (${result.obediah.clock.slowed.join(", ")}) until he sleeps standing, every tell above its floor at the fastest tempo, every move begun on a beat, avoidance in both phases without a Ward lost, every move answered from ${result.obediah.spots.spots} floor and ledge spots at the fastest and slowest tempo, the lowered pendulum ${result.obediah.pendulum.top} px up from the floor between x ${result.obediah.pendulum.sweep.join(" and ")} and never over a ledge, a Vessel over or inside him never struck as he rises (${result.obediah.rise} cases), the zero-Relic win in ${result.obediah.win.hits} hits (${result.obediah.win.staggers} staggers, ${result.obediah.win.sleeps} sleeps, no Ward lost), the fight on the Cloister route (${(result.cloister.duels.obediah.ticks / 60).toFixed(1)} s), and a practised clear of ${result.obediah.pace.mean} s (${result.obediah.pace.range.join("–")}).`);
console.log(`Verified Syrinx (4.8d): the seal and the reveal, her reflections (each retracing ${result.syrinx.reflections.path} ticks of the Vessel's own path to the pixel, glinting 20 ticks before every swing, harmless but for the blade, ringing under a strike and broken by a pogo whatever they copied (${Object.keys(result.syrinx.breakable).length} paths), capped at two and then three, never striking while her own blade is out), avoidance in both phases without a Ward lost, every move answered from ${result.syrinx.spots} floor and ledge spots, a Vessel over or inside her never struck as she rises (${result.syrinx.rise} cases), one ride on her head worth ${result.syrinx.ride.most} hit, ${result.syrinx.echo.runs} echoes kept inside their drawn line, two zero-Relic wins with no Ward lost (one breaking ${result.syrinx.wins[0].breaks} reflections, one breaking none through a crowd of ${result.syrinx.wins[1].crowd} and ${result.syrinx.wins[1].strikes} strikes), the fight on the Gardens route (${(result.gardens.duels.syrinx.ticks / 60).toFixed(1)} s), and a practised clear of ${result.syrinx.pace.mean} s (${result.syrinx.pace.range.join("–")}, ${result.syrinx.pace.outside} of ${result.syrinx.pace.of} outside 95–115), or ${result.syrinx.pace.stubborn} s breaking no reflection.`);
console.log(`Verified Ending A (5.6): offered only at the gate, only once Vespera is dead, and asked twice; a save that fails begins nothing; closed at any of ${result.ending.beats} beats it opens again on its ${result.ending.panels}-part epilogue, and once read, Continue wakes the Vessel at the shrine with Vespera waiting; ${result.ending.lines} lines right for every count of pages; and the whole story from New Game to the seal in one run, the last stretch in ${result.mawCampaign.seal.seconds} s with Vespera beaten in ${(result.mawCampaign.seal.fight / 60).toFixed(1)} s, no Ward lost`);
{ const r = result.release; console.log(`Verified the offline release's parts (5.13): saving killed at ${r.saved.kills} moments and the save whole each time; the demo sealed at six arches and inside ${r.demo.rooms.length} rooms; the pause menu; movement smoothing on over five rooms without changing the rules`); }
{ const f = result.finaleCues; console.log(`Verified the finale's sounds (5.11): a bed in every room past the Door, both themes opening once and looping, lifting where the fights turn and silent for the pages and the last cut, each ending's music once through; all ${f.recorded} recorded cues heard in play (${f.cues} cues; ${f.stones} stones on the Ascent), and every blow after its tell (fewest ticks: ${Object.entries(f.leads).map(([k, v]) => `${k} ${v}`).join(", ")}).`); }
{ const o = result.oath, r = result.oathRun;
console.log(`Verified Ending B (5.10): kept at the last cut; closed at any of ${o.beats} beats it opens again on the Ring; a disk that refuses costs nothing once it recovers; the walk is the player's own, ${o.walk} s with ${o.line} s a voice; every part drawn, ${o.most} pieces at most; Continue wakes the Vessel at the shrine as it was before Vespera; and one story run on seven signed Confessions, Vespera freed, the Ascent, both halves of Nehushtar and the road, in ${r.minutes} minutes with no death.`); }
console.log(`Verified the down-slash bouncing off any part of a body, flank, chest and below, on all ${result.pogoAny.kinds.length} kinds of enemy and Keeper tall enough to be struck under the head`);
{ const n = result.nehushtar, f = result.nehushtarFights, p = result.nehushtarPace, t = result.tearing, spots = ["1a", "1b", "1c", "2a", "2b", "2c"].reduce((s, k) => s + result[`nehushtarSpots${k}`], 0);
console.log(`Verified Nehushtar (5.9a) at full strength with the Oathblade: ${spots} pairs of an attack and a place answered with no Ward lost, the dash asked only by the curtain; ${f.avoid.seconds} s of phases 1 and 2 outlasted whole; phases 1-3 won with ${f.wins.join(", ")} Wards of 8 left; practised clears ${p.range.join("-")} s, ${p.mean} on average; never the Table with the Hours or the curtain, nor the Tithe with the curtain, in ${n.casts} casts; two Wards a blow, one from the teeth. The tearing-out: ${t.beats} beats closed and opened again, saved at the foot of the Ascent and at each Relic, a death on his stage back at the shrine whole.`); }
{ const p = result.heightsPace, w = result.heightsFights;
console.log(`Verified the second half of Nehushtar (5.9b): ${result.heightsSpotsa + result.heightsSpotsb + result.heightsSpotsc} pairs of an attack and a place on the six stones answered with no Ward lost; won from the six stones to the last cut with ${w.map(r => r.wards).join(", ")} Wards of 8 left; practised ${p.range.join("-")} s, ${p.mean} on average, the climb included; the break quiet for ${(result.heights.quiet / 60).toFixed(1)} s, his health carried up, every perch in reach of two stones, the void held back until the climb, and the last cut waited for.`); }
{ const g = result.vespera, f = result.vesperaFights, t = result.vesperaPace;
console.log(`Verified Vespera (5.5) at zero Relics with the Oathblade: ${result.vesperaSpots1 + result.vesperaSpots2} pairs of a move and a place answered with no Ward lost; the leash jumped from every distance (she kneels ${f.kneels.join(", ")} ticks) and never twice running; won without it in ${f.wins[0].seconds} s and with it in ${f.wins[1].seconds} s, no Ward lost; practised clears ${t.always.mean} s calling her back (${t.always.range.join("-")}) and ${t.any.mean} s not (${t.any.range.join("-")}); careless play loses; freed by hand at ${Object.keys(g.beats).length} beats with seven signed pages, never without; her death and her freeing survive a reload; ${g.drawn.ticks} ticks drawn`); }
{ const g = { ...result.vorag, ...result.voragFights }, t = result.voragPace, w = m => g.windows[m].map((x, i) => x.punish ? `${m} ${i + 1}: ${x.tell[0]}/${x.punish[0]}` : "").filter(Boolean).join(", ");
console.log(`Verified Vorag (4.10d) at zero Relics with the Oathblade: ${g.spots} pairs of a move and a place answered with no Ward lost, in both phases and with the hall dry; the further the bait, the longer he lies (${g.bait.slice(0, 4).map(b => b[2]).join(", ")} ticks); nowhere to hide (${g.hiding.places} places, each struck inside ${(g.hiding.longest / 60).toFixed(1)} s); ${g.careless.runs} careless fights, none free, a win costing ${g.careless.least} Wards at the least; a greedy player who cuts at every chance takes ${g.greed[4].mean} s at the water's edge, ${g.greed[112].mean} s far back and ${g.greed[-104].mean} s in the pool; the Draught walked out of from ${g.draught.walked} places by a Vessel 20 ticks late, and a swallow costing one Ward and never two (${g.draught.swallowed}); under the water ${g.avoidance.map(a => a.hidden.worst).join(" and ")} ticks at a time at most; ${g.drawn.ticks} ticks drawn. Two wins with no Ward lost, ${g.wins.map(x => `on ${x.bait} baits ${x.seconds} s`).join(" and ")}; practised clears ${t.mean} s (${t.range.join("–")}, ${t.outside} of ${t.of} outside 95–115). Shortest tell/punish: ${["bite", "lash", "retch", "rising", "draught"].map(w).join(", ")}`); }
{ const g = result.ignis, w = m => `${m} ${g.windows[m].tell[0]}/${g.windows[m].punish[0]}`;
console.log(`Verified Ignis (4.9d) at zero Relics with the Oathblade: ${g.spots} pairs of her place and a sound answered with no Ward lost in both phases; blows, dashes and landings heard and steps never; nowhere to hide (${g.hiding.places} silent places, each found inside ${(g.hiding.longest / 60).toFixed(1)} s); ${g.loud.runs} thoughtless fights, none free; the bells (${g.bells} rings) draw her and deafen her; the Hush kept from ${g.hush.kept} and broken ${g.hush.broken} ways without a Ward; ${g.drawn.ticks} ticks drawn. Two wins with no Ward lost, ${g.wins.map(x => `${x.bells ? "ringing the bells" : "never touching one"} ${x.seconds} s`).join(" and ")}; practised clears ${g.pace.mean} s (${g.pace.range.join("-")}), without the bells ${g.plain.mean} s. Tell/punish: ${["swing", "light", "hands", "hush"].map(w).join(", ")}. On the Sanctum route she falls in ${(result.sanctum.duels.ignis.ticks / 60).toFixed(1)} s.`); }
console.log(`Verified Envy's rewards (4.8e): Envy's altar (the arch barred until a Relic is impaled, any Relic opening it, kept across a reload), Syrinx's claim from ${result.envy.claim.cases} endings (the Vessel on the floor, on both ledges, running for the door and dying on the last blow; she struck down high over the floor and over each ledge; R in story and practice) saved at its first frame, her Remembrance leaving the last glass only once it stands, her lock breaking once at the Great Door, her kneeling spent after, her Confession found at zero Relics past the bench behind the false mirror and presented to Roland, the Back of the Glass forged into the Mirage Twin-Spear or burned for an Ember, the spear's thrust (${result.envy.spear.thrust}) repeated by its shadow (${result.envy.spear.shadow}) ${result.envy.spear.wait} ticks on from where the Vessel struck, and the fifth wing in one story run (${result.envy.run.checkpoints} checkpoints, ${result.envy.run.seconds} s, no Ward lost).`);
console.log(`Verified Gluttony's rewards (4.10e): Gluttony's altar (the arch barred until a Relic is impaled, any Relic opening it, kept across a reload, Sloth's altar in the same room unpaid by it), Vorag's claim from ${result.gluttony.claim.cases} endings (the Vessel on both banks, both ledges and in the pool, running for the door, in his mouth, and dying on the last blow; he in the middle of every move, on each side, on the stone and on the bed; R in story and practice) saved at its first frame, his Remembrance leaving his mouth at ${result.gluttony.claim.latest} of 150 at the latest, him lying spent after, Brann's Count found at zero Relics from the lever and presented, the Supper Token spent once at the forge for the Greatsword or an Ember, the Greatsword's blow (${result.gluttony.sword.cut}) landing once on its arc at both facings and overhead, its bite (${result.gluttony.sword.bite}) giving back one Ward only after ${result.gluttony.sword.blows} blows have landed, being struck spilling them, careless fights won with it ${Object.values(result.greatswordCareless).map(r => r.bite).join(", ")} of 40 against the seven Keepers (with Focus instead, ${Object.values(result.greatswordCareless).map(r => r.focus).join(", ")}), the claim, the forging and the sword drawn where they are and as far as they hit; one story run of ${result.gluttonyRun.checkpoints} checkpoints in ${result.gluttonyRun.seconds} s with no Ward lost.`);
console.log(`Verified Lust's rewards (4.9e): Lust's altar (the arch barred until a Relic is impaled, any Relic opening it, kept across a reload, Greed's altar in the same room unpaid by it), Ignis's claim from ${result.lust.claim.cases} endings (the Vessel on the floor, on both ledges, running for the door, close beside her and dying on the last blow; she at either wall and in the middle of six moves; R in story and practice) saved at its first frame, the last wick leaving her hands by tick ${result.lust.claim.latest} and only once her candles are out, her lock breaking once at the Great Door, her kneeling spent after, Perrin's Last Watch found at zero Relics at the Votive Niche's grille end and presented to Roland, the Wick End forged into the Cinder-Thorn Scythe or burned for an Ember, the scythe's sweep (${result.lust.scythe.cut}) drawn to its reach at every facing, its ring of fire burning ${result.lust.scythe.burns} times (${result.lust.scythe.burn} each) inside its drawn flames, no weapon stopping the game where a shield is raised (${result.lust.shields} cases) and every weapon striking up to the left as to the right, and the sixth wing in one story run (${result.lust.run.checkpoints} checkpoints, ${result.lust.run.seconds} s, no Ward lost).`);
console.log(`Verified Sloth's rewards (4.7e): Sloth's altar (the arch barred until a Relic is impaled, any Relic opening it, kept across a reload), Obediah's claim from ${result.sloth.claim.cases} endings (on the floor, on both ledges, running for the door, dying on the last blow, and R in story and practice) saved at its first frame with his lock breaking once at the Great Door, him lying spent after, his Last Drawing found at zero Relics under his pinned drawing in the Keeper's Workshop and presented to Roland, the Quiet Clapper forged into the Sanctuary Bell-Staff or burned for an Ember, the staff striking once in the hand and its ground chime ringing out ${result.sloth.staff.chimeTicks} ticks (${result.sloth.staff.hits} hit), and the fourth boss in one story run (${result.sloth.run.checkpoints} checkpoints, ${result.sloth.run.seconds} s, no Ward lost).`);
console.log(`Verified the balance (5.1): struck, Focus waits ${result.focusWait.began} ticks and gives its Ward at ${result.focusWait.healed}; careless play over all seven Keepers wins ${WEAPONS.map((w, i) => `${result[`careless${i}`].total} (${w.name})`).join(", ")} of 140.`);
