// Milestone 4.7f proof, run by the verifier: the Clockwork Cloister's recorded sounds. Each Cloister
// room has a bed and its file ships; Obediah's theme waits for its file, loops from his reveal and
// stops when he falls. In whole fights, his seal, reveal and fall come once each and in order; every
// blow comes after its tell's sound; and each counterweight lands after its drop. The Custodian's
// swing comes after its tell, and its landing after the swing. (Each recorded cue's fallback and level
// are checked for every entry of RECORDED by cue-routes.mjs.)
import assert from "node:assert/strict";
import { existsSync } from "node:fs";
import { BEDS, CathedralAudio, MUSIC_BOSS, RECORDED, SAMPLES } from "../src/engine/audio.js";
import { Practice } from "../src/game/practice.js";
import { buildRoom, ROOM_IDS } from "../src/game/rooms.js";
import { arena, obediahBot } from "./obediah-routes.mjs";

const ships = name => SAMPLES.includes(name) && existsSync(new URL(`../assets/audio/${name}.ogg`, import.meta.url));

// The recordings this step added. His tick and tock, his tells, the counterweight's warning and the
// Custodian's tell and rewind stay procedural, so the clock and the tells keep their exact timing.
export const CLOISTER_RECORDED = ["obediah-sweep", "obediah-weight", "obediah-weight-land", "obediah-hand", "obediah-stopped",
  "obediah-lower", "obediah-stagger", "obediah-sleep", "obediah-wake", "obediah-defeat", "obediah-seal", "custodian-swing", "custodian-land"];
// Each blow and the tell that must sound before it.
const TOLD = { sweep: "sweep-tell", weight: "weight-tell", hand: "hand-tell", stopped: "stopped-tell" };

// A stand-in context: enough of Web Audio for the theme to start and stop, counting loops still playing.
function standIn() {
  const param = () => ({ value: 0, setValueAtTime() {}, linearRampToValueAtTime() {}, exponentialRampToValueAtTime() {}, cancelScheduledValues() {}, setTargetAtTime() {} });
  const loops = new Set();
  const node = extra => ({ connect: x => x, disconnect() {}, start() { if (this.loop) loops.add(this); }, stop() { loops.delete(this); }, ...extra });
  const context = { currentTime: 0, state: "running", sampleRate: 48000,
    createGain: () => node({ gain: param() }), createOscillator: () => node({ frequency: param(), detune: param(), type: "" }),
    createBufferSource: () => node({ playbackRate: param(), buffer: null, loop: false }), createBiquadFilter: () => node({ frequency: param(), Q: param(), type: "" }) };
  const audio = new CathedralAudio();
  Object.assign(audio, { context, muted: false, combat: context.createGain(), musicBus: context.createGain(), noise: {} });
  return { audio, loops };
}

export function cloisterCueChecks() {
  // Beds: every room of the Cloister has one, and its file ships.
  const wing = ROOM_IDS.filter(id => buildRoom(id).wing === 3);
  assert(wing.length >= 6, "The Cloister's rooms are found");
  for (const id of wing) assert(BEDS[id] && ships(BEDS[id].name), `${id} has an ambience bed`);

  // The recordings are listed, shipped and in RECORDED; the tick, tock and tells are not recorded.
  for (const cue of CLOISTER_RECORDED) assert(ships(cue) && RECORDED[cue], `${cue} is recorded and ships`);
  for (const cue of ["obediah-tick", "obediah-tock", "obediah-weight-warn", "custodian-tell", "custodian-rewind", ...Object.values(TOLD).map(t => `obediah-${t}`)])
    assert(!RECORDED[cue], `${cue} stays procedural`);

  // His theme: nothing starts before its file decodes; once decoded it loops from the reveal and
  // stops when he falls.
  const theme = MUSIC_BOSS.obediah;
  assert(theme && ships(theme.name), "His theme ships");
  {
    const s = standIn();
    s.audio.setScene("boss:obediah");
    assert(!s.audio.bossTrack && s.loops.size === 0, "Before his theme decodes, nothing starts");
    const d = standIn();
    d.audio.samples[theme.name] = { duration: 78 };
    d.audio.setScene("boss:obediah");
    assert(d.audio.bossTrack?.source.loop && d.loops.size === 1, "Once decoded, his theme loops");
    d.audio.setScene(null);
    assert(!d.audio.bossTrack && d.loops.size === 0, "His theme stops when he falls");
  }

  // Whole fights, the bot's two styles, their cues in order.
  // A striking bot wins before he reaches for the counterweight, so a bot that only avoids him, in
  // each phase, hears the rest of his moves.
  const fights = [fight({}), fight({ late: true })], dodges = [dodge(1), dodge(2)], all = [...fights, ...dodges].flat();
  const heard = new Set(all.map(l => l.name));
  for (const cue of CLOISTER_RECORDED.filter(c => c.startsWith("obediah-"))) assert(heard.has(cue), `${cue} sounds in some fight`);
  let leads = {};
  for (const log of fights) leads = { ...leads, ...schedule(log, leads) };
  for (const log of dodges) leads = { ...leads, ...told(log, leads) };

  // The Custodian: tell, swing, landing, in that order, every swing.
  const custodian = custodianLog();
  // Replayed into audio with every file decoded, no loop is left playing but his theme's.
  const s = standIn();
  for (const name of SAMPLES) s.audio.samples[name] = { duration: 1 };
  for (const l of [...all, ...custodian]) s.audio.play(l.name, {});
  assert.equal(s.loops.size, 0, "No recorded cue is left looping after the fight");
  return { beds: wing.length, fights: fights.length, cues: all.length, leads, swings: custodian.filter(l => l.name === "custodian-swing").length };
}

function fight({ late = false }) {
  const { game, boss } = arena(), log = [], cue = game.cue;
  game.cue = (name, detail) => { log.push({ name, tick: game.tick }); return cue(name, detail); };
  const bot = obediahBot(game, late ? { strike: true, canCut: sim => sim.boss.timer >= 10 } : { strike: true });
  for (let i = 0; i < 20000 && boss.state !== "defeated"; i++) game.step(boss.state === "dormant" ? { move: 1 } : bot());
  assert.equal(boss.state, "defeated", `He falls in the ${late ? "late" : "quick"} fight`);
  for (let i = 0; i < 30; i++) game.step({ move: 0 });
  return log;
}

function schedule(log, leads) {
  const at = name => log.filter(l => l.name === name).map(l => l.tick);
  assert(at("obediah-seal").length === 1 && at("boss-start").length === 1 && at("obediah-defeat").length === 1, "The seal, the reveal and the fall sound once each");
  assert(at("obediah-seal")[0] <= at("boss-start")[0] && at("boss-start")[0] < at("obediah-defeat")[0], "Seal, then reveal, then fall");
  assert.equal(at("obediah-lower").length, 1, "The pendulum lowers once");
  return told(log, leads);
}

function told(log, leads) {
  const at = name => log.filter(l => l.name === name).map(l => l.tick);
  for (const [move, tell] of Object.entries(TOLD)) {
    const blows = at(`obediah-${move}`), tells = at(`obediah-${tell}`);
    let last = -Infinity;
    for (const t of blows) {
      const told = tells.filter(x => x >= last && x < t);
      assert(told.length, `Every ${move} is preceded by its tell's sound`);
      leads[move] = Math.min(leads[move] ?? Infinity, t - told.at(-1));
      last = t;
    }
  }
  // Each counterweight that lands was dropped first.
  const drops = at("obediah-weight");
  for (const t of at("obediah-weight-land")) assert(drops.some(d => d < t), "The counterweight lands after it drops");
  return leads;
}

function dodge(phase) {
  const { game, boss } = arena({ phase }), log = [], cue = game.cue;
  game.cue = (name, detail) => { log.push({ name, tick: game.tick }); return cue(name, detail); };
  const bot = obediahBot(game, { strike: false });
  for (let i = 0; i < 3600; i++) game.step(boss.state === "dormant" ? { move: 1 } : bot());
  return log;
}

function custodianLog() {
  const h = new Practice(() => {}, "sundial-court"), log = [], cue = h.cue;
  h.cue = (name, detail) => { log.push({ name, tick: h.tick }); return cue(name, detail); };
  const c = h.room.actors.find(a => a.kind === "custodian");
  h.player.place(c.x - 60, 288);
  for (let i = 0; i < 900; i++) { h.player.hp = 3; h.step({ move: 0 }); }
  const at = name => log.filter(l => l.name === name).map(l => l.tick);
  const tells = at("custodian-tell"), swings = at("custodian-swing"), lands = at("custodian-land");
  assert(swings.length >= 2, "The Custodian swings more than once");
  for (const t of swings) assert(tells.some(x => x < t), "Every Custodian swing comes after its tell");
  for (const t of lands) assert(swings.some(x => x < t), "Its weight lands after the swing");
  return log;
}
