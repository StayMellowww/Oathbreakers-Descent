// The Gilded Spire wing review, run by the verifier: both bosses in one story run, as the owner would
// play it. New Game from the title and the whole first boss (tools/campaign-routes.mjs), home to the
// Narthex. Then up the Ring's west walls to the Choir Gallery, the Wings of Pride given at Pride's
// altar, the Spire both ways with its Sentinel and Moth, Aurelia fought to her knees, the claim, her
// lock breaking at the Great Door and the lift home. Then Continue from the title reloads the save and
// finds both Keepers down, both locks broken, both gates paid and both Remembrances unspent. One story
// Vessel throughout, saved to a memory store.
import assert from "node:assert/strict";
import { RITE } from "../src/game/altar.js";
import { entries } from "../src/game/inventory.js";
import { Practice } from "../src/game/practice.js";
import { caps } from "../src/game/progression.js";
import { Saves, memoryStore, newCampaign, startFromTitle } from "../src/engine/storage.js";
import { campaignRoute } from "./campaign-routes.mjs";
import { hubDriver } from "./hub-routes.mjs";
import { spireRoute } from "./spire-routes.mjs";

const still = (g, n) => { for (let i = 0; i < n; i++) g.step({ move: 0 }); };
const press = (g, key) => { g.step({ move: 0, [key]: true }); g.step({ move: 0 }); };
function toMenu(g) { for (let i = 0; i < 80 && g.talk && !g.talk.menu; i++) press(g, "jump"); assert(g.talk?.menu, "The talk reaches its choices"); }
const pick = (g, label) => { const i = g.talk.topics.findIndex(t => t[0].startsWith(label)); assert(i >= 0, `Offered: ${label}`); g.talk.pick = i; still(g, 2); };

// With keep, the run also hands back its disk and title, so the next wing review can play on from it.
export function spireCampaign({ keep = false } = {}) {
  // The first boss's run ends with Continue from the title, so the second wing is played on from
  // there: a fresh game started by Continue, as the owner would after closing the game.
  const first = campaignRoute({ keep: true }), { disk, persist } = first, sounds = [];
  const game = new Practice(name => sounds.push(name), "ring");
  startFromTitle(game, disk, first.title("continue"), persist);
  // The first run's last check walked through the paid arch from the West Walk, which saved there.
  assert(game.room.id === "west-walk" && game.keepersDown.includes(0), "Continue resumes in the West Walk with Malakor down");
  const worn = game.player.wornCount, startTick = game.tick;

  // Back to the Ring, then to Pride's altar: the Ring's west walls to the upper west walk, the Choir Gallery's west
  // door, and Pride's tier by wall jumps.
  const d = hubDriver(game, { soulFree: true, worn });
  d.mark("West Walk, from Continue", "west-walk", 224, 912);
  d.door(() => d.walk(950), "ring"); d.mark("Ring from the West Walk", "ring", 224);
  d.descend(300, 280); d.mark("Ring deck", "ring", 280);
  d.walk(128); d.wallClimb(-1, 224); d.mark("Ring terrace", "ring", 224);
  d.climb(112, 140); d.mark("Ring shelf 200", "ring", 200);
  d.leap(140); d.mark("Ring west walk 168", "ring", 168);
  d.climb(190, 200); d.mark("Ring shelf 144", "ring", 144);
  d.leap(200); d.mark("Ring upper west walk", "ring", 112);
  d.walk(140); d.door(d.enter, "choir-gallery");
  d.mark("Choir Gallery west door", "choir-gallery", 288, 36);
  d.walk(104); d.wallClimb(1, 160); d.mark("Pride's tier by wall jumps", "choir-gallery", 160);
  d.walk(200); d.mark("Pride's altar", "choir-gallery", 160, 200);

  // The paid gate: the Wings of Pride, saved before the ritual is seen.
  press(game, "up"); toMenu(game); pick(game, "Wings of Pride"); toMenu(game); pick(game, "Impale the Wings");
  assert(game.rite && disk.load().gates[1] === "wings", "The Wings are given and saved before the ritual");
  still(game, RITE.ticks + 2);
  assert(!game.rite && game.player.wornCount === worn - 1 && game.player.hp === caps(game.story).hp, "After the ritual the Vessel wears one Relic fewer, with the Wards it leaves");

  // The Spire, Aurelia, the claim and her lock at the Great Door (tools/spire-routes.mjs, on this game).
  const wing = spireRoute({ game });
  assert(game.room.id === "door-hall" && game.locksBroken.includes(1), "The claim ends at the Great Door, her lock broken");
  const h = wing.driver;
  h.walk(84); h.ride("undercroft"); h.descend(250, 288); h.walk(100); h.walk(36); h.door(h.enter, "ring");
  h.mark("The Narthex, home from the Door again", "ring", 280, 164);

  const saved = disk.load();
  assert(saved.kills.join() === "0,1" && saved.locks.join() === "0,1", "Both victories and both broken locks are saved");
  assert(saved.gates[0] === "censer" && saved.gates[1] === "wings", "Both paid gates are saved");
  assert(saved.checkpoint.room === "ring" && saved.deaths === 0, "Saved at the Ring with no deaths");
  for (const s of ["aurelia-seal", "boss-start", "aurelia-defeat", "claim", "lock-break", "impale"]) assert(sounds.includes(s), `The second boss sounds ${s}`);

  // Continue: the title, then the record read back from disk.
  const back = new Practice(() => {}, "ring");
  startFromTitle(back, disk, first.title("continue"), persist);
  assert.equal(back.room.id, "ring", "Continue resumes at the Ring");
  assert(back.keepersDown.includes(0) && back.keepersDown.includes(1) && back.locksBroken.join() === "0,1", "Both Keepers are down and both locks broken after the reload");
  assert(back.player.wornCount === worn - 1 && !back.player.has("censer") && !back.player.has("wings"), "The Censer and the Wings stay given");
  assert.equal(entries("records", back.player.state, back.campaign).filter(e => e.icon === "remembrance" && e.status === "Unspent").length, 2, "Both Remembrances wait for Cassian's forge");
  // As in 3.10, these last checks move the Vessel by travel() and place(); the walks are proved above.
  back.travel({ to: "spire-trial", door: 1 }); still(back, 20);
  const a = back.room.actors.find(x => x.kind === "aurelia");
  assert(a?.spent && !a.alive, "In the belfry, Aurelia kneels spent");
  const ticks = game.tick - startTick;
  return { first: { seconds: first.seconds, checkpoints: first.checkpoints }, checkpoints: d.checkpoints.length + wing.checkpoints.length,
    doors: d.doors.length + wing.doors.length, wallJumps: d.wallJumps + wing.wallJumps, ticks, seconds: +(ticks / 60).toFixed(1),
    wards: caps(saved).hp, ...(keep ? { disk, persist, title: first.title, firstSeconds: first.seconds } : {}) };
}

// The Spire's enemies follow the shared respawn rule, replayed as the Warden's is (3.5,
// tools/wrath-routes.mjs) on a story game: a felled Sentinel or Moth stays down through the doors;
// resting at the Choir Landing's shrine (Up, standing at it) restores the Wards, makes it the saved
// checkpoint and brings both back; a death returns the Vessel to that shrine, is counted, and brings
// both back.
export function spireRespawn() {
  const disk = new Saves(memoryStore()), persist = r => disk.write(r);
  const g = new Practice(() => {}, "ring", { campaign: newCampaign(), persist });
  const enter = { "choir-landing": 1, "bell-shaft-head": 2 };
  const go = id => { g.travel({ to: id, door: enter[id] }); g.room.actors.forEach(a => { a.lastHp = a.hp; }); };
  const foe = kind => g.room.actors.find(a => a.kind === kind && a.alive);
  const home = { sentinel: "choir-landing", moth: "bell-shaft-head" };
  function fellBoth() {
    for (const kind of ["sentinel", "moth"]) {
      go(home[kind]);
      const a = foe(kind);
      assert(a, `The ${kind} waits in ${home[kind]}`);
      g.room.actors.forEach(o => { if (o.kind === kind) o.hp = 0; }); g.step({ move: 0 });
      assert(!a.alive && g.cleared.has(`${home[kind]}:${a.id}`), `A felled ${kind} is cleared for this life`);
    }
    go("choir-landing"); go("bell-shaft-head");
    assert(!foe("moth"), "Leaving and coming back does not bring the Moth back");
    go("choir-landing");
    assert(!foe("sentinel"), "Leaving and coming back does not bring the Sentinel back");
  }
  const backAgain = why => {
    go("choir-landing"); assert(foe("sentinel"), `${why} brings the Sentinel back`);
    go("bell-shaft-head"); assert(foe("moth"), `${why} brings the Moth back`);
  };
  fellBoth();
  // Rest: stand at the shrine and press Up.
  g.player.place(g.room.rest.x, g.room.rest.feet); g.player.hp = 1;
  still(g, 4); g.step({ move: 0, up: true });
  assert(g.resting && g.player.hp === caps(g.campaign).hp, "Resting restores every Ward");
  const saved = disk.load();
  assert(saved.checkpoint.room === "choir-landing" && saved.checkpoint.x === g.room.rest.x, "Resting makes the shrine the checkpoint and saves");
  still(g, 60);
  backAgain("Resting");
  fellBoth();
  // Death: the Wards run out.
  go("bell-shaft-head"); g.player.hp = 0; g.step({ move: 0 });
  assert(g.room.id === "choir-landing" && Math.abs(g.player.x - g.room.rest.x) < 1e-9, "Death returns the Vessel to the shrine");
  assert.equal(disk.load().deaths, 1, "The death is saved");
  backAgain("Dying");
  return ["sentinel on rest", "moth on rest", "sentinel on death", "moth on death"];
}
