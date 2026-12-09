// The Wrath wing route (Milestone 3.4), replayed with the production controller, zero Relics,
// zero Soul and the Oathblade: from the West Walk's Wrath arch through Furnace Walk, Slag Stairs
// (head and foot, with a side trip up to the Assayer's Loft), the Offering Floor and onto the
// Cinder-Anvil's anvil-altar, then all the way back to the arch. Every rise beyond a base jump
// is a wall climb taken from the room's `climbs` sidecar (rooms.js), and every named climb is used.
// The wing's teachers (3.5) are live: the route duels each Slag Warden (jumping its sweep and
// striking in the punish), pogoes over the slag cart, waits out the drips, and rests at the
// Offering Floor's station, without losing a Ward.
import assert from "node:assert/strict";
import { DOOR_WATCH } from "../src/game/door.js";
import { MOVE } from "../src/engine/physics.js";
import { arrivalAt, buildRoom } from "../src/game/rooms.js";
import { CART, DRIP } from "../src/game/hazards.js";
import { caps } from "../src/game/progression.js";
import { Saves, memoryStore, newCampaign, validate } from "../src/engine/storage.js";
import { Practice, REST_TICKS } from "../src/game/practice.js";
import { WARDEN } from "../src/game/actors.js";
import { hubDriver } from "./hub-routes.mjs";
import { malakorBot } from "./malakor-routes.mjs";
import { CLAIM } from "../src/game/altar.js";

const DECEL = MOVE.runDecel / 3600;

// Teacher answers shared by the route and the replays. `d` is a hubDriver.
export function teacherMoves(d) {
  const room = () => d.game.room, p = () => d.game.player, { input, settle } = d;
  const steer = x => {
    const { vx } = p().b, dx = x - p().x;
    if (Math.abs(dx) < 0.75) return 0;
    return Math.sign(vx) === Math.sign(dx) && Math.abs(dx) <= (vx * vx) / (2 * DECEL) ? 0 : Math.sign(dx);
  };
  // Walk to x, holding short of a drip's column while a drop is due (it crosses right after one).
  function walk(x) {
    const id = room().id;
    for (let i = 0; i < 3000; i++) {
      if (room().id !== id) return;
      const dir = Math.sign(x - p().x);
      const held = (room().hazards ?? []).some(h => {
        if (h.kind !== "drip") return false;
        const ahead = (h.x - p().x) * dir;
        return ahead >= 12 && ahead < 28 && h.dangerIn(room().age) < 20;
      });
      const move = !p().b.grounded || held ? 0 : steer(x);
      if (!held && !move && p().b.grounded && Math.abs(p().b.vx) < 1e-6) return;
      input(1, move);
    }
    throw new Error(`walk(${x}) in ${id} did not settle at ${p().x},${p().feet}`);
  }
  // Fight a Slag Warden on the Vessel's floor: close to striking range, jump straight up as its
  // tell ends so the weight runs underneath, then strike while it stands bent over the chain.
  function duel(id) {
    const swings = { jumps: 0, strikes: 0 };
    for (let i = 0; i < 4000; i++) {
      const w = room().actors.find(a => a.id === id);
      if (!w || !w.alive) { settle(); return swings; }
      const P = p(), dx = w.x - P.x, gap = Math.abs(dx), dir = Math.sign(dx) || 1;
      if (!P.b.grounded) { input(1, 0); continue; }
      if (w.state === "tell" && w.timer >= WARDEN.tell - 4) { swings.jumps++; input(1, 0, { jump: true }); continue; }
      if (w.state === "tell" || w.state === "sweep") { input(1, 0); continue; }
      if (gap > 32) { input(1, dir); continue; }
      if (gap < 22) { input(1, -dir); continue; }
      if (P.b.facing !== dir) { input(1, dir); continue; }
      if (!P.action) swings.strikes++;
      input(1, 0, P.action ? {} : { command: "attack" });
    }
    throw new Error(`The duel with ${id} did not end`);
  }
  // Wait outside the rail for the slag cart to come at the Vessel, jump toward it and pogo off
  // its heap, landing behind it.
  function pogoCart(dir, lead = 80) {
    const cart = room().hazards.find(h => h.kind === "cart");
    for (let i = 0; i < 1200; i++) {
      if (cart.dir === -dir && (cart.x - p().x) * dir <= lead) break;
      input(1, 0);
    }
    const hits = d.game.player.pogoHitId;
    let bounced = false;
    input(1, dir, { jump: true });
    for (let i = 1; i < 240; i++) {
      if (p().b.grounded && i > 3) break;
      input(1, dir, i === 4 ? { command: "attack", down: true } : {});
      if (p().pogoHitId === cart.id) bounced = true;
    }
    void hits;
    assert(bounced, `The Vessel must pogo off the slag cart in ${room().id}`);
    assert((p().x - cart.x) * dir > 24, "The pogo carries the Vessel past the cart");
  }
  // Rest at the room's station (Up), and wait out the kneel.
  function rest() {
    settle();
    input(1, 0, { up: true });
    assert(d.game.resting, `The Vessel must rest at ${room().id}'s station`);
    input(REST_TICKS + 2, 0);
  }
  // Wait until fn() holds.
  function wait(fn, ticks = 1200) { for (let i = 0; i < ticks && !fn(); i++) input(1, 0); assert(fn(), "wait timed out"); }
  return { walk, duel, pogoCart, rest, wait };
}

export const WRATH_ROOMS = ["furnace-walk", "slag-stairs", "slag-stairs-foot", "assayers-loft", "offering-floor", "cinder-anvil"];

// `game`: a story game already standing at the Wrath arch with its gate paid (the Milestone 3
// campaign proof); the route then runs to the lock breaking on the Ring and stops there.
export function wrathRoute({ game = null } = {}) {
  const story = Boolean(game);
  const d = hubDriver(game ?? new Practice(() => {}, "west-walk"), { soulFree: true, worn: game?.player.wornCount ?? 0 });
  const { leap, climb, descend, wallClimb, enter, door, settle, input } = d;
  const { walk, duel, pogoCart, rest, wait } = teacherMoves(d);
  const room = () => d.game.room, p = () => d.game.player;
  const used = [], teachers = [];
  // Every checkpoint also proves no Ward was lost on the way.
  const wards = p().hp;
  const mark = (label, ...rest) => { d.mark(label, ...rest); assert.equal(p().hp, wards, `${label}: a Ward was lost`); };
  // A named wall climb: stand 2 px off the face at its foot, then kick up it to its top.
  function named(name) {
    const c = room().climbs.find(c => c.name === name);
    assert(c, `${room().id} has no climb named ${name}`);
    walk(c.x - c.side * 6);
    assert(Math.abs(p().feet - c.from) < 1e-6, `${name} starts at feet ${c.from}, the Vessel is at ${p().feet}`);
    const kicks = d.wallJumps;
    wallClimb(c.side, c.to);
    mark(name, room().id, c.to);
    used.push({ room: room().id, name, kicks: d.wallJumps - kicks });
  }
  // Walk off an edge into the stacked room below (or fall through it) and land.
  function drop(x, to, feet) {
    door(() => walk(x), to);
    settle();
    assert(Math.abs(p().feet - feet) < 1e-6, `Expected to land at ${feet} in ${to}, got ${p().feet}`);
  }

  // Out: the West Walk's forge hall to the Wrath arch.
  if (!story) { mark("West Walk terrace", "west-walk", 224); descend(600, 296); }
  walk(412);
  mark("Wrath arch", "west-walk", 296, 412);
  door(enter, "furnace-walk");
  mark("Furnace Walk landing", "furnace-walk", 240, 52);
  walk(232); mark("Furnace Walk quarry floor, walked down", "furnace-walk", 288);
  teachers.push({ room: "furnace-walk", warden: "warden-floor", ...duel("warden-floor") });
  mark("Slag Warden down", "furnace-walk", 288);
  walk(440);
  named("Furnace mass, west face");
  walk(566); mark("Below the mass, clear of the rail", "furnace-walk", 288, 566);
  pogoCart(1); settle(); mark("Over the slag cart by pogo", "furnace-walk", 288);
  teachers.push({ room: "furnace-walk", cart: "east" });
  climb(812, 840); mark("East terrace, one jump", "furnace-walk", 256);
  door(() => walk(958), "slag-stairs");
  mark("Slag Stairs entry ledge", "slag-stairs", 248, 32);
  walk(300); mark("Slag Stairs landing, walked down", "slag-stairs", 304);
  // Side trip: over the pit to the assay tower and up into the Assayer's Loft.
  climb(318, 400); mark("Shelf over the pit", "slag-stairs", 280);
  climb(428, 500); mark("East ledge", "slag-stairs", 304);
  named("Assay buttress, west face");
  named("Assay tower, west face");
  walk(598); leap(576); mark("Loft shelf", "slag-stairs", 24);
  leap(576); mark("Loft opening shelf, up through the ceiling", "assayers-loft", 352);
  leap(540); mark("Loft floor", "assayers-loft", 320);
  walk(80); mark("Assayer's platform, walked up", "assayers-loft", 272);
  // Back down through the opening onto the tower, down the buttress and back over the pit.
  drop(604, "slag-stairs", 56); mark("Tower top from the loft", "slag-stairs", 56);
  walk(560); mark("Buttress top", "slag-stairs", 176);
  walk(530); mark("East ledge again", "slag-stairs", 304);
  climb(484, 420); mark("Shelf over the pit again", "slag-stairs", 280);
  climb(372, 300); mark("Slag Stairs landing again", "slag-stairs", 304);
  // Down the pit shelves and through the floor to the foot.
  walk(330); mark("Pit shelf", "slag-stairs", 328);
  walk(368); mark("Low pit shelf", "slag-stairs", 352);
  drop(420, "slag-stairs-foot", 312);
  mark("Slag Stairs foot", "slag-stairs-foot", 312);
  door(() => walk(640), "offering-floor");
  mark("Offering Floor", "offering-floor", 312, 32);
  walk(100); rest(); mark("Rested at the station", "offering-floor", 312, 100);
  named("Offering terrace, west face");
  teachers.push({ room: "offering-floor", warden: "warden-terrace", ...duel("warden-terrace") });
  mark("Terrace Warden down", "offering-floor", 256);
  walk(760); mark("Quiet antechamber, walked down", "offering-floor", 288);
  door(() => walk(960), "cinder-anvil");
  mark("Cinder-Anvil", "cinder-anvil", 296, 56);
  // Malakor (3.6): the seal drops behind the Vessel and the fight is fought to the kneel by the
  // proof's bot (tools/malakor-routes.mjs), without a Ward lost. The door opens again after.
  const boss = room().actors.find(a => a.kind === "malakor"), bot = malakorBot(d.game);
  for (let i = 0; i < 9000 && boss.state !== "defeated"; i++) input(1, 0, bot());
  assert.equal(boss.state, "defeated", "The route must bring Malakor to his knees");
  assert(!room().sealed, "The seal lifts when he kneels");
  settle();
  mark("Malakor kneels", "cinder-anvil", 296);

  // The claim (3.7): his line, then 2,500 ms of the claim with the Vessel held still, then the
  // Great Door (4.3), where his lock breaks on the Door's Ring. The wing stays open after: the Vessel goes back down to the
  // arena and walks the route home past him, kneeling and spent.
  wait(() => d.game.claim, 400);
  const claimFrom = d.game.tick, claimX = p().x;
  wait(() => d.game.fade?.kind === "out", 400);
  assert.equal(d.game.tick - claimFrom, CLAIM.ticks - 1, "The claim runs 2,500 ms, then fades to the Great Door");
  assert.equal(p().x, claimX, "The Vessel stands still through the claim");
  wait(() => room().id === "door-hall" && !d.game.fade, 200);
  assert(p().x === DOOR_WATCH.x && p().feet === DOOR_WATCH.feet && p().b.facing === 1, "After the claim the Vessel stands on the dais before the Great Door");
  wait(() => d.game.lockBreak, 2);
  assert.equal(d.game.lockBreak?.wing, 0, "At the Great Door, Malakor's lock breaks");
  wait(() => !d.game.lockBreak, 200);
  if (story) return { checkpoints: d.checkpoints, doors: d.doors, teachers, wallJumps: d.wallJumps, ticks: d.game.tick, driver: d };
  d.game.travel({ to: "cinder-anvil", door: 1 });
  settle();
  const spent = room().actors.find(a => a.kind === "malakor");
  assert(spent?.spent && !spent.alive, "Back in the arena, Malakor kneels spent");

  // Back: the Cinder-Anvil to the Wrath arch.
  walk(200); mark("Bridge", "cinder-anvil", 296);
  door(() => walk(0), "offering-floor");
  mark("Antechamber from the arena", "offering-floor", 288, 928);
  walk(500); mark("Offering terrace, walked up", "offering-floor", 256);
  walk(200); mark("Offering Floor, dropped", "offering-floor", 312);
  door(() => walk(0), "slag-stairs-foot");
  mark("Slag Stairs foot from the Offering Floor", "slag-stairs-foot", 312, 608);
  named("Slag block, east face");
  climb(196, 150); mark("Slag shelf 184", "slag-stairs-foot", 184);
  climb(156, 210); mark("Slag shelf 152", "slag-stairs-foot", 152);
  climb(236, 290); mark("Slag shelf 120", "slag-stairs-foot", 120);
  walk(280); leap(264); mark("Slag shelf 88", "slag-stairs-foot", 88);
  climb(284, 336); mark("Slag shelf 56", "slag-stairs-foot", 56);
  climb(348, 368); mark("Slag shelf 24, under the pit", "slag-stairs-foot", 24);
  leap(368); mark("Low pit shelf, up through the ceiling", "slag-stairs", 352);
  climb(356, 336); mark("Pit shelf, climbed", "slag-stairs", 328);
  climb(324, 300); mark("Landing, climbed", "slag-stairs", 304);
  walk(40); mark("Entry ledge, walked up", "slag-stairs", 248);
  door(() => walk(0), "furnace-walk");
  mark("Furnace Walk east terrace", "furnace-walk", 256, 920);
  d.walk(816); mark("Rail floor, east of the cart", "furnace-walk", 288, 816);
  pogoCart(-1); settle(); mark("Back over the slag cart by pogo", "furnace-walk", 288);
  teachers.push({ room: "furnace-walk", cart: "west" });
  named("Furnace mass, east face");
  // The rest brought the floor's Warden back: drop off the mass once it is clear, and duel it.
  const warden = () => room().actors.find(a => a.id === "warden-floor");
  assert(warden()?.alive, "Resting brings the Furnace Walk's Warden back");
  wait(() => !warden()?.alive || Math.abs(warden().x - 480) > 70);
  walk(470); mark("Quarry floor again", "furnace-walk", 288);
  teachers.push({ room: "furnace-walk", warden: "warden-floor", ...duel("warden-floor") });
  walk(52); mark("Furnace Walk landing, walked up", "furnace-walk", 240, 52);
  door(enter, "west-walk");
  mark("West Walk from the Wrath arch", "west-walk", 296, 412);
  input(10);
  assert(d.cameraYs.size === 1 && d.cameraYs.has(0), "The camera must never move vertically");
  // Every climb the sidecar names is on the route.
  for (const id of WRATH_ROOMS) for (const c of buildRoom(id).climbs) {
    assert(used.some(u => u.room === id && u.name === c.name), `${id}: the climb ${c.name} is never used`);
  }
  return { checkpoints: d.checkpoints, doors: d.doors, climbs: used, teachers, wallJumps: d.wallJumps, ticks: d.game.tick };
}

// Doors lead to doors that lead back; stacked neighbours leave matching openings in their
// shared edge, and the rest of each edge is sealed.
export function wrathRooms() {
  return WRATH_ROOMS.map(id => {
    const room = buildRoom(id);
    for (const d of room.doors) {
      const back = buildRoom(d.to).doors.find(t => t.id === d.door);
      assert(back && back.to === id, `${id} door ${d.id} must lead to a door that leads back`);
    }
    const open = (r, row) => Array.from({ length: r.width / 8 }, (_, c) => c).filter(c => !r.map.cells.has(`${c},${row}`));
    if (room.below) {
      const below = buildRoom(room.below);
      assert.deepEqual(open(room, room.height / 8 - 1), open(below, 0), `${id} and ${room.below} must share their openings`);
      assert(open(room, room.height / 8 - 1).length, `${id} needs an opening down`);
    }
    if (!room.above) assert.equal(open(room, 0).length, 0, `${id}'s ceiling must be sealed`);
    if (!room.below) assert.equal(open(room, room.height / 8 - 1).length, 0, `${id}'s floor must be sealed`);
    return { id, cols: room.width / 8, doors: room.doors.map(d => `${d.id}→${d.to}#${d.door}`), climbs: room.climbs.map(c => c.name) };
  });
}

// The wing teachers (3.5), each replayed: placement clear of arrivals, the rest station and climb
// tops; each tell and its answer (and what standing still costs); the Warden's respawn rules; the
// rest station's Wards, checkpoint and save.
export function wrathTeachers() {
  const out = { wardens: [], cart: {}, drips: [], rest: {} };
  const fresh = (id, x, feet) => { const g = new Practice(() => {}, id); if (x !== undefined) g.player.place(x, feet); return g; };

  // Placement: each Warden's patrol plus its rake's reach stays clear of door arrivals, the rest
  // station and named climb tops on its floor; hazards keep landings and climb starts clear.
  for (const id of WRATH_ROOMS) {
    const room = buildRoom(id);
    const spots = [
      ...room.doors.map(dr => ({ what: `door ${dr.id} arrival`, ...arrivalAt(room, dr.id) })),
      ...(room.rest ? [{ what: "rest station", ...room.rest }] : []),
      ...room.climbs.map(c => ({ what: `${c.name} top`, x: c.x + c.side * 8, feet: c.to })),
    ];
    for (const s of room.actorSpecs.filter(a => a.kind === "warden")) {
      const [a, b] = s.patrol, half = 10, lo = a - half - WARDEN.reach, hi = b + half + WARDEN.reach;
      for (const spot of spots.filter(sp => Math.abs(sp.feet - s.feet) < WARDEN.band)) {
        assert(spot.x < lo - 4 || spot.x > hi + 4, `${id}: ${s.id}'s reach (${lo}–${hi}) covers the ${spot.what} at ${spot.x}`);
      }
      out.wardens.push({ room: id, id: s.id, patrol: s.patrol, danger: [lo, hi] });
    }
    for (const h of room.hazards) {
      if (h.kind === "cart") {
        const body = [h.x0 - CART.w / 2, h.x1 + CART.w / 2];
        for (const c of room.climbs.filter(c => c.from === h.feet)) {
          const stand = c.x - c.side * 6;
          assert(stand + 4 < body[0] || stand - 4 > body[1], `${id}: the cart reaches the foot of ${c.name}`);
        }
        out.cart.rail = body;
      }
    }
  }

  // The Warden: its tell, the sweep a standing Vessel takes, the jump that clears it, the punish.
  {
    const g = fresh("furnace-walk", 300, 288), w = g.room.actors[0];
    let tellStart = null, sweepStart = null, hurtAt = null;
    for (let i = 0; i < 120 && hurtAt === null; i++) {
      const before = w.state;
      g.step({ move: 0 });
      if (w.state === "tell" && before !== "tell") tellStart = g.tick;
      if (w.state === "sweep" && before !== "sweep") sweepStart = g.tick;
      if (g.player.hp < 3) hurtAt = g.tick;
    }
    assert(tellStart !== null && sweepStart - tellStart === WARDEN.tell, "The Warden rears back for its full tell before the sweep");
    assert(hurtAt !== null && hurtAt > sweepStart, "A Vessel standing in front of the Warden takes the sweep");
    const j = fresh("furnace-walk", 300, 288), wj = j.room.actors[0];
    let jumped = false, recover = 0;
    for (let i = 0; i < 160; i++) {
      const e = !jumped && wj.state === "tell" && wj.timer >= WARDEN.tell - 4 ? { jump: true } : {};
      if (e.jump) jumped = true;
      j.step({ move: 0, ...e });
      if (wj.state === "recover") recover++;
    }
    assert(jumped && j.player.hp === 3, "Jumping as the tell ends clears the sweep");
    assert(recover >= 40, "The Warden stands bent over its chain long enough to punish");
    out.wardenTell = { tell: WARDEN.tell, recover: WARDEN.recover, reach: WARDEN.reach, height: WARDEN.height };
  }

  // Respawn: a slain Warden stays down for the rest of this life, even through doors, and comes
  // back after resting or dying.
  {
    const disk = new Saves(memoryStore()), persist = r => disk.write(r);
    const g = new Practice(() => {}, "chamber", { campaign: newCampaign(), persist });
    const go = id => { g.enter(id); g.room.actors.forEach(a => { a.lastHp = a.hp; }); };
    go("furnace-walk");
    const w = g.room.actors.find(a => a.id === "warden-floor");
    w.hp = 0; g.step({ move: 0 });
    assert(!w.alive && g.cleared.has("furnace-walk:warden-floor"), "A slain Warden is cleared for this life");
    g.travel({ to: "slag-stairs", door: 1 }); g.travel({ to: "furnace-walk", door: 2 });
    assert(!g.room.actors.some(a => a.id === "warden-floor"), "Leaving and coming back does not bring it back");
    g.travel({ to: "offering-floor", door: 1 }); // stand in the station room
    g.player.place(g.room.rest.x, g.room.rest.feet); g.player.hp = 1;
    for (let i = 0; i < 4; i++) g.step({ move: 0 });
    g.step({ move: 0, up: true });
    assert(g.resting && g.player.hp === caps(g.campaign).hp, "Resting restores every Ward");
    const saved = disk.load();
    assert(saved.checkpoint.room === "offering-floor" && saved.checkpoint.x === g.room.rest.x, "Resting makes the station the checkpoint and saves");
    g.travel({ to: "furnace-walk", door: 2 });
    assert(g.room.actors.some(a => a.id === "warden-floor" && a.alive), "Resting brings the Warden back");
    const w2 = g.room.actors.find(a => a.id === "warden-floor"); w2.hp = 0; g.step({ move: 0 });
    g.player.hp = 0; g.step({ move: 0 });
    assert(g.room.id === "offering-floor" && Math.abs(g.player.x - g.room.rest.x) < 1e-9, "Death returns the Vessel to the rest station");
    g.travel({ to: "furnace-walk", door: 2 });
    assert(g.room.actors.some(a => a.id === "warden-floor" && a.alive), "Dying brings the Warden back");
    out.rest = { checkpoint: saved.checkpoint, deaths: disk.load().deaths };
  }

  // The shrine: walking up to it kindles a candle, saves the checkpoint without resting, and a death
  // comes back to it; practice (?room=) keeps its own lit shrine the same way. A record saved
  // before the shrines (3.6) loads with none lit.
  {
    const disk = new Saves(memoryStore()), persist = r => disk.write(r);
    const rec = newCampaign(); rec.checkpoint = { room: "offering-floor", x: 200, feet: 312 };
    const g = new Practice(() => {}, "ring", { campaign: rec, persist });
    assert(!g.shrineLit("offering-floor"), "The shrine starts cold");
    for (let i = 0; i < 200 && !g.shrineLit("offering-floor"); i++) g.step({ move: -1 });
    const saved = disk.load();
    assert(g.shrineLit("offering-floor") && saved.shrines.includes("offering-floor"), "Reaching the shrine kindles its candle and saves it");
    assert(saved.checkpoint.room === "offering-floor" && saved.checkpoint.x === g.room.rest.x, "A kindled shrine is the checkpoint without resting");
    g.travel({ to: "furnace-walk", door: 2 });
    g.player.hp = 0; g.step({ move: 0 });
    assert(g.room.id === "offering-floor" && g.player.x === g.room.rest.x, "Death returns the Vessel to the kindled shrine");
    const p = new Practice(() => {}, "offering-floor");
    p.player.place(130, 312);
    for (let i = 0; i < 60 && !p.shrine; i++) p.step({ move: -1 });
    assert(p.shrine?.room === "offering-floor", "Practice kindles the shrine too");
    p.enter("furnace-walk"); p.player.hp = 0; p.step({ move: 0 });
    assert(p.room.id === "offering-floor" && p.player.x === p.room.rest.x, "A practice death returns to the shrine, not the start");
    const old = newCampaign(); delete old.shrines;
    assert.deepEqual(validate(old).shrines, [], "A record saved before the shrines loads with none lit");
    out.shrine = { kindleTick: g.kindledAt?.tick };
  }

  // The slag cart: standing on the rail costs a Ward; a pogo off its heap crosses it.
  {
    const g = fresh("furnace-walk", 700, 288);
    for (let i = 0; i < 400 && g.player.hp === 3; i++) g.step({ move: 0 });
    assert(g.player.hp < 3, "The slag cart hurts a Vessel standing on its rail");
    const d = hubDriver(fresh("furnace-walk", 566, 288), { soulFree: true });
    d.settle();
    teacherMoves(d).pogoCart(1);
    assert.equal(d.game.player.hp, 3, "A pogo off the cart crosses without a Ward lost");
    out.cart = { ...out.cart, w: CART.w, h: CART.h, speed: CART.speed };
  }

  // Drips: a drop forms on the hook for its tell, then a Vessel on the mark takes the splash;
  // walking through right after a splash costs nothing (the route proves it on every pass).
  for (const id of ["slag-stairs", "slag-stairs-foot"]) {
    for (const spec of buildRoom(id).hazards.filter(h => h.kind === "drip")) {
      const g = fresh(id, spec.x, spec.feet), h = g.room.hazards.find(x => x.id === spec.id);
      let run = 0, hurtAt = null;
      const tells = [];
      for (let i = 0; i < h.period * 2; i++) {
        g.step({ move: 0 });
        const s = h.at(g.room.age);
        if (s.kind === "form") run++;
        else { if (s.kind === "fall" && s.t === 0 && g.room.age > DRIP.form) tells.push(run); run = 0; }
        if (hurtAt === null && g.player.hp < 3) hurtAt = s.kind;
      }
      assert(hurtAt === "fall" || hurtAt === "splash", `${id} ${spec.id}: a Vessel on the mark is hit by the drop`);
      assert(tells.length && tells.every(t => t === DRIP.form), `${id} ${spec.id}: every drop forms on the hook for ${DRIP.form} ticks first`);
      out.drips.push({ room: id, id: spec.id, x: spec.x, fall: h.fall, period: h.period });
    }
  }
  return out;
}
