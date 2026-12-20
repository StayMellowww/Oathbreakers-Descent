// The Mirror-Spire Gardens wing review, run by the verifier: five bosses in one story run, as the owner
// would play it. The first four are tools/cloister-campaign.mjs (Malakor, Aurelia, Midas-Vane and
// Obediah, with Continue between them). Then Continue again: up the Ring's west walls to the Choir
// Gallery, over Vespera's bridge to Envy's tier and her altar, the Veil of Envy given, the Gardens with
// their Sentry and Moth, the false mirror, the silvered corridor both ways, Syrinx fought to her fall,
// the claim, her lock breaking at the Great Door and the lift home. Continue once more reads all five
// back. One story Vessel throughout, saved to a memory store.
import assert from "node:assert/strict";
import { RITE } from "../src/game/altar.js";
import { entries } from "../src/game/inventory.js";
import { Practice } from "../src/game/practice.js";
import { caps } from "../src/game/progression.js";
import { Saves, memoryStore, newCampaign, startFromTitle } from "../src/engine/storage.js";
import { cloisterCampaign } from "./cloister-campaign.mjs";
import { gardensRoute } from "./gardens-routes.mjs";
import { hubDriver } from "./hub-routes.mjs";

const still = (g, n) => { for (let i = 0; i < n; i++) g.step({ move: 0 }); };
const press = (g, key) => { g.step({ move: 0, [key]: true }); g.step({ move: 0 }); };
function toMenu(g) { for (let i = 0; i < 80 && g.talk && !g.talk.menu; i++) press(g, "jump"); assert(g.talk?.menu, "The talk reaches its choices"); }
const pick = (g, label) => { const i = g.talk.topics.findIndex(t => t[0].startsWith(label)); assert(i >= 0, `Offered: ${label} (in ${g.talk.topics.map(t => t[0]).join(", ")})`); g.talk.pick = i; still(g, 2); };

// Up the Ring's west walls to the Choir Gallery's west door (the Spire run's way), over Pride's tier,
// the pier stubs and Vespera's bridge (the hub route's way), and down onto Envy's tier.
export function toEnvysAltar(d) {
  d.walk(128); d.wallClimb(-1, 224); d.mark("Ring terrace", "ring", 224);
  d.climb(112, 140); d.mark("Ring shelf 200", "ring", 200);
  d.leap(140); d.mark("Ring west walk 168", "ring", 168);
  d.climb(190, 200); d.mark("Ring shelf 144", "ring", 144);
  d.leap(200); d.mark("Ring upper west walk", "ring", 112);
  d.walk(140); d.door(d.enter, "choir-gallery");
  d.mark("Choir Gallery west door", "choir-gallery", 288, 36);
  d.walk(104); d.wallClimb(1, 160); d.mark("Pride's tier by wall jumps", "choir-gallery", 160);
  d.climb(212, 260); d.mark("Pier stub A", "choir-gallery", 168);
  d.climb(274, 316); d.mark("Pier stub B", "choir-gallery", 144);
  d.climb(324, 384); d.mark("The bridge", "choir-gallery", 120);
  d.walk(480); d.mark("Past Vespera", "choir-gallery", 120, 480);
  d.climb(596, 644); d.mark("Pier stub C", "choir-gallery", 152);
  d.climb(652, 712); d.mark("Envy's tier", "choir-gallery", 184);
  d.walk(784); d.mark("Envy's altar", "choir-gallery", 184, 784);
}

// With keep, the run also hands back its disk and title, so the next wing review can play on from it.
export function gardensCampaign({ keep = false } = {}) {
  const before = cloisterCampaign({ keep: true }), { disk, persist } = before, sounds = [];
  const game = new Practice(name => sounds.push(name), "ring");
  startFromTitle(game, disk, before.title("continue"), persist);
  // The Cloister run walked home from the Great Door to the Ring, which saved there.
  assert(game.room.id === "ring" && [0, 1, 3, 4].every(k => game.keepersDown.includes(k)), "Continue resumes at the Ring with four Keepers down");
  const worn = game.player.wornCount, startTick = game.tick;

  const d = hubDriver(game, { soulFree: true, worn }), full = () => game.player.hp === caps(game.story).hp;
  d.mark("The Ring, from Continue", "ring", 280);
  toEnvysAltar(d);
  assert(full(), "To Envy's altar without a Ward lost");

  // The paid gate: the Veil of Envy, saved before the ritual is seen.
  press(game, "up"); toMenu(game); pick(game, "Veil of Envy"); toMenu(game); pick(game, "Impale the Veil");
  assert(game.rite && disk.load().gates[5] === "veil", "The Veil is given and saved before the ritual");
  still(game, RITE.ticks + 2);
  assert(!game.rite && game.player.wornCount === worn - 1 && full(), "After the ritual the Vessel wears one Relic fewer, with the Wards it leaves");

  // The Gardens, Syrinx, the claim and her lock (tools/gardens-routes.mjs, on this game).
  const wing = gardensRoute({ game });
  assert(game.room.id === "door-hall" && game.locksBroken.includes(5), "The claim ends at the Great Door, her lock broken");
  const h = wing.driver;
  h.walk(84); h.ride("undercroft"); h.descend(250, 288); h.walk(100); h.walk(36); h.door(h.enter, "ring");
  h.mark("The Narthex, home from the Door a fifth time", "ring", 280, 164);
  assert(full(), "Home from the Door without a Ward lost");

  const five = list => [...list].sort((a, b) => a - b).join() === "0,1,3,4,5", saved = disk.load();
  assert(five(saved.kills) && five(saved.locks), "All five victories and broken locks are saved");
  const given = { 0: "censer", 1: "wings", 3: "aegis", 4: "crown", 5: "veil" };
  for (const [gate, relic] of Object.entries(given)) assert.equal(saved.gates[gate], relic, `Gate ${gate} holds the ${relic}`);
  assert(saved.checkpoint.room === "ring" && saved.deaths === 0, "Saved at the Ring with no deaths");
  for (const s of ["syrinx-seal", "boss-start", "syrinx-burst", "syrinx-defeat", "claim", "lock-break", "impale"]) assert(sounds.includes(s), `The fifth boss sounds ${s}`);

  // Continue: the title, then the record read back from disk.
  const back = new Practice(() => {}, "ring");
  startFromTitle(back, disk, before.title("continue"), persist);
  assert.equal(back.room.id, "ring", "Continue resumes at the Ring");
  assert([0, 1, 3, 4, 5].every(k => back.keepersDown.includes(k)) && five(back.locksBroken), "All five Keepers are down and their locks broken after the reload");
  assert(back.player.wornCount === worn - 1 && Object.values(given).every(r => !back.player.has(r)), "The five given Relics stay given");
  assert.equal(entries("records", back.player.state, back.campaign).filter(e => e.icon === "remembrance" && e.status === "Unspent").length, 5, "All five Remembrances wait for Cassian's forge");
  // The silvered corridor's latch, opened from its own side on the way through, stays open.
  assert(saved.latches.includes("5-5") && back.story.latches.includes("5-5"), "The corridor stays unbarred");
  // As in 3.10, this last check moves the Vessel by travel(); the walk is proved above.
  back.travel({ to: "shattered-hall", door: 1 }); still(back, 20);
  const s = back.room.actors.find(x => x.kind === "syrinx");
  assert(s?.spent && !s.alive && !back.room.sealed, "In the Shattered Hall, Syrinx kneels spent");
  const ticks = game.tick - startTick;
  // The four-boss run's own result, so the verifier reports it without playing it twice.
  const { disk: _disk, persist: _persist, title: _title, ...cloister } = before;
  return { cloister, checkpoints: d.checkpoints.length + wing.checkpoints.length,
    doors: d.doors.length + wing.doors.length, wallJumps: d.wallJumps + wing.wallJumps,
    ticks, seconds: +(ticks / 60).toFixed(1), fight: wing.duels.syrinx, wornAfter: worn - 1,
    ...(keep ? { disk, persist, title: before.title } : {}) };
}

// The Gardens' enemies follow the shared respawn rule, replayed as the Cloister's are on a story game:
// a felled Glass Sentry or Mirror Moth stays down through the doors; resting at Mirror Court's shrine
// (Up, standing at it) restores the Wards and brings both back; a death returns the Vessel to that
// shrine, is counted, and brings both back.
export function gardensRespawn() {
  const disk = new Saves(memoryStore()), persist = r => disk.write(r);
  const g = new Practice(() => {}, "ring", { campaign: newCampaign(), persist });
  const enter = { "pale-terrace": 2, "mirror-court": 1, "reflecting-stair": 1 };
  const go = id => { g.travel({ to: id, door: enter[id] }); g.room.actors.forEach(a => { a.lastHp = a.hp; }); };
  const foe = kind => g.room.actors.find(a => a.kind === kind && a.alive);
  const home = { "glass-sentry": "pale-terrace", "mirror-moth": "mirror-court" };
  function fellBoth() {
    for (const kind of Object.keys(home)) {
      go(home[kind]);
      const a = foe(kind);
      assert(a, `The ${kind} waits in ${home[kind]}`);
      a.hp = 0; g.step({ move: 0 });
      assert(!a.alive && g.cleared.has(`${home[kind]}:${a.id}`), `A felled ${kind} is cleared for this life`);
    }
    go("reflecting-stair");
    for (const kind of Object.keys(home)) { go(home[kind]); assert(!foe(kind), `Leaving and coming back does not bring the ${kind} back`); }
  }
  const backAgain = why => { for (const kind of Object.keys(home)) { go(home[kind]); assert(foe(kind), `${why} brings the ${kind} back`); } };
  fellBoth();
  // Rest: stand at the shrine and press Up.
  go("mirror-court");
  g.player.place(g.room.rest.x, g.room.rest.feet); g.player.hp = 1;
  still(g, 4); g.step({ move: 0, up: true });
  assert(g.resting && g.player.hp === caps(g.campaign).hp, "Resting restores every Ward");
  const saved = disk.load();
  assert(saved.checkpoint.room === "mirror-court" && saved.checkpoint.x === g.room.rest.x, "The shrine is the saved checkpoint");
  still(g, 60);
  backAgain("Resting");
  fellBoth();
  // Death: the Wards run out.
  go("pale-terrace"); g.player.hp = 0; g.step({ move: 0 });
  assert(g.room.id === "mirror-court" && Math.abs(g.player.x - g.room.rest.x) < 1e-9, "Death returns the Vessel to the shrine");
  assert.equal(disk.load().deaths, 1, "The death is saved");
  backAgain("Dying");
  return ["sentry on rest", "moth on rest", "sentry on death", "moth on death"];
}
