// Milestone 5.11 proof, run by the verifier: the finale's recorded sounds and music, by the Maw's method
// (maw-cue-routes.mjs). Every room past the Door has a bed that ships. Both themes open once and then repeat only their
// loop, lift where the fights turn, and go quiet for the pages and for the last cut. The endings' music plays once.
// Whole fights, the tearing-out, the Ascent and both endings are listened to: every recorded cue is heard in play, and
// every blow comes after its tell's sound. (Each cue's fallback, file and level are checked by cue-routes.mjs.)
import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import { BEDS, CathedralAudio, MUSIC_BOSS, MUSIC_ENDING, RECORDED, SAMPLES } from "../src/engine/audio.js";
import { SEALING, endingScene } from "../src/game/ending.js";
import { RING_FALL } from "../src/game/ending-road.js";
import { nehushtarTheme } from "../src/game/nehushtar.js";
import { Practice } from "../src/game/practice.js";
import { V, vesperaFree, vesperaTheme } from "../src/game/vespera.js";
import { ascentRoute } from "./ascent-routes.mjs";
import { heightsBot } from "./nehushtar-heights-routes.mjs";
import { nehushtarBot, nehushtarOf } from "./nehushtar-routes.mjs";
import { atSealing } from "./ending-routes.mjs";
import { atRing, freedHall } from "./oath-routes.mjs";
import { arena, vesperaBot } from "./vespera-routes.mjs";

const ships = name => SAMPLES.includes(name) && existsSync(new URL(`../assets/audio/${name}.ogg`, import.meta.url));
const ROOMS = { "door-passage": "bed-beyond", "gate-hall": "bed-beyond", ascent: "bed-sky", "last-stage": "bed-sky", "last-climb": "bed-sky", outside: "bed-rain" };
export const FINALE_RECORDED = Object.keys(RECORDED).filter(c => /^(vespera|nehushtar)-|^(relic-home|stone-form|armor-heavy|ring-break|gate-shut)$/.test(c));
const TOLD = { "vespera-lance": ["vespera-lance-tell"], "vespera-bar": ["vespera-bar-tell"], "vespera-burn": ["vespera-burn-tell"], "vespera-haul": ["vespera-tight"],
  "nehushtar-ray": ["nehushtar-ray-tell"], "nehushtar-teeth": ["nehushtar-table-tell"], "nehushtar-coin": ["nehushtar-tithe-tell"] };

function standIn() {
  const param = () => ({ value: 0, setValueAtTime() {}, linearRampToValueAtTime() {}, exponentialRampToValueAtTime() {}, cancelScheduledValues() {}, setTargetAtTime() {} });
  const live = new Map(), all = [];
  const node = extra => { const n = { connect: x => x, disconnect() {}, start() { all.push(n); live.set(n, n.loop ? Infinity : context.currentTime + (n.buffer?.duration ?? 0)); }, stop(t = 0) { if (live.has(n)) live.set(n, Math.min(live.get(n), t)); }, ...extra }; return n; };
  const context = { currentTime: 0, state: "running", sampleRate: 48000, createGain: () => node({ gain: param() }), createOscillator: () => node({ frequency: param(), detune: param(), type: "" }),
    createBufferSource: () => node({ playbackRate: param(), buffer: null, loop: false }), createBiquadFilter: () => node({ frequency: param(), Q: param(), type: "" }) };
  const audio = new CathedralAudio();
  Object.assign(audio, { context, muted: false, combat: context.createGain(), ambience: context.createGain(), musicBus: context.createGain(), noise: {} });
  return { audio, all, playing: () => [...live.values()].filter(t => t > context.currentTime).length, after: s => { context.currentTime += s; } };
}
function hear(game, theme = () => null) {
  const log = [], cue = game.cue; log.parts = [];
  const on = (name, detail) => { log.push({ name, tick: game.tick }); return cue.call(game, name, detail); };
  game.cue = on; if (game.player.cue) game.player.cue = on;
  log.look = () => { const part = theme(); if (part !== log.parts.at(-1)?.part) log.parts.push({ part, tick: game.tick }); };
  return log;
}
const at = (log, name) => log.filter(l => l.name === name).map(l => l.tick);

function themes() {
  for (const id of ["vespera", "nehushtar"]) {
    const t = MUSIC_BOSS[id], s = standIn(), { audio } = s, name = () => audio.bossTrack?.name ?? null;
    for (const part of [t, t.lift]) assert(ships(part.name) && part.loop[0] > 0 && part.loop[1] - part.loop[0] >= 19, `${part.name} ships, and repeats a long enough stretch`);
    audio.setScene(`boss:${id}`); assert(!name() && !s.playing(), "Nothing starts before the file has decoded");
    audio.samples[t.name] = { duration: t.loop[1] }; audio.setScene(`boss:${id}`); audio.setScene(`boss:${id}`);
    assert(name() === t.name && s.playing() === 1, "Then it starts, once");
    const src = audio.bossTrack.source; assert(src.loop && src.loopStart === t.loop[0] && src.loopEnd === t.loop[1], "and repeats only its loop");
    audio.samples[t.lift.name] = { duration: t.lift.loop[1] }; audio.setScene(`boss:${id}:lift`); s.after(1);
    assert(name() === t.lift.name && s.playing() === 1 && audio.bossTrack.source.loopStart === t.lift.loop[0], "The lift takes over alone");
    audio.setScene(`boss:${id}:hush`); s.after(t.hush + 0.1); audio.setScene(`boss:${id}:hush`);
    assert(!name() && !s.playing(), "It falls silent, and stays so");
    audio.setScene(`boss:${id}`); audio.setScene(null); s.after(t.fadeOut + 0.1); assert(!s.playing(), "It stops when the fight does");
  }
  for (const [id, t] of Object.entries(MUSIC_ENDING)) {
    assert(ships(t.name)); const s = standIn(), { audio } = s; audio.samples[t.name] = { duration: 40 };
    audio.setScene(`ending:${id}`); s.after(41); audio.setScene(`ending:${id}`);
    assert(!s.playing() && s.all.filter(n => n.buffer === audio.samples[t.name]).length === 1, "An ending's music plays once and is not begun again");
    audio.setScene(null); audio.setScene(`ending:${id}`); assert.equal(s.playing(), 1); audio.setScene("title"); s.after(t.fadeOut + 0.1); assert.equal(s.playing(), 0, "It fades for the title");
  }
}

function herFight(freed) {
  const { game, boss: a } = arena({ signed: freed }), log = hear(game, () => vesperaTheme(a)), bot = vesperaBot(game, { leash: "always" });
  let i = 0; for (; i < 16000 && a.alive && a.state !== "held" && a.state !== "defeated"; i++) { game.step(bot()); log.look(); }
  if (freed) { assert.equal(a.state, "held"); vesperaFree(a, game); log.look(); for (let k = 0; k < V.free.ticks + 5; k++) { game.step({ move: 0 }); if (a.revealed) log.look(); } assert(a.state === "freed" && !a.revealed, "Freed, her theme has no scene to play in"); }
  else assert(!a.alive || a.state === "defeated", `She falls (${a.state})`);
  const lift = log.parts.find(p => p.part === ":lift"), beat = at(log, "vespera-beat")[0];
  assert.equal(lift.tick - beat, V.beat.rise, "It lifts as she is lifted");
  assert.deepEqual(log.parts.map(p => p.part), freed ? ["", ":lift", ":hush"] : ["", ":lift"], "Its parts, in order");
  return log;
}
function hisFight() {
  const low = new Practice(() => {}, "last-stage"), a = nehushtarOf(low), one = hear(low, () => nehushtarTheme(a)), bot = nehushtarBot(low);
  for (let i = 0; i < 14000 && !(a.state === "broken" && a.timer > 70); i++) { low.step(bot()); one.look(); }
  assert.deepEqual(one.parts.map(p => p.part), ["", ":lift"]); assert.equal(one.parts[1].tick, at(one, "nehushtar-hands")[0], "It lifts as the seven take hold of him");
  const high = new Practice(() => {}, "last-climb"), b = nehushtarOf(high), two = hear(high, () => nehushtarTheme(b)), up = heightsBot(high); b.seed = 1;
  for (let i = 0; i < 16000 && b.state !== "let"; i++) { high.step(up(i)); two.look(); }
  for (let i = 0; i < 90; i++) { high.step({ move: 0 }); two.look(); }
  assert.deepEqual(two.parts.map(p => p.part), [":lift", ":hush"]); assert(b.revealed, "The theme has a scene to play in from the first tick on the stones");
  assert(at(two, "nehushtar-last")[0] > two.parts[1].tick, "The last cut is made in quiet");
  return [one, two];
}
// Her second phase, only avoided and never pulled back: the chain burns.
function burning() {
  const { game, boss } = arena({ phase: 2 }), log = hear(game), bot = vesperaBot(game, { strike: false, leash: "never" });
  for (let i = 0; i < 3000 && !at(log, "vespera-burn").length; i++) game.step(bot());
  assert(boss.alive); return log;
}
// Scenes nobody steers: the tearing-out, both endings.
function scenes() {
  const tear = freedHall(), t = hear(tear);
  for (let i = 0; i < 2400 && tear.room.id === "gate-hall"; i++) tear.step({ move: tear.tearing ? 0 : 1 });
  assert.equal(tear.room.id, "ascent", "The floor lets it fall to the Ascent");
  return t;
}
function endings() {
  const { g: A, choose } = atSealing(), la = hear(A); choose(); for (let i = 0; i <= SEALING.ticks - 5; i++) { assert.equal(endingScene(A.ending), "ending:A"); A.step({ move: 0 }); }
  assert.equal(at(la, "gate-shut").length, 1); assert.equal(at(la, "nehushtar-sin").length, 7);
  let lb; const B = atRing(g => { lb = hear(g); }); assert.equal(endingScene(B.ending), null, "The Ring falls without music");
  for (let i = 0; i < RING_FALL.ticks + 30; i++) B.step({ move: 0 });
  assert.equal(endingScene(B.ending), "ending:B", "It begins outside"); assert.equal(at(lb, "ring-break").length, 1); assert.equal(at(lb, "nehushtar-sin").length, 7);
  assert.equal(at(lb, "ring-break")[0] - at(lb, "ring-crack")[0], RING_FALL.shatter - RING_FALL.crack);
  return [la, lb];
}

export function finaleCueChecks() {
  for (const [id, bed] of Object.entries(ROOMS)) assert(BEDS[id]?.name === bed && ships(bed), `${id} has its bed`);
  assert.equal(FINALE_RECORDED.length, 35); for (const c of FINALE_RECORDED) assert(ships(c), `${c} ships`);
  for (const c of ["nehushtar-gather", "nehushtar-sin", "vespera-note"]) assert(!RECORDED[c], `${c} stays procedural`);
  const main = readFileSync(new URL("../src/main.js", import.meta.url), "utf8"); for (const f of ["vesperaTheme(keeper)", "nehushtarTheme(keeper)", "endingScene(game.ending)"]) assert(main.includes(f), `The game asks for ${f}`);
  themes();
  const fallen = herFight(false), freed = herFight(true), [one, two] = hisFight(), climb = new Practice(() => {}, "ascent"), up = hear(climb);
  ascentRoute(climb);
  assert.equal(at(up, "relic-home").length, 7, "Each Relic is heard coming home, once"); assert(!at(up, "kindle").length || at(up, "kindle").length === 1);
  const formed = at(up, "stone-form"); assert(formed.length > 10 && formed.every((t, i) => !i || t - formed[i - 1] >= 12), `Stones are heard one at a time (${formed.length})`);
  const hit = new Practice(() => {}, "last-stage"), h = hear(hit); hit.player.hurt(8, hit.player.x - 20, false, 2);
  const logs = [fallen, freed, burning(), one, two, up, h, scenes(), ...endings()], heard = new Set(logs.flat().map(l => l.name));
  assert.deepEqual(FINALE_RECORDED.filter(c => !heard.has(c)), [], "Every recorded cue is heard in play");
  const leads = {};
  for (const log of logs) for (const [blow, tells] of Object.entries(TOLD)) for (const tick of at(log, blow)) {
    const told = log.filter(l => tells.includes(l.name) && l.tick < tick).at(-1); assert(told, `${blow} is told`);
    leads[blow] = Math.min(leads[blow] ?? Infinity, tick - told.tick);
  }
  const s = standIn(); for (const name of SAMPLES) s.audio.samples[name] = { duration: 1 };
  for (const l of logs.flat()) s.audio.play(l.name, {}); s.after(2); assert.equal(s.playing(), 0, "Nothing is left sounding");
  return { recorded: FINALE_RECORDED.length, cues: logs.flat().length, stones: formed.length, leads };
}
