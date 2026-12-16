// Milestone 4.6f proof, run by the verifier: the Vault of Gilded Sorrow's recorded sounds. Each Vault
// room has a bed and its file ships; Midas-Vane's theme waits for its file, loops from his reveal and
// stops when he falls; and in whole fights his seal, reveal and fall come once each and in order, and
// every blow comes after its tell's sound. (Each recorded cue's fallback and level are checked for
// every entry of RECORDED by cue-routes.mjs.)
import assert from "node:assert/strict";
import { existsSync } from "node:fs";
import { BEDS, CathedralAudio, MUSIC_BOSS, RECORDED, SAMPLES } from "../src/engine/audio.js";
import { buildRoom, ROOM_IDS } from "../src/game/rooms.js";
import { arena, midasBot } from "./midas-routes.mjs";

const ships = name => SAMPLES.includes(name) && existsSync(new URL(`../assets/audio/${name}.ogg`, import.meta.url));

// The recordings this step added: Midas-Vane's blows, burst, stagger, fall, coin and seal, the
// Bailiff's flail and shield, and the Scarab's roll.
export const VAULT_RECORDED = ["midas-slam", "midas-weigh", "midas-stamp", "midas-collect", "midas-dividend", "midas-burst",
  "midas-stagger", "midas-defeat", "midas-coin", "midas-seal", "bailiff-slam", "shield", "scarab-roll"];
// Each blow and the tell that must sound before it.
const TOLD = { slam: "slam-tell", weigh: "weigh-tell", stamp: "audit-tell", collect: "collect-tell", dividend: "dividend-tell", tally: "tally-tell" };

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

export function vaultCueChecks() {
  // Beds: every room of the Vault has one, and its file ships.
  const wing = ROOM_IDS.filter(id => buildRoom(id).wing === 4);
  assert(wing.length >= 6, "The Vault's rooms are found");
  for (const id of wing) assert(BEDS[id] && ships(BEDS[id].name), `${id} has an ambience bed`);

  // The recordings are listed, shipped and in RECORDED.
  for (const cue of VAULT_RECORDED) assert(ships(cue) && RECORDED[cue], `${cue} is recorded and ships`);

  // His theme: nothing starts before its file decodes; once decoded it loops from the reveal and
  // stops when he falls.
  const theme = MUSIC_BOSS.midas;
  assert(theme && ships(theme.name), "His theme ships");
  {
    const s = standIn();
    s.audio.setScene("boss:midas");
    assert(!s.audio.bossTrack && s.loops.size === 0, "Before his theme decodes, nothing starts");
    const d = standIn();
    d.audio.samples[theme.name] = { duration: 86 };
    d.audio.setScene("boss:midas");
    assert(d.audio.bossTrack?.source.loop && d.loops.size === 1, "Once decoded, his theme loops");
    d.audio.setScene(null);
    assert(!d.audio.bossTrack && d.loops.size === 0, "His theme stops when he falls");
  }

  // Whole fights, the bot's two styles, their cues in order.
  const fights = [fight({}), fight({ late: true })], all = fights.flat();
  const heard = new Set(all.map(l => l.name));
  for (const move of ["slam", "weigh", "stamp", "collect", "dividend"]) assert(heard.has(`midas-${move}`), `His ${move} sounds in some fight`);
  for (const cue of ["midas-burst", "midas-coin"]) assert(heard.has(cue), `${cue} sounds in some fight`);
  let leads = {};
  for (const log of fights) leads = { ...leads, ...schedule(log, leads) };
  // Replayed into audio with every file decoded, no loop is left playing but his theme's.
  const s = standIn();
  for (const name of SAMPLES) s.audio.samples[name] = { duration: 1 };
  for (const log of fights) for (const l of log) s.audio.play(l.name, {});
  assert.equal(s.loops.size, 0, "No recorded cue is left looping after the fight");
  return { beds: wing.length, fights: fights.length, cues: all.length, leads };
}

function fight({ late = false }) {
  const { game, boss } = arena(), log = [], cue = game.cue;
  game.cue = (name, detail) => { log.push({ name, tick: game.tick }); return cue(name, detail); };
  const bot = midasBot(game, late ? { strike: true, canCut: sim => sim.boss.timer >= 10 } : { strike: true });
  for (let i = 0; i < 20000 && boss.state !== "defeated"; i++) game.step(boss.state === "dormant" ? { move: 1 } : bot());
  assert.equal(boss.state, "defeated", `He falls in the ${late ? "late" : "quick"} fight`);
  for (let i = 0; i < 30; i++) game.step({ move: 0 });
  return log;
}

function schedule(log, leads) {
  const at = name => log.filter(l => l.name === name).map(l => l.tick);
  assert(at("midas-seal").length === 1 && at("boss-start").length === 1 && at("midas-defeat").length === 1, "The seal, the reveal and the fall sound once each");
  assert(at("midas-seal")[0] <= at("boss-start")[0] && at("boss-start")[0] < at("midas-defeat")[0], "Seal, then reveal, then fall");
  for (const [move, tell] of Object.entries(TOLD)) {
    const blows = at(`midas-${move}`), tells = at(`midas-${tell}`);
    let last = -Infinity;
    for (const t of blows) {
      // A repeated Audit is told on the very tick of the stamp before it, so that tick counts;
      // the stamp's own tick may tell the next one, so it does not.
      const told = tells.filter(x => x >= last && x < t);
      assert(told.length, `Every ${move} is preceded by its tell's sound`);
      leads[move] = Math.min(leads[move] ?? Infinity, t - told.at(-1));
      last = t;
    }
  }
  return leads;
}
