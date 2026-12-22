// The Osseous Maw wing review, run by the verifier: all seven bosses in one story run, as the owner would play
// it. The first six are tools/sanctum-campaign.mjs (Malakor, Aurelia, Midas-Vane, Obediah, Syrinx and Ignis,
// with Continue between them). Then Continue again: down the Ring's stair to the Undercroft and Gluttony's
// altar, the Chalice given, the last Relic there is; the Maw with its Rib Crawler, Vorag fought to his fall,
// the claim, the seventh lock breaking, and the Great Door opening for the first time after real victories.
// Then, wearing nothing, back into the Maw for what the way to Vorag passes by: the cistern's lever, the
// Leech, the low channel and Brann's Count; and home. Continue once more reads all of it back.
// One story Vessel throughout, saved to a memory store.
import assert from "node:assert/strict";
import { RITE } from "../src/game/altar.js";
import { SAINT } from "../src/game/confessions.js";
import { OPENING, doorState } from "../src/game/door.js";
import { entries } from "../src/game/inventory.js";
import { Practice } from "../src/game/practice.js";
import { caps } from "../src/game/progression.js";
import { Saves, memoryStore, newCampaign, startFromTitle } from "../src/engine/storage.js";
import { hubDriver } from "./hub-routes.mjs";
import { mawFoes, mawMoves, mawRoute } from "./maw-routes.mjs";
import { sealCampaign } from "./ending-routes.mjs";
import { sanctumCampaign } from "./sanctum-campaign.mjs";

const still = (g, n) => { for (let i = 0; i < n; i++) g.step({ move: 0 }); };
const press = (g, key) => { g.step({ move: 0, [key]: true }); g.step({ move: 0 }); };
function toMenu(g) { for (let i = 0; i < 80 && g.talk && !g.talk.menu; i++) press(g, "jump"); assert(g.talk?.menu, "The talk reaches its choices"); }
const pick = (g, label) => { const i = g.talk.topics.findIndex(t => t[0].startsWith(label)); assert(i >= 0, `Offered: ${label} (in ${g.talk.topics.map(t => t[0]).join(", ")})`); g.talk.pick = i; still(g, 2); };
const seven = list => [...list].sort((a, b) => a - b).join() === "0,1,2,3,4,5,6";

export function mawCampaign() {
  const before = sanctumCampaign({ keep: true }), { disk, persist } = before, sounds = [];
  const game = new Practice(name => sounds.push(name), "ring");
  startFromTitle(game, disk, before.title("continue"), persist);
  assert(game.room.id === "ring" && [0, 1, 3, 4, 5, 6].every(k => game.keepersDown.includes(k)), "Continue resumes at the Ring with six Keepers down");
  const latches = [...disk.load().latches], startTick = game.tick;
  assert.equal(game.player.wornCount, 1, "One Relic is left to wear");

  const d = hubDriver(game, { soulFree: true, worn: 1 }), full = () => game.player.hp === caps(game.story).hp;
  d.mark("The Ring, from Continue", "ring", 280);
  d.walk(164); d.door(d.enter, "undercroft"); d.mark("Undercroft stair foot", "undercroft", 200, 36);
  d.descend(400, 288); d.walk(562); d.mark("Gluttony's altar", "undercroft", 288, 562);
  assert(full(), "To Gluttony's altar without a Ward lost");

  // The last paid gate.
  press(game, "up"); toMenu(game); pick(game, "Chalice of Gluttony"); toMenu(game); pick(game, "Impale the Chalice");
  assert(game.rite && disk.load().gates[2] === "chalice", "The Chalice is given and saved before the ritual");
  still(game, RITE.ticks + 2);
  assert(!game.rite && game.player.wornCount === 0 && full(), "After the ritual the Vessel wears no Relic at all");

  // The Maw, Vorag, the claim and his lock (tools/maw-routes.mjs, on this game).
  const wing = mawRoute({ game }), h = wing.driver;
  assert(game.room.id === "door-hall" && seven(game.locksBroken), "The claim ends at the Great Door, the seventh lock broken");
  assert(sounds.filter(s => s === "door-blaze").length <= 1 && !disk.load().opened, "The Door has not opened before its seventh lock");

  // The Great Door opens by itself, before the Vessel that broke it.
  let opening = 0;
  for (let i = 0; i < OPENING.ticks + 60 && !game.doorOpened; i++) { still(game, 1); if (game.opening) opening++; }
  assert(game.doorOpened && opening >= OPENING.ticks - 3, `The Great Door opens, start to end (${opening})`);
  assert.equal(disk.load().opened, true, "and is saved open");
  assert(doorState(game).open && doorState(game).lit.size === 7 && doorState(game).sockets.size === 7, "Seven medallions burn and seven sockets are filled");
  for (const s of ["door-blaze", "door-open"]) assert.equal(sounds.filter(x => x === s).length, 1, `${s} sounds once`);
  const wards = game.player.hp, whole = what => assert.equal(game.player.hp, wards, `${what}: a Ward was lost`);
  assert.equal(wards, caps(game.story).hp, "The claim leaves every Ward");

  // Home, by way of the Maw's lower half: the lever, the Leech and Brann's Count.
  h.walk(84); h.ride("undercroft"); h.descend(250, 288); h.walk(524); h.door(h.enter, "rib-walk"); h.mark("Rib Walk again", "rib-walk", 248, 1004);
  const foes = mawFoes(h), way = mawMoves(h);
  h.walk(700); foes.crawler("crawler-ribs"); h.mark("The Rib Crawler, back since the shrine, felled again", "rib-walk", 296); whole("The Crawler");
  h.walk(300); h.climb(282, 240); h.walk(60); h.door(() => h.walk(0), "cistern-steps"); h.walk(736);
  way.downShaft(); way.overWater(); way.pull(); whole("The cistern");
  assert(disk.load().levers.includes("cistern"), "The lever is saved");
  h.walk(440); h.settle(); const leech = foes.leech("leech-channel"); h.mark("The Cistern Leech felled", "cistern-steps-foot", 320); whole("The Leech");
  h.walk(700); h.door(() => h.walk(760), "low-channel"); h.walk(550); h.mark("Brann's saint", "low-channel", 272, 550);
  const found = disk.load().pages.length;
  press(game, "up"); still(game, SAINT.draw + 4);
  assert.equal(disk.load().pages.length, found + 1, "Brann's Count is taken and saved");
  for (let i = 0; i < 60 && (game.talk || game.saintOpen); i++) press(game, "jump");
  assert(!game.talk, "It is read to its end");
  h.walk(60); h.door(() => h.walk(20), "cistern-steps-foot"); h.walk(420); h.walk(76); way.upShaft();
  h.door(() => h.walk(780), "rib-walk"); h.walk(220); h.walk(700); h.walk(1004); h.door(h.enter, "undercroft"); whole("The way back through the Maw");
  h.walk(100); h.walk(36); h.door(h.enter, "ring");
  h.mark("The Narthex, home with every Keeper down", "ring", 280, 164); whole("Home");

  const saved = disk.load(), given = { 0: "censer", 1: "wings", 2: "chalice", 3: "aegis", 4: "crown", 5: "veil", 6: "lantern" };
  assert(seven(saved.kills) && seven(saved.locks) && saved.opened === true, "Seven victories, seven broken locks and the open Door are saved");
  for (const [gate, relic] of Object.entries(given)) assert.equal(saved.gates[gate], relic, `Gate ${gate} holds the ${relic}`);
  assert(saved.checkpoint.room === "ring" && saved.deaths === 0, "Saved at the Ring with no deaths");
  assert(latches.length && latches.every(l => saved.latches.includes(l)), "The passages opened before stay open");
  for (const s of ["vorag-seal", "boss-start", "vorag-tide", "vorag-defeat", "claim", "lock-break", "impale", "cistern-drain"]) assert(sounds.includes(s), `The seventh boss sounds ${s}`);

  // Continue: the title, then the record read back from disk.
  const again = [], back = new Practice(name => again.push(name), "ring");
  startFromTitle(back, disk, before.title("continue"), persist);
  assert(back.room.id === "ring" && seven(back.keepersDown) && seven(back.locksBroken) && back.doorOpened, "All seven Keepers are down and the Door open after the reload");
  assert(back.player.wornCount === 0, "No Relic comes back");
  assert.equal(entries("records", back.player.state, back.campaign).filter(e => e.icon === "remembrance" && e.status === "Unspent").length, 7, "All seven Remembrances wait for Cassian's forge");
  // As in 3.10, these last checks move the Vessel by travel(); the walks are proved above.
  back.travel({ to: "door-hall", door: 1 }); back.player.place(956, 240); still(back, OPENING.ticks);
  assert(!back.opening && !again.includes("door-blaze"), "It does not open a second time");
  back.travel({ to: "gullet-vault", door: 1 }); still(back, 20);
  const s = back.room.actors.find(x => x.kind === "vorag");
  assert(s?.spent && !s.alive && !back.room.sealed, "In the Gullet-Vault, Vorag lies spent");
  const ticks = game.tick - startTick;
  // And on to the end (5.6): down again, past Vespera, and into the seal.
  // From the save as it was at home: the checks above have since moved the shared one by travel().
  const own = new Saves(memoryStore()); assert(own.write(saved).ok, "The save at home is whole");
  const seal = sealCampaign({ disk: own, persist: r => own.write(r), choice: () => before.title("continue") });
  // The six-boss run's own result, so the verifier reports it without playing it twice.
  const { disk: _disk, persist: _persist, title: _title, ...sanctum } = before;
  return { sanctum, checkpoints: d.checkpoints.length + h.checkpoints.length, doors: d.doors.length + h.doors.length, wallJumps: d.wallJumps + h.wallJumps,
    ticks, seconds: +(ticks / 60).toFixed(1), fight: wing.duels.vorag, seal, opening, leech, wards };
}

// The Maw's enemies follow the shared respawn rule, replayed as the Sanctum's are on a story game with the
// cistern drained: a felled Rib Crawler or Cistern Leech stays down through the doors; resting at the Offering
// Table's shrine restores the Wards and brings both back; a death returns the Vessel to that shrine, is
// counted, and brings both back. The lever stays pulled through all of it.
export function mawRespawn() {
  const disk = new Saves(memoryStore()), persist = r => disk.write(r);
  const g = new Practice(() => {}, "ring", { campaign: { ...newCampaign(), levers: ["cistern"] }, persist });
  const go = id => { g.travel({ to: id, door: id === "cistern-steps-foot" ? 2 : 1 }); g.room.actors.forEach(a => { a.lastHp = a.hp; }); };
  const foe = kind => g.room.actors.find(a => a.kind === kind && a.alive), home = { "rib-crawler": "rib-walk", "cistern-leech": "cistern-steps-foot" };
  function fellBoth() {
    for (const kind of Object.keys(home)) {
      go(home[kind]);
      const a = foe(kind);
      assert(a, `The ${kind} waits in ${home[kind]}`);
      a.hp = 0; g.step({ move: 0 });
      assert(!a.alive && g.cleared.has(`${home[kind]}:${a.id}`), `A felled ${kind} is cleared for this life`);
    }
    go("low-channel");
    for (const kind of Object.keys(home)) { go(home[kind]); assert(!foe(kind), `Leaving and coming back does not bring the ${kind} back`); }
  }
  const dry = () => { go("cistern-steps-foot"); assert(g.room.flood.age === Infinity && !g.room.pools.length, "The cistern stays dry"); };
  const backAgain = why => { for (const kind of Object.keys(home)) { go(home[kind]); assert(foe(kind), `${why} brings the ${kind} back`); } dry(); };
  fellBoth();
  go("offering-table");
  g.player.place(g.room.rest.x, g.room.rest.feet); g.player.hp = 1;
  still(g, 4); g.step({ move: 0, up: true });
  assert(g.resting && g.player.hp === caps(g.campaign).hp, "Resting restores every Ward");
  const saved = disk.load();
  assert(saved.checkpoint.room === "offering-table" && saved.checkpoint.x === g.room.rest.x, "The shrine is the saved checkpoint");
  still(g, 60);
  backAgain("Resting");
  fellBoth();
  go("rib-walk"); g.player.hp = 0; g.step({ move: 0 });
  assert(g.room.id === "offering-table" && Math.abs(g.player.x - g.room.rest.x) < 1e-9, "Death returns the Vessel to the shrine");
  assert.equal(g.player.hp, caps(g.campaign).hp, "Death returns it with every Ward");
  assert.equal(disk.load().deaths, 1, "The death is saved");
  backAgain("Dying");
  return ["crawler on rest", "leech on rest", "crawler on death", "leech on death"];
}
