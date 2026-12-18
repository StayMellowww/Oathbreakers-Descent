// The Vault of Gilded Sorrow wing review, run by the verifier: three bosses in one story run, as the
// owner would play it. New Game from the title, Malakor and home (tools/campaign-routes.mjs), then
// Continue, the Wings at Pride's altar, Aurelia and home (tools/spire-campaign.mjs). Then Continue
// again: down the Ring to its east stair, the East Walk's faces by wall jumps to Greed's altar, the
// Gilded Crown given, the Vault both ways out with its Bailiff and Scarab, the assay flue walked both
// ways, Midas-Vane fought to his knees, the claim, his lock breaking at the Great Door and the lift
// home. Continue a third time reads all three back. One story Vessel throughout, saved to a memory store.
import assert from "node:assert/strict";
import { RITE } from "../src/game/altar.js";
import { entries } from "../src/game/inventory.js";
import { Practice } from "../src/game/practice.js";
import { caps } from "../src/game/progression.js";
import { Saves, memoryStore, newCampaign, startFromTitle } from "../src/engine/storage.js";
import { hubDriver } from "./hub-routes.mjs";
import { spireCampaign } from "./spire-campaign.mjs";
import { vaultRoute } from "./vault-routes.mjs";

const still = (g, n) => { for (let i = 0; i < n; i++) g.step({ move: 0 }); };
const press = (g, key) => { g.step({ move: 0, [key]: true }); g.step({ move: 0 }); };
function toMenu(g) { for (let i = 0; i < 80 && g.talk && !g.talk.menu; i++) press(g, "jump"); assert(g.talk?.menu, "The talk reaches its choices"); }
const pick = (g, label) => { const i = g.talk.topics.findIndex(t => t[0].startsWith(label)); assert(i >= 0, `Offered: ${label} (in ${g.talk.topics.map(t => t[0]).join(", ")})`); g.talk.pick = i; still(g, 2); };

// With keep, the run also hands back its disk and title, so the next wing review can play on from it.
export function vaultCampaign({ keep = false } = {}) {
  const before = spireCampaign({ keep: true }), { disk, persist } = before, sounds = [];
  const game = new Practice(name => sounds.push(name), "ring");
  startFromTitle(game, disk, before.title("continue"), persist);
  // The Spire run walked home from the Great Door to the Ring, which saved there.
  assert(game.room.id === "ring" && game.keepersDown.includes(0) && game.keepersDown.includes(1), "Continue resumes at the Ring with Malakor and Aurelia down");
  const worn = game.player.wornCount, startTick = game.tick;

  // The Ring's east stair to the East Walk, down to the bridge and up its faces by wall jumps to Greed's altar.
  const d = hubDriver(game, { soulFree: true, worn });
  d.mark("The Ring, from Continue", "ring", 280);
  d.walk(504); d.mark("Ring east stair, walked", "ring", 224);
  d.door(() => d.walk(630), "east-walk"); d.mark("East Walk arrival", "east-walk", 224, 48);
  d.descend(300, 288); d.walk(630); d.wallClimb(1, 232); d.mark("Mid ledge by wall jumps", "east-walk", 232);
  d.walk(696); d.wallClimb(1, 168); d.mark("Statue tier by wall jumps", "east-walk", 168);
  d.climb(826, 850); d.mark("Top step", "east-walk", 152);
  d.walk(888); d.mark("Greed's altar", "east-walk", 152, 888);
  assert.equal(game.player.hp, caps(game.story).hp, "To Greed's altar without a Ward lost");

  // The paid gate: the Gilded Crown, saved before the ritual is seen.
  press(game, "up"); toMenu(game); pick(game, "Gilded Crown"); toMenu(game); pick(game, "Impale the Gilded Crown");
  assert(game.rite && disk.load().gates[4] === "crown", "The Crown is given and saved before the ritual");
  still(game, RITE.ticks + 2);
  assert(!game.rite && game.player.wornCount === worn - 1 && game.player.hp === caps(game.story).hp, "After the ritual the Vessel wears one Relic fewer, with the Wards it leaves");

  // The Vault, the flue both ways, Midas-Vane, the claim and his lock at the Great Door (tools/vault-routes.mjs, on this game).
  const wing = vaultRoute({ game });
  assert(game.room.id === "door-hall" && game.locksBroken.includes(4), "The claim ends at the Great Door, his lock broken");
  const h = wing.driver;
  h.walk(84); h.ride("undercroft"); h.descend(250, 288); h.walk(100); h.walk(36); h.door(h.enter, "ring");
  h.mark("The Narthex, home from the Door a third time", "ring", 280, 164);
  assert.equal(game.player.hp, caps(game.story).hp, "Home from the Door without a Ward lost");

  const saved = disk.load();
  assert(saved.kills.join() === "0,1,4" && saved.locks.join() === "0,1,4", "All three victories and broken locks are saved");
  assert(saved.gates[0] === "censer" && saved.gates[1] === "wings" && saved.gates[4] === "crown", "All three paid gates are saved");
  assert(saved.checkpoint.room === "ring" && saved.deaths === 0, "Saved at the Ring with no deaths");
  for (const s of ["midas-seal", "boss-start", "midas-defeat", "claim", "lock-break", "impale"]) assert(sounds.includes(s), `The third boss sounds ${s}`);

  // Continue: the title, then the record read back from disk.
  const back = new Practice(() => {}, "ring");
  startFromTitle(back, disk, before.title("continue"), persist);
  assert.equal(back.room.id, "ring", "Continue resumes at the Ring");
  assert([0, 1, 4].every(k => back.keepersDown.includes(k)) && back.locksBroken.join() === "0,1,4", "All three Keepers are down and their locks broken after the reload");
  assert(back.player.wornCount === worn - 1 && ["censer", "wings", "crown"].every(r => !back.player.has(r)), "The Censer, the Wings and the Crown stay given");
  assert.equal(entries("records", back.player.state, back.campaign).filter(e => e.icon === "remembrance" && e.status === "Unspent").length, 3, "All three Remembrances wait for Cassian's forge");
  // As in 3.10, this last check moves the Vessel by travel(); the walk is proved above.
  back.travel({ to: "hoard-chamber", door: 1 }); still(back, 20);
  const m = back.room.actors.find(x => x.kind === "midas");
  assert(m?.spent && !m.alive && !back.room.sealed, "In the Hoard Chamber, Midas-Vane kneels spent");
  const ticks = game.tick - startTick;
  return { first: before.firstSeconds, second: before.seconds, checkpoints: d.checkpoints.length + wing.checkpoints.length,
    doors: d.doors.length + wing.doors.length, wallJumps: d.wallJumps + wing.wallJumps,
    ticks, seconds: +(ticks / 60).toFixed(1), fight: wing.duels.midas, wornAfter: worn - 1,
    ...(keep ? { disk, persist, title: before.title } : {}) };
}

// The Vault's enemies follow the shared respawn rule, replayed as the Spire's are on a story game:
// a felled Bailiff or Scarab stays down through the doors; resting at the Balance Bridge's shrine
// (Up, standing at it) restores the Wards, makes it the saved checkpoint and brings both back; a death
// returns the Vessel to that shrine, is counted, and brings both back.
export function vaultRespawn() {
  const disk = new Saves(memoryStore()), persist = r => disk.write(r);
  const g = new Practice(() => {}, "ring", { campaign: newCampaign(), persist });
  const enter = { "counting-hall": 2, "balance-bridge": 1, "hoard-descent-foot": 2 };
  const go = id => { g.travel({ to: id, door: enter[id] }); g.room.actors.forEach(a => { a.lastHp = a.hp; }); };
  const foe = kind => g.room.actors.find(a => a.kind === kind && a.alive);
  const home = { bailiff: "counting-hall", scarab: "hoard-descent-foot" };
  function fellBoth() {
    for (const kind of ["bailiff", "scarab"]) {
      go(home[kind]);
      const a = foe(kind);
      assert(a, `The ${kind} waits in ${home[kind]}`);
      a.hp = 0; g.step({ move: 0 });
      assert(!a.alive && g.cleared.has(`${home[kind]}:${a.id}`), `A felled ${kind} is cleared for this life`);
    }
    go("balance-bridge"); go("hoard-descent-foot");
    assert(!foe("scarab"), "Leaving and coming back does not bring the Scarab back");
    go("counting-hall");
    assert(!foe("bailiff"), "Leaving and coming back does not bring the Bailiff back");
  }
  const backAgain = why => {
    go("counting-hall"); assert(foe("bailiff"), `${why} brings the Bailiff back`);
    go("hoard-descent-foot"); assert(foe("scarab"), `${why} brings the Scarab back`);
  };
  fellBoth();
  // Rest: stand at the shrine and press Up.
  go("balance-bridge");
  g.player.place(g.room.rest.x, g.room.rest.feet); g.player.hp = 1;
  still(g, 4); g.step({ move: 0, up: true });
  assert(g.resting && g.player.hp === caps(g.campaign).hp, "Resting restores every Ward");
  const saved = disk.load();
  assert(saved.checkpoint.room === "balance-bridge" && saved.checkpoint.x === g.room.rest.x, "Resting makes the shrine the checkpoint and saves");
  still(g, 60);
  backAgain("Resting");
  fellBoth();
  // Death: the Wards run out.
  go("hoard-descent-foot"); g.player.hp = 0; g.step({ move: 0 });
  assert(g.room.id === "balance-bridge" && Math.abs(g.player.x - g.room.rest.x) < 1e-9, "Death returns the Vessel to the shrine");
  assert.equal(disk.load().deaths, 1, "The death is saved");
  backAgain("Dying");
  return ["bailiff on rest", "scarab on rest", "bailiff on death", "scarab on death"];
}
