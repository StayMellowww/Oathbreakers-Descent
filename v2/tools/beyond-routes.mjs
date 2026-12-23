// Beyond the Great Door (Milestone 5.4), proved with the production controller at zero Relics, zero Soul and the
// Oathblade: through the open Door, down the stair, past Vespera's words to the shrine and the hall before the sealed
// gate, and all the way back to the lift. And its rules: no way in while the Door is shut, what a save may hold,
// the shrine's checkpoint and the way back after a death, and what the scratched words say of the pages in hand.
import assert from "node:assert/strict";
import { arrivalAt, BEYOND_ROOMS, buildRoom } from "../src/game/rooms.js";
import { Practice } from "../src/game/practice.js";
import { RELICS } from "../src/game/armory.js";
import { gateBarred } from "../src/game/altar.js";
import { signConversation, testimony } from "../src/game/beyond.js";
import { GATE } from "../src/game/beyond-art.js";
import { BEDS } from "../src/engine/audio.js";
import { Saves, memoryStore, newCampaign, validate } from "../src/engine/storage.js";
import { hubDriver } from "./hub-routes.mjs";
import { teacherMoves } from "./wrath-routes.mjs";

const first = n => Array.from({ length: n }, (_, i) => i);
const still = (g, n, extra = {}) => { for (let i = 0; i < n; i++) g.step({ move: 0, ...extra }); };
const opened = () => ({ gates: RELICS.map(r => r.id), kills: first(7), locks: first(7), opened: true });
function story(room, x, feet, more = {}) {
  const disk = new Saves(memoryStore()), record = Object.assign(newCampaign(), opened(), more);
  record.checkpoint = { room, x, feet };
  const wrote = disk.write(record); assert(wrote.ok, wrote.reason);
  return { disk, g: new Practice(() => {}, "ring", { campaign: disk.load(), persist: r => disk.write(r) }) };
}

export function beyondRoute() {
  const d = hubDriver(new Practice(() => {}, "door-hall")), { walk, mark, door, enter, settle } = d, { rest } = teacherMoves(d);
  d.game.practiceOpened = true;
  d.game.campaign.vespera = "dead"; // her fight is over (5.5; tools/vespera-routes.mjs)
  walk(1056); mark("The open Door's threshold", "door-hall", 240, 1056);
  door(enter, "door-passage"); mark("The landing behind the Door", "door-passage", 176, 52);
  // The stair walks as a slope both ways: no jump, and the feet never leave it by more than a tile.
  const jumps = d.wallJumps;
  walk(600); mark("Down the stair to Vespera's words, walked", "door-passage", 296, 600);
  walk(60); mark("Back up it, walked", "door-passage", 176, 60);
  walk(712); mark("The shrine", "door-passage", 296, 712); rest(); mark("Rested", "door-passage", 296, 712);
  door(() => walk(900), "gate-hall"); mark("Before the sealed gate", "gate-hall", 312, 56);
  walk(604); mark("Over the step to the east wall", "gate-hall", 312, 604);
  walk(GATE.x); mark("At the gate", "gate-hall", 312, GATE.x);
  door(() => walk(0), "door-passage"); mark("The passage from the hall", "door-passage", 296, 856);
  walk(52); mark("Up to the Door again", "door-passage", 176, 52);
  door(enter, "door-hall"); mark("Back in the Door hall", "door-hall", 240, 1056);
  walk(84); mark("At the lift", "door-hall", 280, 84);
  assert.equal(d.wallJumps, jumps, "Nothing on the way needs a wall jump");
  settle();
  return { checkpoints: d.checkpoints, ticks: d.game.tick };
}

export function beyondChecks() {
  assert.deepEqual(BEYOND_ROOMS, ["door-passage", "gate-hall"]);
  for (const id of BEYOND_ROOMS) {
    const room = buildRoom(id);
    assert(BEDS[id], `${id} has a bed`);
    for (const r of [0, room.height / 8 - 1]) for (let c = 0; c < room.width / 8; c++) assert(room.map.cells.has(`${c},${r}`), `${id} is sealed above and below`);
    for (const o of room.doors) {
      const back = buildRoom(o.to).doors.find(t => t.id === o.door), at = arrivalAt(room, o.id);
      assert(back?.to === id, `${id} door ${o.id} leads to a door that leads back`);
      for (const dx of [-4, 3]) assert(room.map.cells.has(`${Math.floor((at.x + dx) / 8)},${at.feet / 8}`), `${id} door ${o.id} lands on solid footing`);
    }
    for (const s of [...room.signs, ...(room.rest ? [room.rest] : [])]) for (let x = s.x - 16; x <= s.x + 16; x += 8) assert(room.map.cells.has(`${Math.floor(x / 8)},${s.feet / 8}`), `${id}: floor under ${s.id ?? "the shrine"}`);
    if (room.rest) for (const s of room.signs) assert(Math.abs(s.x - room.rest.x) > 40, "Up never means both reading and resting");
  }
  // The arena her fight needs (VESPERA.md): flat at feet 312 from x 32 to 608, solid walls, nothing above the floor.
  const hall = buildRoom("gate-hall");
  assert(hall.width === 640 && !hall.map.shelves.length, "The hall is one screen with no ledges");
  for (let c = 0; c < 80; c++) for (let r = 2; r < 45; r++) assert.equal(hall.map.cells.has(`${c},${r}`), c < 4 || c >= 76 || r >= 39, `The hall's tile ${c},${r}`);

  // A shut Door lets nobody through, in the story or in practice; an open one does, and costs no conversation.
  const shut = story("door-hall", 956, 240, { gates: RELICS.map((r, i) => i < 6 ? r.id : null), kills: first(6), locks: first(6), opened: false }).g;
  const practice = new Practice(() => {}, "door-hall");
  for (const g of [shut, practice]) {
    g.player.place(1056, 240); still(g, 3);
    assert(gateBarred(g, g.room.doors.find(d => d.great)), "The threshold is barred");
    still(g, 1, { up: true }); still(g, 60);
    assert(g.room.id === "door-hall" && g.talk?.id === "great-door", "Up at the shut Door reads it and goes nowhere");
  }

  // A save: the landing does not move the checkpoint; the shrine does, at the first step up to it.
  const { g, disk } = story("door-hall", 956, 240), walkTo = (x, limit = 900) => { for (let i = 0; i < limit && Math.abs(g.player.x - x) > 2; i++) g.step({ move: Math.sign(x - g.player.x) }); still(g, 20); };
  walkTo(1056); still(g, 1, { up: true }); still(g, 40);
  assert(g.room.id === "door-passage" && disk.load().checkpoint.room === "door-hall", "Through the Door, the checkpoint is still before it");
  walkTo(712);
  const saved = disk.load();
  assert(saved.checkpoint.room === "door-passage" && saved.checkpoint.x === 712 && saved.shrines.includes("door-passage"), "The shrine lights and holds the checkpoint");
  const back = new Practice(() => {}, "ring", { campaign: disk.load(), persist: r => disk.write(r) });
  assert(back.room.id === "door-passage" && back.player.x === 712 && back.player.feet === 296, "A reload starts at the shrine");
  // Dying in the hall brings the Vessel back to the shrine, a short run from the gate.
  for (let i = 0; i < 400 && g.room.id !== "gate-hall"; i++) g.step({ move: 1 });
  assert.equal(g.room.id, "gate-hall"); still(g, 30);
  g.player.hp = 0; g.step({ move: 0 });
  assert(g.room.id === "door-passage" && g.player.x === 712 && g.player.hp > 0 && disk.load().deaths === 1, "A death in the hall returns to the shrine");
  let runback = 0; for (; runback < 900 && g.room.id !== "gate-hall"; runback++) g.step({ move: 1 });
  assert(runback < 300, `The hall is ${runback} ticks from the shrine`);

  // A record cannot stand beyond a Door it has not opened.
  for (const more of [{ checkpoint: { room: "door-passage", x: 712, feet: 296 } }, { checkpoint: { room: "gate-hall", x: 56, feet: 312 } }, { shrines: ["door-passage"] }]) {
    assert.throws(() => validate(Object.assign(newCampaign(), structuredClone(more))), /beyond the Door/);
    validate(Object.assign(newCampaign(), opened(), structuredClone(more)));
  }

  // Vespera's words, for every count of pages found and signed: true to the record, and plain.
  let records = 0;
  for (let found = 0; found <= 7; found++) for (let signed = 0; signed <= found; signed++) {
    const record = { pages: first(found), presented: first(signed) }, line = testimony(record), all = signConversation({ campaign: record }, { id: "scratches" }).pages;
    assert.equal(all.at(-1), line);
    for (const page of all) assert(page.length <= 260 && !/["“”]/.test(page), `Too long or quoted: ${page}`);
    if (signed === 7) assert.equal(line, "You carry all seven Confessions, and Roland has signed every one.");
    else {
      assert.equal(line.includes("has not signed"), signed < found, line);
      assert.equal(/hidden/.test(line), found < 7, line);
      assert(line.includes("Choir Gallery"), "It says where Roland is");
      if (found > signed && signed) assert(line.includes(`not signed ${["none", "one", "two", "three", "four", "five", "six"][found - signed]} of them`), line);
    }
    records++;
  }
  // Read in play, the words speak from this campaign, and the gate says it is shut.
  const reader = story("door-hall", 956, 240, { pages: [0, 1, 2], presented: [0] }).g;
  const read = (room, door, x) => { reader.travel({ to: room, door }); still(reader, 20); reader.player.place(x, reader.player.feet === 176 ? 296 : reader.player.feet); still(reader, 3); still(reader, 1, { up: true }); still(reader, 1); assert(reader.talk, `Up reads at ${x} in ${room}`); return [reader.talk.page, ...reader.talk.queue].join(" "); };
  assert(read("door-passage", 1, 600).includes("Roland has not signed two of them"), "The words count this campaign's pages");
  reader.talk.closed = true; still(reader, 2); reader.campaign.vespera = "dead"; // nobody guards it now (5.5)
  assert(read("gate-hall", 1, GATE.x).includes("breathing"), "The gate can be read");
  return { runback, records };
}
