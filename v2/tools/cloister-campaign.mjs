// The Clockwork Cloister wing review, run by the verifier: four bosses in one story run, as the owner
// would play it. The first three are tools/vault-campaign.mjs (New Game and Malakor, Continue and
// Aurelia, Continue and Midas-Vane). Then Continue again: down the Ring's stair to the Undercroft,
// over the water to Sloth's altar, the Aegis of Sloth given, the Cloister with its Custodian and Bell
// Moth, the rope walk to the Spire and back, Obediah fought to his fall, the claim, his lock breaking
// at the Great Door and the lift home. Continue once more reads all four back. One story Vessel
// throughout, saved to a memory store.
import assert from "node:assert/strict";
import { RITE } from "../src/game/altar.js";
import { entries } from "../src/game/inventory.js";
import { Practice } from "../src/game/practice.js";
import { caps } from "../src/game/progression.js";
import { Saves, memoryStore, newCampaign, startFromTitle } from "../src/engine/storage.js";
import { cloisterRoute } from "./cloister-routes.mjs";
import { hubDriver } from "./hub-routes.mjs";
import { vaultCampaign } from "./vault-campaign.mjs";

const still = (g, n) => { for (let i = 0; i < n; i++) g.step({ move: 0 }); };
const press = (g, key) => { g.step({ move: 0, [key]: true }); g.step({ move: 0 }); };
function toMenu(g) { for (let i = 0; i < 80 && g.talk && !g.talk.menu; i++) press(g, "jump"); assert(g.talk?.menu, "The talk reaches its choices"); }
const pick = (g, label) => { const i = g.talk.topics.findIndex(t => t[0].startsWith(label)); assert(i >= 0, `Offered: ${label} (in ${g.talk.topics.map(t => t[0]).join(", ")})`); g.talk.pick = i; still(g, 2); };

// With keep, the run also hands back its disk and title, so the next wing review can play on from it.
export function cloisterCampaign({ keep = false } = {}) {
  const before = vaultCampaign({ keep: true }), { disk, persist } = before, sounds = [];
  const game = new Practice(name => sounds.push(name), "ring");
  startFromTitle(game, disk, before.title("continue"), persist);
  // The Vault run walked home from the Great Door to the Ring, which saved there.
  assert(game.room.id === "ring" && [0, 1, 4].every(k => game.keepersDown.includes(k)), "Continue resumes at the Ring with three Keepers down");
  const worn = game.player.wornCount, startTick = game.tick;

  // The Ring's stair down to the Undercroft, over the water and up the quay to Sloth's altar.
  const d = hubDriver(game, { soulFree: true, worn });
  d.mark("The Ring, from Continue", "ring", 280);
  d.walk(164); d.door(d.enter, "undercroft"); d.mark("Undercroft stair foot", "undercroft", 200, 36);
  d.descend(400, 288); d.walk(400); d.walk(336); d.leap(336); d.mark("Water slab 256", "undercroft", 256);
  d.descend(560, 288); d.climb(570, 600); d.mark("Quay step", "undercroft", 256);
  d.climb(620, 650); d.mark("Quay", "undercroft", 232);
  d.walk(788); d.mark("Sloth's altar", "undercroft", 232, 788);
  assert.equal(game.player.hp, caps(game.story).hp, "To Sloth's altar without a Ward lost");

  // The paid gate: the Aegis of Sloth, saved before the ritual is seen.
  press(game, "up"); toMenu(game); pick(game, "Aegis of Sloth"); toMenu(game); pick(game, "Impale the Aegis");
  assert(game.rite && disk.load().gates[3] === "aegis", "The Aegis is given and saved before the ritual");
  still(game, RITE.ticks + 2);
  assert(!game.rite && game.player.wornCount === worn - 1 && game.player.hp === caps(game.story).hp, "After the ritual the Vessel wears one Relic fewer, with the Wards it leaves");

  // The Cloister, the rope walk, Obediah, the claim and his lock (tools/cloister-routes.mjs, on this game).
  const wing = cloisterRoute({ game });
  assert(game.room.id === "door-hall" && game.locksBroken.includes(3), "The claim ends at the Great Door, his lock broken");
  const h = wing.driver;
  h.walk(84); h.ride("undercroft"); h.descend(250, 288); h.walk(100); h.walk(36); h.door(h.enter, "ring");
  h.mark("The Narthex, home from the Door a fourth time", "ring", 280, 164);
  assert.equal(game.player.hp, caps(game.story).hp, "Home from the Door without a Ward lost");

  const four = list => [...list].sort((a, b) => a - b).join() === "0,1,3,4", saved = disk.load();
  assert(four(saved.kills) && four(saved.locks), "All four victories and broken locks are saved");
  assert(saved.gates[0] === "censer" && saved.gates[1] === "wings" && saved.gates[3] === "aegis" && saved.gates[4] === "crown", "All four paid gates are saved");
  assert(saved.checkpoint.room === "ring" && saved.deaths === 0, "Saved at the Ring with no deaths");
  for (const s of ["obediah-seal", "boss-start", "obediah-defeat", "claim", "lock-break", "impale"]) assert(sounds.includes(s), `The fourth boss sounds ${s}`);

  // Continue: the title, then the record read back from disk.
  const back = new Practice(() => {}, "ring");
  startFromTitle(back, disk, before.title("continue"), persist);
  assert.equal(back.room.id, "ring", "Continue resumes at the Ring");
  assert([0, 1, 3, 4].every(k => back.keepersDown.includes(k)) && four(back.locksBroken), "All four Keepers are down and their locks broken after the reload");
  assert(back.player.wornCount === worn - 1 && ["censer", "wings", "aegis", "crown"].every(r => !back.player.has(r)), "The four given Relics stay given");
  assert.equal(entries("records", back.player.state, back.campaign).filter(e => e.icon === "remembrance" && e.status === "Unspent").length, 4, "All four Remembrances wait for Cassian's forge");
  // As in 3.10, this last check moves the Vessel by travel(); the walk is proved above.
  back.travel({ to: "dormitory", door: 1 }); still(back, 20);
  const o = back.room.actors.find(x => x.kind === "obediah");
  assert(o?.spent && !o.alive && !back.room.sealed, "In the Dormitory, Obediah lies spent");
  const ticks = game.tick - startTick;
  // The three-boss run's own result, so the verifier reports it without playing it twice.
  const { disk: _disk, persist: _persist, title: _title, ...vault } = before;
  return { vault, checkpoints: d.checkpoints.length + wing.checkpoints.length,
    doors: d.doors.length + wing.doors.length, wallJumps: d.wallJumps + wing.wallJumps,
    ticks, seconds: +(ticks / 60).toFixed(1), fight: wing.duels.obediah, wornAfter: worn - 1,
    ...(keep ? { disk, persist, title: before.title } : {}) };
}

// The Cloister's enemies follow the shared respawn rule, replayed as the Vault's are on a story game:
// a felled Custodian or Bell Moth stays down through the doors; resting at the Sleeping Gallery's
// shrine (Up, standing at it) restores the Wards and brings both back; a death returns the Vessel to
// that shrine, is counted, and brings both back.
export function cloisterRespawn() {
  const disk = new Saves(memoryStore()), persist = r => disk.write(r);
  const g = new Practice(() => {}, "ring", { campaign: newCampaign(), persist });
  const enter = { "sundial-court": 2, "counterweight-stair-head": 2, "sleeping-gallery": 1 };
  const go = id => { g.travel({ to: id, door: enter[id] }); g.room.actors.forEach(a => { a.lastHp = a.hp; }); };
  const foe = kind => g.room.actors.find(a => a.kind === kind && a.alive);
  const home = { custodian: "sundial-court", moth: "counterweight-stair-head" };
  function fellBoth() {
    for (const kind of Object.keys(home)) {
      go(home[kind]);
      const a = foe(kind);
      assert(a, `The ${kind} waits in ${home[kind]}`);
      a.hp = 0; g.step({ move: 0 });
      assert(!a.alive && g.cleared.has(`${home[kind]}:${a.id}`), `A felled ${kind} is cleared for this life`);
    }
    go("sleeping-gallery");
    for (const kind of Object.keys(home)) { go(home[kind]); assert(!foe(kind), `Leaving and coming back does not bring the ${kind} back`); }
  }
  const backAgain = why => { for (const kind of Object.keys(home)) { go(home[kind]); assert(foe(kind), `${why} brings the ${kind} back`); } };
  fellBoth();
  // Rest: stand at the shrine and press Up.
  go("sleeping-gallery");
  g.player.place(g.room.rest.x, g.room.rest.feet); g.player.hp = 1;
  still(g, 4); g.step({ move: 0, up: true });
  assert(g.resting && g.player.hp === caps(g.campaign).hp, "Resting restores every Ward");
  const saved = disk.load();
  assert(saved.checkpoint.room === "sleeping-gallery" && saved.checkpoint.x === g.room.rest.x, "The shrine is the saved checkpoint");
  still(g, 60);
  backAgain("Resting");
  fellBoth();
  // Death: the Wards run out.
  go("sundial-court"); g.player.hp = 0; g.step({ move: 0 });
  assert(g.room.id === "sleeping-gallery" && Math.abs(g.player.x - g.room.rest.x) < 1e-9, "Death returns the Vessel to the shrine");
  assert.equal(disk.load().deaths, 1, "The death is saved");
  backAgain("Dying");
  return ["custodian on rest", "moth on rest", "custodian on death", "moth on death"];
}
