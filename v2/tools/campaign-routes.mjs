// Milestone 3 review package (3.10), run by the verifier: the whole first boss in one story run,
// as the owner would play it. Title screen and New Game, then the Ring, saved at once. The West
// Walk. The Wrath altar paid with a Relic, then the wing with its Wardens, the cart and the shrine.
// Malakor fought to his knees, the claim, and back to the Ring, where his lock breaks. Then Continue
// from the title reloads the save from disk and finds it all kept. One story Vessel throughout,
// driven with the production controller and saved to a memory store, so every reload reads exactly
// what was written.
import assert from "node:assert/strict";
import { RELICS } from "../src/game/armory.js";
import { RITE } from "../src/game/altar.js";
import { entries } from "../src/game/inventory.js";
import { PROLOGUE, Prologue, TITLE_OPTIONS } from "../src/game/prologue.js";
import { Practice } from "../src/game/practice.js";
import { caps } from "../src/game/progression.js";
import { START_ROOM, Saves, memoryStore, startFromTitle } from "../src/engine/storage.js";
import { hubDriver } from "./hub-routes.mjs";
import { wrathRoute } from "./wrath-routes.mjs";

const still = (g, n) => { for (let i = 0; i < n; i++) g.step({ move: 0 }); };
const press = (g, key) => { g.step({ move: 0, [key]: true }); g.step({ move: 0 }); };
function toMenu(g) { for (let i = 0; i < 80 && g.talk && !g.talk.menu; i++) press(g, "jump"); assert(g.talk?.menu, "The talk reaches its choices"); }
const pick = (g, label) => { const i = g.talk.topics.findIndex(t => t[0] === label); assert(i >= 0, `Offered: ${label}`); g.talk.pick = i; still(g, 2); };
// The title menu, as main.js drives it: through the prologue to the title, then the chosen row.
function title(choice, disk) {
  // As main.js: a first visit plays the prologue; Continue is offered only when a save exists.
  const t = disk.exists ? new Prologue(PROLOGUE, { title: true, canContinue: true }) : new Prologue();
  t.instant = true;
  for (let i = 0; i < 60 && !t.title; i++) t.step({ confirm: true }, 16);
  assert(t.title, "The prologue reaches the title screen");
  for (let i = 0; i < TITLE_OPTIONS.length && TITLE_OPTIONS[t.choice] !== choice; i++) t.step({ down: true }, 16);
  t.step({ confirm: true }, 16);
  assert(t.done && t.result === choice, `The title starts ${choice}`);
  return t.result;
}

// With keep, the run also hands back its game and disk, so the wing reviews can play on from it.
export function campaignRoute({ keep = false } = {}) {
  const disk = new Saves(memoryStore());
  const persist = r => disk.write(r);
  const sounds = [];
  const cue = name => sounds.push(name);

  // New Game: a fresh campaign in the Narthex, saved at once (main.js).
  assert(!disk.exists, "No readable save before the run");
  const game = new Practice(cue, "ring");
  startFromTitle(game, disk, title("new", disk), persist);
  assert(disk.load()?.checkpoint.room === START_ROOM, "New Game is saved at once, in the Ring");
  const worn = game.player.wornCount;
  assert.equal(worn, RELICS.length, "The story Vessel begins wearing every Relic");

  // The Ring to the Wrath altar in the West Walk.
  const d = hubDriver(game, { soulFree: true, worn });
  d.mark("Ring deck", "ring", 280);
  d.walk(128); d.wallClimb(-1, 224); d.mark("Ring terrace by wall jumps", "ring", 224);
  d.door(() => d.walk(10), "west-walk");
  d.mark("West Walk arrival", "west-walk", 224, 912);
  d.descend(600, 296); d.walk(466);
  d.mark("The Wrath altar", "west-walk", 296, 466);

  // The paid gate: the Censer of Wrath given at the Wrath altar, saved before the ritual is seen.
  press(game, "up"); toMenu(game);
  pick(game, "Censer of Wrath"); toMenu(game); pick(game, "Impale the Censer of Wrath");
  assert(game.rite && disk.load().gates[0] === "censer", "The Censer is given and saved before the ritual");
  still(game, RITE.ticks + 2);
  assert(!game.rite && game.player.wornCount === worn - 1 && game.player.hp === caps(game.story).hp, "After the ritual the Vessel wears one Relic fewer, with the Wards it leaves");

  // The wing, Malakor, the claim and the lock breaking on the Great Door (tools/wrath-routes.mjs, on
  // this game).
  const wing = wrathRoute({ game });
  assert(game.room.id === "door-hall" && game.locksBroken.includes(0), "The claim ends at the Great Door, Malakor's lock broken");
  // Home: from the dais down the stair and over the bridge to the cage, up the lift, and up the
  // Undercroft's stair to the Narthex.
  const h = wing.driver;
  h.walk(84); h.mark("Door hall: at the cage after the lock breaks", "door-hall", 280, 84);
  h.ride("undercroft"); h.mark("Undercroft: up from the Door", "undercroft", 232, 900);
  h.descend(250, 288); h.walk(100); h.mark("Undercroft stair top", "undercroft", 200);
  h.walk(36); h.door(h.enter, "ring");
  h.mark("The Narthex, home from the Door", "ring", 280, 164);
  assert.equal(game.room.id, "ring", "The run ends back in the Narthex");
  const saved = disk.load();
  assert(saved.kills.includes(0) && saved.locks.includes(0) && saved.gates[0] === "censer", "The victory, the paid gate and the broken lock are saved");
  assert(saved.checkpoint.room === "ring" && !(0 in saved.spent) && saved.deaths === 0, "Saved at the Ring with the Remembrance unspent and no deaths");
  for (const s of ["boss-seal", "boss-start", "boss-defeated", "claim", "lock-break", "impale", "kindle"]) assert(sounds.includes(s), `The run sounds ${s}`);

  // Continue: the title, then the record read back from disk.
  assert(disk.exists, "The title now has a save to continue");
  const back = new Practice(() => {}, "ring");
  startFromTitle(back, disk, title("continue", disk), persist);
  assert.equal(back.room.id, "ring", "Continue resumes at the Ring");
  assert(back.locksBroken.includes(0) && back.keepersDown.includes(0), "Malakor is down and his lock broken after the reload");
  assert(back.player.wornCount === worn - 1 && !back.player.has("censer"), "The Censer stays given");
  const remembrance = entries("records", back.player.state, back.campaign).find(e => e.icon === "remembrance");
  assert.equal(remembrance?.status, "Unspent", "The Remembrance is kept, unspent, for Cassian's forge");
  // The last two checks move the Vessel by travel() and place(), not by walking: the walk itself is
  // proved by the routes above.
  back.travel({ to: "west-walk", door: 1 }); still(back, 20); back.player.place(412, 296); still(back, 3); press(back, "up"); still(back, 40);
  assert.equal(back.room.id, "furnace-walk", "The paid arch stays open");
  back.travel({ to: "cinder-anvil", door: 1 });
  const m = back.room.actors.find(a => a.kind === "malakor");
  assert(m?.spent && !m.alive, "In the Cinder-Anvil, Malakor kneels spent");

  const kept = keep ? { game, disk, persist, title: choice => title(choice, disk) } : {};
  return { ...kept, checkpoints: d.checkpoints.length + wing.checkpoints.length, doors: d.doors.length + wing.doors.length, wallJumps: d.wallJumps + wing.wallJumps,
    ticks: game.tick, seconds: +(game.tick / 60).toFixed(1), wards: caps(saved).hp, sounds: new Set(sounds).size, teachers: wing.teachers.length };
}
