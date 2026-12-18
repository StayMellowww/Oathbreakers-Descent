// The Envy wing route (Milestone 4.8b), replayed with the production controller, zero Relics, zero
// Soul and the Oathblade: from the Choir Gallery's Envy arch along the Pale Terrace (up its stair
// and the garden wall), up the Reflecting Stair (foot and head, both great flights, the west wall's
// ledge and the broken bridge) to Mirror Court (resting at its shrine, over the dry fountain to the
// alcove, behind the false mirror), down the silvered corridor to the terrace and back up it, to the
// Shattered Hall and up both its walls, then all the way back down and out to the arch. Every rise
// beyond a base jump is a wall climb from the room's `climbs` sidecar (rooms.js), and every named
// climb is used. The Glass Sentry and the Mirror Moth (4.8c) are felled on the way. Syrinx (4.8d)
// is fought to her fall when the Vessel first crosses the hall, and claimed (4.8e); given a story's
// game, the route ends there, before the Great Door.
import assert from "node:assert/strict";
import { arrivalAt, buildRoom } from "../src/game/rooms.js";
import { Practice } from "../src/game/practice.js";
import { CLAIM, gateBarred } from "../src/game/altar.js";
import { DOOR_WATCH } from "../src/game/door.js";
import { Saves, memoryStore, newCampaign } from "../src/engine/storage.js";
import { CORRIDOR_MIRRORS, COURT_MIRRORS, TERRACE_MIRRORS, reflections } from "../src/game/gardens-art.js";
import { VesselRig, vesselFittings } from "../src/game/vessel-rig.js";
import { MIRROR_MOTH, SENTRY, rapierBox, sentryShielded, sweepPath } from "../src/game/gardens-actors.js";
import { drawGlassSentry, drawMirrorMoth } from "../src/game/gardens-actors-art.js";
import { hubDriver } from "./hub-routes.mjs";
import { syrinxBot } from "./syrinx-routes.mjs";
import { teacherMoves } from "./wrath-routes.mjs";

export const GARDENS_ROOMS = ["pale-terrace", "reflecting-stair", "reflecting-stair-head", "mirror-court", "silvered-corridor", "behind-the-glass", "shattered-hall"];

// The answers the Gardens' enemies teach (4.8c), on a hubDriver.
export function gardensMoves(d) {
  const { input, settle } = d, p = () => d.game.player, find = id => d.game.room.actors.find(a => a.id === id);
  // Stand in its measure, jump the blade as the tell ends, strike while the arm is out.
  function sentry(id) {
    const out = { thrusts: 0, jumps: 0, start: d.game.tick };
    let was = null;
    for (let i = 0; i < 6000; i++) {
      const a = find(id);
      if (!a?.alive) { settle(); return { ...out, ticks: d.game.tick - out.start }; }
      if (a.state === "thrust" && was !== "thrust") out.thrusts++;
      was = a.state;
      const dx = a.x - p().x, gap = Math.abs(dx), dir = Math.sign(dx) || 1;
      if (!p().b.grounded) { input(1, 0); continue; }
      if (a.state === "tell") { if (a.timer >= a.draw - 5) { out.jumps++; input(1, 0, { jump: true }); } else input(1, gap < 40 ? -dir : 0); continue; }
      if (a.state === "recover" && a.timer < SENTRY.recover - 10) {
        if (gap > 30) input(1, dir); else if (gap < 18) input(1, -dir);
        else if (p().b.facing !== dir) input(1, dir); else input(1, 0, p().action ? {} : { command: "attack" });
        continue;
      }
      input(1, a.state === "guard" ? (gap > 45 ? dir : gap < 40 ? -dir : 0) : gap < 44 ? -dir : 0);
    }
    throw new Error(`The duel with ${id} did not end`);
  }
  // Step off the curve, the way it is not going, then strike while it hangs.
  function moth(id, stand) {
    const out = { sweeps: 0, start: d.game.tick };
    let was = null, to = stand;
    for (let i = 0; i < 6000; i++) {
      const a = find(id);
      if (!a?.alive) { settle(); return { ...out, ticks: d.game.tick - out.start }; }
      if (a.state === "shimmer" && was !== "shimmer") { out.sweeps++; to = p().x - a.way * 34; if (p().feet < 160) to = Math.max(526, Math.min(578, to)); }  // on the slab, not off it
      was = a.state;
      if (!p().b.grounded) { input(1, 0); continue; }
      if ((a.state === "shimmer" && a.timer >= 15) || a.state === "sweep") { input(1, Math.abs(to - p().x) < 3 ? 0 : Math.sign(to - p().x)); continue; }
      if (a.state === "hang" && a.timer < MIRROR_MOTH.hang - 10) {
        const dx = a.x - p().x, gap = Math.abs(dx), dir = Math.sign(dx) || 1;
        if (gap > 28) input(1, dir); else if (gap < 16) input(1, -dir);
        else if (p().b.facing !== dir) input(1, dir); else input(1, 0, p().action ? {} : { command: "attack" });
        continue;
      }
      if (a.state === "shimmer") { input(1, 0); continue; }
      input(1, Math.abs(stand - p().x) < 3 ? 0 : Math.sign(stand - p().x));
    }
    throw new Error(`The duel with ${id} did not end`);
  }
  return { sentry, moth };
}

export function gardensRoute({ game = null } = {}) {
  const story = Boolean(game);
  const d = hubDriver(game ?? new Practice(() => {}, "choir-gallery"), { soulFree: true, worn: game?.player.wornCount ?? 0 });
  const { leap, climb, wallClimb, enter, door, settle, input } = d;
  const { walk, rest } = teacherMoves(d);
  const room = () => d.game.room, p = () => d.game.player;
  const used = [], wards = p().hp, foes = gardensMoves(d), duels = {};
  const mark = (label, ...rest) => { d.mark(label, ...rest); assert.equal(p().hp, wards, `${label}: a Ward was lost`); };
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

  // Out: the Choir Gallery's east door, Roland's floor, and Envy's tier by its east face.
  // A story game is already on the tier, at Envy's altar, its gate paid.
  if (!story) {
    d.game.travel({ to: "choir-gallery", door: 2 });
    settle();
    walk(830); wallClimb(-1, 184);
  }
  mark("Envy's tier", "choir-gallery", 184);
  walk(748); mark("Envy's arch", "choir-gallery", 184, 748);
  door(enter, "pale-terrace");
  mark("Pale Terrace, the arch door", "pale-terrace", 288, 52);
  walk(204); mark("The silver gate", "pale-terrace", 288, 204);
  walk(424); mark("Up the terrace stair, walked", "pale-terrace", 240, 424);
  duels.sentry = foes.sentry("sentry-terrace"); mark("The Glass Sentry felled", "pale-terrace", 240);
  named("Garden wall, west face");
  door(() => walk(958), "reflecting-stair");
  mark("Reflecting Stair, the west ledge", "reflecting-stair", 160, 32);
  walk(128); mark("Down to the pool's floor", "reflecting-stair", 312, 128);
  walk(440); mark("Up the great flight, walked", "reflecting-stair", 184, 440);
  named("Mirror wall, west face");
  climb(520, 470); mark("Bracket 40", "reflecting-stair", 40);
  climb(446, 372); mark("Bracket 24, under the opening", "reflecting-stair", 24);
  leap(372); mark("Head opening bracket, up through the ceiling", "reflecting-stair-head", 352);
  leap(468); mark("East opening bracket", "reflecting-stair-head", 352);
  leap(372); mark("West opening bracket again", "reflecting-stair-head", 352);
  climb(350, 300); mark("Head floor", "reflecting-stair-head", 320);
  walk(40); mark("Up the second flight, walked", "reflecting-stair-head", 224, 40);
  named("Shaft's west wall, ledge");
  climb(66, 120); mark("Broken bridge, west span", "reflecting-stair-head", 112);
  climb(194, 260); mark("Broken bridge, middle span", "reflecting-stair-head", 112);
  climb(338, 400); mark("Broken bridge, east span", "reflecting-stair-head", 112);
  climb(450, 516); mark("The tower top", "reflecting-stair-head", 112);
  door(() => walk(640), "mirror-court");
  mark("Mirror Court", "mirror-court", 264, 32);
  walk(120); assert.equal(p().hp, wards, "A Ward was lost before the rest could heal it"); rest(); mark("Rested at the shrine", "mirror-court", 264, 120);
  // The Mirror Moth, drawn out onto the court floor; then over the fountain to its alcove.
  climb(342, 366); climb(374, 400); walk(500);
  duels.moth = foes.moth("moth-mirror", 622); assert(duels.moth.sweeps > 0, "The Moth sweeps before it falls"); mark("The Mirror Moth felled", "mirror-court", 264);
  climb(452, 430); climb(422, 400); walk(300);
  climb(342, 366); mark("The fountain's basin", "mirror-court", 240);
  climb(374, 400); mark("The fountain's top", "mirror-court", 216);
  climb(410, 474); mark("Bracket 184", "mirror-court", 184);
  climb(496, 540); mark("The alcove", "mirror-court", 152);
  walk(660); mark("The false mirror", "mirror-court", 264, 660);
  door(enter, "behind-the-glass");
  mark("Behind the Glass", "behind-the-glass", 288, 220);
  climb(364, 400); mark("The silvering bench", "behind-the-glass", 264);
  walk(492); mark("The carved saint, past the bench", "behind-the-glass", 288, 492);
  climb(452, 410); walk(220); mark("Down off the bench", "behind-the-glass", 288, 220);
  input(20); door(enter, "mirror-court");
  mark("Back through the glass", "mirror-court", 264, 660);
  // The silvered corridor (passage 5-5): down to the terrace, and back up.
  climb(452, 430); climb(422, 400); mark("Over the fountain, westward", "mirror-court", 216);
  walk(236); mark("The court's silver gate", "mirror-court", 264, 236);
  door(enter, "silvered-corridor");
  mark("The silvered corridor, high landing", "silvered-corridor", 136, 580);
  walk(68); mark("Down the long stair, walked", "silvered-corridor", 296, 68);
  door(enter, "pale-terrace");
  mark("Out on the terrace", "pale-terrace", 288, 204);
  input(20); door(enter, "silvered-corridor");
  mark("Into the corridor from the terrace", "silvered-corridor", 296, 68);
  walk(580); mark("Up the long stair, walked", "silvered-corridor", 136, 580);
  input(20); door(enter, "mirror-court");
  mark("Back in the court", "mirror-court", 264, 236);
  climb(342, 366); climb(374, 400); walk(720); mark("East past the fountain", "mirror-court", 264, 720);
  walk(880); mark("Up the court's stair, walked", "mirror-court", 216, 880);
  door(() => walk(958), "shattered-hall");
  mark("The Shattered Hall", "shattered-hall", 312, 56);
  named("Shattered Hall west wall, ledge");
  // Syrinx (4.8d): crossing into the hall drops the seal and shows her. The proof's bot
  // (tools/syrinx-routes.mjs) fights her to her fall without a Ward lost, and the door opens again.
  {
    const boss = room().actors.find(a => a.kind === "syrinx"), bot = syrinxBot(d.game), from = d.game.tick;
    for (let i = 0; i < 16000 && boss.state !== "defeated"; i++) { input(1, 0, boss.state === "dormant" ? { move: 1 } : bot()); assert.equal(p().hp, wards, "A Ward was lost to Syrinx"); }
    assert.equal(boss.state, "defeated", "The route must bring Syrinx down");
    assert(!room().sealed, "The seal lifts when she falls");
    duels.syrinx = { ticks: d.game.tick - from, moves: boss.moves.length, splits: boss.splits, breaks: boss.breaks, flinches: boss.flinches };
    // Her claim (4.8e): the Vessel held still, then the Great Door, where her lock breaks. Back in the
    // hall she kneels spent, and the room is walked as before.
    const until = (done, limit) => { for (let i = 0; i < limit && !done(); i++) input(1, 0); assert(done(), "The claim did not arrive"); };
    until(() => d.game.claim, 400);
    const claimX = p().x;
    until(() => { assert(room().id !== "shattered-hall" || p().x === claimX, "Held still through the claim"); return room().id === "door-hall" && d.game.lockBreak; }, CLAIM.ticks + 120);
    assert(p().x === DOOR_WATCH.x && d.game.lockBreak.wing === 5, "At the Great Door, Syrinx's lock breaks");
    until(() => !d.game.lockBreak, 200);
    if (story) return { checkpoints: d.checkpoints, doors: d.doors, duels, wallJumps: d.wallJumps, ticks: d.game.tick, driver: d };
    d.game.travel({ to: "shattered-hall", door: 1 });
    settle();
    const spent = room().actors.find(a => a.kind === "syrinx");
    assert(spent?.spent && spent.cold && !spent.alive && !room().sealed, "Back in the hall, Syrinx kneels spent");
    mark("The Shattered Hall, Syrinx spent", "shattered-hall", 312, 56);
  }
  walk(320); mark("The hall's floor", "shattered-hall", 312);
  named("Shattered Hall east wall, ledge");
  walk(320); mark("The hall's floor again", "shattered-hall", 312);

  // Back: the hall to Envy's arch, down the shaft.
  door(() => walk(0), "mirror-court");
  mark("The court from the hall", "mirror-court", 216, 928);
  input(20); door(() => walk(958), "shattered-hall");
  { const spent = room().actors.find(a => a.kind === "syrinx"); assert(spent?.spent && !spent.alive && !room().sealed, "Back in the hall, Syrinx kneels spent"); }
  walk(200); mark("The hall again, Syrinx spent", "shattered-hall", 312, 200);
  door(() => walk(0), "mirror-court");
  walk(460); climb(452, 430); climb(422, 400); walk(300); mark("The court's west side", "mirror-court", 264, 300);
  door(() => walk(0), "reflecting-stair-head");
  mark("The head's tower top", "reflecting-stair-head", 112, 608);
  walk(476); mark("Off the tower onto the opening's bracket", "reflecting-stair-head", 352);
  door(() => walk(420), "reflecting-stair"); settle();
  mark("Down the shaft to the landing", "reflecting-stair", 184);
  walk(128); mark("Down the great flight, walked", "reflecting-stair", 312, 128);
  named("Stair's west ledge, east face");
  door(() => walk(0), "pale-terrace");
  mark("The terrace from the stair", "pale-terrace", 160, 920);
  walk(740); mark("Off the garden wall", "pale-terrace", 240);
  duels.sentryAgain = foes.sentry("sentry-terrace"); mark("The Sentry, up again after the rest, felled", "pale-terrace", 240);
  walk(52); mark("The arch door again", "pale-terrace", 288, 52);
  door(enter, "choir-gallery");
  mark("The Choir Gallery from Envy's arch", "choir-gallery", 184, 748);
  input(10);
  assert(d.cameraYs.size === 1 && d.cameraYs.has(0), "The camera must never move vertically");
  for (const id of GARDENS_ROOMS) for (const c of buildRoom(id).climbs) assert(used.some(u => u.room === id && u.name === c.name), `${id}: the climb ${c.name} is never used`);
  for (const id of GARDENS_ROOMS) assert(d.checkpoints.some(c => c.room === id), `${id} is never visited`);
  return { checkpoints: d.checkpoints, doors: d.doors, climbs: used, wallJumps: d.wallJumps, ticks: d.game.tick, duels };
}

// Doors lead to doors that lead back; stacked neighbours leave matching openings in their shared
// edge, and the rest of each edge is sealed. The silvered corridor is latched from its own side;
// Envy's arch is the wing's paid gate, its door on the arch's own mark.
export function gardensRooms() {
  const rows = GARDENS_ROOMS.map(id => {
    const room = buildRoom(id);
    for (const d of room.doors) {
      const back = buildRoom(d.to).doors.find(t => t.id === d.door);
      assert(back && back.to === id, `${id} door ${d.id} must lead to a door that leads back`);
      const at = arrivalAt(room, d.id), col = Math.floor(at.x / 8), row = at.feet / 8;
      for (const c of [col - 1, col, col + 1]) assert(room.map.cells.has(`${c},${row}`), `${id} door ${d.id} lands on solid footing`);
      for (const o of room.doors) if (o !== d) assert(Math.abs(o.x - at.x) > 40 || o.feet !== at.feet, `${id} door ${d.id} lands clear of door ${o.id}`);
    }
    const open = (r, row) => Array.from({ length: r.width / 8 }, (_, c) => c).filter(c => !r.map.cells.has(`${c},${row}`));
    if (room.above) {
      const above = buildRoom(room.above);
      assert.deepEqual(open(above, above.height / 8 - 1), open(room, 0), `${id} and ${room.above} must share their openings`);
      assert(open(room, 0).length, `${id} needs an opening up`);
    }
    if (!room.above) assert.equal(open(room, 0).length, 0, `${id}'s ceiling must be sealed`);
    if (!room.below) assert.equal(open(room, room.height / 8 - 1).length, 0, `${id}'s floor must be sealed`);
    assert(room.height <= 360, `${id} is at most 45 rows`);
    return { id, cols: room.width / 8, doors: room.doors.map(d => `${d.id}→${d.to}#${d.door}`), climbs: room.climbs.map(c => c.name) };
  });
  const gates = [buildRoom("silvered-corridor"), buildRoom("pale-terrace")].map(r => r.doors.find(d => d.latch === "5-5"));
  assert(gates.every(Boolean) && gates[0].latchSide && !gates[1].latchSide, "The silver gate is latched from the corridor");
  const gallery = buildRoom("choir-gallery"), arch = gallery.doors.find(d => d.to === "pale-terrace");
  assert(arch?.wing === 5 && gallery.arches.find(a => a.wing === 5).x === arch.x, "Envy's arch is the Gardens' paid gate, its door on its mark");
  return rows;
}

// The silver gate's latch in the story: the terrace's gate is barred until the Vessel first comes
// down the corridor from the court; that is saved at once and survives a reload. Envy's arch stays a
// paid gate.
export function gardensLatch() {
  const disk = new Saves(memoryStore());
  const g = new Practice(() => {}, "ring");
  g.begin({ ...newCampaign(), checkpoint: { room: "ring", x: null, feet: null } }, r => disk.write(r));
  const gate = id => buildRoom(id).doors.find(d => d.latch === "5-5");
  const d = hubDriver(g, { soulFree: true }), up = () => { d.settle(); d.input(20); d.input(1, 0, { up: true }); d.input(40, 0); };
  assert(gateBarred(g, gate("pale-terrace")), "In the story the terrace's gate starts barred");
  assert(!gateBarred(g, gate("silvered-corridor")), "The corridor's own side is never barred");
  assert(gateBarred(g, buildRoom("choir-gallery").doors.find(d => d.wing === 5)), "Envy's arch is barred until a Relic opens it");
  g.travel({ to: "pale-terrace", door: 3 }); up();
  assert.equal(g.room.id, "pale-terrace", "The barred gate does not open");
  g.travel({ to: "silvered-corridor", door: 2 }); up();
  assert.equal(g.room.id, "pale-terrace", "The corridor opens onto the terrace");
  assert.deepEqual(disk.load().latches, ["5-5"], "Coming out unbars the gate, saved at once");
  up();
  assert.equal(g.room.id, "silvered-corridor", "And it now opens from the terrace");
  const again = new Practice(() => {}, "ring");
  again.begin(disk.load(), r => disk.write(r));
  assert(!gateBarred(again, gate("pale-terrace")), "The gate stays open after a reload");
  return { latched: disk.load().latches, terraceEnd: arrivalAt(buildRoom("pale-terrace"), 3), corridorEnd: arrivalAt(buildRoom("silvered-corridor"), 2) };
}

// The court's clue never lies. Past every mirror in the wing, both ways, at a creep, a walk and a run
// (1, 2 and 3 px a tick), on the floor that is really there: before a true mirror some of the Vessel's
// likeness can always be seen, not counting what the Vessel itself hides, and it stays inside the
// glass. Standing still it shows nearly whole. The false mirror and the broken frame never show any.
export function gardensMirrors() {
  const seen = [];
  let tick = 1000;
  for (const [id, mirrors] of [["pale-terrace", TERRACE_MIRRORS], ["mirror-court", COURT_MIRRORS], ["silvered-corridor", CORRIDOR_MIRRORS]]) {
    const g = new Practice(() => {}, id), p = g.player, rig = p.vesselRig = new VesselRig(), cells = g.room.map.cells;
    const floor = (x, near) => { for (let r = Math.floor((near - 24) / 8); r < 45; r++) if (cells.has(`${Math.floor(x / 8)},${r}`)) return r * 8; };
    const visible = m => {
      const glass = new Set(), own = new Set(), into = set => (x, y, w, h) => { for (let a = Math.round(x); a < x + w; a++) for (let b = Math.round(y); b < y + h; b++) set.add(`${a},${b}`); };
      reflections(into(glass), p, [m], tick);
      rig.draw(into(own), p, p.b.facing, vesselFittings(p));
      for (const c of glass) { const [x, y] = c.split(",").map(Number); assert(x >= m.x - m.w / 2 && x < m.x + m.w / 2 && y < m.feet, `${id}: the likeness stays inside the glass at x ${m.x}`); }
      return [...glass].filter(c => !own.has(c)).length;
    };
    for (const m of mirrors) {
      const half = (m.w >> 1) - 2, row = { room: id, x: m.x, plain: Boolean(m.plain || m.empty), moving: Infinity, still: Infinity };
      const at = (x, dir) => { p.place(x, floor(x, m.feet)); p.b.facing = dir; rig.sync(p, ++tick); return visible(m); };
      for (const dir of [1, -1]) {
        for (const speed of [1, 2, 3]) { tick += 60; for (let k = -half; k <= half; k += speed) row.moving = Math.min(row.moving, at(m.x + k * dir, dir)); }
        for (let k = -half; k <= half; k += 4) { let shown; for (let i = 0; i < 30; i++) shown = at(m.x + k, dir); row.still = Math.min(row.still, shown); }
      }
      if (row.plain) assert.equal(row.moving + row.still, 0, `${id}: the false mirror and the broken frame show nothing`);
      else { assert(row.moving >= 30, `${id}: the true mirror at ${m.x} always shows something (least ${row.moving} px)`); assert(row.still >= 60, `${id}: the true mirror at ${m.x} shows the Vessel standing before it (least ${row.still} px)`); }
      seen.push(row);
    }
  }
  return seen;
}

// The Gardens' enemies (4.8c): each whole tell before its blow, every answer it teaches, what its
// guard turns, where it can reach, and a duel that costs no Ward.
export function gardensEnemies() {
  const out = {}, run = (id, x, feet) => { const d = hubDriver(new Practice(() => {}, id), { soulFree: true }); d.game.player.place(x, feet); return d; };
  let drawn;
  // Glass Sentry.
  {
    const S = SENTRY, room = buildRoom("pale-terrace"), s = room.actorSpecs.find(a => a.kind === "glass-sentry");
    const lo = s.patrol[0] - S.w / 2 - S.reach, hi = s.patrol[1] + S.w / 2 + S.reach;
    assert(lo > 400 + 8, "Its blade never reaches the stair's head");
    for (const [what, x] of [...room.doors.map(t => ["door " + t.id, arrivalAt(room, t.id).x]), ["the garden wall's climb", 762]]) assert(x + 6 < lo || x - 6 > hi, `The Sentry's blade (${lo}-${hi}) reaches ${what} at ${x}`);
    // Anywhere it thrusts at a Vessel standing still, after its whole tell, the blade lands; and a
    // jump started in the last 14 to 4 ticks of the tell clears it.
    const stage = (gap, face = -1, at = 580) => { const g = new Practice(() => {}, "pale-terrace"), a = g.room.actors[0]; a.b.x = at - S.w / 2; a.face = face; g.player.place(at + face * (S.w / 2 + gap), 240); g.player.b.facing = -face; return { g, a }; };
    let thrusts = 0, jumps = 0, backs = 0;
    for (const face of [-1, 1]) for (let gap = 16; gap <= 50; gap += 2) {
      const { g, a } = stage(gap, face); let told = -1, live = -1;
      for (let i = 0; i < 200 && a.state !== "recover"; i++) { g.step({ move: 0 }); if (a.state === "tell" && told < 0) told = i; if (a.state === "thrust" && live < 0) live = i; assert(live >= 0 || g.player.hp === 3, "Nothing hurts before the thrust"); }
      assert(told >= 0 && live - told === S.tell, "The Sentry's whole tell comes before its thrust");
      assert.equal(g.player.hp, 2, `The Sentry thrust at a Vessel ${gap} px away and missed`); thrusts++;
      for (const late of [S.tell - 14, S.tell - 9, S.tell - 4]) {
        const q = stage(gap, face); let t0 = -1;
        for (let i = 0; i < 200 && q.a.state !== "recover"; i++) { if (q.a.state === "tell" && t0 < 0) t0 = i; q.g.step({ move: 0, jump: t0 >= 0 && i === t0 + late }); }
        assert.equal(q.g.player.hp, 3, `Jumping the blade from ${gap} px, ${late} ticks into the tell, costs a Ward`); jumps++;
      }
      // From the far half of its reach, backing away 10 ticks into the tell is clear too.
      if (gap >= 30) {
        const q = stage(gap, face); let t0 = -1;
        for (let i = 0; i < 200 && q.a.state !== "recover"; i++) { if (q.a.state === "tell" && t0 < 0) t0 = i; q.g.step({ move: t0 >= 0 && i >= t0 + 10 ? face : 0 }); }
        assert.equal(q.g.player.hp, 3, `Backing out from ${gap} px costs a Ward`); backs++;
      }
    }
    // The guard turns a strike from the front and answers with the quicker thrust; a jump a human
    // reaction (14 ticks) after the ring still clears it. From behind, and with the arm out, it is open.
    let riposte = 0;
    for (const gap of [8, 12, 16, 20]) {
      const { g, a } = stage(gap); let rang = -1, live = -1;
      for (let i = 0; i < 140 && a.state !== "recover"; i++) {
        if (a.state === "tell" && rang < 0) rang = i;
        if (a.state === "thrust" && live < 0) live = i;
        g.step({ move: 0, command: i === 1 ? "attack" : null, jump: rang >= 0 && i >= rang + 14 && g.player.b.grounded && live < 0 });
      }
      assert.equal(a.hp, S.hp, "The guard turns a strike from the front");
      assert(rang >= 0 && live - rang === S.quick, "A turned strike draws the quicker thrust");
      assert.equal(g.player.hp, 3, `Striking its guard from ${gap} px, then jumping 14 ticks after the ring, costs a Ward`); riposte++;
    }
    { const { g, a } = stage(20); a.face = 1; a.cool = 300; for (let i = 0; i < 14; i++) g.step({ move: 0, command: i === 0 ? "attack" : null }); assert(a.hp < S.hp, "Its back is open"); }
    { const { g, a } = stage(20); g.step({ move: 0 }); a.state = "recover"; a.timer = 2; for (let i = 0; i < 14; i++) g.step({ move: 0, command: i === 0 ? "attack" : null }); assert(a.hp < S.hp && !sentryShielded(a), "With the arm out it is open"); }
    // It keeps its measure: walked at, it gives ground, and never leaves its beat, its blade never its floor.
    for (const dir of [1, -1]) {
      const { g, a } = stage(38, -dir, dir > 0 ? 540 : 610), from = a.x;
      for (let i = 0; i < 40; i++) g.step({ move: i < 14 ? dir : 0 });
      assert((a.x - from) * dir >= 6 && a.state === "guard", `It gives ground to a Vessel walking in (${((a.x - from) * dir).toFixed(1)} px)`);
      for (let i = 0; i < 900; i++) { g.player.hp = 3; g.step({ move: Math.sin(i * 0.05) > 0 ? 1 : -1 }); assert(a.x >= s.patrol[0] - 2 && a.x <= s.patrol[1] + 2, `The Sentry left its beat at ${a.x}`); const b = rapierBox(a); if (b) assert(b.x >= lo && b.x + b.w <= hi, "Its blade stays over its terrace"); if (g.room.id !== "pale-terrace") break; }
    }
    // A pogo on its guarded head bounces and draws the riposte, with no harm done; with the arm out it bites.
    for (const open of [false, true]) {
      const { g, a } = stage(30); g.step({ move: 0 }); if (open) { a.state = "recover"; a.timer = 2; }
      g.player.place(a.x, a.box.y - 20); g.player.b.grounded = false;
      let rang = false;
      for (let i = 0; i < 24; i++) { g.step({ move: 0, down: true, command: i === 0 ? "attack" : undefined }); if (a.state === "tell") rang = true; }
      assert.equal(a.hp < S.hp, open, open ? "With the arm out a pogo bites" : "The guard turns a pogo"); if (!open) assert(rang, "A turned pogo draws the riposte");
    }
    // Pogos alone, from any range, never win it in one exchange.
    let pogoed = Infinity;
    for (const gap of [12, 20, 34, 50]) {
      const { g, a } = stage(gap); let thrusts = 0, was = null;
      for (let i = 0; i < 1500 && a.alive; i++) {
        const b = g.player.b, to = Math.abs(a.x - g.player.x) > 2 ? Math.sign(a.x - g.player.x) : 0; g.player.hp = 3;
        g.step(b.grounded ? { move: to, jump: i % 2 === 0 } : { move: to, down: true, command: b.vy > 0 && !g.player.action ? "attack" : undefined });
        if (a.state === "thrust" && was !== "thrust") thrusts++; was = a.state;
      }
      assert(a.alive || thrusts >= 2, `Pogos alone from ${gap} px fell the Sentry in ${thrusts} thrust(s)`); if (!a.alive) pogoed = Math.min(pogoed, thrusts);
    }
    const d = run("pale-terrace", 430, 240), duel = gardensMoves(d).sentry("sentry-terrace");
    assert.equal(d.game.player.hp, 3, "The Sentry's duel costs no Ward"); assert(duel.thrusts > 0);
    out.sentry = { tell: S.tell, quick: S.quick, recover: S.recover, reach: [lo, hi], thrusts, jumps, backs, riposte, pogoed, duel };
  }
  // Mirror Moth.
  {
    const K = MIRROR_MOTH, spec = buildRoom("mirror-court").actorSpecs.find(a => a.kind === "mirror-moth"), [lo, hi] = spec.patrol;
    const play = (x, feet, act, n = 400) => {
      const g = run("mirror-court", x, feet).game, a = g.room.actors[0], log = { told: -1, live: -1, hang: -1, hurt: -1 };
      for (let i = 0; i < n && a.state !== "fold"; i++) {
        if (a.state === "shimmer" && log.told < 0) log.told = i; if (a.state === "sweep" && log.live < 0) log.live = i; if (a.state === "hang" && log.hang < 0) { log.hang = i; break; }
        const hp = g.player.hp; g.step(act?.(i, log, g, a) ?? { move: 0 }); if (g.player.hp < hp && log.hurt < 0) log.hurt = i;
      }
      return { g, a, log };
    };
    let woke = 0, answers = 0;
    const stands = [];
    for (let x = lo; x <= hi; x += 4) stands.push([x, 264]); for (let x = 526; x <= 578; x += 4) stands.push([x, 152]);
    for (const [x, feet] of stands) {
      const { a, log } = play(x, feet);
      assert(log.told >= 0, `The Moth never wakes for a Vessel at ${x},${feet}`);
      woke++;
      const way = a.way;
      assert.equal(log.live - log.told, K.tell, "The Moth's whole shimmer comes before its sweep");
      assert(log.hurt >= log.live, `The Moth swept at a Vessel standing at ${x},${feet} and missed`);
      // From every place it wakes for, stepping off the curve against its run, begun 15 or 30 ticks
      // into the shimmer, is clear.
      for (const late of [15, 30]) { assert(play(x, feet, (i, l) => ({ move: l.told >= 0 && i >= l.told + late ? -way : 0 })).log.hurt < 0, `Stepping off the curve at ${x},${feet}, ${late} ticks into the shimmer, costs a Ward`); answers++; }
    }
    assert(woke > 30, `The Moth woke for only ${woke} places`);
    // A line of silver harms nobody, and can be struck; edge-on and gone it cannot.
    { const { g, a } = { g: run("mirror-court", 560, 152).game }, m = g.room.actors[0]; void a; m.cool = 300; g.player.b.y = m.b.y; g.player.b.x = m.b.x; for (let i = 0; i < 10; i++) g.step({ move: 0 }); assert.equal(g.player.hp, 3, "Folded, the Moth is harmless"); assert(m.canTakeHit); m.state = "away"; assert(!m.canTakeHit); }
    // It never wakes for a Vessel on the fountain, the bracket, at either door of the court's floor or
    // at the false mirror.
    for (const [x, feet] of [[120, 264], [236, 264], [400, 216], [480, 184], [660, 264], [880, 216]]) { const { log } = play(x, feet, null, 300); assert(log.told < 0, `The Moth wakes for a Vessel at ${x},${feet}`); }
    // Every curve stays off stone: the Moth's whole body, at every point, from both perches.
    { const map = buildRoom("mirror-court").map; const perches = run("mirror-court", 120, 264).game.room.actors[0].perches; for (const perch of perches) for (const [x, feet] of stands) for (const y of [-1.5, 0, 1.5]) { const sweep = sweepPath(map, { x: perch.x, y: perch.y + y }, { x, y: feet - 8 }); assert(sweep, `No curve from the perch at ${perch.x} to ${x},${feet}`); for (const q of sweep.path) for (const t of map.query(q.x - 7, q.y - 7, 14, 14)) assert(!(q.x - 7 < t.x + t.w && q.x + 7 > t.x && q.y - 7 < t.y + t.h && q.y + 7 > t.y), `The Moth's curve to ${x},${feet} passes through stone at ${q.x | 0},${q.y | 0}`); } }
    // Every tick of a whole cycle draws: finite, and no larger than the Moth is.
    drawn = { moth: 0, sentry: 0 };
    for (const [key, id, x, feet, draw, most] of [["moth", "mirror-court", 620, 264, drawMirrorMoth, 46], ["moth", "mirror-court", 552, 152, drawMirrorMoth, 46], ["sentry", "pale-terrace", 520, 240, drawGlassSentry, 72]]) {
      const g = run(id, x, feet).game, m = g.room.actors[0];
      for (let i = 0; i < 420; i++) {
        g.player.hp = 3; g.step({ move: 0 });
        let x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9, area = 0;
        draw((x, y, w, h, c, mat) => { assert([x, y, w, h, ...c, mat.z, mat.e ?? 0].every(Number.isFinite), `${key}: a pixel is not finite in ${m.state} ${m.timer}`); if (key === "moth" && (mat.z < 0.147 || mat.z > 0.153)) return; x0 = Math.min(x0, x); x1 = Math.max(x1, x + w); y0 = Math.min(y0, y); y1 = Math.max(y1, y + h); area += w * h; }, m);
        if (area) { assert(x1 - x0 <= most && y1 - y0 <= 50 && area < 1400, `${key}: ${x1 - x0}x${y1 - y0}, ${area} px drawn in ${m.state} ${m.timer}`); drawn[key] = Math.max(drawn[key], area); }
      }
    }
    const duel = {};
    for (const [where, x, feet] of [["floor", 622, 264], ["slab", 552, 152]]) { const d = run("mirror-court", x, feet); duel[where] = gardensMoves(d).moth("moth-mirror", x); assert.equal(d.game.player.hp, 3, `The Moth's duel on the ${where} costs no Ward`); assert(duel[where].sweeps > 0); }
    out.moth = { tell: K.tell, hang: K.hang, woke, answers, drawn, duel };
  }
  return out;
}
