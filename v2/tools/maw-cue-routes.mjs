// Milestone 4.10f proof, run by the verifier: the Osseous Maw's recorded sounds, by the Sanctum's method
// (sanctum-cue-routes.mjs). Each Maw room has a bed and its file ships. Vorag's theme loops from his reveal,
// lifts on the beat that lets the tide in, is silent with the room's bed through every Great Draught and
// begins its lift again after it, and stops when he falls. In whole fights, the seal, the reveal, the tide and
// the fall come once each and in order, and every blow comes after its tell's sound. The cistern is heard
// running out once, on the pull; the Greatsword has its own swing, its groove is heard filling on the ninth
// blow, and its draught on the tick the Ward comes back. (Each recorded cue's fallback and level are checked
// for every entry of RECORDED by cue-routes.mjs.)
import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import { AMBIENCE, BEDS, CathedralAudio, MUSIC_BOSS, RECORDED, SAMPLES } from "../src/engine/audio.js";
import { FULL_GROOVE, WEAPONS } from "../src/game/armory.js";
import { Practice } from "../src/game/practice.js";
import { buildRoom, ROOM_IDS } from "../src/game/rooms.js";
import { V, voragStart, voragTheme } from "../src/game/vorag.js";
import { arena, staged, voragBot } from "./vorag-routes.mjs";

const ships = name => SAMPLES.includes(name) && existsSync(new URL(`../assets/audio/${name}.ogg`, import.meta.url));

export const MAW_RECORDED = ["vorag-bite", "vorag-lash", "vorag-retch", "vorag-breach", "vorag-fall", "vorag-draught", "vorag-swallow",
  "vorag-stagger", "vorag-tide", "vorag-defeat", "vorag-seal", "crawler-snap", "leech-lunge", "cistern-drain", "greatsword", "lamprey-drink"];
const PROCEDURAL = ["vorag-bite-tell", "vorag-lash-tell", "vorag-retch-tell", "vorag-rising-tell", "vorag-draught-tell", "vorag-tide-tell", "vorag-beat",
  "vorag-throw", "vorag-slide", "vorag-spit", "vorag-full", "vorag-spill", "vorag-land", "vorag-rise", "crawler-tell", "leech-tell", "groove-full"];
const TOLD = { "vorag-bite": ["vorag-bite-tell"], "vorag-lash": ["vorag-lash-tell"], "vorag-retch": ["vorag-retch-tell"], "vorag-breach": ["vorag-rising-tell"],
  "vorag-draught": ["vorag-draught-tell"], "vorag-swallow": ["vorag-draught-tell"], "vorag-tide": ["vorag-tide-tell"] };

// A stand-in context that counts the loops still playing at its own clock, and keeps the last level asked of a gain.
function standIn() {
  const param = () => ({ value: 0, target: null, setValueAtTime() {}, linearRampToValueAtTime() {}, exponentialRampToValueAtTime() {}, cancelScheduledValues() {}, setTargetAtTime(v, at, k) { this.target = v; this.over = k; } });
  const loops = new Map();
  const node = extra => ({ connect: x => x, disconnect() {}, start() { if (this.loop) loops.set(this, Infinity); }, stop(t = 0) { if (loops.has(this)) loops.set(this, t); }, ...extra });
  const context = { currentTime: 0, state: "running", sampleRate: 48000,
    createGain: () => node({ gain: param() }), createOscillator: () => node({ frequency: param(), detune: param(), type: "" }),
    createBufferSource: () => node({ playbackRate: param(), buffer: null, loop: false }), createBiquadFilter: () => node({ frequency: param(), Q: param(), type: "" }) };
  const audio = new CathedralAudio();
  Object.assign(audio, { context, muted: false, combat: context.createGain(), ambience: context.createGain(), musicBus: context.createGain(), noise: {} });
  return { audio, playing: () => [...loops.values()].filter(t => t > context.currentTime).length, after: s => { context.currentTime += s; } };
}

export function mawCueChecks() {
  const wing = ROOM_IDS.filter(id => buildRoom(id).wing === 2);
  assert.equal(wing.length, 6, "The Maw's six rooms are found");
  for (const id of wing) assert(BEDS[id]?.name === "bed-maw" && ships("bed-maw"), `${id} has the Maw's bed`);
  for (const cue of MAW_RECORDED) assert(ships(cue) && RECORDED[cue], `${cue} is recorded and ships`);
  for (const cue of PROCEDURAL) assert(!RECORDED[cue], `${cue} stays procedural`);
  assert(/voragTheme\(keeper\)/.test(readFileSync(new URL("../src/main.js", import.meta.url), "utf8")), "The game asks him for his theme's part");
  themeChecks();

  const fight = listen({ strike: true }), logs = [fight, listen({ phase: 1 }), listen({ phase: 2 }), swallowed()], all = logs.flat();
  const heard = new Set(all.map(l => l.name));
  for (const cue of MAW_RECORDED.filter(c => c.startsWith("vorag-"))) assert(heard.has(cue), `${cue} sounds in some fight`);
  const at = name => fight.filter(l => l.name === name).map(l => l.tick);
  for (const name of ["vorag-seal", "boss-start", "vorag-tide", "vorag-defeat"]) assert.equal(at(name).length, 1, `${name} sounds once in a whole fight`);
  assert(at("vorag-seal")[0] < at("boss-start")[0] && at("boss-start")[0] < at("vorag-tide")[0] && at("vorag-tide")[0] < at("vorag-defeat")[0], "Seal, reveal, tide, fall");
  assert.equal(fight.parts.find(p => p.part === ":lift").tick, at("vorag-tide")[0], "The theme lifts on the tick the tide comes in");
  // The music goes out as he opens his mouth for the Draught, stays out for the whole breath, and comes back lifted.
  let draughts = 0;
  for (const log of logs) {
    const dark = log.parts.filter(p => p.part === ":hush"), out = log.filter(l => l.name === "vorag-draught-tell").map(l => l.tick);
    assert.deepEqual(dark.map(p => p.tick), out, "Every Draught silences the hall on its tell's first tick, and nothing else does");
    for (const p of dark) {
      const next = log.parts[log.parts.indexOf(p) + 1];
      if (!next) continue;                                     // he fell, or the run ended, inside it
      assert.equal(next.part, ":lift", "After a Draught the lift returns");
      const breath = log.find(l => l.name === "vorag-draught" && l.tick > p.tick && l.tick < next.tick);
      if (breath) { assert(breath.tick - p.tick >= V.draught.tell, "It is silent before the breath begins"); draughts++; }
    }
  }
  assert(draughts >= 2, `His theme goes silent and returns (${draughts})`);
  assert(MUSIC_BOSS.vorag.hush * 60 < V.draught.tell, "It has faded before he breathes in");

  // In phase two a second Lash follows the first by its fixed wait, and belongs to the same tell.
  const leads = {}, apart = V.lash.active + V.lash.again;
  let second = 0;
  for (const log of logs) {
    let first = -Infinity;
    told(log.filter(l => { if (l.name !== "vorag-lash") return true; if (l.tick - first === apart) { second++; return false; } first = l.tick; return true; }), TOLD, leads);
  }
  assert(second > 0, "The second Lash sounds");

  const crawler = watch("rib-walk", "rib-crawler", g => { g.player.place(g.foe.x - 60, 296); g.player.b.facing = 1; }, g => ({ move: Math.abs(g.foe.x - g.player.x) > 30 ? Math.sign(g.foe.x - g.player.x) : 0 }));
  told(crawler, { "crawler-snap": ["crawler-tell"] }, leads);
  // The Leech shows itself only once the cistern has run out; the Vessel stands in its channel.
  const leech = watch("cistern-steps-foot", "cistern-leech", g => g.player.place(560, 320), () => ({ move: 0 }), ["cistern"]);
  told(leech, { "leech-lunge": ["leech-tell"] }, leads);
  const snaps = crawler.filter(l => l.name === "crawler-snap").length, lunges = leech.filter(l => l.name === "leech-lunge").length;
  assert(snaps >= 2 && lunges >= 2, `The Crawler and the Leech each strike more than once (${snaps}, ${lunges})`);

  const drain = cistern(), sword = greatsword();

  // Replayed with every file decoded, no cue is left looping.
  const s = standIn();
  for (const name of SAMPLES) s.audio.samples[name] = { duration: 1 };
  for (const l of [...all, ...crawler, ...leech, ...drain.log, ...sword.log]) s.audio.play(l.name, {});
  assert.equal(s.playing(), 0, "No recorded cue is left looping");
  return { beds: wing.length, cues: all.length, draughts, leads, snaps, lunges, drained: drain.ticks, groove: sword.blows, ward: sword.ward };
}

function themeChecks() {
  const theme = MUSIC_BOSS.vorag, lift = theme.lift;
  assert(ships(theme.name) && ships(lift.name), "Both parts of his theme ship");
  const s = standIn(), { audio } = s, name = () => audio.bossTrack?.name ?? null, bed = () => audio.ambience.gain.target;
  audio.setScene("boss:vorag"); audio.setScene("boss:vorag:hush");
  assert(!name() && !s.playing(), "Before his theme decodes, nothing starts");
  assert.equal(bed(), 0, "but the room's bed goes silent for the Draught even so");
  audio.setScene("boss:vorag");
  assert.equal(bed(), AMBIENCE, "and comes back after it");
  audio.samples[theme.name] = { duration: 44 };
  audio.setScene("boss:vorag");
  assert(name() === theme.name && s.playing() === 1, "Once decoded, the first part loops");
  audio.setScene("boss:vorag:lift");
  assert(name() === theme.name && s.playing() === 1, "Until the lift decodes, the first part plays on");
  audio.samples[lift.name] = { duration: 15 };
  audio.setScene("boss:vorag:lift");
  s.after(lift.cross * 2 + 0.1);
  assert(name() === lift.name && audio.bossTrack.source.loop && s.playing() === 1, "The lift takes over, and loops alone");
  for (let i = 0; i < 3; i++) {
    audio.setScene("boss:vorag:hush"); audio.setScene("boss:vorag:hush");
    s.after(V.draught.tell / 60);
    assert(!name() && !s.playing() && bed() === 0, "When he breathes in, no music is playing and the bed is down");
    assert(audio.ambience.gain.over * 3 <= V.draught.tell / 60, "The bed is all but gone by then");
    audio.setScene("boss:vorag:hush");
    assert(!name() && !s.playing(), "and none starts while he does");
    audio.setScene("boss:vorag:lift"); audio.setScene("boss:vorag:lift");
    assert(name() === lift.name && s.playing() === 1 && bed() === AMBIENCE, "After it the lift begins again, once, and the bed is back");
  }
  // The Vessel dies, or leaves, in the middle of a breath: the bed is not left silent.
  audio.setScene("boss:vorag:hush"); audio.setScene(null);
  assert.equal(bed(), AMBIENCE, "The bed comes back when the fight ends inside a Draught");
  audio.setScene("boss:vorag:lift"); audio.setScene(null);
  s.after(theme.fadeOut + 0.1);
  assert(!name() && !s.playing(), "His theme stops when he falls");
  audio.setScene("boss:vorag:lift"); audio.setScene("boss:vorag");
  assert.equal(name(), theme.name, "A new fight begins with the first part");
  s.after(theme.fadeOut + 0.1);
  assert.equal(s.playing(), 1, "and the lift is gone");
  // No other Keeper's stillness touches the bed.
  audio.ambience.gain.target = null;
  audio.setScene("boss:ignis:hush"); audio.setScene("boss:ignis:lift"); audio.setScene(null);
  assert.equal(audio.ambience.gain.target, null, "Only his silence takes the bed");
}

const hear = game => {
  const log = [], cue = game.cue;
  const on = (name, detail) => { log.push({ name, tick: game.tick }); return cue.call(game, name, detail); };
  game.cue = on; if (game.player.cue) game.player.cue = on;
  return log;
};

function listen({ strike = false, phase = 1 }) {
  const { game, boss } = arena({ phase }), log = hear(game);
  log.parts = [];
  const bot = voragBot(game, { strike });
  for (let i = 0; i < (strike ? 16000 : 3600) && boss.state !== "defeated"; i++) {
    game.step(boss.state === "dormant" ? { move: 1 } : bot());
    if (!boss.revealed || !boss.alive) continue;
    const part = voragTheme(boss);
    if (log.parts.at(-1)?.part !== part) log.parts.push({ part, tick: game.tick });
  }
  if (strike) assert.equal(boss.state, "defeated", "He falls");
  return log;
}

// A Vessel that stands by the water through a Draught is taken by it.
function swallowed() {
  const { game, boss } = staged({ phase: 2, vx: 180 }), log = hear(game);
  log.parts = [];
  boss.thirstAt = 0; game.step({ move: 0 }); voragStart(boss, "draught", game);
  for (let i = 0; i < 400; i++) {
    const part = voragTheme(boss);
    if (log.parts.at(-1)?.part !== part) log.parts.push({ part, tick: game.tick });
    game.step({ move: 0 });
  }
  const at = name => log.filter(l => l.name === name).map(l => l.tick);
  assert(boss.swallowed === 1 && at("vorag-swallow").length === 1 && at("vorag-spit").length === 1, "It is swallowed and spat out, and each is heard once");
  assert.equal(log.parts.find(p => p.tick > at("vorag-swallow")[0]).tick, at("vorag-spit")[0], "The silence holds while it is in his mouth, and ends as he spits it out");
  return log;
}

// Every blow has its tell's sound since the last blow of its kind; the least ticks between them.
function told(log, table, leads) {
  for (const [blow, tells] of Object.entries(table)) {
    let last = -Infinity;
    for (const { tick } of log.filter(l => l.name === blow)) {
      const before = log.filter(l => tells.includes(l.name) && l.tick >= last && l.tick < tick);
      assert(before.length, `Every ${blow} is preceded by its tell's sound`);
      leads[blow] = Math.min(leads[blow] ?? Infinity, tick - before.at(-1).tick);
      last = tick;
    }
  }
}

function watch(room, kind, set, input, levers = []) {
  const game = new Practice(() => {}, "ring"); game.practiceLevers = new Set(levers); game.enter(room);
  const log = hear(game);
  game.foe = game.room.actors.find(a => a.kind === kind);
  assert(game.foe, `${room} has a ${kind}`);
  set(game);
  for (let i = 0; i < 1500; i++) { game.player.hp = 3; game.step(input(game, i)); }
  return log;
}
// The lever: heard once, on the pull, and not again for a second try or a second visit.
function cistern() {
  const g = new Practice(() => {}, "ring"); g.enter("cistern-steps-foot");
  const log = hear(g), l = g.room.lever;
  g.player.place(l.x - 4, l.feet);
  g.step({ move: 0 }); g.step({ move: 0, up: true });
  assert.deepEqual(log.filter(c => c.name === "cistern-drain").map(c => c.tick), [g.tick], "The cistern is heard on the tick of the pull");
  let ticks = 0; while (g.room.flood.age !== Infinity && ticks < 600) { g.step({ move: 0 }); ticks++; }
  assert(ticks < 600, "It runs out");
  g.step({ move: 0, up: true }); g.step({ move: 0 }); g.enter("cistern-steps-foot"); g.player.place(l.x - 4, l.feet); g.step({ move: 0 }); g.step({ move: 0, up: true }); g.step({ move: 0 });
  assert.equal(log.filter(c => c.name === "cistern-drain").length, 1, "Once pulled, it is never heard again");
  return { log, ticks };
}

// The Lamprey Greatsword: its own swing and no other weapon's; the groove on the ninth blow that lands; the
// draught on the tick the Ward comes back, and none for a bite that gives nothing.
function greatsword() {
  assert.equal(WEAPONS[3].cue, "greatsword");
  assert(WEAPONS.every((w, i) => i === 3 || w?.cue !== "greatsword"), "No other weapon swings with its sound");
  const g = new Practice(() => {}, "ring");
  g.travel({ to: "choir-landing", door: 1 });
  const p = g.player, foe = g.room.actors[0], log = hear(g);
  p.state.slots[0] = 3; p.active = 0; assert.equal(p.weapon, 3, "The Greatsword is in hand");
  p.place(foe.x - 30, foe.feet); p.b.facing = 1; p.fed = 0; foe.hp = foe.lastHp = 9000;
  const n = name => log.filter(l => l.name === name).length;
  const act = (command, ticks = 60) => { for (let i = 0; i < ticks; i++) { p.invul = 5; p.soul = 50; foe.b.x = p.x + 30 - foe.b.w / 2; foe.b.y = p.feet - foe.b.h; foe.b.vx = foe.b.vy = 0; const hp = p.hp; g.step({ move: 0, command: i ? undefined : command }); if (p.hp > hp) act.ward = g.tick; } };
  act(undefined, 2);
  for (let i = 1; i <= FULL_GROOVE + 1; i++) {
    act("attack");
    assert.equal(n("greatsword"), i, "Each swing sounds once"); assert.equal(n("blade"), 0, "and never as the Oathblade");
    assert.equal(n("groove-full"), i >= FULL_GROOVE ? 1 : 0, `The groove is heard filling on blow ${FULL_GROOVE} alone (${i})`);
  }
  p.hp = 1; act("technique");
  assert(p.hp === 2 && n("lamprey-drink") === 1, "The bite gives a Ward back, and is heard to");
  assert.equal(log.find(l => l.name === "lamprey-drink").tick, act.ward, "on the tick it comes");
  act("technique");
  assert(p.hp === 2 && n("lamprey-drink") === 1, "An empty bite gives nothing and says nothing");
  return { log, blows: FULL_GROOVE, ward: act.ward };
}
