// Milestone 3.8 art: the forging at Cassian's anvil. The Remembrance (for Malakor, the Fifth Link)
// leaves the Vessel and settles on the anvil face, heats through three blows, each a burst of
// sparks, then rises again: as the forged weapon (a coiled chain-whip with its hook) or as an Ember,
// a white-hot mote that arcs into the Vessel's chest. Drawn in code (AGENTS.md).
import { FORGING } from "./forge.js";
import { hash } from "./materials.js";
import { lowNote, wingBlades } from "./pride-art.js";
import { bentPenny, chakram } from "./greed-art.js";
import { bellStaff, quietClapper } from "./sloth-art.js";
import { glassBack, mirageSpear } from "./envy-art.js";
import { cinderScythe, wickEnd } from "./lust-art.js";
import { lampreyGreatsword, supperToken } from "./gluttony-art.js";

const IRON = [0.24, 0.22, 0.28], IRON_RIM = [0.62, 0.58, 0.70], RED = [0.78, 0.20, 0.10], HOT = [1.0, 0.56, 0.22], WHITE = [1.0, 0.90, 0.70];
const EMBER_RIM = [0.86, 0.44, 0.18];
// The Ember is Soul, not iron: the violet of the Vessel's Soul effects, white at its core.
const SOUL = [0.80, 0.64, 1.0], SOUL_CORE = [0.96, 0.92, 1.0];
const ease = t => t * t * (3 - 2 * t);
const heatColour = h => h > 0.75 ? WHITE : h > 0.45 ? HOT : h > 0.15 ? RED : IRON;

// Cassian's hammer during the forging (npc-rig's 100-tick cycle: raised over ticks 40-68, down at
// 68): the raise is timed so each fall lands on one of the forging's blows.
export function forgeHammerTick(t) {
  const blows = FORGING.blows;
  if (t < blows[0] - 28) return 20;
  if (t < blows[0]) return 68 - (blows[0] - t);
  for (let i = 0; i < blows.length; i++) {
    const b = blows[i], next = blows[i + 1];
    if (next === undefined) return Math.min(99, 68 + (t - b));
    if (t < next) return t - b < 6 ? 68 + (t - b) : Math.round(40 + (t - b - 6) * 28 / (next - b - 6));
  }
  return 20;
}

// An upright oval link, 9 wide and 13 tall with a 2 px wall, at (x, y): cold iron with an ember
// rim (the Remembrance as the Vessel carries it), then red, orange and white as it heats, with a
// halo once hot.
function link(rect, x, y, heat) {
  const body = heatColour(heat), e = heat > 0.15 ? 0.5 + heat * 1.2 : 0.1;
  for (let a = 0; a < 48; a++) {
    const t = a / 48 * Math.PI * 2, c = Math.cos(t), s = Math.sin(t);
    for (const k of [0, 1]) {
      const px = Math.round(x + c * (4 - k)), py = Math.round(y + s * (6 - k));
      const rim = heat <= 0.15 && k === 0 && (c < -0.3 || s < -0.5);
      rect(px, py, 1, 1, rim ? EMBER_RIM : body, { z: 0.14, e: rim ? 0.5 : e });
    }
  }
  if (heat > 0.3) for (let a = 0; a < 16; a++) {
    const t = a / 16 * Math.PI * 2;
    rect(Math.round(x + Math.cos(t) * 6), Math.round(y + Math.sin(t) * 8), 1, 1, HOT, { z: 0.141, e: 0.35 * heat });
  }
}

// The forged chain-whip as it rises: a grip, a coil of open links glowing from the anvil and
// cooling as it flies, and the hook. Held across, not hanging, so it does not read as a chain of
// the room.
function whip(rect, x, y, spin, glow) {
  const hot = glow > 0.5 ? HOT : glow > 0.2 ? EMBER_RIM : IRON_RIM, e = 0.4 + glow * 1.2;
  rect(x - 12, y - 1, 6, 3, [0.30, 0.18, 0.12], { z: 0.14 }); rect(x - 12, y - 1, 6, 1, [0.52, 0.34, 0.22], { z: 0.139 });   // the grip
  rect(x - 6, y - 2, 1, 5, IRON_RIM, { z: 0.14, e: 0.4 });
  // The coil: eight links round a loop of radius 7, alternately open (a ring) and edge-on (a bar).
  for (let i = 0; i < 8; i++) {
    const t = spin + i / 8 * Math.PI * 2, cx = Math.round(x + Math.cos(t) * 7), cy = Math.round(y + Math.sin(t) * 6);
    if (i % 2) { rect(cx - 1, cy, 3, 1, hot, { z: 0.14, e }); }
    else {
      rect(cx - 1, cy - 1, 3, 1, hot, { z: 0.14, e }); rect(cx - 1, cy + 1, 3, 1, hot, { z: 0.14, e: e * 0.7 });
      rect(cx - 2, cy, 1, 1, hot, { z: 0.14, e }); rect(cx + 2, cy, 1, 1, hot, { z: 0.14, e });
    }
  }
  // The hook, trailing out of the coil.
  const hx = x + 9, hy = y + 6;
  rect(hx, hy, 3, 1, hot, { z: 0.14, e }); rect(hx + 3, hy - 3, 1, 3, hot, { z: 0.14, e }); rect(hx + 2, hy - 4, 1, 1, WHITE, { z: 0.139, e: 1 });
  if (glow > 0.1) for (let i = 0; i < 6; i++) rect(x - 8 + Math.round(hash(i, Math.floor(spin * 4)) * 18), y + 8 + (i % 3), 1, 1, HOT, { z: 0.141, e: glow });
}

export function paintForging(rect, game) {
  const f = game.forging;
  if (!f) return;
  // The Remembrance on the anvil and the weapon off it, by wing: Malakor's link and the
  // Chain-Whip, Aurelia's bell shard and the Wing-Blades, Midas-Vane's penny and the Chakram.
  // Obediah's clapper and the Bell-Staff, Syrinx's glass and the Twin-Spear, Ignis's wick and the Scythe,
  // Vorag's token and the Greatsword.
  const piece = (x, y, heat) => f.wing === 2 ? supperToken(rect, x, y, { heat, tick: game.tick, turn: 0 }) : f.wing === 1 ? lowNote(rect, x, y, { heat, tick: game.tick }) : f.wing === 3 ? quietClapper(rect, x, y, { heat, tick: game.tick }) : f.wing === 4 ? bentPenny(rect, x, y, { heat, tick: game.tick }) : f.wing === 5 ? glassBack(rect, x, y - 2, { heat, tick: game.tick }) : f.wing === 6 ? wickEnd(rect, x, y, { heat, tick: game.tick }) : link(rect, x, y, heat);
  const weapon = f.wing === 2 ? lampreyGreatsword : f.wing === 1 ? wingBlades : f.wing === 3 ? bellStaff : f.wing === 4 ? (r, x, y, spin, glow) => chakram(r, x, y + 4, spin, glow) : f.wing === 5 ? mirageSpear : f.wing === 6 ? cinderScythe : whip;
  const { tick, player } = game, t = f.age, anvil = { x: f.x - 2, y: f.feet - 22 };
  const vessel = { x: player.x, y: player.feet - 14 };
  const [b0, , b2] = FORGING.blows;
  // To the anvil: the Remembrance lifts from the Vessel, arcs over and settles on the anvil face,
  // a trail of embers behind it.
  if (t < b0 - 4) {
    const at = k => { const u = ease(Math.max(0, k) / (b0 - 4)); return [Math.round(vessel.x + (anvil.x - vessel.x) * u), Math.round(vessel.y + (anvil.y - vessel.y) * u - 22 * Math.sin(u * Math.PI))]; };
    for (let k = 1; k <= 5; k++) { const [tx, ty] = at(t - k * 2); rect(tx, ty, 1, 1, EMBER_RIM, { z: 0.141, e: 0.8 * (1 - k / 6) }); }
    const [lx, ly] = at(t);
    piece(lx, ly, 0);
  } else if (t < FORGING.rise) {
    piece(anvil.x, anvil.y, Math.min(1, (t - b0 + 4) / (b2 - b0 + 8)));
  }
  // Each blow: a white star where the hammer lands and a wide fan of sparks.
  for (const b of FORGING.blows) {
    const s = t - b;
    if (s < 0 || s > 26) continue;
    if (s < 5) {
      const k = 1 - s / 5;
      rect(anvil.x - 9, anvil.y - 7, 19, 1, WHITE, { z: 0.137, e: 2.4 * k });
      rect(anvil.x, anvil.y - 13, 1, 13, WHITE, { z: 0.137, e: 2.4 * k });
      rect(anvil.x - 2, anvil.y - 9, 5, 5, WHITE, { z: 0.137, e: 2 * k });
    }
    for (let i = 0; i < 26; i++) {
      const u = s / 26, ang = -Math.PI * (0.05 + 0.9 * hash(i, b)), v = 18 + hash(b, i) * 40;
      const px = Math.round(anvil.x + Math.cos(ang) * v * u), py = Math.round(anvil.y - 7 + Math.sin(ang) * v * u + 30 * u * u);
      rect(px, py, i % 4 ? 1 : 2, 1, i % 3 ? HOT : WHITE, { z: 0.137, e: 2 * (1 - u) });
    }
  }
  // The rise: the forged weapon, or the Ember, from the anvil to the Vessel.
  if (t >= FORGING.rise) {
    const u = ease(Math.min(1, (t - FORGING.rise) / (FORGING.ticks - FORGING.rise - 16))), arrived = t >= FORGING.ticks - 16;
    const x = Math.round(anvil.x + (vessel.x - anvil.x) * u), y = Math.round(anvil.y - 34 * Math.sin(u * Math.PI) + (vessel.y - anvil.y) * u);
    if (f.choice === "weapon") {
      if (!arrived) weapon(rect, x, y - 10, tick * 0.12, 1 - u * 0.7);
    } else if (!arrived) {
      // The Ember: a Soul-violet flame with a white core and a halo, trailing sparks.
      rect(x - 2, y - 2, 5, 5, SOUL, { z: 0.138, e: 1.8 });
      rect(x - 1, y - 4, 3, 2, SOUL, { z: 0.138, e: 1.6 }); rect(x, y - 6, 1, 2, SOUL, { z: 0.138, e: 1.4 });
      rect(x - 1, y - 1, 3, 3, SOUL_CORE, { z: 0.137, e: 2.4 });
      for (let a = 0; a < 12; a++) { const r = a / 12 * Math.PI * 2; rect(Math.round(x + Math.cos(r) * 5), Math.round(y + Math.sin(r) * 5), 1, 1, SOUL, { z: 0.139, e: 0.5 }); }
      for (let k = 1; k < 8; k++) rect(Math.round(x + (anvil.x - x) * k * 0.035), Math.round(y + k * 2), 1, 1, SOUL, { z: 0.139, e: 1.2 * (1 - k / 8) });
    }
    // Arrival: a ring of light closes on the Vessel.
    if (arrived) {
      const k = (t - (FORGING.ticks - 16)) / 16, r = 14 * (1 - k) + 3;
      for (let i = 0; i < 16; i++) {
        const a = i / 16 * Math.PI * 2;
        rect(Math.round(vessel.x + Math.cos(a) * r), Math.round(vessel.y + Math.sin(a) * r), 1, 1, f.choice === "weapon" ? HOT : SOUL, { z: 0.138, e: 1.6 * (1 - k) });
      }
    }
  }
}

export function forgingLights(game) {
  const f = game.forging;
  if (!f) return [];
  const t = f.age, out = [{ x: f.x, y: f.feet - 22, radius: 70, color: HOT, intensity: 0.6 + Math.min(1, t / 90), shadow: false }];
  for (const b of FORGING.blows) if (t >= b && t < b + 10) out.push({ x: f.x, y: f.feet - 24, radius: 120, color: WHITE, intensity: 2.4 * (1 - (t - b) / 10), shadow: false });
  if (t >= FORGING.rise) out.push({ x: game.player.x, y: game.player.feet - 14, radius: 50, color: f.choice === "weapon" ? HOT : SOUL, intensity: 1.2, shadow: false });
  return out;
}
