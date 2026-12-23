// Imported only by the explicit browser capture entry.
import { backdropKey, fallRects, greatWindowRect } from "../src/game/hub-backdrop.js";
import { speakerX } from "../src/game/npcs.js";
import { ARENA } from "../src/game/malakor.js";
import { midasStart } from "../src/game/midas.js";
import { ARENA as ignisArena, ignisStart } from "../src/game/ignis.js";
import { vesperaStart } from "../src/game/vespera.js";
import { N as NEHUSHTAR, nehushtarStart } from "../src/game/nehushtar.js";
import { H as HEIGHTS_H } from "../src/game/nehushtar-heights.js";
import { startTearing } from "../src/game/tearing.js";
import { V as voragV, voragStart } from "../src/game/vorag.js";
import { ARENA as syrinxArena, syrinxStart } from "../src/game/syrinx.js";
import { V as obediahV, obediahStart } from "../src/game/obediah.js";
import { newCampaign } from "../src/engine/storage.js";
import { CLAIM } from "../src/game/altar.js";
import { RELICS } from "../src/game/armory.js";
import { returnRelic } from "../src/game/ascent.js";
import { drawAurelia } from "../src/game/aurelia-art.js";

// The rebuilt wings' profile scenes: where each starts, and the floor the Vessel paces.
export const WINGS = {
  "quarry-cart": ["hub:furnace-walk:476:200:t120", [420, 484]], "quarry-hammer": ["hub:offering-floor:560:256:t90", [550, 600]],
  "vault-scale": ["hub:hoard-descent:160:208", [60, 180]], "vault-lifts": ["hub:hoard-descent-foot:350:312:t30", [260, 420]],
  "spire-bells": ["hub:pilgrim-landing:640:256:t2", [600, 670]], "spire-ladder": ["hub:bell-shaft:456:256:t40", [444, 466]],
  "cloister-court": ["hub:sundial-court:372:232:t120", [340, 640]], "cloister-gallery": ["hub:sleeping-gallery:200:256:t60", [150, 230]],
};
const partOf = item => item.at.claim === null ? item.at.room : `${item.at.room}, the claim`;
function statistics(values) {
  if (values.length === 0) return null;
  const sorted = [...values].sort((a, b) => a - b);
  const at = fraction => sorted[Math.ceil(sorted.length * fraction) - 1];
  return { p50: at(0.5), p95: at(0.95), p99: at(0.99) };
}

export function installVerification({ game, renderer, clock, audio, test }) {
  const glErrors = new Set();

  function collectErrors() {
    const gl = renderer.gl;
    for (let code; (code = gl.getError()) !== gl.NO_ERROR;) glErrors.add(code);
  }

  function stage(name) {
    test.paused = true;
    test.closeInventory?.();
    clock.reset();
    game.ending = null; // nor an ending
    // A story stage leaves a record on the game; every stage starts from the practice build.
    if (game.story) Object.assign(game, { story: null, persist: null, campaign: null, shrine: null });
    // Nor does a boss felled in an earlier stage stay down (practice remembers him for the session).
    game.bossesDown = null; game.practiceKills = null;
    game.reset();
    game.tick = 0;
    const { player, camera } = game;
    game.debug = false;
    game.view = "final";
    if (name.startsWith("ring-")) {
      // Ring stages: full (every Relic worn, sockets empty), zero (all sacrificed into the Ring),
      // a high-tier pose, and one capture per renderer debug view.
      game.enter("ring");
      if (!name.endsWith("-zero")) player.state.gates = [];
      const view = name.slice(5);
      if (["albedo", "normal", "depth", "occluder", "light", "bloom"].includes(view)) game.view = view;
      if (name === "ring-tier") player.place(560, 112);
      else if (name.startsWith("ring-terrace")) player.place(64, 224);
      else if (name === "ring-stair") player.place(472, 248);
      else player.place(name === "ring-zero" ? 250 : 236, 280);
      player.b.facing = 1;
      for (let i = 0; i < 40; i++) game.step({ move: 0 });
      camera.reset(game.room, player);
      test.drawing = renderer.draw(game);
      collectErrors();
      return;
    }
    if (name.startsWith("story:")) {
      // Story stages (3.7): story:<room>:<x>:<feet>[:paid-<relic>][:kills][:locks][:t<n>] with a
      // fresh campaign record (every Relic worn unless given), saved nowhere. Beats:
      // :rite<n> impales the Relic named by paid- (or the Censer) n ticks ago; :talk<n> opens the
      // altar and presses confirm n times; :claim<n> fells Malakor and runs n ticks of the claim;
      // a Door hall stage with :kills and no :locks shows the lock break (:t<n> ticks into it).
      const [, id, x, feet, ...flags] = name.split(":");
      const num = key => { const f = flags.find(f => f.startsWith(key) && /\d+$/.test(f)); return f ? Number(f.slice(key.length)) : null; };
      const paid = flags.find(f => f.startsWith("paid-"))?.slice(5) ?? null, rite = num("rite"), talk = num("talk"), claim = num("claim");
      // :w<n> makes it wing n's Keeper, page, Remembrance and weapon (4.5e); Wrath's without it.
      const record = newCampaign(), W = num("w") ?? 0;
      if (paid && rite === null) record.gates[W] = paid;
      if (flags.includes("kills") || claim !== null) record.gates[W] ??= paid ?? RELICS[W].id;
      if (flags.includes("kills")) record.kills = [W];
      if (flags.includes("locks")) record.locks = [W];
      // 4.2: :keepers<n>, :locks<n> and :gates<n> give the first n wings' kills, broken locks and
      // impaled Relics, for the Great Door's states.
      const first = n => Array.from({ length: n }, (_, i) => i);
      const kn = num("keepers"), ln = num("locks"), gn = num("gates");
      if (kn !== null) record.kills = first(kn);
      if (ln !== null) record.locks = first(ln);
      if (gn !== null) record.gates = RELICS.map((r, i) => i < gn ? r.id : null);
      // 4.4: :opened stages a record whose Great Door has already opened.
      if (flags.includes("opened")) record.opened = true;
      // 3.8: :spent-weapon / :spent-ember spends Malakor's Remembrance; :slots-1 equips the Chain-Whip
      // in slot II (:active-1 swings it); :pages finds Yseld's Tally; :presented shows it to Roland.
      const spent = flags.find(f => f.startsWith("spent-"))?.slice(6);
      if (spent) { record.gates[W] ??= RELICS[W].id; record.kills = [W]; record.spent = { [W]: spent }; }
      if (flags.includes("slots-1")) record.slots = [0, W + 1];
      if (flags.includes("active-1")) record.active = 1;
      if (flags.includes("pages") || flags.includes("presented")) record.pages = [W];
      if (flags.includes("presented")) record.presented = [W];
      record.checkpoint = { room: id, x: Number(x), feet: Number(feet) };
      game.begin(record, () => ({ ok: true }));
      game.tick = 0;
      const still = n => { for (let i = 0; i < n; i++) game.step({ move: 0 }); };
      const press = key => { game.step({ move: 0, [key]: true }); still(1); };
      const toMenu = () => { for (let i = 0; i < 80 && game.talk && !game.talk.menu; i++) press("jump"); };
      const pick = label => { const i = game.talk.topics.findIndex(t => t[0].startsWith(label)); if (i < 0) throw new Error(`No topic ${label}`); game.talk.pick = i; still(2); };
      const forge = num("forge"), saint = num("saint"), swing = num("swing"), lash = num("lash");
      const forgeChoice = flags.find(f => f === "forge-weapon" || f === "forge-ember")?.slice(6) ?? "weapon";
      if (forge !== null) {
        game.forge(W, forgeChoice);
        still(forge);
      } else if (flags.includes("forgemenu") || flags.some(f => f.startsWith("forgeconfirm-")) || flags.includes("present")) {
        // Up at the NPC (Cassian or Roland), read to the topics, then the forge's choice (and its
        // confirmation), or present the Tally and hear his reply.
        still(4); press("up"); toMenu();
        if (flags.includes("present")) { pick("Present"); toMenu(); }
        else {
          pick("Open the forge"); toMenu();
          const c = flags.find(f => f.startsWith("forgeconfirm-"))?.slice(13);
          if (c) { pick(c === "ember" ? "Burn it for" : "Forge the"); toMenu(); }
        }
        still(Number(flags.find(f => /^t\d+$/.test(f))?.slice(1) ?? 10));
      } else if (saint !== null) {
        still(4); press("up"); still(saint);
      } else if (swing !== null || lash !== null) {
        still(4);
        game.player.soul = 99;
        if (flags.includes("left")) game.player.b.facing = -1;
        // :up strikes upward; :walk steps back after the blow, so what it left behind is seen.
        const up = flags.includes("up"), walk = flags.includes("walk");
        if (flags.includes("hurt")) game.player.hp = 1; { const f = flags.find(f => /^fed\d$/.test(f)); if (f) { game.player.fed = Number(f.slice(3)); game.player.fedAt = game.player.tick - 100; } }   // :hurt, :fed0 to :fed9 (the Greatsword's groove; 4.10e)
        game.step({ move: 0, up, command: swing !== null ? "attack" : "technique" });
        for (let i = 1; i < (swing ?? lash); i++) game.step({ move: walk && i > 9 ? -1 : 0, up });
      } else if (rite !== null) {
        const altar = game.room.altars.find(a => a.wing === W) ?? game.room.altars[0];
        game.impale(altar, paid ?? "censer");
        still(rite);
      } else if (talk !== null) {
        still(4); game.step({ move: 0, up: true }); still(2);
        for (let i = 0; i < talk; i++) { game.step({ move: 0, jump: true }); still(2); }
        // :confirm-<relic> picks that Relic from the list and reads on to the confirmation's choices.
        const confirm = flags.find(f => f.startsWith("confirm-"))?.slice(8);
        if (confirm) {
          game.talk.pick = game.talk.topics.findIndex(t => t[0] === RELICS.find(r => r.id === confirm).name); still(2);
          for (let i = 0; i < 40 && game.talk && !game.talk.menu; i++) { game.step({ move: 0, jump: true }); still(2); }
        }
        still(Number(flags.find(f => /^t\d+$/.test(f))?.slice(1) ?? 60));
      } else if (claim !== null) {
        const m = game.room.actors.find(a => a.spec.boss);
        m.state = "ready"; m.revealed = 1;
        // Vorag falls thrown out over the bank the Vessel is on; :deep<n> under the water, :pool in the pool (4.10e).
        if (m.kind === "vorag") { const side = game.player.x < 320 ? -1 : 1; Object.assign(m, { phase: 2, face: side, lip: side < 0 ? 216 : 424, from: side < 0 ? 216 : 424, cx: side < 0 ? 250 : 390, wx: 320, reach: 80, lowFeet: 312, timer: 20 }); m.state = flags.includes("deep") ? "under" : "stranded"; if (flags.includes("pool")) Object.assign(m, { state: "fallen", from: 330, lowFeet: 328, reach: 60 }); }
        m.hp = 0; m.react(game);
        if (W) { m.phase = 2; if (m.kind === "syrinx") m.burstAt = -Infinity; if (m.kind === "ignis") { m.openAt = -Infinity; m.face = Math.sign(game.player.x - m.x) || 1; } } else {
        // The fight all but always breaks the anvil-altar (his first phase-two slam at the latest).
        const [c0, c1] = ARENA.anvil.cols, [r0, r1] = ARENA.anvil.rows;
        for (let c = c0; c <= c1; c++) for (let r = r0; r <= r1; r++) game.room.map.cells.delete(`${c},${r}`);
        game.room.anvilBroken = -Infinity; }
        still(CLAIM.delay + claim);
      } else {
        still(Number(flags.find(f => /^t\d+$/.test(f))?.slice(1) ?? 40));
        if (flags.includes("fed9")) { game.player.fed = 9; game.player.fedAt = game.player.tick; still(10); }
      }
      game.camera.reset(game.room, game.player);
      if (swing === null && lash === null) game.player.b.facing = 1;
      // :inv<tab>-<row>[-e<choice>] opens the inventory there (and the slot choice).
      const inv = flags.map(f => /^inv(\d)-(\d)(?:-e(\d))?$/.exec(f)).find(Boolean);
      if (inv) test.inventory?.(Number(inv[1]), Number(inv[2]), inv[3] === undefined ? null : Number(inv[3]));
      test.drawing = renderer.draw(game);
      collectErrors();
      return;
    }
    if (name.startsWith("flap:")) {
      // flap:<room>:<x>:<feet>:<age>[:home] the second jump's wings, or the Wings' return, at that age.
      const [, id, x, feet, age, home] = name.split(":"); game.shrine = null; game.kindled = new Set(); game.enter(id); if (game.room.actors) game.room.actors.length = 0;
      returnRelic(game, "wings"); game.returned = null; for (const s of game.room.sky?.stones ?? []) if (Math.abs(s.x - Number(x)) < 200) { s.form = 1; s.shelf.absent = 0; }
      player.place(Number(x), Number(feet)); game.safe = { x: Number(x), feet: Number(feet) }; for (let i = 0; i < 20; i++) game.step({ move: 0 });
      if (home) game.returned = { id: "wings", name: "Wings of Pride", tick: game.tick, x: player.x, feet: player.feet }; else { game.step({ move: 1, jump: true }); for (let i = 0; i < 14; i++) game.step({ move: 1 }); game.step({ move: 1, jump: true }); }
      for (let i = 0; i < Number(age); i++) game.step({ move: home ? 0 : 1 });
      camera.reset(game.room, player); test.drawing = renderer.draw(game); collectErrors(); return;
    }
    if (name.startsWith("sky:")) {
      // The finale in grey (5.4c): sky:<room>:<x>:<feet>:<Relics returned>[:t<ticks>][:climb], the stones near it formed.
      const [, id, x, feet, relics, ...flags] = name.split(":"), ticks = Number(flags.find(f => /^t\d+$/.test(f))?.slice(1) ?? 50);
      game.shrine = null; game.kindled = new Set(); game.enter(id);
      for (const r of ["lantern", "wings", "veil", "aegis", "censer", "chalice", "crown"].slice(0, Number(relics))) returnRelic(game, r);
      game.returned = null;
      const sky = game.room.sky, on = sky.stones.find(s => s.feet === Number(feet) && Number(x) >= s.x && Number(x) < s.x + s.w);
      if (on) { on.form = 1; on.shelf.absent = 0; }
      game.player.place(Number(x), Number(feet)); game.safe = { x: Number(x), feet: Number(feet) };
      if (flags.includes("climb")) { sky.begun = true; sky.line = Number(feet) + 90; }
      game.camera.reset(game.room, game.player);
      for (let i = 0; i < ticks; i++) game.step({ move: 0 });
      game.camera.reset(game.room, game.player);
      test.drawing = renderer.draw(game);
      collectErrors();
      return;
    }
    if (name.startsWith("hub:")) {
      // Hub stages: hub:<room>:<x>:<feet>[:zero], with every Relic worn unless :zero.
      // An optional t<n> field runs n ticks instead of 40 (to catch an NPC mid-action); ride<n>
      // then presses Up at the lift and runs n ticks of the ride (4.2).
      const [, id, x, feet, ...flags] = name.split(":");
      const zero = flags.includes("zero") ? "zero" : null;
      const ticks = Number(flags.find(f => /^t\d+$/.test(f))?.slice(1) ?? 40);
      // Each stage finds the cistern full; dry has its lever pulled long ago, pull<n> pulls it n ticks ago (4.10b).
      game.practiceLevers = new Set(flags.includes("dry") ? ["cistern"] : []);
      game.enter(id);
      if (zero !== "zero") player.state.gates = [];
      player.place(Number(x), Number(feet));
      player.b.facing = 1;
      // Each stage starts with the shrines cold: a shrine lit by an earlier stage would carry over.
      if (!game.story) { game.kindled = new Set(); game.kindledAt = null; game.shrine = null; }
      for (let i = 0; i < ticks; i++) game.step({ move: 0, up: flags.includes("climb") });
      // foe-<state>-<timer>: run on, the Vessel still and kept whole, to that tick of the room's enemy.
      const foe = flags.find(f => f.startsWith("foe-"))?.split("-");
      if (foe) {
        const a = game.room.actors[0];
        if (flags.includes("strike")) game.step({ move: 0, command: "attack" });
        for (let i = 0; i < 1500 && !(a.state === foe[1] && a.timer >= Number(foe[2])); i++) { player.hp = 3; game.step({ move: 0 }); }
        if (flags.includes("cut")) { player.b.facing = Math.sign(a.x - player.x) || 1; player.place(a.x - player.b.facing * 20, player.feet); for (let i = 0; i < 9 && !a.ward; i++) game.step({ move: 0, command: i ? null : "attack" }); }
        if (flags.includes("felt")) a.felt = true;   // a blow has rung on the Penitent's hood
        if (a.state !== foe[1] && !flags.includes("cut")) throw new Error(`The enemy never reached ${name}`);
      }
      const pull = Number(flags.find(f => /^pull\d+$/.test(f))?.slice(4) ?? -1);
      if (pull >= 0) { game.pull(game.room.lever); for (let i = 0; i < pull; i++) game.step({ move: 0 }); }
      const ride = Number(flags.find(f => /^ride\d+$/.test(f))?.slice(4) ?? -1);
      if (ride >= 0) { game.step({ move: 0, up: true }); for (let i = 0; i < ride; i++) game.step({ move: 0 }); }
      player.invul = 0;   // a struck Vessel is drawn, not caught on an unseen tick of its blink
      game.camera.reset(game.room, game.player);
      test.drawing = renderer.draw(game);
      collectErrors();
      return;
    }
    if (name.startsWith("aurelia:")) {
      // aurelia:<move>:<state>:<timer>:<vessel x>:<feet>[:p2][:zero] plays her fight, the Vessel
      // standing still, up to that tick of that move.
      const [, move, state, timer, vx, feet, ...flags] = name.split(":");
      game.enter("spire-trial");
      if (!flags.includes("zero")) player.state.gates = [];
      player.place(Number(vx), Number(feet));
      const a = game.room.actors.find(a => a.kind === "aurelia"), side = Number(vx) <= 320 ? -1 : 1;
      game.step({ move: 0 });
      Object.assign(a, { state: "approach", timer: 1, move, last: "wing", side, surface: Number(feet), phase: flags.includes("p2") ? 2 : 1, revealed: -1000 });
      if (a.phase === 2) a.hp = a.maxHp / 2;
      game.room.sealed = true; game.room.sealedAt = -100;
      for (let i = 0; i < 900 && !(a.move === move && a.state === state && a.timer >= Number(timer)); i++) { player.hp = 3; game.step({ move: 0 }); }
      if (a.move !== move || a.state !== state) throw new Error(`Aurelia never reached ${name}`);
      camera.reset(game.room, player);
      test.drawing = renderer.draw(game);
      collectErrors();
      return;
    }
    if (name.startsWith("midas:")) {
      // midas:<move|state>:<state>:<timer>:<vessel x>[:p2][:x<boss x>][:c<coins>][:f<face>] starts that
      // move of Midas-Vane's fight (4.6d) with the Vessel standing still (kept whole), and plays it to
      // that tick of that state. dormant, reveal, kneel and defeated are posed directly.
      const [, move, state, timer, vx, ...flags] = name.split(":");
      game.enter("hoard-chamber");
      if (!flags.includes("zero")) player.state.gates = [];
      player.place(Number(vx), 312); player.b.facing = -1;
      game.step({ move: 0 });
      const a = game.room.actors.find(a => a.kind === "midas"), t = Number(timer);
      const bx = Number(flags.find(f => /^x\d+$/.test(f))?.slice(1) ?? 340);
      const coins = Number(flags.find(f => /^c\d+$/.test(f))?.slice(1) ?? 0);
      a.b.x = bx - a.b.w / 2;
      const two = flags.includes("p2");
      if (["dormant", "reveal"].includes(move)) {
        if (move === "reveal") { for (let i = 0; i < 400 && a.state === "dormant"; i++) { player.place(170, 312); game.step({ move: 0 }); } }
        for (let i = 0; i < 400 && !(a.state === state && a.timer >= t); i++) { player.place(Number(vx), 312); game.step({ move: 0 }); }
      } else {
        Object.assign(a, { revealed: -1000, opener: 3, phase: two ? 2 : 1, face: Number(flags.find(f => /^f-?1$/.test(f))?.slice(1) ?? (Math.sign(player.x - bx) || -1)) });
        if (two) a.hp = a.seenHp = a.maxHp / 2 - 20;
        game.room.sealed = true; game.room.sealedAt = -100;
        a.coins = Array.from({ length: coins }, (_, i) => ({ x: 160 + i * (320 / Math.max(1, coins - 1)) + (Math.abs(160 + i * (320 / Math.max(1, coins - 1)) - bx) < 24 ? 30 : 0), x0: 0, rise0: 0, t: 99, id: i }));
        if (move === "kneel" || move === "defeated") {
          if (move === "defeated") { a.hp = 0; game.step({ move: 0 }); for (let i = 0; i < t; i++) game.step({ move: 0 }); }
          else { a.hits = [game.tick, game.tick, game.tick, game.tick, game.tick]; a.staggerFrom = -1; a.state = "ready"; a.timer = 0; game.step({ move: 0 }); for (let i = 0; i < t; i++) { player.place(Number(vx), 312); player.hp = 3; game.step({ move: 0 }); } }
        } else {
          if (move === "burst") { a.hp = a.maxHp / 2; a.state = "ready"; a.timer = 0; } else midasStart(a, move, game);
          const mark = flags.find(f => /^m\d+$/.test(f)); if (mark) a.mark = Number(mark.slice(1)); // the Audit's mark, the Vessel stepped off it
          for (let i = 0; i < 600 && !(a.state === state && a.timer >= t); i++) { player.place(Number(vx), 312); player.hp = 3; player.invul = 0; game.step({ move: 0 }); }
          if (a.state !== state) throw new Error(`Midas-Vane never reached ${name}`);
        }
      }
      camera.reset(game.room, player);
      test.drawing = renderer.draw(game);
      collectErrors();
      return;
    }
    if (name.startsWith("ending:")) {
      // ending:<gate|choice|sealing|epilogue|summary>:<n>[:s<signed>] plays Ending A (5.6) to tick, panel or line n.
      const [, stage, count, ...flags] = name.split(":"), n = Number(count), signed = Number(flags.find(f => /^s\d$/.test(f))?.slice(1) ?? 2), first = k => Array.from({ length: k }, (_, i) => i);
      const record = Object.assign(newCampaign(), { gates: RELICS.map(r => r.id), kills: first(7), locks: first(7), opened: true, vespera: "dead", pages: first(Math.min(7, signed + 1)), presented: first(signed), spent: flags.includes("forged") ? Object.fromEntries(first(7).map(i => [i, "weapon"])) : { 0: "weapon", 6: "ember" }, elapsedTicks: 1234567, deaths: 23 });
      record.checkpoint = { room: "door-passage", x: 712, feet: 296 };
      game.begin(record, () => ({ ok: true })); game.travel({ to: "gate-hall", door: 1 }); game.player.place(550, 312);
      const go = k => { for (let i = 0; i < k; i++) game.step({ move: 0 }); };
      go(30);
      if (stage === "gate" || stage === "choice") { if (stage === "choice") { game.step({ move: 0, up: true }); go(1); for (let i = 0; i < n; i++) { game.step({ move: 0, jump: true }); go(1); } go(260); } }
      else {
        game.beginEnding("A");
        if (stage === "sealing") go(n);
        else { while (game.ending.stage === "sealing") go(1); const to = stage === "summary" ? game.ending.panels.length : n; for (let i = 0; i < to; i++) for (let k = 0; k < 2; k++) { game.step({ move: 0, jump: true }); go(1); } go(70); }
      }
      if (!game.ending) camera.reset(game.room, game.player); if (test.ending) test.ending();
      test.drawing = renderer.draw(game);
      collectErrors();
      return;
    }
    if (name.startsWith("road:")) {
      // road:<ring|walk|leave|summary>:<n> plays Ending B (5.10) to tick n of the Ring, x n of the road, or n ticks past its end.
      const [, stage, count] = name.split(":"), n = Number(count), go = (k, input = { move: 0 }) => { for (let i = 0; i < k; i++) game.step(input); };
      const all = [0, 1, 2, 3, 4, 5, 6], ids = RELICS.map(r => r.id);
      game.begin(Object.assign(newCampaign(), { gates: ids, regained: ids.slice(), kills: all.slice(), locks: all.slice(), opened: true, vespera: "freed", torn: true, pages: all.slice(), presented: all.slice(), rolandRedeemed: true, spent: { 0: "weapon", 6: "ember" }, elapsedTicks: 1534567, deaths: 31 }), () => ({ ok: true }));
      game.player.hp = 8; game.winFight(); game.endFight(); while (!game.ending) go(1);
      if (stage === "ring") go(n);
      else {
        while (game.ending.stage === "ring") go(1); go(110);
        while (game.ending.stage === "walk" && (stage !== "walk" || game.player.x < n)) go(1, { move: 1 });
        if (stage === "walk") go(60); if (stage === "leave") go(n); if (stage === "summary") { go(200); go(1, { move: 0, jump: true }); go(60); }
      }
      if (test.ending) test.ending();
      test.drawing = renderer.draw(game);
      collectErrors();
      return;
    }
    if (name.startsWith("tearing:")) {
      // tearing:<age> plays the tearing-out (5.9a) to that tick, or one tick past its end to the Ascent.
      game.enter("gate-hall"); game.campaign.vespera = "freed"; game.enter("gate-hall"); player.place(480, 312); startTearing(game);
      for (let i = 0; i < Number(name.split(":")[1]); i++) game.step({ move: 0 });
      test.drawing = renderer.draw(game);
      collectErrors();
      return;
    }
    if (name.startsWith("high:")) {
      // high:<attack|state>:<ticks>:<stone>[:q<perch>] plays the second half of his fight (5.9b) to that tick, the Vessel
      // kept whole on stone 0-5 of the six, on a stone of the climb (ray), or on the summit's (coin, held, let).
      const [, move, ticks, on, ...flags] = name.split(":"), n = Number(on), perch = Number(flags.find(f => /^q\d$/.test(f))?.slice(1) ?? 0), top = ["coin", "held", "let", "dawn"].includes(move);
      game.shrine = null; game.enter("last-climb"); for (let i = 0; i < 3; i++) game.step({ move: 0 });
      const a = game.room.actors.find(m => m.kind === "nehushtar"), sky = game.room.sky, s = sky.stones[n], hold = () => { s.form = 1; s.shelf.absent = 0; player.hp = 8; player.invul = 2; player.b.vx = 0; player.place(s.x + s.w / 2, s.feet); game.safe = { x: player.x, feet: s.feet }; };
      hold(); const at = (top ? HEIGHTS_H.two : HEIGHTS_H.perches)[perch];
      if (move !== "rise") Object.assign(a, { state: "hang", timer: 0, x0: at[0], y0: at[1], seed: 7, staggered: true });
      if (top) { for (const o of sky.stones.slice(-2)) { o.form = 1; o.shelf.absent = 0; } Object.assign(sky, { shut: false, begun: true, line: HEIGHTS_H.summit + 60 }); a.phase = 6; a.hp = a.lastHp = a.seenHp = 200; if (move === "held" || move === "let") { a.hp = -5; game.step({ move: 0 }); if (move === "let") { for (let i = 0; i < 100; i++) game.step({ move: 0 }); a.hp -= 5; } } else if (move === "dawn") { a.state = "dawn"; a.timer = 0; } }
      else if (move === "ray") { Object.assign(sky, { shut: false, begun: true, line: s.feet + (flags.includes("far") ? 430 : 70) }); a.phase = 5; a.state = "follow"; a.timer = 39; a.hp = a.lastHp = a.seenHp = 260; a.x0 = 320; a.y0 = sky.line + 54; for (const o of sky.stones.slice(6)) if (Math.abs(o.feet - s.feet) < 190) o.form = 1; }
      else if (move !== "rise") { hold(); nehushtarStart(a, move, game); a.state = "cast"; }
      for (let i = 0; i < Number(ticks); i++) { hold(); game.step({ move: 0 }); }
      camera.reset(game.room, player);
      test.drawing = renderer.draw(game);
      collectErrors();
      return;
    }
    if (name.startsWith("nehushtar:")) {
      // nehushtar:<attack|state>:<ticks>:<vessel x>[:p2|:p3][:x<his x>] starts that attack of his (5.9a) at a Vessel
      // standing still, kept whole, and plays it that long.
      const [, move, ticks, vx, ...flags] = name.split(":"), phase = flags.includes("p3") ? 3 : flags.includes("p2") ? 2 : 1;
      game.shrine = null; game.enter("last-stage");
      const a = game.room.actors.find(m => m.kind === "nehushtar"), hp = phase === 1 ? NEHUSHTAR.hp - 100 : NEHUSHTAR.floors[phase - 2] - 40, hold = () => { player.hp = 8; player.invul = 2; player.b.vx = 0; player.place(Number(vx), 264); };
      hold(); game.metNehushtar = true; game.room.sealed = true;
      if (move !== "reveal") Object.assign(a, { phase, opener: 3, seed: 7, revealed: -1000, state: "hang", timer: 0, hp, lastHp: hp, seenHp: hp, x0: phase === 3 ? 320 : Number(flags.find(f => /^x\d+$/.test(f))?.slice(1) ?? 320) });
      if (["fold", "gather", "stagger"].includes(move)) { a.state = move; a.staggered = true; }
      else if (move === "beat" || move === "broken") a.hp = a.lastHp = a.seenHp = NEHUSHTAR.floors[phase - 1];
      else if (move !== "reveal" && phase < 3) { nehushtarStart(a, move, game); a.state = "cast"; }
      for (let i = 0; i < Number(ticks); i++) { hold(); game.step({ move: 0 }); }
      camera.reset(game.room, player);
      test.drawing = renderer.draw(game);
      collectErrors();
      return;
    }
    if (name.startsWith("vespera:")) {
      // vespera:<move|state>:<state>:<timer>:<vessel x>[:p2][:x<her x>][:signed][:free] starts that move of Vespera's
      // fight (5.5) at a Vessel standing still (kept whole; let go with `free`) and plays it to that tick.
      const [, move, state, timer, vx, ...flags] = name.split(":"), x = Number(vx), t = Number(timer), two = flags.includes("p2"), signed = flags.includes("signed");
      game.enter("gate-hall"); game.campaign.rolandRedeemed = signed;
      const a = game.room.actors.find(m => m.kind === "vespera"), x0 = Number(flags.find(f => /^x\d+$/.test(f))?.slice(1) ?? Math.min(500, Math.max(240, x + 118)));
      const hold = () => { player.hp = 3; if (flags.includes("free")) return; player.place(x, 312); player.invul = 0; player.b.facing = Math.sign(a.x0 - x) || 1; };
      const to = (each, up = () => false) => { for (let i = 0; i < 1500 && !(a.state === state && a.timer >= t); i++) { each(); game.step({ move: 0, up: up() }); } if (a.state !== state) throw new Error(`Vespera never reached ${name}: ${a.state} at ${a.timer}`); };
      player.place(x, 312);
      if (move === "dormant") to(() => {});
      else if (move === "reveal") { player.place(140, 312); to(() => { if (a.state !== "dormant") player.place(x, 312); }); }
      else {
        game.room.sealed = true; game.room.sealedAt = -100;
        Object.assign(a, { revealed: -1000, opener: 3, told2: true, phase: two ? 2 : 1, state: "guard", timer: 0, wait: 999, x0, face: Math.sign(x - x0) || 1, up: two ? 12 : 0, spoke: Infinity, refuseAt: Infinity });
        if (two) a.hp = a.lastHp = a.maxHp / 2 - 20;
        if (move === "beat") { a.hp = a.lastHp = a.maxHp / 2; to(hold); }
        else if (["guard", "leash"].includes(move)) to(hold);
        else if (move === "say") { a.said = ["Go back up. Please."]; a.say = "Go back. I do not want this."; to(hold); }
        else if (move === "refuse") { a.refuseAt = 0; a.wait = 1; to(hold); }
        else if (move === "stagger") { a.hits = [1, 1, 1, 1, 1].map(() => game.tick + 1); to(hold); }
        else if (move === "free") { a.hp = a.lastHp = a.maxHp * 0.15; let i = 0; to(() => { if (a.state !== "freeing" && a.state !== "freed") hold(); }, () => a.state === "held" && a.timer > 20 && i++ % 2 === 1); }
        else if (move === "defeated") { a.hp = 0; for (let i = 0; i < t; i++) game.step({ move: 0 }); }
        else { vesperaStart(a, move, game); to(hold); }
      }
      camera.reset(game.room, player);
      test.drawing = renderer.draw(game);
      collectErrors();
      return;
    }
    if (name.startsWith("vorag:")) {
      // vorag:<move|state>:<state>:<timer>:<vessel x>[:p2][:dry][:v<vessel feet>][:free] starts that move of Vorag's
      // fight (4.10d) at a Vessel standing still (kept whole; let go with `free`) and plays it to that tick.
      const [, move, state, timer, vx, ...flags] = name.split(":"), a0 = () => game.room.actors.find(a => a.kind === "vorag");
      game.enter("gullet-vault");
      if (!flags.includes("zero")) player.state.gates = [];
      const a = a0(), x = Number(vx), vf = Number(flags.find(f => /^v\d+$/.test(f))?.slice(1) ?? (x > 216 && x < 424 ? 328 : 312)), t = Number(timer), two = flags.includes("p2"), dry = flags.includes("dry"), side = x < 320 ? -1 : 1;
      player.place(x, vf);
      const hold = () => { player.hp = 3; if (["gulp", "spit"].includes(a.state) || flags.includes("free")) return; player.place(x, vf); player.invul = 0; player.b.facing = -side; };
      const to = each => { for (let i = 0; i < 1500 && !(a.state === state && a.timer >= t); i++) { each(); game.step({ move: 0 }); } if (a.state !== state) throw new Error(`Vorag never reached ${name}: ${a.state} at ${a.timer}`); };
      if (move === "dormant") { player.place(x, 312); to(() => {}); }
      else if (move === "reveal") { player.place(140, 312); to(() => { if (a.state !== "dormant") player.place(x, 312); }); }
      else {
        hold(); game.room.sealed = true; game.room.sealedAt = -100;
        Object.assign(a, { revealed: -1000, opener: 3, phase: two ? 2 : 1, level: dry ? -1 : two ? 1 : 0, thirstAt: Infinity, state: dry ? "lie" : "under", timer: 0, follow: 30, face: side, lip: side < 0 ? 216 : 424 });
        a.from = a.lip; a.wx = a.cx = a.lip - side * voragV.inset; if (two) a.hp = a.lastHp = a.maxHp / 2 - 20;
        if (dry) a.dryUntil = game.tick + 100000;
        if (move === "under") { a.follow = 1000; to(() => { hold(); a.timer = Math.min(a.timer, t); }); }
        else if (move === "lie") to(hold);
        else if (move === "spill") { a.dryUntil = game.tick + 1; to(hold); }
        else if (move === "tide") { a.phase = 1; a.level = 0; a.hp = a.lastHp = a.maxHp / 2; to(hold); }
        else if (move === "kneel") { voragStart(a, "bite", game); to(() => { hold(); if (a.state === "stranded" && a.timer > 10) a.hits = [1, 1, 1, 1, 1].map(() => game.tick); }); }
        else if (move === "defeated") { a.hp = 0; for (let i = 0; i < t; i++) game.step({ move: 0 }); }
        else { voragStart(a, move, game); to(hold); }
      }
      camera.reset(game.room, player);
      test.drawing = renderer.draw(game);
      collectErrors();
      return;
    }
    if (name.startsWith("ignis:")) {
      // ignis:<move|state>:<state>:<timer>:<vessel x>[:p2][:x<boss x>][:v<vessel feet>] starts that move of
      // Ignis's fight (4.9d) at the sound of a Vessel standing still (kept whole) and plays it to that tick.
      const [, move, state, timer, vx, ...flags] = name.split(":"), num = (k, d) => Number(flags.find(f => new RegExp(`^${k}\\d+$`).test(f))?.slice(k.length) ?? d);
      game.enter("heart-forge");
      if (!flags.includes("zero")) player.state.gates = [];
      const vf = num("v", 312), bx = num("x", 400), two = flags.includes("p2"), t = Number(timer), a = game.room.actors.find(a => a.kind === "ignis");
      const hold = () => { player.place(Number(vx), vf); player.hp = 3; player.invul = 0; player.b.facing = Math.sign(a.x - Number(vx)) || 1; };
      const to = each => { for (let i = 0; i < 900 && !(a.state === state && a.timer >= t); i++) { each(); game.step({ move: 0 }); } if (a.state !== state) throw new Error(`Ignis never reached ${name}: ${a.state} at ${a.timer}`); };
      if (move === "dormant" || move === "reveal") { player.place(move === "reveal" ? 170 : Number(vx), 312); to(() => { if (a.state !== "dormant") player.place(Number(vx), 312); }); }
      else {
        hold(); a.b.x = bx - a.b.w / 2;
        Object.assign(a, { revealed: -1000, opener: 3, phase: two ? 2 : 1, openAt: two ? -1000 : null, hushAt: game.tick, state: "ready", timer: 0, face: Math.sign(Number(vx) - bx) || -1 });
        if (two) a.hp = a.lastHp = a.maxHp / 2 - 20;
        game.room.sealed = true; game.room.sealedAt = -100;
        a.heard = { x: Number(vx), feet: vf, ledge: ignisArena.ledges.find(l => l.feet === vf) ?? null, tick: game.tick, from: "staged" }; a.fresh = false;
        if (move === "stand") to(() => { hold(); a.b.x = bx - a.b.w / 2; a.timer = Math.min(a.timer, t); });
        else if (move === "kneel") { a.hits = [1, 1, 1, 1, 1].map(() => game.tick); to(hold); }
        else if (move === "open") { a.hp = a.lastHp = a.maxHp / 2; to(hold); }
        else if (move === "bell") { a.bells[0].rungAt = a.rungAt = game.tick; a.bells[0].ready = game.tick + 720; a.heard = { x: 176, feet: 312, ledge: null, tick: game.tick, from: "bell" }; a.fresh = a.lure = true; a.face = 1; a.timer = 30; to(hold); }
        else if (move === "start") { ignisStart(a, "hush", game); for (let i = 0; i < 70; i++) { hold(); game.step({ move: 0 }); } player.b.facing = 1; game.step({ move: 0, command: "attack" }); to(() => { player.hp = 3; }); }
        else if (move === "defeated") { a.hp = 0; for (let i = 0; i < t; i++) game.step({ move: 0 }); }
        else if (move === "cry") { a.close = [game.tick, game.tick, game.tick]; a.state = "ready"; a.timer = 0; to(() => { player.hp = 3; }); }
        else { ignisStart(a, move, game); to(hold); }
      }
      camera.reset(game.room, player);
      test.drawing = renderer.draw(game);
      collectErrors();
      return;
    }
    if (name.startsWith("syrinx:")) {
      // syrinx:<move|state>:<state>:<timer>:<vessel x>[:p2][:x<boss x>][:v<vessel feet>][:crowd<n>][:mask-<west|east|high>]
      // starts that move of Syrinx's fight (4.8d) with the Vessel standing still (kept whole) and plays
      // it to that tick of that state. crowd: n reflections split off first, of a run, a jump and a cut.
      const [, move, state, timer, vx, ...flags] = name.split(":"), num = (k, d) => Number(flags.find(f => new RegExp(`^${k}\\d+$`).test(f))?.slice(k.length) ?? d);
      game.enter("shattered-hall");
      if (!flags.includes("zero")) player.state.gates = [];
      const vf = num("v", 312), bx = num("x", 400), crowd = num("crowd", 0), t = Number(timer), a = game.room.actors.find(a => a.kind === "syrinx");
      const hold = () => { player.place(Number(vx), vf); player.hp = 3; player.invul = 0; player.b.facing = Math.sign(a.x - Number(vx)) || 1; };
      const to = (each, what) => { for (let i = 0; i < 900 && !(a.state === state && a.timer >= t); i++) { each(); game.step({ move: 0 }); } if (a.state !== state) throw new Error(`Syrinx never reached ${what}: ${a.state} at ${a.timer}`); };
      if (move === "dormant" || move === "reveal") { player.place(move === "reveal" ? 170 : Number(vx), 312); if (move === "reveal") to(() => { if (a.state !== "dormant") player.place(Number(vx), 312); }, name); else game.step({ move: 0 }); }
      else {
        const two = flags.includes("p2"); hold();
        Object.assign(a, { revealed: -1000, opener: 3, phase: two ? 2 : 1, burstAt: two ? -1000 : null, glassAt: game.tick, state: "ready", timer: 0 });
        if (two) a.hp = a.seenHp = a.lastHp = a.maxHp / 2 - 20;
        game.room.sealed = true; game.room.sealedAt = -100;
        const stand = () => { a.b.x = bx - a.b.w / 2; a.state = "flinch"; a.timer = 0; };
        for (let n = 0; n < crowd; n++) {
          player.place([200, 330, 60][n], 312); player.b.facing = 1;
          for (let i = 0; i < 136; i++) { stand(); player.hp = 3; player.invul = 2; game.step({ move: n === 1 ? (i < 50 ? -1 : i < 64 ? 1 : 0) : i < 60 ? 1 : 0, jump: n !== 1 && i === 40, command: i === 100 ? "attack" : undefined }); if (i === 108) a.hp -= 20; }
        }
        if (crowd) for (let i = 0; i < num("later", 60); i++) { stand(); hold(); game.step({ move: 0 }); }
        a.b.x = bx - a.b.w / 2; a.hits = []; a.state = "ready"; a.timer = 0; hold();
        a.face = Math.sign(player.x - bx) || -1;
        if (move === "stand") to(() => { hold(); a.b.x = bx - a.b.w / 2; a.timer = Math.min(a.timer, t); }, name);
        else if (move === "kneel") { a.hits = [1, 1, 1, 1, 1].map(() => game.tick); to(hold, name); }
        else if (move === "flinch") { a.flinchDue = true; to(hold, name); }
        else if (move === "burst") { a.hp = a.seenHp = a.lastHp = a.maxHp / 2; to(hold, name); }
        else if (move === "slip") { a.slipDir = a.x < 320 ? 1 : -1; a.state = "slip"; a.timer = 0; to(hold, name); }
        else if (move === "defeated") { a.hp = 0; for (let i = 0; i < t; i++) game.step({ move: 0 }); }
        else { syrinxStart(a, move, game); const m = flags.find(f => f.startsWith("mask-"))?.slice(5); if (m && syrinxArena.glass[m]) a.mask = m; to(hold, name); }
      }
      camera.reset(game.room, player);
      test.drawing = renderer.draw(game);
      collectErrors();
      return;
    }
    if (name.startsWith("obediah:")) {
      // obediah:<move|state>:<state>:<timer>:<vessel x>[:p2][:x<boss x>][:f<face>][:t<tempo>][:v<vessel feet>]
      // starts that move of Obediah's fight (4.7d) with the Vessel standing still (kept whole) and
      // plays it to that tick of that state. dormant, reveal, kneel, sleep, lowering and defeated are posed.
      const [, move, state, timer, vx, ...flags] = name.split(":");
      game.enter("dormitory");
      if (!flags.includes("zero")) player.state.gates = [];
      const vf = Number(flags.find(f => /^v\d+$/.test(f))?.slice(1) ?? 312);
      player.place(Number(vx), vf); player.b.facing = -1;
      game.step({ move: 0 });
      const a = game.room.actors.find(a => a.kind === "obediah"), t = Number(timer);
      const bx = Number(flags.find(f => /^x\d+$/.test(f))?.slice(1) ?? 400);
      const tempo = flags.find(f => /^t\d+$/.test(f));
      a.b.x = bx - a.b.w / 2;
      const two = flags.includes("p2");
      const hold = () => { player.place(Number(vx), vf); player.hp = 3; player.invul = 0; };
      if (["dormant", "reveal"].includes(move)) {
        if (move === "reveal") { for (let i = 0; i < 400 && a.state === "dormant"; i++) { player.place(170, 312); game.step({ move: 0 }); } }
        for (let i = 0; i < 400 && !(a.state === state && a.timer >= t); i++) { if (move === "reveal") player.place(Number(vx), 312); game.step({ move: 0 }); }
      } else {
        Object.assign(a, { revealed: -1000, lastHit: game.tick, opener: 3, phase: two ? 2 : 1, face: Number(flags.find(f => /^f-?1$/.test(f))?.slice(1) ?? (Math.sign(player.x - bx) || -1)) });
        if (two) { a.hp = a.seenHp = a.maxHp / 2 - 20; a.len = obediahV.pendulum.lenTwo; a.swing = obediahV.pendulum.swingTwo; }
        if (tempo) a.tempo = Number(tempo.slice(1));
        game.room.sealed = true; game.room.sealedAt = -100;
        if (move === "lowering") { a.hp = a.seenHp = a.maxHp / 2; a.state = "ready"; a.timer = 0; for (let i = 0; i < 400 && !(a.state === state && a.timer >= t); i++) { hold(); game.step({ move: 0 }); } }
        else if (move === "kneel") { a.hits = [game.tick, game.tick, game.tick, game.tick, game.tick]; a.staggerFrom = -1; a.state = "ready"; a.timer = 0; game.step({ move: 0 }); for (let i = 0; i < t; i++) { hold(); game.step({ move: 0 }); } }
        else if (move === "sleep") { a.tempo = obediahV.tempo.slow - 1; a.hp -= 20; game.step({ move: 0 }); for (let i = 0; i < t; i++) { hold(); game.step({ move: 0 }); } }
        else if (move === "defeated") { a.hp = 0; game.step({ move: 0 }); for (let i = 0; i < t; i++) game.step({ move: 0 }); }
        else {
          // The Stopped Hour is caught only at the far end of the swing from him (as choose() allows).
          if (move === "stopped") a.phi = -Math.sign(a.x - 320) * Math.PI / 2;
          obediahStart(a, move, game);
          for (let i = 0; i < 600 && !(a.state === state && a.timer >= t); i++) { hold(); if (tempo) a.tempo = Number(tempo.slice(1)); game.step({ move: 0 }); }
          if (a.state !== state) throw new Error(`Obediah never reached ${name}: ${a.state} at ${a.timer}, ${a.hp} HP`);
        }
      }
      camera.reset(game.room, player);
      test.drawing = renderer.draw(game);
      collectErrors();
      return;
    }
    if (name.startsWith("boss:")) {
      // Boss stages: boss:<state>:<timer>:<vessel x>[:p2][:zero][:x<boss x>][:f<-1|1>] pose
      // Malakor in the Cinder-Anvil at one beat of a move, with that move's effects in place.
      const [, state, timer, vx, ...flags] = name.split(":");
      const zero = flags.includes("zero"), two = flags.includes("p2");
      game.enter("cinder-anvil");
      if (!zero) player.state.gates = [];
      player.place(Number(vx), 296);
      player.b.facing = -1;
      game.step({ move: 0 });
      const m = game.room.actors.find(a => a.kind === "malakor");
      const bx = Number(flags.find(f => /^x\d+$/.test(f))?.slice(1) ?? 470);
      const face = Number(flags.find(f => /^f-?1$/.test(f))?.slice(1) ?? (Math.sign(player.x - bx) || -1));
      const t = Number(timer);
      Object.assign(m, { state, timer: t, face, phase: two ? 2 : 1, revealed: state === "dormant" || state === "reveal" ? 0 : flags.includes("card") ? game.tick : -1000 });
      if (two) m.hp = 240;
      const h = state === "charge" ? 36 : 96;
      m.b.h = h; m.b.x = bx - 32; m.b.y = 296 - h;
      game.room.sealed = !["dormant", "defeated"].includes(state);
      game.room.sealedAt = -100;
      const F = 296;
      if (state === "sweep") { const side = flags.includes("second") ? -face : face, edge = bx + side * 32; m.chain = { d: t * 8, dir: 1, side, max: side > 0 ? ARENA.right - edge : edge - ARENA.left }; m.chain.d = Math.min(m.chain.d, m.chain.max); }
      if (state === "sweepTell" && flags.includes("second")) m.chainSecond = true;
      if (state === "slamTell") { m.target = player.x; m.tell = 32; }
      if (state === "leap") { m.target = player.x; m.x0 = bx; const k = t / 40; m.b.x = bx + (player.x - bx) * k - 32; m.b.y = F - 4 * 120 * k * (1 - k) - 96; }
      if (state === "pull" || state === "leapPause") { m.landing = { x: bx, t }; m.waves = [{ x: bx - 36 - t * 3, dir: -1 }, { x: bx + 36 + t * 3, dir: 1 }]; }
      if (state === "stun") m.impact = { side: face, t };
      if (two && flags.includes("rain")) m.drops = [[0, 18], [1, 30], [3, 60]].map(([i, t]) => ({ x: ARENA.chains[i][0], tip: ARENA.chains[i][1], t }));
      if (flags.includes("sigil")) m.sigils = [{ x: bx - 120, t: 20 }, { x: bx + 110, t: 34 }];
      if (state === "defeated") { m.alive = false; m.dying = Infinity; m.defeatAge = m.age - t; m.defeatedAt = game.tick - t; m.hp = 0; }
      if (flags.includes("broken")) game.room.anvilBroken = -400;
      camera.reset(game.room, player);
      test.drawing = renderer.draw(game);
      collectErrors();
      return;
    }
    if (name.startsWith("talk:")) {
      // talk:<room>:<npc>:<typing|full|menu>[:zero]. The Vessel stands beside the NPC, presses Up,
      // and the conversation runs to the requested point. Every Relic is worn, and the campaign is
      // new, unless :zero, which strips the Vessel and records a late campaign (every Relic given,
      // six Keepers fallen, every Confession found).
      const [, id, who, at = "full", zero] = name.split(":");
      game.enter(id);
      if (zero !== "zero") player.state.gates = [];
      else Object.assign(game.campaign, {
        // A reachable late state: every Relic given, six Keepers fallen, the seventh trial paid.
        gates: ["censer", "wings", "chalice", "aegis", "crown", "veil", "lantern"],
        kills: ["wrath", "pride", "gluttony", "sloth", "greed", "envy"],
        pages: [0, 1, 2, 3, 4, 5, 6], // every Confession found, so every NPC trusts the Vessel
      });
      const npc = game.room.npcs.find(n => n.id === who);
      const side = { cassian: 1, maelis: 1, roland: 1, vespera: -1 }[who] ?? 1;
      player.place(speakerX(npc) - 16 * side, npc.feet);
      player.b.facing = side;
      for (let i = 0; i < 30; i++) game.step({ move: 0 });
      game.step({ move: 0, up: true });
      const talk = game.talk;
      if (!talk) throw new Error(`No conversation with ${who}`);
      const type = () => { for (let i = 0; i < 600 && !talk.typed; i++) game.step({ move: 0, up: true }); };
      if (at === "typing") for (let i = 0; i < 60; i++) game.step({ move: 0, up: true });
      else type();
      if (at === "menu") {
        for (let i = 0; i < 8 && !talk.menu; i++) { game.step({ move: 0, up: true, jump: true }); if (!talk.menu) type(); }
        game.step({ move: 0, up: true, down: true });
        for (let i = 0; i < 20; i++) game.step({ move: 0, up: true });
      }
      camera.reset(game.room, player);
      test.drawing = renderer.draw(game);
      collectErrors();
      return;
    }
    switch (name) {
      case "chamber": break;
      case "shaft-head":
        game.enter("shaft");
        player.place(300, 344);
        camera.reset(game.room, player);
        break;
      case "shaft":
      case "shaft-clamp":
        game.enter("shaft-floor");
        player.place(name === "shaft" ? 480 : 892, name === "shaft" ? 328 : 200);
        camera.reset(game.room, player);
        break;
      case "landing":
        game.enter("shaft");
        player.place(318, 344);
        for (let i = 0; i < 120 && !game.lastLanding; i++) game.step({ move: i < 8 ? 1 : 0 });
        camera.animate(0, false);
        break;
      case "windup":
      case "active":
        player.place(475, 312);
        for (let i = 0; i < (name === "windup" ? 20 : 31); i++) game.step({ move: 0 });
        break;
      case "target":
        player.place(482, 312);
        game.step({ move: 0, command: "attack" });
        for (let i = 0; i < 12; i++) {
          if (game.step({ move: 0 })) break;
        }
        camera.animate(0, false);
        break;
      case "rig-full":
      case "rig-stripped":
        if (name === "rig-full") player.state.gates = [];
        player.place(200, 312);
        for (let i = 0; i < 30; i++) game.step({ move: 0 });
        break;
      case "rig-run":
        player.state.gates = [];
        player.place(160, 312);
        for (let i = 0; i < 14; i++) game.step({ move: 1 });
        break;
      case "rig-slash":
        player.state.gates = [];
        player.place(200, 312);
        game.step({ move: 0, command: "attack" });
        for (let i = 0; i < 6; i++) game.step({ move: 0 });
        break;
      case "rig-fall":
        // Mid-air in the chamber, well clear of the screen edge.
        player.state.gates = [];
        player.place(200, 200);
        for (let i = 0; i < 60 && !(player.b.vy > 2.5); i++) game.step({ move: 0 });
        break;
      default: throw new Error(`Unknown stage ${name}`);
    }
    test.drawing = renderer.draw(game);
    collectErrors();
  }

  // The layer depth of every native pixel (0..255, from the G-buffer surface target), row-major
  // and top-down. Used to check that nothing nearer than the backdrop covers the great window.
  function depthGrid() {
    const gl = renderer.gl, { width, height } = renderer.drawing ?? test.drawing ?? { width: 640, height: 360 };
    const raw = new Uint8Array(width * height * 4);
    gl.bindFramebuffer(gl.FRAMEBUFFER, renderer.gbuffer.framebuffer);
    gl.readBuffer(gl.COLOR_ATTACHMENT1);
    gl.readPixels(0, 0, width, height, gl.RGBA, gl.UNSIGNED_BYTE, raw);
    gl.readBuffer(gl.COLOR_ATTACHMENT0);
    gl.bindFramebuffer(gl.FRAMEBUFFER, null);
    const out = new Uint8Array(width * height);
    for (let y = 0; y < height; y++) for (let x = 0; x < width; x++) out[y * width + x] = raw[((height - 1 - y) * width + x) * 4 + 2];
    return { width, height, depth: out };
  }

  window.__oathM1 = {
    stage,
    // Play recorded inputs on from the staged moment and draw where they end (capture.mjs --film).
    play(commands) {
      for (const command of commands) {
        game.step(command);
        for (const a of game.room.actors) if (a.kind === "aurelia") drawAurelia(() => {}, a, game.tick); // her joints move every tick
      }
      game.camera.reset(game.room, game.player);
      test.drawing = renderer.draw(game);
      collectErrors();
    },
    // Landing shake at its 7 px cap, both ways: count edge pixels nothing was drawn into (depth 0),
    // which show as a bright line at the top or bottom of the frame.
    // The landing and strike shakes move the presented frame (renderer.js). Draw a scene still and
    // shaken, and count native pixels that differ from the still frame moved by the shake, with the
    // uncovered rows or columns expected to repeat the edge pixel. Nothing new may appear at an edge.
    shakeMismatch(name, shakeX, shakeY) {
      const canvas = renderer.canvas, view = renderer.viewport;
      const grab = () => {
        const copy = document.createElement("canvas");
        copy.width = canvas.width; copy.height = canvas.height;
        const g = copy.getContext("2d");
        g.drawImage(canvas, 0, 0);
        const data = g.getImageData(0, 0, copy.width, copy.height).data;
        return (x, y) => {
          const dx = Math.floor(view.x + (x + 0.5) * view.width / 640), dy = Math.floor(view.y + (y + 0.5) * view.height / 360);
          const i = (dy * copy.width + dx) * 4;
          return [data[i], data[i + 1], data[i + 2]];
        };
      };
      stage(name);
      game.camera.shakeX = game.camera.shakeY = 0;
      renderer.draw(game);
      const still = grab();
      stage(name);
      game.camera.shakeX = shakeX; game.camera.shakeY = shakeY;
      test.drawing = renderer.draw(game);
      const shaken = grab();
      let bad = 0, total = 0;
      const clamp = (v, hi) => Math.max(0, Math.min(hi, v));
      for (let y = 0; y < 360; y += 1) for (let x = 0; x < 640; x += 4) {
        const a = shaken(x, y), b = still(clamp(x + shakeX, 639), clamp(y + shakeY, 359));
        total++;
        if (Math.abs(a[0] - b[0]) + Math.abs(a[1] - b[1]) + Math.abs(a[2] - b[2]) > 24) bad++;
      }
      return { bad, total };
    },
    depthGrid,
    // Which recorded sounds decoded, which bed is playing, and the output level (dBFS) over 300 ms.
    async audioState(cue, detail) {
      if (!audio.context) return { enabled: false };
      if (!audio.meter) { audio.meter = audio.context.createAnalyser(); audio.master.connect(audio.meter); }
      await audio.loading;
      if (cue) audio.play(cue, detail);
      const data = new Float32Array(audio.meter.fftSize);
      let peak = 0;
      for (let i = 0; i < 10; i++) { audio.meter.getFloatTimeDomainData(data); for (const v of data) peak = Math.max(peak, Math.abs(v)); await new Promise(r => setTimeout(r, 30)); }
      return { state: audio.context.state, muted: audio.muted, samples: Object.keys(audio.samples), bed: audio.bed?.name ?? null, music: audio.music?.name ?? null, layer: audio.layer?.name ?? null, nextLayerIn: audio.nextLayerAt === null ? null : Math.round(audio.nextLayerAt - audio.context.currentTime), level: Math.round(20 * Math.log10(peak + 1e-9)) };
    },
    // Stage a hub room with the camera at cam x, and return its depth grid.
    depthAt(id, camX) {
      stage(`hub:${id}:${Math.round(camX + 320)}:0`);
      game.camera.x = camX;
      test.drawing = renderer.draw(game);
      return depthGrid();
    },
    // Sweep the camera across a room and measure how much of the great window anything nearer
    // than the backdrop covers. A view counts as whole when at most 8% is covered (chains) and no
    // band of 3 or more rows is covered across half the window's width (a bridge or slab).
    windowSweep(id, step = 10) {
      const views = [];
      const camXs = id === "ring" ? [0] : Array.from({ length: Math.floor(320 / step) + 1 }, (_, i) => i * step);
      for (const camX of camXs) {
        let depth;
        if (id === "ring") { stage("ring-full"); depth = depthGrid().depth; } else depth = this.depthAt(id, camX).depth;
        const r = greatWindowRect(id, camX), x0 = Math.round(r.x);
        let covered = 0, band = 0, run = 0;
        for (let y = r.y; y < r.y + r.h; y++) {
          let n = 0;
          for (let x = x0; x < x0 + r.w; x++) if (depth[y * 640 + x] < 120) n++;
          covered += n;
          run = n > r.w / 2 ? run + 1 : 0;
          band = Math.max(band, run);
        }
        const fraction = covered / (r.w * r.h);
        views.push({ camX, fraction: Number(fraction.toFixed(3)), band, whole: fraction <= 0.08 && band < 3 });
      }
      return { id, whole: views.filter(v => v.whole).length, views };
    },
    // How much of each backdrop fall is visible (not covered by anything nearer) at the room's key
    // camera: each fall should read from its spout down, not hide behind play geometry.
    fallVisibility(id) {
      const camX = backdropKey(id);
      let depth;
      if (id === "ring") { stage("ring-full"); depth = depthGrid().depth; } else depth = this.depthAt(id, camX).depth;
      return fallRects(id, camX).map(r => {
        let seen = 0, total = 0;
        for (let y = Math.max(0, r.y); y < Math.min(360, r.y + r.h); y++) for (let x = Math.max(0, Math.round(r.x)); x < Math.min(640, Math.round(r.x + r.w)); x++) {
          total++;
          if (depth[y * 640 + x] >= 120) seen++;
        }
        return { x: Math.round(r.x), y: r.y, camX, visible: total ? Number((seen / total).toFixed(2)) : 0 };
      });
    },
    pointer: (x, y) => renderer.screenToLogical(x, y),
    snapshot() {
      collectErrors();
      const { room, tick, camera, player, target } = game;
      return {
        room: room.id, tick, seed: room.seed, relics: player.wornCount, landing: game.lastLanding,
        camera: { x: camera.x, y: camera.y, shakeX: camera.shakeX, shakeY: camera.shakeY },
        player: {
          x: player.x, feet: player.feet, health: player.hp, soul: player.soul,
          action: player.action?.kind ?? null,
        },
        target: target && { hp: target.hp, flash: target.flash, tell: !!target.tell, active: !!target.active },
        drawing: test.drawing, graphics: renderer.graphics, glErrors: [...glErrors],
        audio: { state: audio.context?.state ?? "locked", muted: audio.muted },
      };
    },
    profile(count, scene = "shaft") {
      if (!Number.isInteger(count) || count < 1 || count > 1200 || test.frame) throw new Error("Invalid profile request");
      const ring = scene === "ring", hub = scene === "hub", boss = scene === "boss", aurelia = scene === "aurelia";
      const midas = scene === "midas" || scene === "midas-collect";
      const obediah = scene === "obediah" || scene === "obediah-weight", syrinx = scene === "syrinx" || scene === "syrinx-burst", ignis = scene === "ignis" || scene === "ignis-open";
      // The boss run is Malakor's phase two live from a Brand Leap with the rain falling and the
      // anvil broken (the heaviest sequence), the Vessel pacing the bridge out of harm's way.
      // Aurelia's run is phase two live from early in her Descent across the belfry, the Vessel pacing
      // the floor under her.
      stage(ring ? "ring-full" : hub ? "hub:choir-gallery:60:288" : boss ? "boss:leapPause:4:200:x320:p2:sigil:broken:rain"
        : aurelia ? "aurelia:descent:active:12:120:312:p2"
        // Midas-Vane's two candidates, both live from the tell with a full floor of 16 coins: phase two's
        // Dividend pouring down the shafts, and a Collection rolling all sixteen home.
        : scene === "midas" ? "midas:dividend:dividendTell:2:250:x340:p2:c16" : scene === "midas-collect" ? "midas:collect:collectTell:2:250:x340:c16"
        // Obediah's two candidates, both phase two and live from the tell: the Stopped Hour let go, and the Counterweight.
        : scene === "obediah" ? "obediah:stopped:stoppedTell:2:250:x491:p2" : scene === "obediah-weight" ? "obediah:weight:weightTell:2:250:x491:p2"
        // Syrinx, phase two and live from Through the Glass, three reflections standing (4.8d).
        : scene === "ignis-open" ? "ignis:open:open:2:250" : ignis ? "ignis:hands:handsTell:2:250:p2"
        : scene === "syrinx-burst" ? "syrinx:burst:burst:2:250:crowd2" : syrinx ? "syrinx:glass:gone:2:250:p2:crowd3:mask-west"
        : scene === "gluttony-claim" ? "story:gullet-vault:70:312:w2:claim0" : scene === "lust-claim" ? "story:heart-forge:230:312:w6:claim0" : scene === "envy-claim" ? "story:shattered-hall:260:312:w5:claim0" : scene === "sloth-claim" ? "story:dormitory:300:312:w3:claim0"
        // Nehushtar (5.9a): the second phase live from the Table, and the tearing-out from his wings opening.
        : scene === "nehushtar" ? "nehushtar:table:4:220:p2" : scene === "tearing" ? "tearing:1040" : scene === "high" ? "high:hours:60:3:q2" : scene === "road" ? "road:walk:1000"
        : scene === "beyond" ? "hub:door-passage:430:296" : scene === "beyond-hall" ? "hub:gate-hall:320:312"
        : scene === "gardens" ? "hub:mirror-court:480:264" : scene === "gardens-hall" ? "hub:shattered-hall:240:312"
        // The Gardens' enemies, live (4.8c).
        : scene === "gardens-moth" ? "hub:mirror-court:620:264" : scene === "gardens-sentry" ? "hub:pale-terrace:520:240"
        // The Sanctum's candle banks (4.9b).
        : scene === "sanctum" ? "hub:votive-aisle:420:296" : scene === "sanctum-altar" ? "hub:pyre-altar:400:248"
        // The Sanctum's enemies, live (4.9c). The Vessel strikes as it paces, so the Penitent hears it.
        : scene === "sanctum-penitent" ? "hub:votive-aisle:520:296" : scene === "sanctum-moth" ? "hub:candle-tiers:512:176"
        // The Maw's bones, and its cistern draining (4.10b).
        : scene === "maw-crawler" ? "hub:rib-walk:540:296" : scene === "maw-leech" ? "hub:cistern-steps-foot:520:320:dry" : scene === "maw" ? "hub:rib-walk:600:296" : scene === "maw-drain" ? "hub:cistern-steps-foot:492:152:pull2"
        // Vorag from a Long Bite, and phase two from the Great Draught on into the dry hall (4.10d).
        : scene === "vespera" ? "vespera:burn:burnTell:20:360:p2" : scene === "vorag" ? "vorag:bite:biteTell:2:106" : scene === "vorag-draught" ? "vorag:draught:draughtTell:2:110:p2"
        // The rebuilt wings, each with the most machines and thorns in view.
        : WINGS[scene] ? WINGS[scene][0]
        // A scene missing from this list would measure the empty shaft and look fast.
        : scene === "shaft" ? "shaft" : (() => { throw new Error(`No profile scene ${scene}`); })());
      const gardens = WINGS[scene]?.[1] ?? { gardens: [462, 730], "gardens-hall": [60, 580], "gardens-moth": [590, 636], "gardens-sentry": [470, 620], sanctum: [240, 690], "sanctum-altar": [180, 590], "sanctum-penitent": [450, 640], "sanctum-moth": [488, 536], maw: [330, 800], "maw-drain": [500, 700], "maw-crawler": [500, 650], "maw-leech": [490, 690], vorag: [50, 190], "vorag-draught": [50, 190] }[scene];
      let direction = 1;
      // The ring run walks the bridge deck between the terrace and the stair, past the Ring and font.
      // The hub run crosses the whole Choir Gallery floor, so the camera scrolls end to end.
      const [left, right] = ring ? [140, 390] : hub ? [60, 900] : boss ? [120, 520] : aurelia ? [100, 540] : midas || obediah || syrinx || ignis ? [150, 500] : gardens ?? [380, 600];
      test.input = () => {
        if (boss || aurelia || midas || obediah || syrinx || ignis || gardens) game.player.invul = 2;
        if (game.player.x >= right) direction = -1;
        if (game.player.x <= left) direction = 1;
        return { move: direction, command: (ignis || scene === "sanctum-penitent") && game.tick % 90 === 0 ? "attack" : null };
      };
      test.paused = false;
      const warmup = 60;
      const capture = [];
      const gpu = [];
      let frameIndex = 0;
      return new Promise(resolve => {
        test.frame = frame => {
          frameIndex++;
          gpu.push(...renderer.takeGpuSamples());
          if (frameIndex > warmup && capture.length <= count) capture.push({ ...frame, at: { room: game.room.id, tick: game.tick, claim: game.claim?.age ?? null } });
          if (frameIndex <= warmup + count + 12) return;
          test.frame = test.input = null;
          test.paused = true;
          clock.reset();
          collectErrors();
          const intervals = capture.slice(1).map((item, index) => item.now - capture[index].now);
          const frames = capture.slice(1);
          const frameIds = new Set(frames.map(item => item.drawing.frame));
          const timed = gpu.filter(item => frameIds.has(item.frame));
          resolve({
            scene, frames: count, warmupFrames: warmup, frameIntervalMs: statistics(intervals),
            intervalsAtLeast25Ms: intervals.filter(ms => ms >= 25).length,
            // Where each of them fell, so a hitch can be traced.
            slow: intervals.flatMap((ms, i) => ms >= 25 ? [{ ms, cpuMs: frames[i].cpuMs, before: capture[i].cpuMs, ...frames[i].at }] : []),
            cpuMs: statistics(frames.map(item => item.cpuMs)),
            // A claim ends at the Great Door, so its run is mostly another room's: each room, and the claim itself, on its own.
            parts: Object.fromEntries([...new Set(frames.map(partOf))].map(part => {
              const items = frames.filter(item => partOf(item) === part), ids = new Set(items.map(item => item.drawing.frame));
              return [part, { frames: items.length, cpuMs: statistics(items.map(item => item.cpuMs)), gpuMs: statistics(timed.filter(item => ids.has(item.frame)).map(item => item.gpuMs)) }];
            })),
            simulationMs: statistics(frames.map(item => item.simulationMs)),
            gpuMs: statistics(timed.map(item => item.gpuMs)),
            gpuTimingAvailable: renderer.gpuTimingAvailable, gpuSampleCount: timed.length,
            drawCalls: [...new Set(frames.map(item => item.drawing.drawCalls))],
            passes: frames[0].drawing.passes.map(pass => ({
              name: pass.name, drawCalls: pass.drawCalls,
              cpuMs: statistics(frames.map(item => item.drawing.passes.find(p => p.name === pass.name).cpuMs)),
              gpuMs: statistics(timed.flatMap(item => item.passes.filter(p => p.name === pass.name).map(p => p.gpuMs))),
            })),
          });
        };
      });
    },
  };
}
