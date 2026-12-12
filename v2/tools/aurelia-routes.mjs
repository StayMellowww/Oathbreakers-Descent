// The belfry proof drives Practice.step, including the real blade sectors, recoil, doors,
// wall grace and fresh landing flag. Only isolated window tests arrange an initial state.
import assert from "node:assert/strict";
import { pathToFileURL } from "node:url";
import { drawAurelia } from "../src/game/aurelia-art.js";
import { LIVE } from "../src/game/aurelia-fx.js";
import { SENTINEL } from "../src/game/spire-actors.js";
import { GameClock } from "../src/engine/clock.js";
import { CathedralAudio, FOLEY } from "../src/engine/audio.js";
import { STEP_MS } from "../src/engine/physics.js";
import { newCampaign } from "../src/engine/storage.js";
import { A, aureliaHazards, fromWall } from "../src/game/aurelia.js";
import { RELICS } from "../src/game/armory.js";
import { bossFrame } from "../src/game/malakor.js";
import { Practice } from "../src/game/practice.js";

const idle = { move: 0 };
const boss = g => g.room.actors.find(a => a.kind === "aurelia");
const steer = (p, x) => {
  const dx = x - p.x, brake = p.b.vx ** 2 / (2 * (1400 / 3600) * (p.b.grounded ? 1 : .65));
  return Math.abs(dx) < .8 || (Math.sign(dx) === Math.sign(p.b.vx) && Math.abs(dx) <= brake) ? 0 : Math.sign(dx);
};

function wallInput(g, side, top) {
  const p = g.player, b = p.b;
  return { move: side, jump: p.feet > top && b.grounded && Math.abs(p.x - fromWall(side, 4)) < 6
    || !b.grounded && p.feet > top && g.room.map.wallAt(b, side) && b.vy > -.5 };
}

function answer(g, mode) {
  const a = boss(g), p = g.player, { state, move, side, surface } = a;
  if (state === "dormant") return { move: 1 };
  if (state === "approach") return idle;
  const telling = state === "tell" || state === "build";
  const onMove = telling || state === "active";
  const pursuit = mode === "pursuit";
  let aim = a.x - (Math.sign(a.x - p.x) || 1) * 27;
  if (move === "wing") aim = a.x + side * 28;
  if (move === "reply" || move === "hymn") aim = fromWall(side, 40);
  if (move === "dive" && surface === A.floor && (aim < A.left + 4 || aim > A.right - 4)) aim = a.x + (a.x < A.bell ? 27 : -27);
  if (move === "dive" && surface !== A.floor) {
    const u = Math.abs(a.x - fromWall(side, 0));
    aim = fromWall(side, u <= 25 ? u + 23 : u - 23);
  }
  if (move === "descent") aim = fromWall(-side, A.perch + 26);
  if (move === "hymn" && telling) return wallInput(g, side, surface - A.step);
  if (move === "reply" && onMove) return { move: steer(p, fromWall(side, a.half ? 12 : 36)) };
  if (move === "wing" && onMove) {
    const wingsCut = pursuit && p.has("wings") && state === "active" && a.timer === 1 && !p.b.grounded;
    return { move: steer(p, aim), jump: wingsCut || telling && a.timer === A.wing.tell[a.phase - 1] - 8,
      command: pursuit && !p.action && a.timer === 2 ? "attack" : undefined };
  }
  if (move === "descent" && onMove) {
    const cut = pursuit && state === "active" && p.b.grounded && Math.abs(p.x - a.x) < 32 && Math.abs(a.feet - A.descent.skim) < 8;
    return { move: steer(p, aim), command: cut && !p.action ? "attack" : undefined, up: cut };
  }
  const dir = Math.sign(a.x - p.x) || 1;
  let run = steer(p, aim);
  const inReach = Math.abs(a.x - p.x) <= a.b.w / 2 + 21 && Math.abs(p.feet - a.feet) <= 16;
  const allowed = state === "recover" || state === "stagger" || pursuit && (state === "phase" || state === "ascent" || move === "dive");
  const time = state === "recover" ? A[move].recover[a.phase - 1] - a.timer : 99;
  if (allowed && !p.action && inReach && mode !== "avoid" && (pursuit || time >= 8)) {
    if (p.b.facing !== dir) return { move: dir, command: "attack" };
    // Ground recoil carries the Vessel away; approach between blows.
    return { move: run === -dir ? 0 : run, command: "attack" };
  }
  return { move: run };
}

function enterDoor(g) {
  g.player.place(924, 272);
  for (let i = 0; i < 80 && g.room.id !== "spire-trial"; i++) g.step({ move: 1 });
  assert.equal(g.room.id, "spire-trial"); assert.equal(g.player.x, 56);
}
function atDoor(wings) {
  if (!wings) {
    const g = new Practice(() => {}, "choir-landing"); enterDoor(g); return g;
  }
  const campaign = newCampaign(), g = new Practice(() => {}, null, { campaign });
  // Five prior sacrifices; actually pay Pride with the sixth, keeping only Wings.
  g.enter("choir-gallery");
  const altar = g.room.arches.find(s => s.wing === 1); // The altar UI is 4.5e; use the production payment at its real arch.
  const others = RELICS.map(r => r.id).filter(id => id !== "wings" && id !== "censer");
  for (const wing of [0, 2, 3, 4, 5]) campaign.gates[wing] = others.pop();
  g.player.place(altar.x, altar.feet);
  assert(g.impale(altar, "censer")); while (g.rite) g.step(idle);
  const door = g.room.doors.find(d => d.wing === 1);
  g.player.place(door.x, door.feet); g.step({ move: 0, up: true });
  for (let i = 0; i < 60 && g.room.id !== "pilgrim-landing"; i++) g.step(idle);
  assert.equal(g.room.id, "pilgrim-landing");
  g.enter("choir-landing"); enterDoor(g); return g;
}

// Also used inside the complete zero-Relic Spire traversal.
export function clearAurelia(g, mode = "recovery", trace = null) {
  const a = boss(g), p = g.player, hp = p.hp, start = g.tick;
  const hits = {}, uses = {}, clock = new GameClock(), states = new Set(), walls = new Set();
  let now = 0, refused = false, wingsUsed = 0, intercepts = 0, cutWindow = false;
  clock.advance(now, () => 0);
  while (a.alive && now < 240000) {
    now += STEP_MS;
    clock.advance(now, () => {
      let input = answer(g, mode);
      if (mode === "single" && cutWindow) delete input.command;
      const before = a.hp, state = a.state, move = a.move, hadWings = p.b.usedWings;
      // The pursuit starts its first wall climb late. It clears the floor note but lands
      // after the deadline, so it has to answer the aimed Dive at the next exchange.
      if (mode === "pursuit" && !refused && move === "hymn" && state !== "approach") {
        input = (state === "tell" || state === "build") && a.timer < a.deadline - 34
          ? { move: a.side } : wallInput(g, a.side, A.floor - A.step);
        if (state === "ascent" && a.missed && a.timer === A.hymn.ascent) refused = true;
      }
      const stop = g.step(input);
      if (!hadWings && p.b.usedWings) wingsUsed++;
      if (a.state === "tell" && a.timer === 1) { uses[a.move] = (uses[a.move] ?? 0) + 1; cutWindow = false; }
      if (a.state === "ascent" && !a.missed) walls.add(a.side);
      states.add(a.state);
      if (trace) trace({ tick: g.tick, input, x: p.x, feet: p.feet,
        support: p.b.grounded ? supportTile(g) : null, wings: !!p.b.usedWings, state: a.state, move: a.move,
        timer: a.timer, phase: a.phase, body: a.box, target: [a.side, a.surface, a.half], hazards: aureliaHazards(a),
        wardLoss: hp - p.hp, damage: before - a.hp });
      assert.equal(p.hp, hp, `Ward lost at ${g.tick} in ${move}/${state}:${a.timer} player ${p.x},${p.feet} boss ${a.x},${a.feet}`);
      if (before !== a.hp) {
        if (mode !== "pursuit") assert(["recover", "stagger"].includes(state), `Late recovery cut during ${state}`);
        cutWindow = true;
        assert.equal(before - a.hp, 20);
        hits[move] = (hits[move] ?? 0) + 1;
        if (state === "active" && move === "descent") intercepts++;
      }
      return stop;
    });
  }
  assert.equal(a.state, "defeated", JSON.stringify({ state: a.state, hp: a.hp, uses, hits, x: p.x, feet: p.feet }));
  assert.equal(Object.values(hits).reduce((sum, n) => sum + n, 0), A.hp / 20);
  assert(states.has("phase") && states.has("ascent") && uses.descent && uses.reply, JSON.stringify({ uses, hits }));
  assert(!g.room.sealed && !g.claim);
  if (mode === "pursuit") assert(refused && uses.dive && a.staggers && intercepts && (!p.has("wings") || wingsUsed));
  assert.equal(walls.size, 2);
  return { mode, seconds: +(now / 1000).toFixed(2), ticks: g.tick - start, hits, uses, walls: [...walls], staggers: a.staggers, refused, wingsUsed, intercepts };
}

function supportTile(g) {
  const p = g.player, s = g.room.map.shelves.find(b => b.y === p.feet && b.x < p.b.x + p.b.w && b.x + b.w > p.b.x);
  const x = s ? Math.max(s.x, Math.min(p.x, s.x + s.w - .01)) : p.x;
  return [Math.floor(x / 8), Math.floor(p.feet / 8)];
}

// Arrange the previous exchange only. The selector, approach, first pose, all subsequent
// motion, attacks and transitions run normally from this boundary.
function exchange(x, feet, phase, previous, wings = false) {
  const g = new Practice(() => {}, "spire-trial"), a = boss(g);
  g.player.place(x, feet);
  if (wings) g.player.state.gates = g.player.state.gates.filter(id => id !== "wings");
  Object.assign(a, { phase, hp: phase === 1 ? A.hp : A.halfHp, revealed: 1,
    last: previous, move: previous, state: "recover", timer: A[previous].recover[phase - 1],
    side: x <= A.bell ? -1 : 1, surface: feet });
  a.lastHp = a.hp; g.room.sealed = true;
  return g;
}

function until(g, done, act = () => idle, limit = 650) {
  for (let i = 0; i < limit; i++) {
    if (done()) return i;
    g.step(act(i));
  }
  assert(done(), `Timeout in ${g.room.id} at ${g.player.x},${g.player.feet}: ${boss(g)?.move}/${boss(g)?.state}`);
  return limit;
}

function sealChecks() {
  const results = {};
  for (const how of ["retreat", "walk", "jump", "dash", "corbel"]) {
    const g = atDoor(false), p = g.player, a = boss(g), heard = [];
    g.cue = name => heard.push([name, g.tick]);
    if (how === "retreat") {
      until(g, () => p.x >= 107, () => ({ move: 1 }));
      until(g, () => g.room.id === "choir-landing", () => ({ move: -1 }));
      p.hit(a, 20); assert.equal(a.hp, A.hp);
      assert(!a.revealed && !heard.some(([n]) => n.includes("seal"))); continue;
    }
    let fired = false, ticks = 0;
    while (!g.room.sealed && ticks++ < 180) {
      assert(p.x < 112 && !(p.b.grounded && p.feet < 312));
      assert(!bossFrame(g));
      let input = { move: 1 };
      if (how === "corbel") {
        // Jump from the entry before walking into the door; return to the west face in air.
        input = ticks === 1 ? { move: -1, jump: true } : wallInput(g, -1, 232);
      } else if (!fired && p.x > 94 && how !== "walk") {
        fired = true;
        input = how === "jump" ? { move: 1, jump: true } : { move: 1, command: "dash" };
      }
      g.step(input);
    }
    assert(g.room.sealed && g.room.sealedAt === g.tick && heard.find(([n]) => n === "aurelia-seal")?.[1] === g.tick, how);
    if (how === "corbel") assert(p.x < 112 && p.b.grounded && p.feet === 232);
    else { assert(p.x >= 112); if (how === "jump") assert(!p.b.grounded); if (how === "dash") assert.equal(p.action.kind, "dash"); }
    until(g, () => a.state === "tell");
    assert.equal(a.move, "wing"); assert.equal(a.revealed, g.tick);
    assert.equal(heard.find(([n]) => n === "boss-start")?.[1], g.tick);
    assert.equal(bossFrame(g)?.name, "Aurelia");
    results[how] = ticks;
  }
  return results;
}

function standingSweep() {
  let count = 0;
  for (const phase of [1, 2]) for (const s of [312, 232, 152, 72]) {
    const legal = s === 312 ? Array.from({ length: 569 }, (_, i) => i + 36) : [];
    const fractions = [4.01, 23.99, 24.01, 47.99, 48.01, 51.99];
    for (const side of [-1, 1]) {
      if (s !== 312) for (let u = 4; u < 52; u++) legal.push(fromWall(side, u));
      for (const u of fractions) legal.push(fromWall(side, u));
    }
    for (const x of legal) {
      const g = exchange(x, s, phase, "wing"), a = boss(g), p = g.player, hp = p.hp;
      const move = s === 72 ? "descent" : "hymn";
      until(g, () => a.state === "tell");
      assert.equal(a.move, move); assert.equal(a.surface, s);
      // At u=32 keep swinging into the promised opening; only a footfall can take it.
      until(g, () => a.state === "active", () => ({ move: 0, command: Math.min(x - 32, 608 - x) === 32 ? "attack" : undefined }));
      assert.equal(p.hp, hp - 1, `Unanswered ${move} at ${x},${s} phase ${phase}`);
      assert(a.sounded && !a.replyDue);
      if (move === "hymn" && Math.min(x - 32, 608 - x) === 32) {
        until(g, () => a.state === "ascent");
        assert(a.missed);
        until(g, () => a.move !== "hymn", () => {
          assert(a.state !== "recover", "Ignoring the note concedes its silent punish");
          return { move: 0, command: "attack" };
        });
      }
      count++;
    }
  }
  return count;
}

function pose(g, move) {
  const a = boss(g);
  until(g, () => a.state === "tell");
  assert.equal(a.move, move); assert.equal(a.timer, 1);
  return a;
}

function moveWindows() {
  const result = {};
  for (const phase of [1, 2]) for (const side of [-1, 1]) for (const wings of [false, true]) {
    for (const s of [312, 232, 152, 72]) for (const move of ["wing", "dive", "hymn", "descent", "reply"]) {
      if (move === "reply" && (phase === 1 || s === 312)) continue;
      if (move === "descent" ? s !== 72 : s === 72 && !["dive", "reply"].includes(move)) continue;
      for (const u of (move === "reply" || move === "dive" || move === "descent" ? [4, 51.9] : [32])) {
        for (const stand of [true, false]) {
          const g = exchange(fromWall(side, u), s, phase, move === "hymn" ? "wing" : move === "dive" && s === 72 ? "descent" : "hymn", wings);
          const a = boss(g), p = g.player, hp = p.hp;
          if (move === "wing" || move === "reply") {
            a.b.x = fromWall(side, 68) - a.b.w / 2; a.b.y = s - 4 - a.b.h;
            a.replyDue = move === "reply";
          }
          if (move === "dive") a.missed = true;
          pose(g, move);
          const before = a.hp, start = g.tick;
          if (stand) {
            until(g, () => p.hp !== hp);
            assert.equal(a.state, "active", `${move} struck before the pose ended at ${p.x},${p.feet}`);
            assert.equal(a.move, move);
            assert(g.tick - start >= A[move].tell[phase - 1]);
          } else {
            until(g, () => a.hp < before, () => {
              assert.equal(a.move, move, `No punish for ${move} on ${s} at u=${u}`);
              return answer(g, "recovery");
            });
            assert.equal(a.state, "recover");
            assert.equal(before - a.hp, 20); assert.equal(p.hp, hp, `${move} answer on ${s} at u=${u}`);
          }
        }
        result[move] = (result[move] ?? 0) + 1;
      }
    }
  }
  return result;
}

function claims() {
  let climbs = 0, slowest = 0;
  for (const phase of [1, 2]) for (const side of [-1, 1]) for (const s of [312, 232, 152]) {
    for (const wings of [false, true]) for (const start of ["rest", "drift", "back"]) {
      const x = start === "rest" && s === 312 ? (side === -1 ? 320 : 320.25) : fromWall(side, 44);
      const g = exchange(x, s, phase, "wing", wings), p = g.player, a = pose(g, "hymn");
      const heard = [];
      g.cue = n => heard.push([n, g.tick]);
      p.b.facing = start === "back" ? -side : side;
      if (start === "drift") p.b.vx = -side * 2;
      const hp = p.hp, entry = g.tick;
      until(g, () => a.state === "ascent", () => wallInput(g, side, s - 80));
      const elapsed = g.tick - entry + 1;
      assert(!a.missed && a.side === side && p.feet === s - 80 && p.landedAt === p.tick);
      assert(elapsed <= a.deadline && heard.filter(([n]) => n === "aurelia-claim").length === 1);
      assert.deepEqual(heard.find(([n]) => n === "aurelia-silence"), ["aurelia-silence", g.tick]);
      assert.deepEqual(aureliaHazards(a), []);
      const flight = until(g, () => a.state === "recover", () => answer(g, "recovery"));
      assert.equal(flight, 24); assert.equal(a.feet, s - 84);
      const before = a.hp;
      until(g, () => a.hp !== before, () => answer(g, "recovery"), 55);
      assert.equal(before - a.hp, 20); assert.equal(hp, p.hp);
      slowest = Math.max(slowest, elapsed); climbs++;
    }
  }
  for (const when of ["early", "deadline", "late", "wrong-wall", "wrong-tier", "already", "upward"]) {
    const g = exchange(64, 232, 1, "wing"), a = pose(g, "hymn"), p = g.player;
    const target = when === "early" ? 3 : 112;
    if (when === "already") p.place(64, 152);
    if (when === "late") until(g, () => a.state === "active");
    else until(g, () => a.timer === target - 1);
    if (when !== "already") {
      const feet = when === "wrong-tier" ? 72 : 152;
      p.place(when === "wrong-wall" ? 576 : 64, feet + (when === "upward" ? 1 : -.5));
      p.b.grounded = false; p.b.vy = when === "upward" ? -3 : 1;
    }
    g.step(idle);
    const valid = when === "early" || when === "deadline";
    assert.equal(a.state, valid ? "ascent" : "active", when);
    if (valid) assert.equal(p.landedAt, p.tick);
    if (!valid) { assert(!a.replyDue); assert(aureliaHazards(a).length > 0); }
  }
  return { climbs, slowest };
}

// A single damaging beat on a chosen simulation tick. The player and actor consume damage
// in production order. Repeat each fixture independently at half and at the killing blow.
function staggerWindow() {
  for (const [count, span, expected] of [[5, 107, true], [5, 108, false], [4, 70, false]]) {
    const g = exchange(36, 72, 1, "hymn"), a = pose(g, "descent"), p = g.player;
    until(g, () => a.state === "active", () => answer(g, "avoid"));
    const ages = new Set(Array.from({ length: count }, (_, i) => Math.round(i * span / (count - 1))));
    let knee = 0, entered = false;
    for (let i = 0; i < 300; i++) {
      if (ages.has(i)) { p.hit(a, 8); p.hit(a, 2); } // two components of the same beat
      g.step(answer(g, "avoid"));
      if (a.state === "stagger") { entered = true; knee++; assert.equal(a.feet, 312); }
      if (i < 190) assert(!entered, "A queued stagger cannot cancel the crossing");
    }
    assert.equal(entered, expected);
    if (expected) assert.equal(knee, 60, "The longer earned landing window survives the 54-tick kneel");
  }
}

function thresholds() {
  let cases = 0;
  for (const key of ["approach", "tell", "build", "note", "claimed", "missed", "silence", "dive",
    "wing", "crossing", "landing", "stagger", "phaseApproach", "phase", "reply"]) {
    for (const kill of [false, true]) {
      if (!kill && ["phase", "phaseApproach", "reply"].includes(key)) continue;
      const high = ["crossing", "landing"].includes(key), local = ["dive", "wing", "stagger"].includes(key);
      const g = exchange(64, high ? 72 : key === "reply" ? 232 : 312, key === "reply" ? 2 : 1, local || key === "reply" ? "hymn" : "wing");
      const a = boss(g), p = g.player, heard = []; g.cue = n => heard.push(n);
      if (key === "reply") a.replyDue = true;
      if (["wing", "stagger"].includes(key)) a.b.x = 100 - a.b.w / 2;
      if (key === "stagger") a.pendingStagger = true;
      if (key === "phase" || key === "phaseApproach") a.hp = a.lastHp = 420;
      if (key === "phaseApproach") a.missed = true;
      const targetState = { claimed: "ascent", missed: "ascent", silence: "recover", note: "active", dive: "active",
        wing: "active", crossing: "active", landing: "recover", reply: "active" }[key] ?? key;
      const accept = ["claimed", "silence"].includes(key);
      const act = () => {
        if (a.state === "approach" || a.state === "phaseApproach") return idle;
        if (accept || high || local && ["tell", "active"].includes(a.state)) return answer(g, "avoid");
        return idle;
      };
      // Step out of the seeded previous recovery before looking for an actual state.
      g.step(idle);
      until(g, () => a.state === targetState, act, 800);
      if (key === "claimed" || key === "missed") assert.equal(a.missed, key === "missed");
      const wasMove = a.move, was = a.state, hp = p.hp;
      a.hp = a.lastHp = kill ? 20 : 440;
      if (kill && a.state === "active") {
        const live = aureliaHazards(a)[0];
        p.place(live.x + live.w / 2, live.y + live.h);
        p.b.grounded = false; // No hurt immunity. A stale shape would hit on the killing tick.
      }
      p.hit(a, 20); g.step(kill ? idle : act());
      if (kill) {
        assert(!g.room.sealed && !a.alive && a.state === "defeated" && !a.canTakeHit);
        assert.deepEqual(aureliaHazards(a), []); assert.equal(p.hp, hp);
        until(g, () => a.feet === 312 && bossFrame(g)?.mode === "line");
        assert.equal(bossFrame(g).line, "I remember the boy's voice.");
        for (let i = 0; i < 160; i++) g.step(idle);
        assert.equal(heard.filter(n => n === "aurelia-defeat").length, 1);
        assert(g.claim?.wing === 1 && !g.room.sealed && g.keepersDown.join() === "1" && !g.locksBroken.length);
      } else {
        assert.equal(a.phase, 1, key);
        let recovered = was === "recover" || was === "stagger", silenceTicks = Number(was === "recover");
        until(g, () => a.phase === 2, () => {
          if (a.state === "recover") { recovered = true; silenceTicks++; }
          return act();
        }, 800);
        assert.equal(a.state, "phase");
        if (["claimed", "silence", "crossing", "landing", "dive", "wing", "stagger"].includes(key)) assert(recovered, key);
        if (key === "claimed") assert.equal(silenceTicks, A.hymn.recover[0]);
        assert.equal(a.move, wasMove);
        assert.equal(heard.filter(n => n === "aurelia-phase").length, 1);
        assert.equal(until(g, () => a.state !== "phase", act), 42);
      }
      cases++;
    }
  }
  return cases;
}

function avoidance() {
  for (const phase of [1, 2]) {
    const g = atDoor(false), p = g.player, a = boss(g), hp = p.hp;
    a.phase = phase; a.hp = a.lastHp = A.hp / phase;
    const start = a.hp, seen = new Set();
    for (let i = 0; i < 4500; i++) {
      g.step(answer(g, "avoid"));
      if (a.move === "descent" && a.state === "recover") seen.add(a.side);
      assert.equal(p.hp, hp); assert.equal(a.hp, start);
      if (seen.size === 2) break;
    }
    assert.equal(seen.size, 2, "No-strike traversal down from each wall");
  }
}

function retry() {
  const record = newCampaign();
  record.gates = RELICS.map(r => r.id);
  const g = new Practice(() => {}, null, { campaign: record });
  g.enter("choir-landing"); g.player.place(100, 272); g.step(idle);
  assert(g.shrineLit("choir-landing"));
  enterDoor(g);
  until(g, () => g.room.sealed, () => ({ move: 1 }));
  // Die to the fight itself and take the real checkpoint respawn.
  until(g, () => g.room.id !== "spire-trial", () => idle, 2500);
  assert.equal(record.deaths, 1); assert.equal(g.room.id, "choir-landing"); assert.equal(g.player.x, 100);
  const hp = g.player.hp, start = g.tick;
  until(g, () => g.room.id === "spire-trial", () => {
    const guard = g.room.actors[0], gap = guard.x - g.player.x;
    const jump = gap > 0 && guard.state === "tell" && guard.timer === SENTINEL.tell - 6;
    return { move: Number(gap < 0 || gap > 52 || !g.player.b.grounded || jump || guard.state === "recover"), jump };
  });
  assert.equal(g.player.hp, hp); assert(!g.room.sealed && boss(g).hp === A.hp && !bossFrame(g));
  const ticks = g.tick - start;
  clearAurelia(g);
  // Walk for the door at once: the win is kept however fast the Vessel leaves (4.5e), the claim
  // begins, and after it the belfry holds her spent.
  until(g, () => g.player.b.grounded && g.player.feet === A.floor, () => ({ move: Math.sign(A.bell - g.player.x) }));
  until(g, () => g.claim, () => ({ move: -1 }));
  assert.equal(g.room.id, "spire-trial"); assert.deepEqual(record.kills, [1]);
  until(g, () => record.locks.length);
  assert.deepEqual(record.locks, [1]); assert.equal(g.room.id, "door-hall");
  g.travel({ to: "spire-trial", door: 1 });
  for (let i = 0; i < 200; i++) g.step({ move: 1 });
  assert(boss(g).spent && !g.room.sealed && !bossFrame(g) && !g.claim);
  assert.equal(g.player.hp, hp); assert.equal(record.deaths, 1);
  return ticks;
}

function roofAndWings() {
  let runs = 0;
  for (const side of [-1, 1]) {
    // Both the tight corner and furthest legal overhang. Track the actual diagonal, skim
    // and landing separately from whether the driver lands a cut.
    for (const u of [4, 51.99]) {
      const g = exchange(fromWall(side, u), 72, 1, "hymn"), p = g.player, a = pose(g, "descent"), hp = p.hp;
      let bell = false, escaped = false, floor = false, skim = false;
      until(g, () => a.state === "recover", () => {
        if (a.state === "tell" && p.b.y >= 90) escaped = true;
        if (a.state === "active") {
          assert.deepEqual(aureliaHazards(a)[0], { kind: "box", x: 32, y: 16, w: 576, h: 74 });
          assert.equal(a.x, fromWall(side, 68) - side * Math.min(440, a.timer * 2.5));
          if (a.x === 320) { assert.equal(a.feet, 288); bell = true; }
          if (bell && a.feet === 288 && p.b.grounded && p.feet === 312) skim = true;
          if (p.b.grounded && p.feet === 312) floor = true;
        }
        return answer(g, "avoid");
      });
      assert(escaped && bell && floor && skim && hp === p.hp); assert.equal(a.x, fromWall(-side, 68)); assert.equal(a.feet, 312);
      runs++;
    }
    for (const wings of [false, true]) {
      // Base jump at middle stays below the band (head y=92.75). Wings actually enter it.
      const g = exchange(fromWall(side, 22), 72, 2, "hymn", wings), p = g.player, a = pose(g, "descent");
      p.place(fromWall(side, 22), 152); until(g, () => a.state === "active");
      const hp = p.hp; let used = false;
      for (let t = 0; t < 65; t++) {
        g.step({ move: 0, jump: t === 0 || wings && t === 21 });
        used ||= !!p.b.usedWings;
      }
      assert.equal(used, wings); assert.equal(hp - p.hp, Number(wings)); runs++;
    }
    // Kick on real wall grace, then spend Wings on an outward-drifting return. Fly up
    // through the indicated stone; the claim must wait for the fresh downward landing.
    {
      const g = exchange(fromWall(side, 4), 232, 1, "wing", true), a = pose(g, "hymn"), p = g.player;
      g.step({ move: side, jump: true });
      until(g, () => p.b.vy > -1 && !p.b.grounded, () => ({ move: side }));
      until(g, () => !g.room.map.wallAt(p.b, side), () => ({ move: -side }), 6);
      assert(p.b.wallCoyote > 0);
      g.step({ move: -side, jump: true });
      assert(p.b.kicked && !p.b.usedWings);
      until(g, () => p.b.vy > -1 && !p.b.wallLock, () => ({ move: -side }));
      assert(!p.b.grounded && !p.b.wallCoyote);
      g.step({ move: side, jump: true });
      assert(p.b.usedWings);
      let crossed = false;
      until(g, () => a.state === "ascent", () => {
        if (p.feet < 152 && !p.b.grounded) crossed = true;
        return { move: side };
      });
      assert(crossed && !a.missed && p.b.grounded && p.feet === 152 && !p.b.usedWings); runs++;
    }
    // Climb past the high step during Wingbeat. Keep kicking while still airborne:
    // the next decision must see the roof even without a high footfall.
    {
      const g = exchange(fromWall(side, 4), 152, 1, "wing"), p = g.player, a = boss(g);
      a.b.x = fromWall(side, 68) - a.b.w / 2; a.b.y = 148 - a.b.h;
      a.timer = 1; g.step(idle);
      let kicks = 0, highFootfall = false;
      until(g, () => a.state !== "recover", i => {
        if (p.b.kicked) kicks++;
        if (p.b.grounded && p.feet === 72) highFootfall = true;
        return { move: side, jump: i === 0 || !!g.room.map.wallAt(p.b, side) && !p.b.grounded && p.b.vy >= -2 };
      });
      assert(kicks >= 2 && !highFootfall && a.foot === 152 && a.move === "descent",
        JSON.stringify({ kicks, highFootfall, foot: a.foot, feet: p.feet, move: a.move }));
      until(g, () => a.state === "tell"); assert.equal(a.move, "descent"); runs++;
    }
    // A real blade rebound lifts the hood above the indicated step without a footfall.
    {
      const g = exchange(fromWall(side, 30), 152, 1, "wing"), a = pose(g, "hymn"), p = g.player;
      p.place(a.x, a.box.y - 8); p.b.grounded = false; p.b.vy = 1;
      const before = a.hp;
      g.step({ move: 0, down: true, command: "attack" });
      until(g, () => a.hp < before);
      assert(p.b.vy < 0); assert.equal(before - a.hp, 20);
      until(g, () => p.b.y < 72); assert(!p.b.grounded && a.state === "tell");
      runs++;
    }
    // Continuing to occupy the vault after the crossing forces a separating aimed Dive.
    const high = exchange(fromWall(side, 4), 72, 2, "descent", true), p = high.player;
    p.b.grounded = false; p.b.y -= 12; p.b.vy = -1;
    const a = pose(high, "dive"); assert.equal(a.surface, 72);
    until(high, () => a.move === "descent" && a.state === "tell", () => {
      if (a.move === "dive") return answer(high, "avoid");
      return { move: side, jump: high.room.map.wallAt(p.b, side) && p.b.vy >= 0 };
    });
  }
  // Real double jumps: early and at apex, the refresh on grounding, and an ill-timed
  // second launch over the unanswered 64 px floor band (one sounding costs one Ward).
  for (const tick of [8, 21]) {
    const g = exchange(320, 312, 1, "wing", true), a = pose(g, "hymn"), p = g.player, hp = p.hp;
    until(g, () => a.timer === a.deadline - 30);
    let spent = false, cleared = false, launched = 0;
    for (let i = 0; i < 100; i++) {
      const had = p.b.usedWings;
      g.step({ move: 0, jump: i === 0 || i === tick || i === tick + 3 });
      if (!had && p.b.usedWings) launched++;
      spent ||= !!p.b.usedWings; cleared ||= a.state === "active" && p.feet <= 248;
    }
    assert.equal(launched, 1); assert(spent && !p.b.usedWings && p.b.grounded);
    assert.equal(p.hp, hp - 1); if (tick === 21) assert(cleared);
    runs++;
  }
  return runs;
}

// The art against the rules, on the native pixel grid. Live ink (the colours kept for shapes that
// can hurt) is drawn only while a strike is live, never leaves its damage boxes, and reaches all
// four sides of each, so the picture is the hitbox. Runs every move through a whole exchange.
const ink = a => { const rows = []; drawAurelia((x, y, w, h, c) => {
  const X = Math.round(x), Y = Math.round(y); rows.push([X, Y, Math.round(x + w) - X, Math.round(y + h) - Y, c]); // as the renderer snaps it
}, a); return rows; };
function liveInk(a) {
  const boxes = aureliaHazards(a), live = ink(a).filter(r => LIVE.has(r[4])), where = `${a.move}/${a.state}/${a.timer}`;
  if (!boxes.length) { assert.equal(live.length, 0, `Live ink with nothing live: ${where}`); return 0; }
  const within = ([x, y, w, h], b) => x >= Math.round(b.x) && y >= Math.round(b.y) && x + w <= Math.round(b.x + b.w) && y + h <= Math.round(b.y + b.h);
  for (const r of live) assert(boxes.some(b => within(r, b)), `Live ink outside its box: ${where} ${r.slice(0, 4)} ${JSON.stringify(boxes)}`);
  for (const b of boxes) {
    const mine = live.filter(r => within(r, b)), x0 = Math.min(...mine.map(r => r[0])), y0 = Math.min(...mine.map(r => r[1]));
    const x1 = Math.max(...mine.map(r => r[0] + r[2])), y1 = Math.max(...mine.map(r => r[1] + r[3]));
    assert.deepEqual([x0, y0, x1, y1], [b.x, b.y, b.x + b.w, b.y + b.h].map(Math.round), `Live ink falls short: ${where}`);
  }
  // The bell she is drawn holding is where her bell strikes.
  if (a.move === "dive" || a.move === "descent") {
    const b = boxes.at(-1), off = Math.hypot(a.rig.bell[0] - b.x - b.w / 2, a.rig.bell[1] - b.y - b.h / 2);
    assert(off <= 7, `Her bell is ${off.toFixed(1)} px from its damage: ${where}`);
  }
  return 1;
}
function nativeReply() {
  for (const side of [-1, 1]) for (const u of [4, 24, 24.01, 51.99]) {
    const g = exchange(fromWall(side, u), 152, 2, "hymn"), a = boss(g);
    a.replyDue = true; const expected = u <= 24 ? 0 : 1;
    pose(g, "reply"); assert.equal(a.half, expected);
    const left = Math.min(fromWall(side, expected * 24), fromWall(side, expected * 24 + 24));
    // The warning names the half on its own lip before anything is live.
    assert(ink(a).some(([x, y, w, h]) => x === left && w === 24 && y === 152 && h === 1));
    until(g, () => { liveInk(a); return a.state === "active"; }, () => answer(g, "avoid"));
    until(g, () => { liveInk(a); return a.state === "recover"; });
  }
}
function nativeShapes() {
  const seen = {};
  for (const mode of ["single", "pursuit"]) {
    const g = atDoor(false), a = boss(g);
    for (let i = 0; i < 12000 && a.alive; i++) { g.step(answer(g, mode)); if (a.alive && liveInk(a)) seen[a.move] = (seen[a.move] ?? 0) + 1; }
    assert(!a.alive);
  }
  // Her Dive onto the floor and onto a ledge, in each phase, at a whole and a fractional centre.
  for (const phase of [1, 2]) for (const [x, feet] of [[200, A.floor], [417.4, A.floor], [fromWall(1, 20.3), 232]]) {
    const g = exchange(x, feet, phase, "hymn"), a = boss(g); a.missed = true; pose(g, "dive");
    until(g, () => { liveInk(a); return a.state === "active"; });
    until(g, () => { if (liveInk(a)) seen.dive = 1; g.player.hp = 3; return a.state !== "active"; });
  }
  // An unanswered Hymn on the floor and on a ledge.
  for (const feet of [A.floor, 232]) {
    const g = exchange(fromWall(-1, 40), feet, 1, "wing"), a = boss(g);
    until(g, () => a.state === "active"); assert.equal(a.move, "hymn");
    until(g, () => { liveInk(a); g.player.hp = 3; return a.state !== "active"; });
    seen.hymn = (seen.hymn ?? 0) + 1;
  }
  assert.deepEqual(Object.keys(seen).sort(), ["descent", "dive", "hymn", "reply", "wing"]);
}

function cueSchedule() {
  const heard = [], g = atDoor(false), a = boss(g);
  // Track a real FOLEY voice handle. Stops must occur on the interrupt, miss and kill
  // ticks; letting a scheduled oscillator decay after the cue would fail this check.
  const audio = new CathedralAudio();
  Object.assign(audio, { muted: false, context: { state: "running" }, hiss() {}, glide() {},
    tone() { return { stop() { heard.push(["stop", g.tick]); } }; } });
  g.cue = name => {
    if (!name.startsWith("aurelia-")) return;
    heard.push([name, g.tick]); assert(FOLEY[name], name); audio.play(name);
  };
  const poses = [];
  clearAurelia(g, "pursuit", r => {
    if (r.state === "tell" && r.timer === 1) poses.push({ tick: r.tick, move: r.move, phase: r.phase });
  });
  for (const [i, pose] of poses.entries()) {
    const next = poses[i + 1]?.tick ?? g.tick + 1;
    const events = heard.filter(([,t]) => t >= pose.tick && t < next);
    const tell = events.find(([n]) => n === `aurelia-${pose.move}-tell`);
    if (pose.tick + A[pose.move].cue[pose.phase - 1] - 1 > g.tick) continue;
    assert.equal(tell?.[1], pose.tick + A[pose.move].cue[pose.phase - 1] - 1);
    const strike = events.find(([n]) => n === `aurelia-${pose.move}-strike`);
    if (strike && pose.move !== "hymn") assert.equal(strike[1] - pose.tick, A[pose.move].tell[pose.phase - 1]);
    if (pose.move === "hymn") {
      const end = events.find(([n]) => ["aurelia-silence", "aurelia-hymn-strike", "aurelia-defeat"].includes(n));
      assert(end && events.some(([n,t]) => n === "stop" && t === end[1]));
    }
  }
  assert(heard.some(([n]) => n === "aurelia-seal") && !audio.hymn && !a.alive);
}

// Trading blows must lose: a Vessel that stands by her and only cuts (and, at best, jumps the first
// gust) never climbs, and falls with her at half health or better. With her hem in reach through the
// Hymn this player won in 19 seconds.
function mashing() {
  const left = [];
  for (const jumps of [false, true]) for (const wings of [false, true]) {
    const g = atDoor(wings), a = boss(g), p = g.player;
    for (let i = 0; i < 3600 && a.alive && p.hp > 0 && g.room.id === "spire-trial"; i++) {
      const dir = Math.sign(a.x - p.x) || 1, reach = Math.abs(a.x - p.x) <= a.b.w / 2 + 24 && Math.abs(p.feet - a.feet) < 40;
      const jump = jumps && a.move === "wing" && a.state === "tell" && a.timer === 24, cut = !p.action && reach;
      g.step({ move: cut && p.b.facing !== dir ? dir : steer(p, a.x - dir * 27), jump, command: cut ? "attack" : undefined });
    }
    assert(a.alive && (p.hp <= 0 || g.room.id !== "spire-trial") && a.hp >= A.halfHp, `Mashing leaves her at ${a.hp} with ${p.hp} Wards`);
    left.push(a.hp);
  }
  return left;
}

// The length she is tuned to: a practised player who reacts late, takes two cuts an opening at
// most and lets about one in seven go by. The design asks for 100 to 115 seconds.
function learnedPace() {
  const times = [11, 222, 3333, 44444, 555555, 6666, 77, 888].map(seed => {
    const g = atDoor(false), a = boss(g), hp = g.player.hp, clock = new GameClock();
    let now = 0, from = 0, left = 0;
    const chance = () => (seed = seed * 16807 % 2147483647) / 2147483647;
    clock.advance(0, () => 0);
    while (a.alive && now < 240000) {
      now += STEP_MS;
      clock.advance(now, () => {
        const input = answer(g, "recovery"), before = a.hp;
        if (a.state === "tell" && a.timer === 1) left = chance() < 0.15 ? 0 : 2;
        if (left <= 0 || a.timer < 10) delete input.command;
        if (!from && a.state !== "dormant") from = now;
        const stop = g.step(input);
        if (a.hp < before) left--;
        return stop;
      });
    }
    assert(!a.alive && g.player.hp === hp);
    return (now - from) / 1000;
  });
  const mean = times.reduce((sum, s) => sum + s, 0) / times.length;
  assert(mean >= 100 && mean <= 115, `A practised clear takes ${mean.toFixed(1)} s`);
  return +mean.toFixed(1);
}

export function aureliaChecks() {
  const clears = [];
  for (const wings of [false, true]) for (const mode of ["single", "recovery", "pursuit"]) {
    const g = atDoor(wings);
    assert.equal(g.player.soul, 0); assert.equal(g.player.wornCount, Number(wings)); assert.equal(g.player.weapon, 0);
    clears.push({ wings, ...clearAurelia(g, mode) });
  }
  const pace = learnedPace();
  avoidance(); nativeReply(); nativeShapes(); cueSchedule(); staggerWindow();
  return { clears, pace, seals: sealChecks(), standing: standingSweep(), windows: moveWindows(), claims: claims(), thresholds: thresholds(),
    roof: roofAndWings(), mashing: mashing(), retryTicks: retry() };
}

// Optional review trace, one JSON record per simulation tick with the actual inputs and boxes.
// node v2/tools/aurelia-routes.mjs --trace pursuit --wings
if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const index = process.argv.indexOf("--trace");
  if (index < 0) console.log(JSON.stringify(aureliaChecks(), null, 2));
  else {
    const mode = process.argv[index + 1] ?? "recovery";
    assert(["single", "recovery", "pursuit"].includes(mode));
    const result = clearAurelia(atDoor(process.argv.includes("--wings")), mode, row => console.log(JSON.stringify(row)));
    console.log(JSON.stringify(result));
  }
}
