import { SHAKE_FALL_START } from "./camera.js";
import { gainOf } from "./settings.js";

// Recorded effects and room beds, generated with ElevenLabs Sound Effects v3 through FAL at the
// owner's request (2026-12-05) and shipped by owner exception (assets/audio/README.md). Every cue
// keeps its procedural voice as the fallback until the files are decoded, or if they fail to load.
export const AUDIO_PATH = "./assets/audio/";
export const SAMPLES = ["swing-1", "swing-2", "anvil-1", "anvil-2", "door", "land-heavy", "quill-1", "quill-2", "music-title", "music-hub-organ", "music-hub-choir",
  "bed-narthex", "bed-walk", "bed-choir", "bed-undercroft", "bed-quarry", "bed-furnace", "music-malakor",
  // 3.9: the Wrath wing, the Keeper, the altar and the rewards (see RECORDED).
  "malakor-slam", "malakor-sweep", "malakor-charge", "malakor-wall", "malakor-roar", "malakor-hack", "malakor-stagger",
  "warden-tell", "warden-sweep", "impale", "chains", "lock-break", "boss-seal", "anvil-break", "claim", "saint", "kindle",
  // 4.5f: the Gilded Spire and Aurelia (see RECORDED; her Hymn's held note loops under its tell).
  "aurelia-wing-strike", "aurelia-dive-strike", "aurelia-reply-strike", "aurelia-descent-strike", "aurelia-phase", "aurelia-stagger",
  "aurelia-defeat", "aurelia-seal", "aurelia-hymn", "sentinel-sweep", "moth-ring", "bed-spire", "music-aurelia",
  // 4.6f: the Vault of Gilded Sorrow and Midas-Vane (see RECORDED).
  "midas-slam", "midas-weigh", "midas-stamp", "midas-collect", "midas-dividend", "midas-burst", "midas-stagger", "midas-defeat",
  "midas-coin", "midas-seal", "bailiff-slam", "shield", "scarab-roll", "bed-vault", "music-midas",
  // 4.7f: the Clockwork Cloister and Obediah (see RECORDED; his tick and tock and every tell stay procedural).
  "obediah-sweep", "obediah-weight", "obediah-weight-land", "obediah-hand", "obediah-stopped", "obediah-lower",
  "obediah-stagger", "obediah-sleep", "obediah-wake", "obediah-defeat", "obediah-seal", "custodian-swing", "custodian-land",
  "bed-cloister", "music-obediah",
  // 4.8f: the Mirror-Spire Gardens and Syrinx (see RECORDED; every tell, glint, ring and slip stays procedural).
  "syrinx-thrust", "syrinx-land", "syrinx-blades", "syrinx-split", "syrinx-break", "syrinx-glass", "syrinx-stagger",
  "syrinx-burst", "syrinx-defeat", "syrinx-seal", "sentry-thrust", "mirror-moth-sweep",
  "bed-gardens", "music-syrinx", "music-syrinx-lift",
  // 4.9f: the Ruby Sanctum and Ignis (see RECORDED; every tell, her call and her weeping stay procedural).
  "ignis-swing", "ignis-light", "ignis-hands", "ignis-cry", "ignis-bell", "ignis-hush", "ignis-stagger", "ignis-open",
  "ignis-defeat", "ignis-seal", "penitent-slam", "censer-swing",
  "bed-sanctum", "music-ignis", "music-ignis-lift",
  // 4.10f: the Osseous Maw, Vorag and the Lamprey Greatsword (see RECORDED; every tell and his small water sounds stay procedural).
  "vorag-bite", "vorag-lash", "vorag-retch", "vorag-breach", "vorag-fall", "vorag-draught", "vorag-swallow", "vorag-stagger",
  "vorag-tide", "vorag-defeat", "vorag-seal", "crawler-snap", "leech-lunge", "cistern-drain", "greatsword", "lamprey-drink",
  "bed-maw", "music-vorag", "music-vorag-lift",
  // 5.11: the finale (see RECORDED; every tell stays procedural).
  "relic-home", "stone-form", "armor-heavy", "ring-break", "gate-shut",
  "vespera-lance", "vespera-stick", "vespera-cut", "vespera-land", "vespera-bar", "vespera-burn", "vespera-tight", "vespera-haul",
  "vespera-thrown", "vespera-stagger", "vespera-snap", "vespera-defeat",
  "nehushtar-gather", "nehushtar-ray", "nehushtar-host", "nehushtar-brand", "nehushtar-wall", "nehushtar-veil", "nehushtar-coin", "nehushtar-teeth", "nehushtar-stagger", "nehushtar-beat",
  "nehushtar-last", "nehushtar-gate", "nehushtar-wings", "nehushtar-open", "nehushtar-floor", "nehushtar-break", "nehushtar-hands", "nehushtar-void", "nehushtar-let",
  "bed-beyond", "bed-sky", "bed-rain", "music-vespera", "music-vespera-lift", "music-nehushtar", "music-nehushtar-lift",
  "music-ending-a", "music-ending-b"];
// Each hub room's ambience bed and its level (the walks are recorded hotter: open wind and falls).
export const BEDS = {
  ring: { name: "bed-narthex", level: 0.9 },
  "west-walk": { name: "bed-walk", level: 0.2 },
  "east-walk": { name: "bed-walk", level: 0.2 },
  "choir-gallery": { name: "bed-choir", level: 0.9 },
  undercroft: { name: "bed-undercroft", level: 0.9 },
  // The Great Door hall (4.2) shares the Undercroft's deep water and stone, a little quieter.
  "door-hall": { name: "bed-undercroft", level: 0.75 },
  // Beyond the Door (5.11): deep still air, water falling far below, a hum behind the gate.
  "door-passage": { name: "bed-beyond", level: 0.8 },
  "gate-hall": { name: "bed-beyond", level: 0.6 },
  // The Ascent and his stages (5.11): wind over the clouds, thin falls pouring into nothing.
  ascent: { name: "bed-sky", level: 0.85 },
  "last-stage": { name: "bed-sky", level: 0.6 },
  "last-climb": { name: "bed-sky", level: 0.6 },
  // The Wrath wing (3.9): the furnace's roar where the fires are, the quarry's wind and stone between.
  "furnace-walk": { name: "bed-furnace", level: 0.75 },
  "slag-stairs": { name: "bed-quarry", level: 0.75 },
  "slag-stairs-foot": { name: "bed-quarry", level: 0.75 },
  "assayers-loft": { name: "bed-quarry", level: 0.75 },
  "offering-floor": { name: "bed-furnace", level: 0.75 },
  "cinder-anvil": { name: "bed-furnace", level: 0.6 },
  // The Gilded Spire (4.5f): wind through the belfry's louvres and a far bell; the choir's rooms keep the choir.
  "pilgrim-landing": { name: "bed-spire", level: 0.75 },
  "bell-shaft": { name: "bed-spire", level: 0.75 },
  "bell-shaft-head": { name: "bed-spire", level: 0.75 },
  "choir-landing": { name: "bed-choir", level: 0.75 },
  "choir-archive": { name: "bed-choir", level: 0.75 },
  "spire-trial": { name: "bed-spire", level: 0.6 },
  // The Vault of Gilded Sorrow (4.6f): a vast counting-house hush, far coins, a creaking beam, a drip.
  "counting-hall": { name: "bed-vault", level: 0.75 },
  "balance-bridge": { name: "bed-vault", level: 0.75 },
  "ledger-room": { name: "bed-vault", level: 0.75 },
  "hoard-descent": { name: "bed-vault", level: 0.75 },
  "hoard-descent-foot": { name: "bed-vault", level: 0.75 },
  "hoard-chamber": { name: "bed-vault", level: 0.6 },
  // The Clockwork Cloister (4.7f): a still cloister, clockwork ticking deep in the walls, a far bell.
  "sundial-court": { name: "bed-cloister", level: 0.75 },
  "counterweight-stair": { name: "bed-cloister", level: 0.75 },
  "counterweight-stair-head": { name: "bed-cloister", level: 0.75 },
  "sleeping-gallery": { name: "bed-cloister", level: 0.75 },
  "keepers-workshop": { name: "bed-cloister", level: 0.75 },
  "dormitory": { name: "bed-cloister", level: 0.6 },
  // The Mirror-Spire Gardens (4.8f): thin wind over glass, far falling water, a faint crystal ringing.
  "pale-terrace": { name: "bed-gardens", level: 0.75 },
  "reflecting-stair": { name: "bed-gardens", level: 0.75 },
  "reflecting-stair-head": { name: "bed-gardens", level: 0.75 },
  "mirror-court": { name: "bed-gardens", level: 0.75 },
  "silvered-corridor": { name: "bed-gardens", level: 0.75 },
  "behind-the-glass": { name: "bed-gardens", level: 0.75 },
  "shattered-hall": { name: "bed-gardens", level: 0.6 },
  // Outside, in the rain (5.10, its own bed since 5.11).
  outside: { name: "bed-rain", level: 1.0 },
  // The Ruby Sanctum (4.9f): hundreds of candles guttering, dripping wax, far falling water, a low hum in the stone.
  "votive-aisle": { name: "bed-sanctum", level: 0.75 },
  "candle-tiers": { name: "bed-sanctum", level: 0.75 },
  "candle-tiers-foot": { name: "bed-sanctum", level: 0.75 },
  "votive-niche": { name: "bed-sanctum", level: 0.75 },
  "pyre-altar": { name: "bed-sanctum", level: 0.75 },
  "heart-forge": { name: "bed-sanctum", level: 0.6 },
  // The Osseous Maw (4.10f): slow water in stone channels, far drips, hollow wind through the great ribs.
  "rib-walk": { name: "bed-maw", level: 0.75 },
  "cistern-steps": { name: "bed-maw", level: 0.75 },
  "cistern-steps-foot": { name: "bed-maw", level: 0.75 },
  "low-channel": { name: "bed-maw", level: 0.75 },
  "offering-table": { name: "bed-maw", level: 0.75 },
  "gullet-vault": { name: "bed-maw", level: 0.6 },
};
export const AMBIENCE = 0.7;      // the beds' bus
export const BED_FADE = 1.2;      // seconds to crossfade between rooms' beds
export const ANVIL_REACH = 520;   // px: beyond this Cassian's anvil is not heard
// Music (owner, 2026-12-06; ElevenLabs Music v2.5): the title theme loops over the prologue and
// the title screen. In the hub, music is an occasional guest under the ambience: one layer drifts
// in, plays through once, and the next waits a long while (seconds below).
export const MUSIC_TITLE = { name: "music-title", level: 0.6 };
export const HUB_LAYERS = ["music-hub-organ", "music-hub-choir"];
// The hub's rooms: their beds and the occasional hub layers (the wing's rooms have beds only).
export const HUB_ROOMS = ["ring", "west-walk", "east-walk", "choir-gallery", "undercroft"];
// A Keeper's theme loops from his reveal until he falls, then fades (3.9).
export const MUSIC_BOSS = {
  malakor: { name: "music-malakor", level: 0.55, fadeIn: 1.5, fadeOut: 4 },
  aurelia: { name: "music-aurelia", level: 0.55, fadeIn: 1.5, fadeOut: 4 },
  midas: { name: "music-midas", level: 0.55, fadeIn: 1.5, fadeOut: 4 },
  obediah: { name: "music-obediah", level: 0.55, fadeIn: 1.5, fadeOut: 4 },
  // Hers is in two parts (4.8f): the duel, then its lift, from the blow that bursts the great mirror.
  syrinx: { name: "music-syrinx", level: 0.55, fadeIn: 1.5, fadeOut: 4, lift: { name: "music-syrinx-lift", level: 0.55, cross: 0.4 } },
  // Hers lifts as the great heart opens, and stops for each Hush (4.9f): `hush` is the seconds it takes
  // to fall silent, inside the Hush's tell. After it the lift begins again from its first beat.
  ignis: { name: "music-ignis", level: 0.55, fadeIn: 1.5, fadeOut: 4, hush: 0.5, lift: { name: "music-ignis-lift", level: 0.55, cross: 0.4 } },
  // His lifts as the tide comes in, and stops for the Great Draught (4.10f). `still` takes the room's bed with
  // it, so that nothing is heard but the one long breath.
  vorag: { name: "music-vorag", level: 0.55, fadeIn: 1.5, fadeOut: 4, hush: 0.5, still: true, lift: { name: "music-vorag-lift", level: 0.55, cross: 0.4 } },
  // The finale's two (5.11). Each part opens once and then repeats only what `loop` holds, in seconds. Hers lifts as the
  // gate lifts her off her feet, and stops when the pages are shown; his lifts as the seven take hold of him, and stops
  // when they hold him still, so the last cut is made in quiet.
  vespera: { name: "music-vespera", level: 0.55, loop: [21.8, 51.8], fadeIn: 1.5, fadeOut: 4, hush: 1.2, lift: { name: "music-vespera-lift", level: 0.55, loop: [2.5, 22.5], cross: 0.4 } },
  nehushtar: { name: "music-nehushtar", level: 0.55, loop: [5.6, 65.6], fadeIn: 0.6, fadeOut: 4, hush: 1.5, lift: { name: "music-nehushtar-lift", level: 0.55, loop: [4, 29.7], cross: 0.4 } },
};
// The endings' music plays through once (5.11): A's from the first step into the seal, B's from the first step outside.
export const MUSIC_ENDING = {
  A: { name: "music-ending-a", level: 0.6, fadeIn: 0.1, fadeOut: 3 },
  B: { name: "music-ending-b", level: 0.6, fadeIn: 1.5, fadeOut: 3 },
};
// Cues with a recorded file (3.9): [level, rate jitter], the jitter on cues that repeat in a fight.
// Until the file is decoded, or if it fails to load, the cue's FOLEY voice plays instead.
export const RECORDED = {
  "malakor-slam": [0.85, 0.03], "malakor-sweep": [0.8, 0.05], "malakor-charge": [0.75, 0.03], "malakor-wall": [0.85, 0.03],
  "malakor-roar": [0.8, 0], "malakor-hack": [0.7, 0.06], "malakor-stagger": [0.75, 0.03],
  "warden-tell": [0.6, 0.04], "warden-sweep": [0.7, 0.06], "impale": [0.8, 0], "chains": [0.7, 0], "lock-break": [0.8, 0],
  "boss-seal": [0.8, 0], "anvil-break": [0.85, 0], "claim": [0.7, 0], "saint": [0.6, 0], "kindle": [0.55, 0.04],
  "aurelia-wing-strike": [0.75, 0.05], "aurelia-dive-strike": [0.85, 0.03], "aurelia-reply-strike": [0.8, 0.04],
  "aurelia-descent-strike": [0.8, 0], "aurelia-phase": [0.75, 0], "aurelia-stagger": [0.7, 0.03], "aurelia-defeat": [0.8, 0],
  "aurelia-seal": [0.8, 0], "sentinel-sweep": [0.6, 0.06], "moth-ring": [0.55, 0.05],
  // The slam is one short thud, so it is quieter by measure than its peers and plays at full level.
  "midas-slam": [1.0, 0.03], "midas-weigh": [0.75, 0.05], "midas-stamp": [0.85, 0.03], "midas-collect": [0.7, 0.03],
  "midas-dividend": [0.7, 0.03], "midas-burst": [0.8, 0], "midas-stagger": [0.7, 0.03], "midas-defeat": [0.8, 0],
  // His coin is his most frequent sound: quiet, with the widest jitter.
  "midas-coin": [0.4, 0.08], "midas-seal": [0.8, 0], "bailiff-slam": [0.7, 0.05], "shield": [0.55, 0.06], "scarab-roll": [0.55, 0.06],
  // Obediah (4.7f). His sweep and the Hour Hand repeat most, so they jitter; the counterweight's
  // whoosh is short and sits under its landing, so it plays lower.
  "obediah-sweep": [0.75, 0.05], "obediah-weight": [0.6, 0.04], "obediah-weight-land": [0.85, 0.03], "obediah-hand": [0.75, 0.05],
  "obediah-stopped": [0.8, 0], "obediah-lower": [0.75, 0], "obediah-stagger": [0.7, 0.03], "obediah-sleep": [0.65, 0],
  "obediah-wake": [0.65, 0], "obediah-defeat": [0.8, 0], "obediah-seal": [0.8, 0],
  "custodian-swing": [0.6, 0.06], "custodian-land": [0.7, 0.05],
  // Syrinx (4.8f). Her thrust, and the reflections' splitting and breaking, repeat most: they jitter,
  // and the split, which comes on the Vessel's own clean hit, plays under it.
  "syrinx-thrust": [0.75, 0.05], "syrinx-land": [0.8, 0.03], "syrinx-blades": [0.7, 0.05], "syrinx-split": [0.5, 0.06],
  "syrinx-break": [0.75, 0.05], "syrinx-glass": [0.6, 0], "syrinx-stagger": [0.7, 0.03], "syrinx-burst": [0.85, 0],
  "syrinx-defeat": [0.8, 0], "syrinx-seal": [0.8, 0], "sentry-thrust": [0.55, 0.06], "mirror-moth-sweep": [0.55, 0.06],
  // Ignis (4.9f). Her three blows repeat most, so they jitter; the bells are tuned, and barely move.
  "ignis-swing": [0.75, 0.05], "ignis-light": [0.7, 0.04], "ignis-hands": [0.8, 0.04], "ignis-cry": [0.65, 0.02],
  "ignis-bell": [0.65, 0.01], "ignis-hush": [0.6, 0], "ignis-stagger": [0.7, 0.03], "ignis-open": [0.85, 0],
  "ignis-defeat": [0.75, 0], "ignis-seal": [0.8, 0], "penitent-slam": [0.65, 0.06], "censer-swing": [0.55, 0.06],
  // Vorag (4.10f). The Bite, the Lash and the Retch repeat most, so they jitter. The Crawler's clack is one
  // short click, quieter by measure than its peers, and plays at full level. The Greatsword swings in every fight.
  "vorag-bite": [0.85, 0.04], "vorag-lash": [0.75, 0.05], "vorag-retch": [0.65, 0.04], "vorag-breach": [0.8, 0.03],
  "vorag-fall": [0.85, 0.03], "vorag-draught": [0.8, 0], "vorag-swallow": [0.75, 0], "vorag-stagger": [0.7, 0.03],
  "vorag-tide": [0.85, 0], "vorag-defeat": [0.8, 0], "vorag-seal": [0.8, 0], "crawler-snap": [1.0, 0.05], "leech-lunge": [0.55, 0.06],
  "cistern-drain": [0.7, 0], "greatsword": [0.65, 0.06], "lamprey-drink": [0.65, 0.02],
  // The finale (5.11). Stones form all the way up the Ascent, so theirs is quiet. Her lances and cuts, and his rings,
  // brands and walls, repeat most and jitter. The stick, the coin and the teeth are short clicks, played near full level.
  "relic-home": [0.65, 0], "stone-form": [0.4, 0.07], "armor-heavy": [0.95, 0.03], "ring-break": [0.85, 0], "gate-shut": [0.85, 0],
  "vespera-lance": [0.75, 0.05], "vespera-stick": [0.9, 0.05], "vespera-cut": [0.7, 0.05], "vespera-land": [0.8, 0.03],
  "vespera-bar": [0.85, 0.04], "vespera-burn": [0.75, 0.03], "vespera-tight": [0.75, 0.02], "vespera-haul": [0.7, 0.04],
  "vespera-thrown": [0.9, 0.03], "vespera-stagger": [0.65, 0.03], "vespera-snap": [0.85, 0], "vespera-defeat": [0.95, 0],
  "nehushtar-gather": [0.6, 0.03], "nehushtar-ray": [0.95, 0.03], "nehushtar-host": [0.6, 0.05], "nehushtar-brand": [0.65, 0.06], "nehushtar-wall": [0.65, 0.04],
  "nehushtar-veil": [0.75, 0.03], "nehushtar-coin": [0.8, 0.04], "nehushtar-teeth": [0.95, 0.04], "nehushtar-stagger": [0.75, 0.03],
  "nehushtar-beat": [0.8, 0], "nehushtar-last": [0.95, 0], "nehushtar-gate": [0.8, 0], "nehushtar-wings": [0.85, 0],
  "nehushtar-open": [0.8, 0], "nehushtar-floor": [0.95, 0], "nehushtar-break": [0.85, 0], "nehushtar-hands": [0.75, 0],
  "nehushtar-void": [0.75, 0], "nehushtar-let": [0.8, 0],
};
export const HYMN_LEVEL = 0.45;   // her held note, looped from its tell until the strike, the silence or her fall
export const HUB_LAYER_LEVEL = 0.3;
export const HUB_FIRST_GAP = [15, 15], HUB_GAP = [70, 140];
const between = ([lo, hi], r = Math.random()) => lo + (hi - lo) * r;
export const QUILL_REACH = 260;   // px: Roland's quill is a quiet sound, heard only near his desk

// Milestone 3.9: a procedural voice for every Wrath wing, Keeper, altar and reward cue, so none falls
// back to the bare hiss. Each stays the fallback once a recorded file exists for it. `a` is the
// CathedralAudio; tells are low and rising so the ear hears the wind-up before the blow.
export const FOLEY = {
  "aurelia-seal": a => { a.hiss(720, 180, .12, .24); a.tone(98, .08, 0, .35, "triangle", a.combat); },
  "aurelia-wing-tell": a => a.hiss(4200, 1700, .13, .12),
  "aurelia-wing-strike": a => a.hiss(1800, 140, .22, .28),
  "aurelia-dive-tell": a => a.tone(494, .09, 0, .13, "triangle", a.combat),
  "aurelia-dive-strike": a => a.glide(390, 98, .11, 0, .30, "triangle"),
  "aurelia-hymn-tell": a => { a.stopHymn(); a.hymn = a.loopSample("aurelia-hymn", HYMN_LEVEL) || a.tone(330, .065, 0, Infinity, "triangle", a.combat); },
  "aurelia-hymn-strike": a => { a.stopHymn(); a.glide(247, 165, .12, 0, .85, "triangle"); },
  "aurelia-claim": a => a.tone(660, .06, 0, .14, "sine", a.combat),
  "aurelia-silence": a => { a.stopHymn(); a.hiss(850, 160, .04, .05); },
  "aurelia-reply-tell": a => a.hiss(1300, 3100, .10, .22),
  "aurelia-reply-strike": a => a.tone(554, .12, 0, .45, "triangle", a.combat),
  "aurelia-descent-tell": a => a.hiss(430, 1800, .10, .45),
  "aurelia-descent-strike": a => { a.tone(123, .13, 0, 1.3, "triangle", a.combat); a.tone(370, .06, 0, .9, "sine", a.combat); },
  "aurelia-phase": a => { a.tone(147, .12, 0, .85, "sine", a.combat); a.tone(440, .07, .02, 1.1, "sine", a.combat); },
  "aurelia-stagger": a => a.glide(233, 117, .08, 0, .35, "triangle"),
  "aurelia-defeat": a => { a.stopHymn(); a.glide(196, 98, .09, 0, .8, "sine"); },
  // The Abyssal lift (4.2): the gate's clank, then the winch's long chain rattle under a low drone;
  // on arrival the cage settles with a heavy knock and the gate's lift.
  "lift": (a) => { a.tone(160, .08, 0, .25, "triangle", a.combat); a.hiss(2200, 900, .10, .2); a.glide(48, 40, .05, .2, 1.0, "sawtooth"); for (let k = 0; k < 8; k++) a.hiss(3200, 1800, .05, .08, .25 + k * .11); },
  // The Great Door (4.4): the medallions flaring to full, then the leaves grinding open.
  "door-blaze": (a) => { a.glide(220, 440, .08, 0, .9, "sine"); a.tone(660, .03, .3, .6, "sine", a.combat); },
  "door-open": (a) => { a.tone(41, .2, 0, 1.6, "sine", a.combat); a.glide(70, 52, .1, 0, 1.6, "triangle"); a.hiss(400, 120, .1, 1.4); a.tone(110, .05, .9, .5, "triangle", a.combat); },
  "lift-stop": (a) => { a.tone(62, .12, 0, .45, "sine", a.combat); a.hiss(900, 200, .12, .25); a.tone(190, .05, .2, .3, "triangle", a.combat); },
  "warden-tell": (a) => { a.hiss(1800, 600, .10, .35); a.glide(180, 120, .05, 0, .3, "triangle"); },
  "warden-sweep": (a) => { a.hiss(2600, 300, .22, .28); a.tone(140, .06, 0, .2, "triangle", a.combat); a.tone(420, .02, .05, .15, "sine", a.combat); },
  // 4.5c: the Spire's enemies. The Sentinel: plate and a rising breath, then a low cut of air. The
  // Moth: its clapper ticks as the bell tips, the dive whistles down, and the bell rings where it stops.
  "sentinel-tell": (a) => { a.glide(150, 260, .05, 0, .5, "triangle"); a.hiss(2200, 900, .07, .3); a.tone(620, .025, .05, .3, "sine", a.combat); },
  "sentinel-sweep": (a) => { a.hiss(3000, 260, .2, .26); a.tone(120, .07, .02, .22, "triangle", a.combat); a.tone(880, .02, .06, .25, "sine", a.combat); },
  "moth-tell": (a) => { for (const t of [0, .16, .32]) a.tone(1480, .03, t, .1, "sine", a.combat); a.hiss(3600, 2400, .03, .4); },
  "moth-dive": (a) => { a.glide(1500, 620, .05, 0, .35, "sine"); a.hiss(3200, 900, .08, .3); },
  "moth-ring": (a) => { a.tone(740, .07, 0, .9, "sine", a.combat); a.tone(1790, .03, 0, .6, "sine", a.combat); a.tone(2240, .015, 0, .4, "sine", a.combat); },
  // 4.6c: the Vault's enemies. The Bailiff: brass plates and a creaking haft as the flail goes up,
  // a heavy floor-strike and scattered coin as it lands, a flat ring when its shield turns a blow.
  // The Scarab: shell plates parting with a dry rattle, a rolling clatter, a spinning tick on its back.
  "bailiff-tell": (a) => { a.glide(110, 170, .05, 0, .55, "triangle"); a.hiss(1400, 700, .06, .4); a.tone(330, .02, .1, .3, "square", a.combat); },
  "bailiff-slam": (a) => { a.tone(58, .14, 0, .35, "sine", a.combat); a.hiss(1200, 150, .18, .25); for (const t of [.06, .1, .15]) a.tone(1900 + t * 4000, .02, t, .08, "sine", a.combat); },
  "shield": (a) => { a.tone(520, .07, 0, .35, "triangle", a.combat); a.tone(1310, .03, 0, .25, "sine", a.combat); a.hiss(4200, 2000, .05, .08); },
  "scarab-tell": (a) => { for (const t of [0, .07, .14, .21]) a.hiss(5200, 3000, .04, .04); a.tone(260, .02, .05, .25, "square", a.combat); },
  "scarab-roll": (a) => { a.hiss(2600, 1200, .12, .4); a.glide(240, 180, .04, 0, .4, "triangle"); },
  "scarab-skid": (a) => { a.hiss(3000, 600, .1, .2); for (const t of [.05, .12, .2, .3]) a.tone(2100, .02, t, .05, "sine", a.combat); },
  // 4.7c: the Clockwork Custodian. A ratchet winding faster as the weight goes up, a whoosh over
  // its head, then a dull bell-iron thud on the floor with a ring that dies quickly.
  "custodian-tell": (a) => { for (let i = 0; i < 8; i++) a.tone(900 + i * 40, .015, i * (.1 - i * .007), .04, "square", a.combat); a.glide(90, 140, .04, 0, .7, "triangle"); },
  "custodian-swing": (a) => { a.hiss(900, 2600, .1, .18); a.glide(200, 120, .03, 0, .18, "sine"); },
  "custodian-rewind": (a) => { for (const t of [0, .09]) { a.tone(1300, .02, t, .05, "square", a.combat); a.hiss(3400, 1800, .03, .05); } a.glide(70, 110, .03, .12, .3, "triangle"); },
  "custodian-land": (a) => { a.tone(62, .16, 0, .3, "sine", a.combat); a.tone(410, .05, 0, .5, "sine", a.combat); a.tone(1030, .02, 0, .3, "sine", a.combat); a.hiss(1100, 160, .14, .2); },
  // 4.8c: the Glass Sentry (a blade drawn over glass, rising; a thin whip of air) and the Mirror Moth
  // (three rising glass notes, a rush of wings, one note folding shut). Recordings belong to 4.8f.
  "sentry-tell": (a) => { a.glide(880, 1980, .035, 0, .42, "sine"); a.hiss(5200, 6800, .02, .4); a.tone(2640, .03, .4, .12, "sine", a.combat); },
  "sentry-thrust": (a) => { a.hiss(6200, 2400, .1, .12); a.glide(1500, 700, .04, 0, .12, "triangle"); },
  "mirror-moth-tell": (a) => { [1760, 2217, 2794].forEach((f, i) => a.tone(f, .03, i * .16, .3, "sine", a.combat)); },
  "mirror-moth-sweep": (a) => { a.hiss(4200, 900, .09, .34); a.glide(1900, 900, .03, 0, .3, "sine"); },
  "mirror-moth-fold": (a) => { a.tone(1480, .03, 0, .25, "sine", a.combat); a.hiss(3000, 5200, .03, .12); },
  // 4.9c: the Wax Penitent (a wet breath as it hears, wax creaking as the arm goes up, a thick slap, a
  // peel as it comes free) and the Censer Moth (a chain hauled up over a low flutter, a rush of coals,
  // the iron knocking on the floor). The blows are recorded (4.9f).
  "penitent-hear": (a) => { a.hiss(700, 1500, .06, .2); a.tone(196, .03, .05, .18, "triangle", a.combat); },
  "penitent-tell": (a) => { a.glide(70, 150, .07, 0, .6, "triangle"); for (const t of [.08, .22, .36, .5]) a.hiss(900, 500, .04, .05); },
  "penitent-slam": (a) => { a.hiss(1400, 200, .16, .22); a.glide(130, 46, .16, .07, .28, "sine"); },
  "penitent-free": (a) => { a.hiss(500, 1700, .06, .16); a.glide(120, 210, .03, 0, .14, "triangle"); },
  "censer-tell": (a) => { for (let i = 0; i < 6; i++) a.tone(1180 + i * 70, .018, i * .07, .05, "square", a.combat); a.glide(110, 190, .04, 0, .6, "triangle"); },
  "censer-swing": (a) => { a.hiss(800, 2600, .12, .24); a.glide(260, 140, .05, 0, .24, "triangle"); },
  "censer-spent": (a) => { a.tone(330, .06, 0, .3, "sine", a.combat); a.tone(880, .03, 0, .2, "sine", a.combat); a.hiss(1600, 400, .06, .12); },
  // 4.10c: the Rib Crawler (dry ribs ticking open, a clap of bone on stone, a scrape as it pulls free) and
  // the Cistern Leech (bubbles, a wet pull upward, a rush along the water, a slap, a gulp as it goes under).
  "crawler-tell": (a) => { for (let i = 0; i < 6; i++) a.tone(420 + i * 65, .03, i * .045, .04, "square", a.combat); a.hiss(1800, 700, .04, .3); },
  "crawler-snap": (a) => { a.tone(190, .1, .05, .07, "square", a.combat); a.hiss(3200, 400, .16, .12); a.glide(150, 60, .12, .05, .16, "triangle"); },
  "crawler-free": (a) => { a.hiss(500, 1500, .05, .2); for (const t of [.05, .12]) a.tone(360, .025, t, .04, "square", a.combat); },
  "leech-stir": (a) => { for (const [i, t] of [0, .06, .13, .18].entries()) a.glide(180 + i * 40, 330 + i * 50, .035, t, .05, "sine"); },
  "leech-splash": (a) => { a.hiss(700, 300, .08, .1); a.tone(92, .05, 0, .08, "sine", a.combat); },
  "leech-slick": (a) => { a.hiss(1100, 260, .12, .12); a.glide(150, 70, .08, 0, .12, "sine"); },
  "leech-tell": (a) => { a.hiss(400, 1300, .08, .4); a.glide(70, 175, .07, 0, .6, "triangle"); },
  "leech-lunge": (a) => { a.hiss(900, 2600, .14, .26); a.glide(210, 80, .08, 0, .24, "triangle"); },
  "leech-spent": (a) => { a.hiss(1500, 250, .11, .16); a.glide(110, 50, .1, 0, .18, "sine"); },
  "leech-sink": (a) => { a.hiss(900, 250, .05, .24); a.glide(240, 90, .04, .04, .2, "sine"); },
  // 4.10f: the cistern running out through its sluice, the Lamprey Greatsword's slow swing, the ninth blow
  // filling its groove (a low wet pull closing on one clear note), and the draught that gives back a Ward.
  "cistern-drain": (a) => { a.hiss(500, 1400, .14, .6, .3); a.hiss(1400, 260, .16, 2.4, .8); a.glide(62, 44, .08, .3, 2.6, "sine"); },
  "greatsword": (a) => { a.hiss(420, 1700, .18, .3, .1); a.glide(150, 62, .08, .1, .3, "triangle"); },
  "groove-full": (a) => { a.glide(98, 196, .06, 0, .2, "triangle"); a.tone(392, .06, .16, .5, "sine", a.combat); a.tone(588, .03, .17, .4, "sine", a.combat); },
  "lamprey-drink": (a) => { a.glide(210, 70, .1, 0, .2, "sine"); a.tone(330, .05, .14, .7, "sine", a.combat); a.tone(495, .03, .18, .6, "sine", a.combat); },
  // 4.10d: Vorag. Water, stone and a very large throat: a long breath drawn in for the Bite, his tail dripping
  // as it stands for the Lash, three dry heaves for the Retch, bubbles for the Rising, and a drain for the Draught.
  "thud": (a) => { a.tone(92, .12, 0, .1, "sine", a.combat); a.hiss(500, 140, .1, .08); },
  // 5.9a: two Wards gone at once, and Nehushtar: a choir with nobody in it, one voice too low, and paper-dry wings.
  // 5.11: a Relic comes home, a stone takes shape, the Ring goes, the gate shuts for good.
  "relic-home": a => { a.hiss(700, 3200, .1, .3); for (const [i, hz] of [392, 587, 784].entries()) a.tone(hz, .08, .12 + i * .07, 1.3, "sine", a.combat); },
  "stone-form": a => { a.hiss(3000, 1200, .05, .2); for (const t of [.06, .12, .17]) a.tone(520 - t * 900, .03, t, .05, "triangle", a.combat); },
  "ring-crack": a => { a.tone(70, .2, 0, .4, "sine", a.combat); a.hiss(3400, 500, .2, .14); for (const t of [.1, .26, .34, .6]) a.tone(260 - t * 160, .05, t, .06, "square", a.combat); },
  "ring-break": a => { a.tone(44, .28, 0, 1.4, "sine", a.combat); a.hiss(2600, 120, .3, 1.2); for (let i = 0; i < 8; i++) a.tone(150 + (i * 43 % 90), .06, .15 + i * .17, .09, "square", a.combat); },
  "gate-shut": a => { a.tone(46, .3, 0, 2, "sine", a.combat); a.hiss(1200, 90, .26, .9); a.tone(92, .12, .02, 1.1, "triangle", a.combat); },
  "armor-heavy": (a) => { a.tone(74, .3, 0, .4, "sine", a.combat); a.hiss(5200, 200, .3, .26); a.tone(311, .12, .01, .3, "square", a.combat); a.tone(466, .08, .05, .34, "square", a.combat); },
  "nehushtar-gather": (a) => { a.hiss(900, 3600, .11, .3); a.tone(587, .05, .04, .5, "sine", a.combat); a.tone(294, .05, .04, .6, "sine", a.combat); },
  "nehushtar-fold": (a) => { a.hiss(3600, 600, .12, .24); a.glide(294, 147, .04, 0, .26, "sine"); },
  "nehushtar-halo-tell": (a) => { a.glide(440, 880, .06, 0, .48, "sine"); a.glide(443, 887, .05, 0, .48, "sine"); for (const t of [.5, 1.17, 1.83]) { a.hiss(7000, 2400, .16, .16, t); a.tone(880, .06, t, .18, "triangle", a.combat); } },
  "nehushtar-host-tell": (a) => { for (let i = 0; i < 10; i++) a.tone(1100 + i * 60, .025, i * .035, .14, "triangle", a.combat); },
  "nehushtar-host": (a) => { a.hiss(5600, 1500, .18, .22); a.glide(1200, 400, .05, 0, .2, "triangle"); },
  "nehushtar-brands-tell": (a) => { a.glide(90, 210, .09, 0, .52, "sawtooth"); a.hiss(400, 1400, .07, .5); },
  "nehushtar-brand": (a) => { a.tone(66, .22, 0, .24, "sine", a.combat); a.hiss(2800, 240, .2, .2); },
  "nehushtar-hours-tell": (a) => { a.tone(196, .16, 0, 1.6, "sine", a.combat); a.tone(392, .07, 0, 1.2, "sine", a.combat); a.tone(543, .04, 0, .8, "sine", a.combat); },
  "nehushtar-wall": (a) => { for (const t of [0, .12, .24]) a.tone(1400, .04, t, .03, "square", a.combat); a.hiss(500, 900, .08, .4); },
  "nehushtar-veil-tell": (a) => { a.hiss(300, 2600, .12, .66); a.glide(220, 330, .05, 0, .64, "triangle"); },
  "nehushtar-veil": (a) => { a.hiss(1800, 900, .2, .7); a.glide(330, 200, .05, 0, .6, "triangle"); },
  "nehushtar-tithe-tell": (a) => { for (const [i, t] of [0, .09, .2].entries()) a.tone(1660 + i * 220, .05, t, .26, "sine", a.combat); },
  "nehushtar-coin": (a) => { a.tone(2093, .05, 0, .34, "sine", a.combat); a.glide(420, 300, .04, 0, .3, "triangle"); },
  "nehushtar-table-tell": (a) => { a.glide(48, 92, .14, 0, 1.9, "sine"); a.hiss(180, 520, .07, 1.9); },
  "nehushtar-teeth": (a) => { a.hiss(2400, 300, .22, .16); a.tone(120, .16, 0, .16, "square", a.combat); a.tone(80, .16, .03, .2, "sine", a.combat); },
  "nehushtar-stagger": (a) => { a.glide(392, 98, .12, 0, .5, "triangle"); a.hiss(2200, 260, .18, .4); a.tone(1480, .05, .02, .5, "sine", a.combat); },
  "nehushtar-beat": (a) => { for (const [i, hz] of [147, 220, 311].entries()) a.tone(hz, .08, i * .04, 1.5, "sine", a.combat); a.tone(49, .2, 0, 1.6, "sine", a.combat); a.hiss(1600, 200, .14, .7); },
  // Seven hands, seven voices; the void; the ray; and the end of him (5.9b).
  "nehushtar-hands": (a) => { for (const [i, hz] of [330, 392, 440, 494, 523, 587, 659].entries()) { a.tone(hz, .07, i * .11, 1.8, "sine", a.combat); a.tone(hz / 2, .05, i * .11, 1.8, "triangle", a.combat); } },
  "nehushtar-void": (a) => { a.tone(36, .28, 0, 2.4, "sine", a.combat); a.hiss(90, 700, .16, 2.2); },
  "nehushtar-ray-tell": (a) => { a.glide(330, 660, .05, 0, .75, "sine"); },
  "nehushtar-ray": (a) => { a.hiss(7000, 1800, .2, .2); a.tone(880, .08, 0, .2, "triangle", a.combat); },
  "nehushtar-held": (a) => { for (const [i, hz] of [330, 392, 440, 494, 523, 587, 659].entries()) a.tone(hz, .06, i * .05, 2.6, "sine", a.combat); a.hiss(2400, 300, .16, .8); },
  "nehushtar-last": (a) => { a.hiss(6400, 400, .26, .3); a.tone(98, .2, 0, .9, "sine", a.combat); },
  "nehushtar-let": (a) => { a.hiss(700, 6000, .12, 2.4); for (const [i, hz] of [294, 440, 587, 880].entries()) a.tone(hz, .06, i * .3, 3, "sine", a.combat); },
  "nehushtar-break": (a) => { a.tone(41, .3, 0, 2, "sine", a.combat); a.hiss(3000, 90, .3, 1.6); for (let i = 0; i < 9; i++) a.tone(180 + (i * 61 % 140), .06, .1 + i * .13, .08, "square", a.combat); },
  // The tearing-out: iron giving way, a grip, seven notes each lower than the last, and the floor.
  "nehushtar-gate": (a) => { a.glide(70, 44, .2, 0, 2, "sawtooth"); for (let i = 0; i < 8; i++) a.tone(250 + (i * 47 % 110), .06, i * .22, .12, "square", a.combat); a.hiss(900, 200, .16, 1.8); },
  "nehushtar-hand": (a) => { a.tone(55, .2, 0, .5, "sine", a.combat); a.hiss(700, 160, .16, .3); },
  "nehushtar-lift": (a) => { a.glide(110, 220, .06, 0, 1, "sine"); },
  "nehushtar-sin": (a, d) => { const hz = [659, 587, 523, 494, 440, 392, 330][d?.i ?? 0]; a.tone(hz, .1, 0, .9, "sine", a.combat); a.tone(hz / 2, .06, 0, 1, "sine", a.combat); a.hiss(4000, 1200, .05, .3); },
  "nehushtar-wings": (a) => { a.hiss(5200, 700, .24, 1.2); a.glide(784, 392, .08, 0, 1.3, "sine"); a.glide(790, 388, .06, .05, 1.3, "sine"); },
  "nehushtar-open": (a) => { for (const [i, hz] of [147, 220, 294, 440, 587].entries()) a.tone(hz, .07, i * .07, 2.2, "sine", a.combat); a.hiss(500, 3000, .14, .8); a.tone(37, .2, 0, 2.2, "sine", a.combat); },
  "nehushtar-floor": (a) => { a.tone(38, .3, 0, 1.6, "sine", a.combat); a.hiss(1400, 70, .3, 1.6); for (let i = 0; i < 7; i++) a.tone(140 + (i * 37 % 80), .07, i * .11, .1, "square", a.combat); },
  // 5.5: Vespera. One chain, heard as iron over a cold thin note; feathers, a long blade, and very little else.
  "vespera-gate": (a) => { a.tone(52, .16, 0, 1.1, "sine", a.combat); a.hiss(600, 90, .24, .7); for (const t of [0, .07, .15]) a.tone(310 - t * 500, .04, t, .09, "square", a.combat); },
  "vespera-lance-tell": (a) => { a.glide(330, 660, .07, 0, .55, "sine"); a.hiss(2400, 5200, .05, .55); },
  "vespera-lance": (a) => { a.hiss(5200, 900, .2, .2); a.glide(880, 240, .09, 0, .2, "triangle"); },
  "vespera-stick": (a) => { a.tone(140, .12, 0, .12, "sine", a.combat); for (const t of [.01, .06, .11]) a.tone(740, .035, t, .08, "triangle", a.combat); },
  "vespera-vow-tell": (a) => { a.tone(988, .05, 0, .5, "sine", a.combat); a.hiss(3000, 6800, .07, .3); },
  "vespera-cut": (a) => { a.hiss(4600, 1100, .2, .16); a.glide(520, 180, .06, 0, .14, "triangle"); },
  "vespera-leap-tell": (a) => { a.hiss(500, 1500, .13, .26); a.tone(740, .04, 0, .24, "sine", a.combat); },
  "vespera-leap": (a) => { a.hiss(1300, 380, .2, .34); },
  "vespera-land": (a) => { a.tone(64, .22, 0, .26, "sine", a.combat); a.hiss(3400, 260, .2, .2); a.tone(1180, .04, .01, .3, "triangle", a.combat); },
  "vespera-bar-tell": (a) => { a.hiss(280, 900, .12, .42); a.glide(130, 196, .06, 0, .42, "sine"); },
  "vespera-bar": (a) => { a.hiss(1500, 260, .28, .26); a.glide(170, 60, .1, 0, .22, "triangle"); },
  "vespera-burn-tell": (a) => { a.glide(196, 784, .07, 0, .56, "sine"); for (let i = 0; i < 6; i++) a.tone(1240 + i * 70, .025, i * .08, .06, "square", a.combat); },
  "vespera-burn": (a) => { a.hiss(6000, 700, .28, .36); a.tone(70, .18, 0, .3, "sine", a.combat); },
  "vespera-tight": (a) => { for (const [i, t] of [0, .03, .07, .12].entries()) a.tone(420 + i * 120, .06, t, .07, "square", a.combat); a.glide(110, 440, .08, 0, .36, "sawtooth"); },
  "vespera-haul": (a) => { for (let i = 0; i < 8; i++) a.tone(260 + (i * 53 % 90), .045, i * .055, .05, "square", a.combat); a.hiss(1100, 500, .2, .5); },
  "vespera-thrown": (a) => { a.tone(58, .24, 0, .3, "sine", a.combat); a.hiss(2200, 180, .22, .3); },
  "vespera-seal-warn": (a) => { a.glide(520, 1040, .05, 0, .62, "sine"); },
  "vespera-seal": (a) => { a.hiss(7000, 1600, .2, .22); a.tone(1040, .05, 0, .2, "triangle", a.combat); },
  "vespera-refuse": (a) => { a.tone(620, .06, .2, .1, "square", a.combat); a.tone(640, .06, .54, .1, "square", a.combat); a.tone(600, .06, .88, .1, "square", a.combat); a.hiss(900, 400, .06, .9); },
  "vespera-stagger": (a) => { a.glide(300, 90, .1, 0, .4, "triangle"); a.hiss(1600, 240, .16, .34); },
  "vespera-beat": (a) => { a.tone(98, .14, 0, .4, "sine", a.combat); a.hiss(3000, 500, .14, .2); },
  "vespera-note": (a) => { a.tone(36, .3, 0, 1.8, "sine", a.combat); a.tone(54, .12, .05, 1.6, "sine", a.combat); a.hiss(160, 60, .14, 1.6); },
  "vespera-name": (a) => { for (const [i, hz] of [262, 330, 392, 440, 523, 587, 659].entries()) a.tone(hz, .05, i * .24, .9, "sine", a.combat); },
  "vespera-snap": (a) => { a.tone(1568, .08, 0, 1.4, "sine", a.combat); a.tone(80, .2, 0, .4, "sine", a.combat); a.hiss(6000, 400, .26, .3); for (let i = 0; i < 7; i++) a.tone(300 + (i * 71 % 160), .04, .12 + i * .07, .07, "square", a.combat); },
  "vespera-defeat": (a) => { [392, 330, 294, 220].forEach((hz, i) => a.tone(hz, .07, .5 + i * .55, 2.2, "sine", a.combat)); for (let i = 0; i < 9; i++) a.tone(300 - i * 14, .03, .7 + i * .12, .06, "square", a.combat); a.hiss(1400, 200, .1, 3.0); },
  "vorag-seal": (a) => { a.tone(49, .16, 0, 1.2, "sine", a.combat); a.hiss(500, 80, .26, .8); },
  "vorag-rise": (a) => { a.hiss(260, 900, .16, .9); a.glide(41, 62, .14, 0, 1.0, "sine"); },
  "vorag-bite-tell": (a) => { a.hiss(300, 1500, .11, .58); a.glide(55, 110, .1, 0, .6, "triangle"); },
  "vorag-throw": (a) => { a.hiss(1600, 500, .16, .16); a.glide(120, 60, .1, 0, .16, "sawtooth"); },
  "vorag-bite": (a) => { a.tone(46, .24, 0, .34, "sine", a.combat); a.hiss(2400, 160, .28, .22); for (const t of [0, .03]) a.tone(196, .06, t, .07, "square", a.combat); },
  "vorag-slide": (a) => { a.hiss(700, 200, .09, .3); },
  "vorag-lash-tell": (a) => { a.hiss(900, 400, .08, .24); for (let i = 0; i < 6; i++) a.tone(520 + (i * 7 % 4) * 90, .025, .06 + i * .08, .05, "sine", a.combat); },
  "vorag-lash": (a) => { a.hiss(500, 2600, .24, .28); a.glide(150, 48, .12, 0, .24, "triangle"); },
  "vorag-retch-tell": (a) => { for (const t of [.12, .28, .44]) { a.glide(70 + t * 60, 120 + t * 90, .1, t, .12, "sawtooth"); a.tone(58, .08, t + .06, .1, "sine", a.combat); } },
  "vorag-retch": (a) => { a.glide(130, 62, .14, 0, .3, "sawtooth"); a.hiss(1400, 300, .16, .3); },
  "vorag-land": (a) => { a.hiss(2800, 500, .12, .14); for (const [i, t] of [0, .035, .08].entries()) a.tone(880 + i * 170, .035, t, .06, "triangle", a.combat); },
  "vorag-rising-tell": (a) => { for (let i = 0; i < 10; i++) a.glide(150 + (i * 37 % 60) + i * 14, 260 + i * 22, .04, i * .055, .05, "sine"); a.hiss(200, 700, .07, .56); },
  "vorag-breach": (a) => { a.tone(44, .24, 0, .5, "sine", a.combat); a.hiss(900, 3000, .28, .34); },
  "vorag-fall": (a) => { a.tone(40, .26, 0, .4, "sine", a.combat); a.hiss(1600, 120, .24, .4); },
  "vorag-draught-tell": (a) => { a.glide(46, 82, .13, 0, .6, "triangle"); a.hiss(200, 800, .08, .6); },
  "vorag-draught": (a) => { a.hiss(500, 1800, .2, 1.34); a.glide(98, 220, .06, 0, 1.3, "sine"); a.tone(37, .12, 0, 1.3, "sine", a.combat); },
  "vorag-swallow": (a) => { a.glide(180, 52, .18, 0, .2, "sine"); a.glide(120, 44, .14, .2, .22, "sine"); },
  "vorag-spit": (a) => { a.hiss(800, 2200, .18, .2); a.glide(70, 150, .1, 0, .18, "sawtooth"); },
  "vorag-full": (a) => { a.tone(52, .15, 0, .7, "sine", a.combat); a.glide(82, 58, .08, .1, .7, "triangle"); },
  "vorag-spill": (a) => { a.hiss(1200, 300, .22, .8); a.glide(65, 98, .1, 0, .5, "sawtooth"); },
  "vorag-beat": (a) => { a.tone(42, .22, 0, .4, "sine", a.combat); a.hiss(700, 150, .16, .3); },
  "vorag-tide-tell": (a) => { a.glide(62, 41, .12, 0, .6, "triangle"); },
  "vorag-tide": (a) => { a.tone(36, .26, 0, .8, "sine", a.combat); a.hiss(1800, 200, .28, 1.2); },
  "vorag-stagger": (a) => { a.glide(110, 48, .12, 0, .5, "triangle"); a.hiss(900, 160, .18, .4); },
  "vorag-defeat": (a) => { [110, 98, 82, 55].forEach((hz, i) => a.tone(hz, .09, i * .4, 1.8, "sine", a.combat)); a.hiss(500, 90, .12, 2.0); },
  // 4.9d: Ignis. Iron, breath and a low sung line: a chain drawn tight for the swing, a rising hum for the
  // light, one low bell stroke for the hands, a long note for the call. The Hush takes the sound away. The
  // tells, the call, the weeping and the snap of her head stay procedural; the rest are recorded (4.9f).
  "ignis-seal": (a) => { a.tone(52, .16, 0, 1.3, "sine", a.combat); a.hiss(600, 90, .28, .9); },
  "ignis-swing-tell": (a) => { for (let i = 0; i < 6; i++) a.tone(900 + i * 70, .022, i * .06, .05, "square", a.combat); a.glide(98, 165, .05, 0, .46, "triangle"); },
  "ignis-swing": (a) => { a.hiss(600, 2200, .18, .24); a.glide(220, 92, .07, 0, .26, "triangle"); },
  "ignis-light-tell": (a) => { a.glide(147, 440, .05, 0, .58, "sine"); a.glide(220, 660, .025, 0, .58, "sine"); },
  "ignis-light": (a) => { a.tone(880, .07, 0, .3, "sine", a.combat); a.tone(1320, .035, 0, .26, "sine", a.combat); a.hiss(3200, 900, .16, .24); },
  "ignis-hands-tell": (a) => { for (const [hz, v] of [[110, .12], [221, .06], [331, .04], [466, .02]]) a.tone(hz, v, 0, .9, "sine", a.combat); },
  "ignis-hands": (a) => { a.tone(58, .2, 0, .34, "sine", a.combat); a.hiss(1800, 160, .24, .36); },
  "ignis-call-tell": (a) => { a.hiss(500, 1100, .05, .34); },
  "ignis-call": (a) => { a.glide(440, 494, .07, 0, 1.3, "sine"); a.glide(660, 740, .03, .05, 1.2, "sine"); },
  "ignis-cry": (a) => { a.glide(587, 392, .1, 0, .4, "sine"); a.glide(880, 587, .05, 0, .36, "sine"); a.hiss(1600, 300, .14, .3); },
  "ignis-found": (a) => { a.tone(988, .045, 0, .4, "sine", a.combat); },
  "ignis-bell": (a) => { for (const [hz, v] of [[523, .1], [1254, .05], [1678, .03]]) a.tone(hz, v, 0, 1.1, "sine", a.combat); },
  "ignis-stagger": (a) => { a.tone(147, .09, 0, .5, "triangle", a.combat); a.hiss(1400, 260, .12, .3); },
  "ignis-open-tell": (a) => { a.glide(196, 392, .06, 0, .8, "sine"); a.glide(294, 587, .03, 0, .8, "sine"); },
  "ignis-open": (a) => { a.tone(41, .22, 0, 1.1, "sine", a.combat); a.hiss(2600, 120, .34, 1.0); for (const t of [0, .34]) a.tone(62, .14, t, .22, "sine", a.combat); },
  "ignis-hush": (a) => { a.hiss(2400, 200, .12, .6); a.glide(330, 82, .05, 0, .6, "sine"); },
  "ignis-start": (a) => { a.tone(1480, .07, 0, .16, "triangle", a.combat); a.tone(740, .06, 0, .22, "triangle", a.combat); },
  "ignis-weep": (a) => { for (const t of [0, .42, .84]) a.glide(392, 311, .035, t, .34, "sine"); },
  "ignis-defeat": (a) => { [392, 330, 262, 196].forEach((hz, i) => a.tone(hz, .055, i * .34, 1.7, "sine", a.combat)); },
  // 4.7d: Obediah. The pendulum's tick and tock (quiet; the tempo heard), a ratchet as the key goes
  // back, a heavy chain wound up for the Counterweight, a chime as the hour hand swings round, a
  // held high note while the pendulum is caught, and a long run of chain as it is lowered.
  // 4.8d: Syrinx. Glass and thin steel: a rising whisper for the thrust, three notes for the vault, a
  // double ring for the blades; a bright splinter as a reflection splits off, a falling one as it breaks.
  // All procedural until 4.8f.
  "syrinx-seal": (a) => { a.tone(55, .14, 0, 1.2, "sine", a.combat); a.hiss(700, 90, .25, .9); a.tone(1976, .03, .12, 1.0, "sine", a.combat); },
  "syrinx-split": (a) => { [2637, 3136, 3951].forEach((hz, i) => a.tone(hz, .03, i * .03, .28, "sine", a.combat)); a.hiss(5200, 2600, .06, .1); },
  "syrinx-break": (a) => { [3951, 2960, 2217, 1661].forEach((hz, i) => a.tone(hz, .035, i * .035, .3, "sine", a.combat)); a.hiss(6000, 1500, .16, .25); },
  "syrinx-ring": (a) => { a.tone(2349, .04, 0, .3, "sine", a.combat); a.tone(3520, .02, 0, .22, "sine", a.combat); },
  "syrinx-glint": (a) => { a.tone(3136, .025, 0, .14, "sine", a.combat); a.tone(4186, .02, .08, .16, "sine", a.combat); },
  "syrinx-thrust-tell": (a) => { a.hiss(900, 4200, .07, .44); a.glide(440, 1320, .03, 0, .42, "sine"); },
  "syrinx-thrust": (a) => { a.hiss(1200, 4800, .18, .16); a.glide(1500, 500, .04, 0, .2, "triangle"); },
  "syrinx-vault-tell": (a) => { [1175, 1480, 1976].forEach((hz, i) => a.tone(hz, .045, i * .13, .5, "sine", a.combat)); },
  "syrinx-vault": (a) => { a.hiss(500, 2400, .12, .3); },
  "syrinx-slip": (a) => { a.hiss(700, 3200, .12, .18); a.tone(1568, .03, 0, .2, "sine", a.combat); },
  "syrinx-land": (a) => { a.tone(82, .16, 0, .25, "sine", a.combat); a.tone(1245, .06, 0, .5, "triangle", a.combat); a.hiss(2600, 300, .16, .18); },
  "syrinx-blades-tell": (a) => { for (const t of [0, .12]) { a.tone(1760, .05, t, .3, "sine", a.combat); a.tone(2640, .02, t, .2, "sine", a.combat); } },
  "syrinx-blades": (a) => { for (const t of [0, .07]) a.hiss(1600, 4200, .13, .1 + t); },
  "syrinx-glass": (a) => { a.glide(2200, 700, .04, 0, .5, "sine"); a.hiss(4200, 900, .08, .4); },
  "syrinx-mask": (a) => { a.tone(1318, .07, 0, .9, "sine", a.combat); a.tone(1976, .04, .02, .8, "sine", a.combat); },
  "syrinx-flinch": (a) => { a.tone(392, .06, 0, .3, "triangle", a.combat); a.hiss(3000, 800, .08, .2); },
  "syrinx-stagger": (a) => { a.tone(220, .07, 0, .5, "triangle", a.combat); a.hiss(1800, 300, .1, .3); },
  "syrinx-burst-tell": (a) => { a.glide(165, 660, .05, 0, .65, "triangle"); },
  "syrinx-burst": (a) => { a.hiss(6500, 400, .4, .9); [3951, 2637, 1976, 1318, 988].forEach((hz, i) => a.tone(hz, .04, i * .05, .7, "sine", a.combat)); a.tone(49, .2, 0, .8, "sine", a.combat); },
  "syrinx-defeat": (a) => { [988, 740, 494, 247].forEach((hz, i) => a.tone(hz, .05, i * .28, 1.8, "sine", a.combat)); },
  "obediah-tick": (a) => { a.tone(1650, .012, 0, .06, "square", a.combat); a.tone(820, .02, 0, .05, "sine", a.combat); },
  "obediah-tock": (a) => { a.tone(1240, .012, 0, .06, "square", a.combat); a.tone(620, .02, 0, .05, "sine", a.combat); },
  "obediah-seal": (a) => { a.tone(49, .16, 0, 1.2, "sine", a.combat); a.hiss(700, 90, .3, .9); a.tone(1660, .03, .1, .4, "sine", a.combat); },
  "obediah-sweep-tell": (a) => { for (let i = 0; i < 5; i++) a.tone(1100 + i * 60, .02, i * .07, .05, "square", a.combat); a.glide(120, 200, .05, 0, .5, "triangle"); },
  "obediah-sweep": (a) => { a.hiss(700, 2600, .16, .25); a.glide(220, 110, .05, 0, .25, "sine"); },
  "obediah-weight-tell": (a) => { for (let i = 0; i < 10; i++) a.tone(820 + i * 30, .02, i * (.12 - i * .007), .05, "square", a.combat); a.glide(70, 120, .05, 0, .8, "triangle"); },
  "obediah-weight": (a) => { a.hiss(800, 2400, .12, .2); },
  "obediah-weight-land": (a) => { a.tone(44, .2, 0, .4, "sine", a.combat); a.tone(330, .06, 0, .7, "sine", a.combat); a.tone(830, .03, 0, .5, "sine", a.combat); a.hiss(1000, 120, .2, .3); },
  "obediah-weight-warn": (a) => { for (const t of [0, .1]) { a.tone(1100, .025, t, .06, "square", a.combat); a.hiss(3000, 1600, .04, .06); } a.glide(60, 100, .04, .14, .3, "triangle"); },
  "obediah-hand-tell": (a) => { a.tone(1320, .04, 0, 1.0, "sine", a.combat); a.tone(1980, .02, .02, .8, "sine", a.combat); },
  "obediah-hand": (a) => { a.hiss(1500, 3800, .1, .15); a.tone(2640, .02, 0, .2, "sine", a.combat); },
  "obediah-stopped-tell": (a) => { a.tone(990, .05, 0, .7, "sine", a.combat); a.tone(1485, .03, 0, .7, "sine", a.combat); },
  "obediah-stopped": (a) => { a.hiss(500, 2200, .2, .35); a.glide(300, 120, .06, 0, .35, "sine"); },
  "obediah-lower": (a) => { for (let i = 0; i < 14; i++) a.tone(700 - i * 20, .02, i * .1, .05, "square", a.combat); a.tone(55, .12, 0, 1.4, "sine", a.combat); },
  "obediah-stagger": (a) => { a.tone(196, .06, 0, .5, "triangle", a.combat); a.hiss(900, 200, .1, .3); },
  "obediah-sleep": (a) => { a.glide(440, 110, .05, 0, 1.0, "sine"); for (const t of [.3, .6]) a.tone(1650, .01, t, .05, "square", a.combat); },
  "obediah-wake": (a) => { for (let i = 0; i < 8; i++) a.tone(900 + i * 50, .02, i * .04, .04, "square", a.combat); },
  "obediah-defeat": (a) => { [196, 147, 98].forEach((hz, i) => a.tone(hz, .05, i * .3, 1.8, "sine", a.combat)); },
  // 4.6d: Midas-Vane. Coin (bright short sines), the ledger (a dull board thump), the scales'
  // beam (a creak), a chime for the Audit's ink, and a rising rattle of every loose coin before the
  // Collection. Each tell's sound comes well before its blow, as with Malakor's.
  "midas-seal": (a) => { a.tone(41, .16, 0, 1.2, "sine", a.combat); a.hiss(600, 80, .30, .9); a.tone(1400, .02, .05, .3, "sine", a.combat); },
  "midas-defeat": (a) => { [220, 165, 110].forEach((hz, i) => a.tone(hz, .05, i * .25, 1.6, "sine", a.combat)); },
  "midas-coin": (a) => { for (const t of [0, .05, .11]) a.tone(2600 + t * 3000, .025, t, .09, "sine", a.combat); },
  "midas-slam-tell": (a) => { for (const t of [0, .09, .18, .27]) a.hiss(3000, 1400, .04, .06); a.glide(140, 210, .05, .05, .5, "triangle"); },
  "midas-slam": (a) => { a.tone(64, .16, 0, .35, "sine", a.combat); a.hiss(900, 160, .2, .3); a.tone(2700, .02, .05, .1, "sine", a.combat); },
  "midas-weigh-tell": (a) => { a.glide(220, 150, .05, 0, .5, "triangle"); a.hiss(1800, 900, .04, .5); },
  "midas-weigh": (a) => { a.glide(300, 120, .05, 0, .35, "triangle"); a.hiss(2400, 800, .08, .3); },
  "midas-audit-tell": (a) => { a.tone(1320, .05, 0, .8, "sine", a.combat); a.tone(1980, .025, .02, .7, "sine", a.combat); a.hiss(6000, 4000, .02, .5); },
  "midas-rise": (a) => { a.glide(180, 260, .04, 0, .4, "sine"); a.hiss(1600, 3200, .05, .4); },
  "midas-stamp": (a) => { a.tone(80, .16, 0, .3, "sine", a.combat); a.tone(1320, .04, .02, .3, "sine", a.combat); a.hiss(1100, 200, .14, .25); },
  "midas-collect-tell": (a) => { for (let i = 0; i < 9; i++) a.tone(2200 + (i % 3) * 500, .015 + i * .003, i * .04, .05, "sine", a.combat); a.glide(110, 180, .04, 0, .6, "triangle"); },
  "midas-collect": (a) => { a.hiss(3800, 1800, .1, .5); for (const t of [0, .08, .16, .24]) a.tone(1800, .02, t, .05, "sine", a.combat); },
  "midas-count": (a) => { for (const t of [0, .18, .36, .54]) a.tone(2400, .02, t, .06, "sine", a.combat); },
  "midas-tally-tell": (a) => { a.tone(2800, .03, 0, .05, "sine", a.combat); a.hiss(2600, 1200, .04, .15); },
  "midas-tally": (a) => { a.hiss(3200, 900, .08, .2); a.tone(240, .05, .02, .15, "triangle", a.combat); },
  "midas-dividend-tell": (a) => { a.glide(200, 330, .04, 0, .7, "sine"); a.hiss(7000, 3000, .03, .7); },
  "midas-dividend": (a) => { a.hiss(5200, 2200, .14, .7); for (let i = 0; i < 8; i++) a.tone(2000 + (i * 397) % 1600, .02, i * .08, .05, "sine", a.combat); },
  "midas-burst": (a) => { a.tone(70, .14, 0, .4, "sine", a.combat); a.hiss(4200, 900, .18, .6); for (let i = 0; i < 10; i++) a.tone(2200 + (i * 311) % 1800, .025, .04 + i * .03, .06, "sine", a.combat); },
  "midas-stagger": (a) => { a.glide(170, 80, .07, 0, .6, "triangle"); a.hiss(900, 200, .14, .3); },
  "cart-bump": (a) => { a.tone(74, .10, 0, .22, "triangle", a.combat); a.hiss(900, 240, .13, .16); for (const [hz, t] of [[318, .01], [507, .014], [829, .05]]) a.tone(hz, .022, t, .22, "sine", a.combat); a.hiss(2800, 1900, .04, .10, .09); },
  "thorns": (a) => { a.hiss(3400, 700, .18, .10); a.glide(420, 180, .05, 0, .14, "sawtooth"); a.tone(1240, .04, .01, .16, "triangle", a.combat); a.tone(1873, .02, .012, .12, "sine", a.combat); a.tone(92, .09, 0, .2, "sine", a.combat); },
  "gold-pour": (a) => { a.hiss(1500, 500, .14, .08); for (let i = 0; i < 14; i++) a.tone(1900 + (i * 337) % 1700, .022 + (i % 3) * .008, .04 + i * .034 + (i % 4) * .007, .07, "sine", a.combat); a.hiss(4600, 2600, .06, .5, .05); },
  "toll": (a, d = {}) => {
    // A cast bell's own partials: the hum an octave under the strike, a minor third, a fifth, and the bright octave that dies first.
    const root = (d.high ? 262 : 196) * (d.note ? 1.189 : 1);
    [[0.5, .028, 2.6], [1, .048, 1.7], [1.19, .024, 1.3], [1.5, .015, 1.0], [2, .028, .9], [2.74, .012, .5], [4.07, .007, .28]].forEach(([k, l, t], i) => a.tone(root * k, l, i * .002, t, "sine", a.combat, i % 2 ? 3 : -3));
    a.hiss(3200, 900, .07, .05);
  },
  "clock-step": (a, d = {}) => {
    // A tick that climbs with each beat; the last stride lands on a small bell, so the wait is heard to begin.
    const hz = 620 * 1.122 ** (d.beat ?? 0);
    a.hiss(4200, 2200, .12, .03); a.tone(hz, .065, 0, .06, "triangle", a.combat); a.tone(150, .10, .004, .08, "triangle", a.combat); a.hiss(2400, 1500, .03, .03, .11);
    if (d.last) { a.tone(1244, .035, .12, .6, "sine", a.combat); a.tone(2489, .012, .12, .3, "sine", a.combat); }
  },
  "clock-rewind": (a) => { for (let i = 0; i < 11; i++) { const t = i * .055 + i * i * .0012; a.tone(980 - i * 44, .022, t, .03, "triangle", a.combat); } a.hiss(1500, 700, .05, .6); a.tone(120, .06, .64, .12, "triangle", a.combat); },
  "hoist-stop": (a) => { a.tone(108, .07, 0, .18, "triangle", a.combat); for (const [t, l] of [[0, .06], [.045, .045], [.1, .03], [.17, .018]]) a.hiss(2900, 1500, l, .035, t); a.tone(436, .018, .01, .2, "sine", a.combat); },
  "hammer-tell": (a) => { for (let i = 0; i < 6; i++) { a.tone(170 + i * 16, .032 + i * .004, i * .085, .05, "triangle", a.combat); a.hiss(2600, 1700, .03, .03, i * .085); } a.glide(70, 130, .05, 0, .55, "sawtooth"); },
  "drop-hammer": (a) => { a.tone(44, .22, 0, .6, "sine", a.combat); a.tone(88, .10, 0, .3, "triangle", a.combat); a.hiss(1100, 110, .26, .4); for (const [hz, l] of [[233, .05], [371, .035], [598, .02]]) a.tone(hz, l, .006, .7, "sine", a.combat); a.hiss(5200, 2600, .06, .35, .05); },
  "slag-burn": (a) => { a.hiss(5200, 700, .2, .6); a.tone(70, .08, 0, .35, "sine", a.combat); },
  "drip": (a, d) => {
    const near = 1 - Math.min(1, (d.distance ?? 0) / 420);
    if (near > 0) a.glide(1400, 700, .03 * near, 0, .09, "sine");
  },
  // The phase-two second sweep's retell is 12 ticks, so its growl is short and higher.
  "malakor-sweep-tell": (a, d) => d.second ? (a.glide(120, 95, .05, 0, .18, "sawtooth"), a.hiss(700, 300, .08, .16)) : (a.glide(90, 70, .05, 0, .45, "sawtooth"), a.hiss(500, 200, .08, .4)),
  "malakor-slam-tell": (a) => { a.glide(60, 110, .05, 0, .5, "sawtooth"); a.hiss(300, 900, .08, .5); },
  "malakor-charge-tell": (a) => { a.hiss(300, 900, .10, .5); a.glide(55, 80, .05, 0, .5, "sawtooth"); },
  "malakor-hack-tell": (a) => { a.tone(220, .05, 0, .2, "triangle", a.combat); a.hiss(3000, 1500, .08, .2); },
  "malakor-sweep": (a) => { a.hiss(1800, 180, .35, .4); a.tone(110, .06, 0, .3, "triangle", a.combat); },
  "malakor-slam": (a) => { a.tone(45, .16, 0, .8, "sine", a.combat); a.tone(68, .09, 0, .6, "triangle", a.combat); a.hiss(1200, 60, .35, .6); },
  "malakor-charge": (a) => { a.hiss(400, 120, .30, .7); a.glide(70, 50, .06, 0, .7, "sawtooth"); },
  "malakor-wall": (a) => { a.tone(52, .16, 0, .9, "sine", a.combat); a.tone(260, .05, 0, .4, "triangle", a.combat); a.tone(410, .03, .005, .35, "sine", a.combat, 6); a.hiss(2000, 120, .3, .5); },
  "malakor-hack": (a) => { a.hiss(4200, 600, .30, .2); a.tone(330, .07, 0, .3, "triangle", a.combat); a.tone(495, .04, .004, .25, "sine", a.combat); },
  "malakor-scrape": (a) => { a.hiss(2200, 1400, .14, .18); },
  "malakor-roar": (a) => { a.glide(130, 70, .08, 0, 1.1, "sawtooth"); a.glide(195, 105, .04, .02, 1.1, "sawtooth"); a.hiss(700, 180, .18, 1.0); },
  "malakor-stagger": (a) => { a.glide(160, 60, .08, 0, .7, "triangle"); a.tone(174, .05, 0, .3, "triangle", a.combat); a.hiss(920, 170, .18, .3); },
  "malakor-leap": (a) => { a.hiss(300, 1200, .15, .3); },
  "malakor-column": (a) => { a.glide(300, 900, .05, 0, .5, "sine"); a.hiss(1600, 4000, .12, .5); },
  "malakor-rain": (a) => { a.hiss(3000, 2000, .08, .3); a.tone(880, .02, .05, .2, "sine", a.combat); },
  "anvil-break": (a) => { a.hiss(3000, 200, .40, .5); a.tone(60, .12, 0, .6, "sine", a.combat); a.tone(420, .05, 0, .3, "triangle", a.combat); a.tone(633, .03, .006, .25, "sine", a.combat); },
  "boss-seal": (a) => { a.tone(41, .16, 0, 1.2, "sine", a.combat); a.hiss(600, 80, .30, .9); a.tone(1400, .02, .05, .3, "sine", a.combat); },
  "boss-start": (a) => { for (const [hz, l] of [[55, .07], [65.4, .05], [82.4, .05], [110, .03]]) a.tone(hz, l, 0, 1.8, "sawtooth", a.combat); },
  "boss-defeated": (a) => { [220, 165, 110].forEach((hz, i) => a.tone(hz, .05, i * .25, 1.6, "sine", a.combat)); },
  "kindle": (a) => { a.hiss(400, 2400, .15, .5); a.tone(330, .03, .1, .8, "sine", a.combat); a.tone(495, .02, .15, .8, "sine", a.combat); },
  "rest": (a) => { [196, 247, 294].forEach((hz, i) => a.tone(hz, .03, i * .06, 1.6, "sine", a.combat)); },
  "forge": (a) => { a.glide(220, 440, .04, 0, .5, "sine"); a.hiss(800, 2400, .08, .5); },
  "hammer": (a) => {
    if (a.sample(Math.random() < 0.5 ? "anvil-1" : "anvil-2", 0.75, 0.94 + Math.random() * 0.04)) return;
    FOLEY_CLANG(a);
  },
  "saint": (a) => { a.hiss(500, 250, .18, .7); a.tone(80, .04, 0, .7, "triangle", a.combat); a.tone(880, .02, .6, 1.0, "sine", a.combat); a.tone(1320, .012, .65, .8, "sine", a.combat); },
  "present": (a) => { a.hiss(5000, 3000, .08, .25); a.tone(523, .02, .15, .8, "sine", a.combat); },
  "claim": (a) => { a.glide(110, 220, .06, 0, 2.4, "sine"); a.glide(165, 330, .04, .1, 2.3, "sine"); a.tone(440, .02, .4, 2.0, "sine", a.combat); },
  "impale": (a) => { a.tone(70, .14, 0, .5, "sine", a.combat); a.hiss(2400, 300, .30, .35); a.tone(1175, .04, .02, 1.2, "sine", a.combat); },
  // A creak as the lock heats, then the crack 0.69 s in, on its snap (altar.js LOCK_CRACK).
  "lock-break": (a) => { a.glide(90, 140, .03, 0, .6, "sawtooth"); a.tone(55, .12, .69, .8, "sine", a.combat); a.hiss(2600, 300, .30, .5, .69); a.tone(370, .05, .71, .6, "triangle", a.combat); a.tone(555, .03, .72, .5, "sine", a.combat, 5); },
  "chains": (a) => { a.hiss(5000, 1500, .25, .6); [1400, 1900, 2600].forEach((hz, i) => a.tone(hz, .02, i * .05, .25, "sine", a.combat)); },
};
const FOLEY_CLANG = a => { a.hiss(3600, 520, .16, .13); a.tone(312, .075, 0, .22, "triangle", a.combat); a.tone(587, .048, .004, .18, "sine", a.combat, 4); };

export class CathedralAudio {
  constructor() {
    this.voices = new Set();
    this.muted = true;
    this.levels = { master: 1, music: 1, effects: 1, ambience: 1 };   // the player's own, over the mix (settings.js)
    this.samples = {};
    this.bed = null;        // { key, source, gain }
    this.bedKey = null;     // the bed asked for, even before its file has loaded
    this.swingStep = 0;
    this.music = null;       // the looping title theme, while it plays
    this.layer = null;       // the hub layer playing now: { source, gain, end }
    this.nextLayerAt = null; // context time the next hub layer may start
    this.layerStep = 0;
    this.scene = null;
    this.bossTrack = null;   // a Keeper's theme, while his fight runs
  }

  // A music track on the music bus, faded in over fade seconds.
  // loop is true for a file that repeats whole, or [from, to] in seconds for one with an opening.
  startTrack(name, level, loop, fade) {
    const now = this.context.currentTime;
    const source = this.context.createBufferSource();
    source.buffer = this.samples[name];
    source.loop = Boolean(loop);
    if (Array.isArray(loop)) [source.loopStart, source.loopEnd] = loop;
    const gain = this.context.createGain();
    gain.gain.setValueAtTime(0, now);
    gain.gain.linearRampToValueAtTime(level, now + fade);
    source.connect(gain).connect(this.musicBus);
    source.onended = () => { source.disconnect(); gain.disconnect(); };
    source.start(now);
    return { name, source, gain };
  }

  stopTrack(track, fade) {
    const now = this.context.currentTime;
    track.gain.gain.cancelScheduledValues(now);
    track.gain.gain.setValueAtTime(track.gain.gain.value, now);
    track.gain.gain.linearRampToValueAtTime(0, now + fade);
    track.source.stop(now + fade + 0.05);
  }

  // Called every frame with "title" (prologue and title screen), "hub" (a hub room), "boss:<id>"
  // (a Keeper's fight, from his reveal to his fall; "boss:<id>:lift" once its theme lifts,
  // "boss:<id>:hush" while the fight holds it silent), "ending:A" or "ending:B" (once through), or null.
  setScene(scene) {
    if (this.scene !== scene) { this.stopHymn(); this.nextSpireNote = 0; }
    this.scene = scene;
    if (!this.context || this.context.state !== "running") return;
    const now = this.context.currentTime;
    // Her two-note drone stands in for her theme until its file has decoded.
    if (scene === "boss:aurelia" && !this.muted && !this.samples[MUSIC_BOSS.aurelia.name] && now >= this.nextSpireNote) {
      this.tone(110, .025, 0, 1.4, "sine", this.musicBus);
      this.tone(165, .016, 0, 1.0, "sine", this.musicBus);
      this.nextSpireNote = now + 3;
    }
    if (scene === "title" && !this.music && this.samples[MUSIC_TITLE.name]) this.music = this.startTrack(MUSIC_TITLE.name, MUSIC_TITLE.level, true, 3);
    if (scene !== "title" && this.music) { this.stopTrack(this.music, 3); this.music = null; }
    const ending = scene?.startsWith("ending:") ? MUSIC_ENDING[scene.slice(7)] : null;
    if (this.endTrack && this.endTrack.name !== ending?.name) { this.stopTrack(this.endTrack, this.endTrack.fadeOut); this.endTrack = null; }
    if (ending && !this.endTrack && this.samples[ending.name]) this.endTrack = { ...this.startTrack(ending.name, ending.level, false, ending.fadeIn), fadeOut: ending.fadeOut };
    const [, id, part] = scene?.startsWith("boss:") ? scene.split(":") : [];
    const boss = id ? MUSIC_BOSS[id] : null, lift = part === "lift" && boss?.lift, silent = part === "hush" && boss;
    // A Keeper's stillness can take the room's bed too; it comes back when the stillness ends, however it ends.
    const still = Boolean(silent && boss.still);
    if (still !== Boolean(this.stilled)) { this.stilled = still; this.ambience?.gain.setTargetAtTime(still ? 0 : AMBIENCE, now, still ? boss.hush / 4 : 0.3); }
    if (silent && this.bossTrack) { this.stopTrack(this.bossTrack, boss.hush); this.bossTrack = null; }
    // The lift takes over at once, the first part fading beneath it; undecoded, the first part plays on.
    if (lift && this.samples[lift.name]) {
      if (this.bossTrack?.name !== lift.name) {
        if (this.bossTrack) this.stopTrack(this.bossTrack, lift.cross * 2);
        this.bossTrack = { ...this.startTrack(lift.name, lift.level, lift.loop ?? true, lift.cross), fadeOut: boss.fadeOut };
      }
    } else if (this.bossTrack && this.bossTrack.name !== boss?.name) { this.stopTrack(this.bossTrack, this.bossTrack.fadeOut); this.bossTrack = null; }
    if (boss && !silent && !this.bossTrack && this.samples[boss.name]) this.bossTrack = { ...this.startTrack(boss.name, boss.level, boss.loop ?? true, boss.fadeIn), fadeOut: boss.fadeOut };
    if (scene !== "hub") {
      // The schedule is kept, so stepping out of the hub and back does not bring a layer in sooner.
      if (this.layer) { this.stopTrack(this.layer, 3); this.layer = null; }
      this.awayFromHub = true;
      return;
    }
    if (this.nextLayerAt === null) this.nextLayerAt = now + between(HUB_FIRST_GAP);
    if (this.awayFromHub) { this.nextLayerAt = Math.max(this.nextLayerAt, now + HUB_FIRST_GAP[0]); this.awayFromHub = false; }
    if (this.layer && now >= this.layer.end) this.layer = null;
    if (this.layer || now < this.nextLayerAt) return;
    // Take turns among the layers that decoded; a missing file is skipped, not waited on.
    const ready = HUB_LAYERS.filter(n => this.samples[n]);
    if (!ready.length) return;
    let name;
    do name = HUB_LAYERS[this.layerStep++ % HUB_LAYERS.length]; while (!this.samples[name]);
    const end = now + this.samples[name].duration;
    this.layer = { ...this.startTrack(name, HUB_LAYER_LEVEL, false, 4), end };
    this.nextLayerAt = end + between(HUB_GAP);
  }

  // Fetch and decode the recorded files; each cue uses its file once it is ready.
  // Effects and beds load first; the long music files decode after them so they never hold back the room bed.
  async load(path = AUDIO_PATH) {
    const fetchOne = async name => {
      try {
        const response = await fetch(`${path}${name}.ogg`);
        if (!response.ok) return;
        this.samples[name] = await this.context.decodeAudioData(await response.arrayBuffer());
      } catch { /* the procedural voice stays */ }
    };
    const music = name => name.startsWith("music-");
    await Promise.all(SAMPLES.filter(n => !music(n)).map(fetchOne));
    if (this.bedKey) this.setBed(this.bedKey, true);
    await Promise.all(SAMPLES.filter(music).map(fetchOne));
  }

  // One recorded effect on the combat bus. rate varies the pitch slightly so repeats differ.
  sample(name, level = 1, rate = 1) {
    const buffer = this.samples[name];
    if (!buffer) return false;
    const context = this.context;
    const source = context.createBufferSource();
    source.buffer = buffer;
    source.playbackRate.value = rate;
    const gain = context.createGain();
    gain.gain.value = level;
    source.connect(gain).connect(this.combat);
    source.onended = () => { source.disconnect(); gain.disconnect(); };
    source.start();
    return true;
  }

  // A recorded sound looped on the combat bus until stopped (her Hymn's held note), with a short fade
  // on stop so it does not click. Returns null until the file has decoded.
  loopSample(name, level) {
    const buffer = this.samples[name];
    if (!buffer) return null;
    const context = this.context, source = context.createBufferSource(), gain = context.createGain();
    source.buffer = buffer;
    source.loop = true;
    gain.gain.setValueAtTime(0, context.currentTime);
    gain.gain.linearRampToValueAtTime(level, context.currentTime + 0.08);
    source.connect(gain).connect(this.combat);
    source.onended = () => { source.disconnect(); gain.disconnect(); };
    source.start();
    return { stop() {
      const now = context.currentTime;
      gain.gain.cancelScheduledValues(now);
      gain.gain.setValueAtTime(gain.gain.value, now);
      gain.gain.linearRampToValueAtTime(0, now + 0.08);
      source.stop(now + 0.1);
    } };
  }

  // Crossfade to a room's bed (a key of BEDS, or null for silence).
  setBed(key, force = false) {
    if (key === this.bedKey && !force) return;
    this.bedKey = key;
    if (!this.context) return;
    const now = this.context.currentTime, spec = BEDS[key];
    const old = this.bed;
    if (old && old.name === spec?.name) {
      old.gain.gain.setTargetAtTime(spec.level, now, BED_FADE / 3);
      return;
    }
    if (old) {
      old.gain.gain.setTargetAtTime(0, now, BED_FADE / 3);
      old.source.stop(now + BED_FADE * 2);
      old.source.onended = () => { old.source.disconnect(); old.gain.disconnect(); };
      this.bed = null;
    }
    const buffer = spec && this.samples[spec.name];
    if (!buffer) return;
    const source = this.context.createBufferSource();
    source.buffer = buffer;
    source.loop = true;
    const gain = this.context.createGain();
    gain.gain.setValueAtTime(0, now);
    gain.gain.setTargetAtTime(spec.level, now, BED_FADE / 3);
    source.connect(gain).connect(this.ambience);
    // Start each visit at a different point in the loop.
    source.start(now, Math.random() * buffer.duration);
    this.bed = { name: spec.name, source, gain };
  }

  async enable() {
    if (!this.context) {
      const context = this.context = new AudioContext();
      const master = this.master = context.createGain();
      master.gain.value = 0;
      const limiter = context.createDynamicsCompressor();
      master.connect(limiter).connect(context.destination);
      // Between each bus and the master stands the player's own volume for it, so the mix's fades never touch it.
      const own = this.own = {};
      for (const id of ["effects", "ambience", "music"]) { own[id] = context.createGain(); own[id].gain.value = this.levels[id]; own[id].connect(master); }
      this.combat = context.createGain();
      this.combat.gain.value = 0.8;
      this.combat.connect(own.effects);
      this.ambience = context.createGain();
      this.ambience.gain.value = AMBIENCE;
      this.ambience.connect(own.ambience);
      this.musicBus = context.createGain();
      this.musicBus.gain.value = 0.8;
      this.musicBus.connect(own.music);
      this.noise = context.createBuffer(1, Math.ceil(context.sampleRate * 0.6), context.sampleRate);
      let state = 1492;
      const samples = this.noise.getChannelData(0);
      for (let i = 0; i < samples.length; i++) {
        state = (Math.imul(state, 1664525) + 1013904223) >>> 0;
        samples[i] = state / 2147483648 - 1;
      }
    }
    await this.context.resume();
    this.setMuted(false);
    if (!this.loading) this.loading = this.load();
  }

  stopHymn() {
    if (this.hymn) { this.hymn.stop(); this.hymn = null; }
  }

  setMuted(muted) {
    if (muted) this.stopHymn();
    this.muted = muted;
    this.setLoud();
  }
  // Steps out of ten for each kind of sound.
  setVolumes(volume) {
    for (const id of Object.keys(this.levels)) this.levels[id] = gainOf(volume[id]);
    this.setLoud();
  }
  setLoud() {
    if (!this.master) return;
    const now = this.context.currentTime;
    this.master.gain.setTargetAtTime(this.muted ? 0 : 0.54 * this.levels.master, now, 0.02);
    for (const id of Object.keys(this.own)) this.own[id].gain.setTargetAtTime(this.levels[id], now, 0.02);
  }

  setPaused(paused) {
    if (!this.context) return;
    const request = paused ? this.context.suspend() : this.context.resume();
    request.catch(() => {});
  }

  voice(source, output, level, delay, duration, bus) {
    if (this.voices.size >= 32) {
      const first = this.voices.values().next().value;
      first.stop();
      this.voices.delete(first);
    }
    const context = this.context;
    const start = context.currentTime + delay;
    const amp = context.createGain();
    amp.gain.setValueAtTime(0.0001, start);
    amp.gain.exponentialRampToValueAtTime(level, start + 0.012);
    if (Number.isFinite(duration)) amp.gain.exponentialRampToValueAtTime(0.0001, start + duration);
    output.connect(amp).connect(bus);
    this.voices.add(source);
    source.onended = () => {
      source.disconnect();
      if (source !== output) output.disconnect();
      amp.disconnect();
      this.voices.delete(source);
    };
    source.start(start);
    if (Number.isFinite(duration)) source.stop(start + duration + 0.01);
  }

  tone(hz, level, delay, duration, type, bus, cents = 0) {
    const node = this.context.createOscillator();
    node.type = type;
    node.frequency.value = hz;
    node.detune.value = cents;
    this.voice(node, node, level, delay, duration, bus);
    return node;
  }

  // A tone whose pitch slides from one frequency to another (growls, roars, rising shimmers).
  glide(from, to, level, delay, duration, type) {
    const node = this.tone(from, level, delay, duration, type, this.combat);
    const at = this.context.currentTime + delay;
    node.frequency.setValueAtTime(from, at);
    node.frequency.exponentialRampToValueAtTime(to, at + duration);
  }

  hiss(from, to, level, duration, delay = 0) {
    const node = this.context.createBufferSource();
    node.buffer = this.noise;
    const filter = this.context.createBiquadFilter();
    filter.type = "bandpass";
    filter.Q.value = 0.85;
    const at = this.context.currentTime + delay;
    filter.frequency.setValueAtTime(from, at);
    filter.frequency.exponentialRampToValueAtTime(to, at + duration);
    node.connect(filter);
    this.voice(node, filter, level, delay, duration, this.combat);
  }

  play(cue, detail = {}) {
    if (this.muted || this.context?.state !== "running") return;
    if (cue === "blade") {
      this.swingStep = (this.swingStep + 1) % 2;
      if (this.sample(`swing-${this.swingStep + 1}`, 0.75, 0.95 + Math.random() * 0.1)) return;
    } else if (cue === "anvil") {
      // Cassian's hammer: fainter with distance, silent beyond ANVIL_REACH.
      const near = 1 - Math.min(1, (detail.distance ?? 0) / ANVIL_REACH);
      if (near <= 0) return;
      if (this.sample(Math.random() < 0.5 ? "anvil-1" : "anvil-2", 0.06 + 0.5 * near * near, 0.97 + Math.random() * 0.06)) return;
      // Until the files load, the procedural clang stands in only when the Vessel is close.
      if (near > 0.6) this.play("clang");
      return;
    } else if (cue === "quill") {
      // Roland writing at his desk: one stroke per writing cycle, near his desk only; no fallback.
      const near = 1 - Math.min(1, (detail.distance ?? 0) / QUILL_REACH);
      if (near > 0) this.sample(Math.random() < 0.5 ? "quill-1" : "quill-2", 0.45 * near, 0.96 + Math.random() * 0.08);
      return;
    } else if (cue === "door") {
      if (this.sample("door", 0.7)) return;
    } else if (cue === "land" && (detail.distance ?? 0) > SHAKE_FALL_START && this.samples["land-heavy"]) {
      // Falls deep enough to shake the camera land with weight; deeper falls land harder.
      const depth = Math.min(1, (detail.distance - SHAKE_FALL_START) / 200);
      this.sample("land-heavy", 0.35 + 0.55 * depth, 1.08 - 0.16 * depth);
      return;
    }
    const recorded = RECORDED[cue];
    if (recorded && this.sample(cue, recorded[0], 1 + (Math.random() * 2 - 1) * recorded[1])) return;
    if (FOLEY[cue]) { FOLEY[cue](this, detail); return; }
    if (cue === "bell" || cue === "altar") {
      const root = cue === "altar" ? 147 : 220;
      [[0.5,.18,1.2],[1,.2,1.8],[2.01,.12,1.2],[2.76,.08,.92],[4.15,.045,.66],[5.42,.022,.46]].forEach(([partial,level,duration],i)=>
        this.tone(partial*root,level,i*.003,duration,"sine",this.combat,i%2?2:-2));
      this.hiss(5200,740,.12,.18);
    } else if (cue === "blade") {
      this.hiss(3100,520,.18,.16);
      this.tone(695,.055,0,.12,"triangle",this.combat);
      this.tone(1127,.035,.002,.09,"sine",this.combat);
    } else if (cue === "whip") {
      this.hiss(5100,220,.3,.14);
      this.tone(940,.025,.025,.08,"triangle",this.combat);
    } else if (cue === "clang") {
      this.hiss(3600,520,.16,.13);
      this.tone(312,.075,0,.22,"triangle",this.combat);
      this.tone(587,.048,.004,.18,"sine",this.combat,4);
      this.tone(941,.027,.008,.12,"sine",this.combat,-6);
    } else if (cue === "armor") {
      this.hiss(920,170,.18,.16);
      this.tone(174,.06,0,.2,"triangle",this.combat);
      this.tone(261,.035,.006,.14,"sine",this.combat,-5);
    } else if (cue === "fell") {
      // An enemy falls: a low iron thud under a short ring.
      this.tone(98,.07,0,.32,"triangle",this.combat);
      this.tone(147,.04,.01,.24,"sine",this.combat,-3);
    } else if (cue === "parry") {
      this.tone(784,.09,0,.55,"sine",this.combat);
      this.tone(1178,.055,.006,.43,"sine",this.combat,5);
      this.tone(1568,.026,.012,.31,"triangle",this.combat,-4);
    } else if (cue === "focus") {
      this.tone(55,.08,0,.72,"sine",this.combat);
      this.tone(82.4,.052,.025,.64,"triangle",this.combat,-3);
      this.tone(110,.03,.05,.52,"sine",this.combat,2);
    } else if (cue === "step") {
      this.hiss(380,130,.065,.07);
      this.tone(92,.024,0,.055,"triangle",this.combat);
    } else if (cue === "swap") {
      this.hiss(3400,680,.12,.095);
      this.tone(880,.045,0,.09,"triangle",this.combat);
      this.tone(1318,.025,.014,.1,"sine",this.combat,3);
    } else if (cue === "kick") {
      this.hiss(620,160,.12,.09);
      this.tone(124,.04,0,.13,"triangle",this.combat);
    } else if (cue === "jump") {
      this.hiss(340,720,.07,.075);
    } else if (cue === "flap") {   // the black wings, beaten once
      this.hiss(300,1100,.09,.06);
      this.hiss(900,140,.13,.16);
    } else if (cue === "door") {
      this.hiss(260,90,.09,.32);
      this.tone(73.4,.05,0,.4,"sine",this.combat);
      this.tone(110,.025,.04,.3,"triangle",this.combat,-4);
    } else if (cue === "rung") {   // a hand and a boot on old wood
      this.tone(196+(this.rung=((this.rung??0)+1)%3)*17,.034,0,.06,"triangle",this.combat);
      this.hiss(1500,420,.045,.05);
    } else if (cue === "wall") {
      this.hiss(900,260,.08,.07);
      this.tone(150,.02,0,.05,"triangle",this.combat);
    } else if (cue === "land") {
      this.hiss(520,110,.10,.12);
      this.tone(94,.04,0,.10,"triangle",this.combat);
    } else if (cue === "splash") {
      this.hiss(2400,180,.22,.42);
      this.hiss(700,90,.12,.6);
      this.tone(62,.05,0,.5,"sine",this.combat);
    } else if (cue === "organ") {
      for (const [hz, level] of [[110,0.095],[165,0.052],[220,0.038],[330,0.018]]) {
        this.tone(hz, level, 0, 0.85, "triangle", this.combat);
      }
    } else if (cue.startsWith("voice:")) {
      // A soft murmur per typed syllable, pitched per speaker (V1 voiceChime).
      const root = { cassian: 131, maelis: 294, vespera: 392, roland: 165 }[cue.slice(6)] ?? 220;
      this.voiceStep = ((this.voiceStep ?? 0) + 1) % 5;
      const hz = root * [1, 1.12, 0.94, 1.06, 0.89][this.voiceStep];
      this.tone(hz, .022, 0, .07, "triangle", this.combat);
      this.tone(hz * 2.01, .008, .004, .05, "sine", this.combat);
    } else {
      this.hiss(750, 120, 0.2, 0.22);
    }
  }
}
