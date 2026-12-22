// The Ruby Sanctum wing review, run by the verifier: six bosses in one story run, as the owner would play
// it. The first five are tools/gardens-campaign.mjs (Malakor, Aurelia, Midas-Vane, Obediah and Syrinx,
// with Continue between them). Then Continue again: down the Ring to its east stair, the East Walk's
// bridge and Lust's altar, the Lantern of Lust given, the Sanctum with its Penitent and Censer Moth, the
// niche, Ignis fought to her fall, the claim, her lock breaking at the Great Door and the lift home.
// Continue once more reads all six back. One story Vessel throughout, saved to a memory store.
import assert from "node:assert/strict";
import { RITE } from "../src/game/altar.js";
import { entries } from "../src/game/inventory.js";
import { Practice } from "../src/game/practice.js";
import { caps } from "../src/game/progression.js";
import { Saves, memoryStore, newCampaign, startFromTitle } from "../src/engine/storage.js";
import { gardensCampaign } from "./gardens-campaign.mjs";
import { hubDriver } from "./hub-routes.mjs";
import { sanctumRoute } from "./sanctum-routes.mjs";

const still = (g, n) => { for (let i = 0; i < n; i++) g.step({ move: 0 }); };
const press = (g, key) => { g.step({ move: 0, [key]: true }); g.step({ move: 0 }); };
function toMenu(g) { for (let i = 0; i < 80 && g.talk && !g.talk.menu; i++) press(g, "jump"); assert(g.talk?.menu, "The talk reaches its choices"); }
const pick = (g, label) => { const i = g.talk.topics.findIndex(t => t[0].startsWith(label)); assert(i >= 0, `Offered: ${label} (in ${g.talk.topics.map(t => t[0]).join(", ")})`); g.talk.pick = i; still(g, 2); };

// With keep, the run also hands back its disk and title, so the next wing review can play on from it.
export function sanctumCampaign({ keep = false } = {}) {
  const before = gardensCampaign({ keep: true }), { disk, persist } = before, sounds = [];
  const game = new Practice(name => sounds.push(name), "ring");
  startFromTitle(game, disk, before.title("continue"), persist);
  // The Gardens run walked home from the Great Door to the Ring, which saved there.
  assert(game.room.id === "ring" && [0, 1, 3, 4, 5].every(k => game.keepersDown.includes(k)), "Continue resumes at the Ring with five Keepers down");
  const latches = [...disk.load().latches];
  const worn = game.player.wornCount, startTick = game.tick;

  const d = hubDriver(game, { soulFree: true, worn }), full = () => game.player.hp === caps(game.story).hp;
  d.mark("The Ring, from Continue", "ring", 280);
  // The Ring's east stair to the East Walk (the Vault run's way), and down to the bridge.
  d.walk(504); d.mark("Ring east stair, walked", "ring", 224);
  d.door(() => d.walk(630), "east-walk"); d.mark("East Walk arrival", "east-walk", 224, 48);
  d.descend(300, 288); d.walk(512); d.mark("Lust's altar", "east-walk", 288, 512);
  assert(full(), "To Lust's altar without a Ward lost");

  // The paid gate: the Lantern of Lust, saved before the ritual is seen.
  press(game, "up"); toMenu(game); pick(game, "Lantern of Lust"); toMenu(game); pick(game, "Impale the Lantern");
  assert(game.rite && disk.load().gates[6] === "lantern", "The Lantern is given and saved before the ritual");
  still(game, RITE.ticks + 2);
  assert(!game.rite && game.player.wornCount === worn - 1 && full(), "After the ritual the Vessel wears one Relic fewer, with the Wards it leaves");

  // The Sanctum, Ignis, the claim and her lock (tools/sanctum-routes.mjs, on this game).
  const wing = sanctumRoute({ game });
  assert(game.room.id === "door-hall" && game.locksBroken.includes(6), "The claim ends at the Great Door, her lock broken");
  const h = wing.driver;
  h.walk(84); h.ride("undercroft"); h.descend(250, 288); h.walk(100); h.walk(36); h.door(h.enter, "ring");
  h.mark("The Narthex, home from the Door a sixth time", "ring", 280, 164);
  assert(full(), "Home from the Door without a Ward lost");

  const six = list => [...list].sort((a, b) => a - b).join() === "0,1,3,4,5,6", saved = disk.load();
  assert(six(saved.kills) && six(saved.locks), "All six victories and broken locks are saved");
  const given = { 0: "censer", 1: "wings", 3: "aegis", 4: "crown", 5: "veil", 6: "lantern" };
  for (const [gate, relic] of Object.entries(given)) assert.equal(saved.gates[gate], relic, `Gate ${gate} holds the ${relic}`);
  assert(saved.checkpoint.room === "ring" && saved.deaths === 0, "Saved at the Ring with no deaths");
  assert(latches.length && latches.every(l => saved.latches.includes(l)), "The passages opened before stay open");
  assert.equal(saved.opened, false, "With six locks broken the Great Door stays shut");
  for (const s of ["ignis-seal", "boss-start", "ignis-open", "ignis-defeat", "claim", "lock-break", "impale"]) assert(sounds.includes(s), `The sixth boss sounds ${s}`);

  // Continue: the title, then the record read back from disk.
  const back = new Practice(() => {}, "ring");
  startFromTitle(back, disk, before.title("continue"), persist);
  assert.equal(back.room.id, "ring", "Continue resumes at the Ring");
  assert([0, 1, 3, 4, 5, 6].every(k => back.keepersDown.includes(k)) && six(back.locksBroken), "All six Keepers are down and their locks broken after the reload");
  assert(!back.doorOpened, "The Great Door is still shut after the reload");
  assert(back.player.wornCount === worn - 1 && Object.values(given).every(r => !back.player.has(r)), "The six given Relics stay given");
  assert.equal(entries("records", back.player.state, back.campaign).filter(e => e.icon === "remembrance" && e.status === "Unspent").length, 6, "All six Remembrances wait for Cassian's forge");
  // As in 3.10, this last check moves the Vessel by travel(); the walk is proved above.
  back.travel({ to: "heart-forge", door: 1 }); still(back, 20);
  const s = back.room.actors.find(x => x.kind === "ignis");
  assert(s?.spent && !s.alive && !back.room.sealed, "In the Heart-Forge, Ignis kneels spent");
  const ticks = game.tick - startTick;
  // The five-boss run's own result, so the verifier reports it without playing it twice.
  const { disk: _disk, persist: _persist, title: _title, ...gardens } = before;
  return { gardens, checkpoints: d.checkpoints.length + wing.checkpoints.length,
    doors: d.doors.length + wing.doors.length, wallJumps: d.wallJumps + wing.wallJumps,
    ticks, seconds: +(ticks / 60).toFixed(1), fight: wing.duels.ignis, wornAfter: worn - 1,
    ...(keep ? { disk, persist, title: before.title } : {}) };
}

// The Sanctum's enemies follow the shared respawn rule, replayed as the Gardens' are on a story game:
// a felled Wax Penitent or Censer Moth stays down through the doors; resting at the Pyre Altar's shrine
// (Up, standing at it) restores the Wards and brings both back; a death returns the Vessel to that
// shrine, is counted, and brings both back.
export function sanctumRespawn() {
  const disk = new Saves(memoryStore()), persist = r => disk.write(r);
  const g = new Practice(() => {}, "ring", { campaign: newCampaign(), persist });
  const enter = { "votive-aisle": 2, "candle-tiers": 1, "pyre-altar": 1, "votive-niche": 1 };
  const go = id => { g.travel({ to: id, door: enter[id] }); g.room.actors.forEach(a => { a.lastHp = a.hp; }); };
  const foe = kind => g.room.actors.find(a => a.kind === kind && a.alive);
  const home = { penitent: "votive-aisle", "censer-moth": "candle-tiers" };
  function fellBoth() {
    for (const kind of Object.keys(home)) {
      go(home[kind]);
      const a = foe(kind);
      assert(a, `The ${kind} waits in ${home[kind]}`);
      a.hp = 0; g.step({ move: 0 });
      assert(!a.alive && g.cleared.has(`${home[kind]}:${a.id}`), `A felled ${kind} is cleared for this life`);
    }
    go("votive-niche");
    for (const kind of Object.keys(home)) { go(home[kind]); assert(!foe(kind), `Leaving and coming back does not bring the ${kind} back`); }
  }
  const backAgain = why => { for (const kind of Object.keys(home)) { go(home[kind]); assert(foe(kind), `${why} brings the ${kind} back`); } };
  fellBoth();
  // Rest: stand at the shrine and press Up.
  go("pyre-altar");
  g.player.place(g.room.rest.x, g.room.rest.feet); g.player.hp = 1;
  still(g, 4); g.step({ move: 0, up: true });
  assert(g.resting && g.player.hp === caps(g.campaign).hp, "Resting restores every Ward");
  const saved = disk.load();
  assert(saved.checkpoint.room === "pyre-altar" && saved.checkpoint.x === g.room.rest.x, "The shrine is the saved checkpoint");
  still(g, 60);
  backAgain("Resting");
  fellBoth();
  // Death: the Wards run out.
  go("votive-aisle"); g.player.hp = 0; g.step({ move: 0 });
  assert(g.room.id === "pyre-altar" && Math.abs(g.player.x - g.room.rest.x) < 1e-9, "Death returns the Vessel to the shrine");
  assert.equal(g.player.hp, caps(g.campaign).hp, "Death returns it with every Ward");
  assert.equal(disk.load().deaths, 1, "The death is saved");
  backAgain("Dying");
  return ["penitent on rest", "moth on rest", "penitent on death", "moth on death"];
}
