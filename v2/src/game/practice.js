import { Camera } from "../engine/camera.js";
import { hitsBox, rect } from "../engine/physics.js";
import { RELICS } from "./armory.js";
import { Player } from "./player.js";
import { Talk, speakerAt, speakerX } from "./npcs.js";
import { hammerLands, quillStarts } from "./npc-rig.js";
import { LEVER, dryFlood, leverAt, stepFlood } from "./cistern.js";
import { arrivalAt, buildRoom, doorAt, poolAt, portalAt, verticalExitAt } from "./rooms.js";
import { CONFIG } from "../config.js";
import { caps } from "./progression.js";
import { Actor, KINDS, actorKey, spawnActors } from "./actors.js";
import { CLAIM, LOCK_CUE, LOCK_TICKS, RITE, altarAt, altarConversation, gateBarred } from "./altar.js";
import { stepHazards } from "./hazards.js";
import { commitEnding, endingVeil, startEpilogue, startSealing, stepEnding } from "./ending.js";
import { canFree, vesperaFree } from "./vespera.js";
import { startTearing, stepTearing, tearingReady, tearingVeil } from "./tearing.js";
import { carry } from "./nehushtar-heights.js";
import { stepDecks } from "./decks.js";
import { armFor, firmUnder, skyFall, stepSky } from "./ascent.js";
import { FORGED_LINE, FORGING, forgeTopic } from "./forge.js";
import { SAINT, emptyNiche, pageConversation, pageTitle, presentTopics, saintAt } from "./confessions.js";
import { conversation } from "./npcs.js";
import { equipWeapon } from "./weapons.js";
import { owned } from "../engine/storage.js";
import { LIFT, rideOffset, rideVeil } from "./lift.js";
import { signAt, signConversation } from "./beyond.js";
import { DOOR_WATCH, OPENING, doorConversation, doorInView, greatDoorAt } from "./door.js";

// Rooms where the story Vessel's place is saved on arrival (until rest stations exist, 3.5): the
// Narthex is safe ground, so arriving in it is a checkpoint. So is the Great Door hall (4.2).
export const CHECKPOINT_ROOMS = new Set(["ring", "west-walk", "east-walk", "choir-gallery", "undercroft", "door-hall"]);

// Solid ground or a shelf directly under (x, feet). A moving deck never counts.
function footing(room, x, feet) {
  const y = feet + 1;
  for (const t of room.map.query(x, y, 1, 1)) if (x >= t.x && x < t.x + t.w && y >= t.y && y < t.y + t.h) return true;
  return room.map.shelves.some(s => !s.deck && x >= s.x && x < s.x + s.w && Math.abs(s.y - feet) < 1);
}
const DROWN_LOCK = 18;
// Resting at a rest station: the Vessel kneels this long, still, while the shrine flares.
export const REST_TICKS = 48, REST_REACH = 16;
// The rest station the Vessel stands at, grounded on its floor.
export function restAt(room, player) {
  const r = room.rest;
  return r && player.b.grounded && Math.abs(player.feet - r.feet) < 1 && Math.abs(player.x - r.x) <= REST_REACH ? r : null;
} // ticks of held-still input after a drowning, so a held key cannot walk off again

function stepTarget(target, player) {
  if (!target) return;
  target.tell = target.active = null;
  target.flash = Math.max(0, target.flash - 1);
  if (target.hp <= 0) {
    target.timer = 0;
    if (++target.reset === 90) {
      target.hp = 24;
      target.reset = 0;
    }
    return;
  }
  if (!target.timer) {
    if (Math.abs(player.x - target.x) > 52 || Math.abs(player.feet - target.feet) > 16) return;
    const direction = player.x < target.x ? -1 : 1;
    target.direction = direction;
    target.lane = rect(target.x + (direction < 0 ? -52 : 0), target.feet - 19, 52, 19);
  }
  target.timer++;
  if (target.timer <= 30) target.tell = target.lane;
  else if (target.timer <= 38) {
    target.active = target.lane;
    if (hitsBox(target.active, player.b)) player.hurt(8, target.x);
  } else if (target.timer === 94) target.timer = 0;
}

// Doors fade to black before the Vessel goes through and fade back in on the far side; a
// stacked-room edge (mid-fall or mid-climb) takes a short dip instead, so play never pauses there.
export const DOOR_FADE_OUT = 12, DOOR_FADE_IN = 18, EDGE_FADE = 12, EDGE_VEIL = 0.55;

export class Practice {
  // Without a campaign this is the practice build (a stripped Vessel, nothing saved). With one
  // (`{ campaign, persist }`) it is the story: the Vessel wears what the record says, arrival in
  // a checkpoint room saves through `persist(record)`, and death returns it to the checkpoint.
  constructor(cue = () => {}, start = "chamber", { campaign = null, persist = null, weapon = 0, signed = false, slain = false, freed = false } = {}) {
    this.cue = cue;
    this.practiceWeapon = weapon;
    this.practiceSigned = signed; // ?signed=1: all seven pages carry Roland's name (5.5)
    this.practiceSlain = slain; // ?ending=a: Vespera already dead, the seal failing (5.6)
    this.practiceFreed = freed; // ?ending=b: Vespera already freed (5.9a)
    this.start = start;
    this.camera = new Camera();
    this.tick = 0;
    this.story = null;
    this.persist = persist;
    if (campaign) this.begin(campaign, persist);
    else this.reset();
  }

  // The practice Vessel: no Relics, the Oathblade, and the weapon ?weapon= asked for already in hand (5.1).
  stripped() {
    const w = this.practiceWeapon, state = {
      gates: RELICS.map(relic => this.restored?.has(relic.id) ? null : relic.id), spent: w ? { [w - 1]: "weapon" } : {}, slots: [0, w || null], active: w ? 1 : 0, hp: 3, soul: 0,
    };
    // Relics returned on the Ascent stay returned (5.4c).
    if (this.restored?.size) { const cap = caps(state); state.hp = cap.hp; state.soul = cap.soul; }
    return new Player(state, this.cue);
  }

  // Start the story from a campaign record (New Game or Continue), resting at its checkpoint.
  begin(record, persist = this.persist) {
    this.story = record;
    this.bossesDown = new Set(); // A practice kneel or a previous campaign cannot clear this record's fights.
    this.persist = persist;
    this.campaign = record;
    this.ending = null;
    this.tearing = null;
    this.respawn(false);
    // Closed before its epilogue was read, an ending opens again on it (5.6).
    if (record.ending && !record.ending.seen) startEpilogue(this);
  }

  // Back to the checkpoint with full Wards, as after resting. A death counts and is saved.
  respawn(died = true) {
    const record = this.story;
    if (died) record.deaths++;
    record.hp = caps(record).hp;
    // Resting, dying or loading brings regular enemies back (WORLD); a boss brought to his knees stays down.
    this.cleared = new Set(this.bossesDown ??= new Set());
    this.player = new Player(record, this.cue);
    const { room, x, feet } = record.checkpoint;
    this.enter(room);
    if (x !== null) {
      this.player.place(x, feet);
      this.camera.reset(this.room, this.player);
      this.fallApex = this.player.feet;
      this.safe = { x, feet };
    }
    if (died) this.save();
  }

  // The shrines whose candle the Vessel has lit (story: saved in the record).
  get litShrines() { return this.story ? (this.story.shrines ??= []) : [...(this.kindled ??= new Set())]; }
  shrineLit(id) { return this.litShrines.includes(id); }

  // Reaching a shrine lights the Vessel's candle for the fallen there and makes it the checkpoint
  // (a death returns here), without kneeling. Up at it kneels to rest.
  kindle(station) {
    const { room } = this, point = { room: room.id, x: station.x, feet: station.feet };
    const fresh = !this.shrineLit(room.id);
    if (this.story) {
      if (fresh) this.story.shrines.push(room.id);
      const c = this.story.checkpoint;
      if (fresh || c.room !== point.room || c.x !== point.x) { this.story.checkpoint = point; this.save(); }
    } else {
      this.kindled.add(room.id);
      this.shrine = point;
    }
    if (fresh) { this.kindledAt = { tick: this.tick, room: room.id }; this.cue("kindle", { x: station.x }); }
  }

  // Practice only: back to the lit shrine with full Wards, as the story's respawn does.
  respawnAtShrine() {
    const { room, x, feet } = this.shrine;
    this.cleared = new Set(this.bossesDown ??= new Set());
    this.player = this.stripped();
    this.enter(room);
    this.player.place(x, feet);
    this.camera.reset(this.room, this.player);
    this.fallApex = feet;
    this.safe = { x, feet };
  }

  // Rest at the room's rest station: full Wards, the regular enemies back (WORLD), and in the
  // story the station becomes the checkpoint and the record is saved.
  rest(station) {
    const { player, room } = this;
    player.hp = caps(player.state).hp;
    player.b.vx = 0;
    player.action = null;
    this.cleared = new Set(this.bossesDown ??= new Set());
    room.actors = this.spawn(room);
    this.resting = { age: 0, x: station.x };
    this.kindle(station);
    if (this.story) this.save();
    this.lastRest = { tick: this.tick, room: room.id, x: station.x };
    this.safe = { x: player.x, feet: player.feet };
    this.cue("rest");
  }

  // The room's actors for this life. A fallen Keeper (the story's kills, or a practice win this
  // session) is placed kneeling and spent rather than brought back to fight.
  spawn(room) {
    const spent = new Set();
    for (const s of room.actorSpecs ?? []) {
      const key = actorKey(room.id, s.id);
      if (KINDS[s.kind].boss && (this.bossesDown?.has(key) || this.keepersDown.includes(room.wing))) spent.add(key);
    }
    // Vespera (5.5): what became of her is the campaign's, not this session's.
    const fate = this.campaign?.vespera, hers = room.actorSpecs?.find(s => s.kind === "vespera");
    if (hers && fate) spent.add(actorKey(room.id, hers.id));
    const actors = spawnActors(room, this.cleared, spent);
    if (hers && fate === "freed") KINDS.vespera.spend(actors.find(a => a.kind === "vespera"), "freed");
    return actors;
  }

  // Ending A, chosen at the gate (5.6): saved before anything is shown, or not begun at all.
  beginEnding(id) {
    const record = this.keepRecord(), was = commitEnding(record, id), result = this.save();
    if (result && result.ok === false) { for (const k of Object.keys(was)) record[k] = was[k]; return false; }
    startSealing(this);
    return true;
  }
  // Ending B (5.10), kept at the last blow itself. The Vessel in hand keeps its Relics to the end of the road; the
  // record behind it goes back to the shrine. Should the disk refuse, it is tried again when the summary has been read.
  winFight() {
    this.keepRecord();
    this.player.state = structuredClone(this.player.state);
    commitEnding(this.story ?? this.campaign, "B");
    this.save();
  }
  // Practice has no record of its own: an ending there is told from the session.
  keepRecord() {
    return this.story ?? Object.assign(this.campaign, { gates: this.player.state.gates.slice(), spent: { ...this.player.state.spent }, elapsedTicks: this.tick, deaths: 0 });
  }
  // The summary read: Continue wakes the Vessel at the shrine before Vespera's fight. `ended` shows the title (main.js).
  finishEnding() {
    this.ending = null;
    if (!this.story) return this.reset();
    this.story.ending.seen = true;
    const cap = caps(this.story);
    this.player.hp = cap.hp; this.player.soul = Math.min(this.player.soul, cap.soul);
    this.save();
    this.begin(this.story);
    this.ended = true;
  }

  // Vespera is dead, or freed: kept the moment it happens.
  settleVespera(fate) {
    if (this.campaign.vespera) return;
    this.campaign.vespera = fate;
    this.save();
  }

  // Nehushtar's stage breaks under him and the six stones take shape under the Vessel (5.9b): the same fight, carried up.
  breakStage() {
    this.fade = { kind: "out", age: 0, length: DOOR_FADE_OUT * 2, then: () => {
      const was = this.room.actors.find(a => a.kind === "nehushtar"), { hp, soul } = this.player;
      this.room.sealed = false; this.travel(this.room.doors.find(d => d.to === "last-climb"));
      Object.assign(this.player, { hp, soul }); if (was) carry(this.room.actors.find(a => a.kind === "nehushtar"), was);
    } };
  }
  // He is gone, and the dawn fades to Ending B.
  endFight() {
    this.fade = { kind: "out", age: 0, length: DOOR_FADE_OUT * 4, then: () => { this.wonLast = this.tick; startEpilogue(this); } };
  }

  // Keepers fallen: the story's kills, or the practice build's wins this session.
  get keepersDown() { return this.story ? this.story.kills : [...(this.practiceKills ??= new Set())]; }
  // Whether the Great Door has opened: the story's record, or the practice session's.
  get doorOpened() { return this.story ? Boolean(this.story.opened) : Boolean(this.practiceOpened); }
  // Locks on the Ring the Vessel has seen break.
  get locksBroken() { return this.story ? (this.story.locks ??= []) : [...(this.practiceLocks ??= new Set())]; }

  // Impale a Relic on a paid arch's altar (the altar's confirm calls this). The record is saved
  // before the ritual's first frame, so a reload in the middle of it finds the gate paid; if the
  // save fails nothing is given. Returns whether the Relic was taken.
  impale(altar, id) {
    const record = this.story, { player } = this;
    if (!record || (CONFIG.IS_DEMO && altar.wing !== 0) || record.gates[altar.wing] || record.gates.includes(id)) return false;
    const before = { gate: record.gates[altar.wing], checkpoint: record.checkpoint };
    record.gates[altar.wing] = id;
    record.checkpoint = { room: this.room.id, x: player.x, feet: player.feet };
    const cap = caps(record);
    player.hp = Math.min(player.hp, cap.hp);
    player.soul = Math.min(player.soul, cap.soul);
    const result = this.save();
    if (result && result.ok === false) {
      record.gates[altar.wing] = before.gate;
      record.checkpoint = before.checkpoint;
      return false;
    }
    player.b.vx = 0;
    player.action = null;
    this.rite = { age: 0, wing: altar.wing, relic: id, x: altar.x, feet: altar.feet };
    this.cue("altar", { x: altar.x });
    return true;
  }

  // Spend a Remembrance at Cassian's forge (the forge's confirm calls this): saved before the
  // forging is seen; a failed save spends nothing. Returns whether it was spent.
  forge(wing, choice) {
    const record = this.story;
    if (!record || !record.kills.includes(wing) || record.spent[wing] || !["weapon", "ember"].includes(choice)) return false;
    record.spent[wing] = choice;
    const result = this.save();
    if (result && result.ok === false) { delete record.spent[wing]; return false; }
    const npc = this.room.npcs.find(n => n.id === "cassian");
    this.player.b.vx = 0;
    this.player.action = null;
    this.forging = { age: 0, wing, choice, x: npc.x + 14, feet: npc.feet };
    this.cue("forge", { x: npc.x });
    return true;
  }

  // Equip an owned weapon in slot 0 or 1 (the Armory calls this); the story saves it. A failed
  // save puts the slots back. Returns whether it was equipped.
  equip(slot, id) {
    const state = this.player.state, before = { slots: [...state.slots], active: state.active };
    try { equipWeapon(state, slot, id, owned); } catch { return false; }
    this.player.active = state.active;
    const result = this.save();
    if (result && result.ok === false) { Object.assign(state, before); this.player.active = before.active; return false; }
    this.cue("swap");
    return true;
  }

  // Up at a carved saint's face: it swings aside and its page is kept (the story saves it first;
  // if the save fails the face stays shut). Then the page is read in the dialogue box.
  openSaint(saint) {
    const pages = this.campaign.pages;
    if (pages.includes(saint.page)) return false;
    pages.push(saint.page);
    const result = this.save();
    if (result && result.ok === false) { pages.splice(pages.indexOf(saint.page), 1); this.note = "The face would not move: the game could not be saved."; return false; }
    this.player.b.vx = 0;
    this.player.action = null;
    this.saintOpen = { age: 0, saint };
    this.cue("saint", { x: saint.x });
    return true;
  }

  // Present a found page to Sir Roland: saved before his reply. The seventh redeems him.
  present(i) {
    const record = this.campaign;
    if (!record.pages.includes(i) || record.presented.includes(i)) return false;
    record.presented.push(i);
    record.rolandRedeemed = record.presented.length === 7;
    const result = this.save();
    if (result && result.ok === false) { record.presented.pop(); record.rolandRedeemed = false; return false; }
    this.cue("present");
    return true;
  }

  // The talk for an NPC, with the forge (Cassian) and the pages to present (Roland).
  npcTalk(npc) {
    const c = conversation(npc.id, this.campaign, pageTitle);
    const extra = npc.id === "cassian" ? [forgeTopic(this)].filter(Boolean) : npc.id === "roland" ? presentTopics(this) : [];
    return new Talk(npc, this.campaign, this.cue, { ...c, topics: [...extra, ...c.topics] });
  }

  // A Keeper brought to his knees: once his line has shown, the claim begins. The story saves the
  // victory and a checkpoint before the Great Door before its first frame (a reload during the claim
  // resumes at the Door with the Keeper fallen and his lock still to break).
  beginClaim(actor) {
    const wing = this.room.wing, record = this.story;
    if (record) {
      if (!record.kills.includes(wing)) record.kills.push(wing);
      record.checkpoint = { room: "door-hall", x: DOOR_WATCH.x, feet: DOOR_WATCH.feet };
      this.player.hp = caps(record).hp;
      this.save();
    } else (this.practiceKills ??= new Set()).add(wing);
    this.player.b.vx = 0;
    this.player.action = null;
    this.claim = { age: 0, wing, x: actor.x, feet: actor.feet };
    this.cue("claim", { wing });
  }

  // A Keeper on his knees whose claim has not begun.
  get unclaimed() {
    return !this.room || this.claim || this.keepersDown.includes(this.room.wing) ? null
      : this.room.actors?.find(a => a.spec.claim && a.state === "defeated" && !a.spent && Number.isFinite(a.defeatedAt)) ?? null;
  }

  // After the claim: down to the Great Door, the Vessel standing on the dais before it, where the
  // Keeper's lock breaks. The Vessel takes the lift home itself.
  arriveAtDoor() {
    this.enter("door-hall");
    this.player.place(DOOR_WATCH.x, DOOR_WATCH.feet);
    this.player.b.facing = 1;
    this.camera.reset(this.room, this.player);
    this.safe = { x: this.player.x, feet: this.player.feet };
    this.fade = { kind: "in", age: 0, length: DOOR_FADE_IN };
  }

  // Before the Door: the first fallen Keeper whose lock the Vessel has not yet seen break.
  beginLockBreak() {
    const wing = this.keepersDown.find(k => !this.locksBroken.includes(k));
    if (wing !== undefined && !this.lockBreak) this.lockBreak = { age: 0, wing };
  }

  // The scripted beats (ritual, claim, lock break) advance here; while one runs the Vessel stands still.
  stepRites() {
    if (this.rite) {
      const r = this.rite;
      r.age++;
      if (r.age === RITE.drive) this.cue("impale", { x: r.x });
      if (r.age === RITE.chains) this.cue("chains", { x: r.x });
      if (r.age >= RITE.ticks) this.rite = null;
    }
    const keeper = this.unclaimed;
    if (keeper && this.tick - keeper.defeatedAt >= CLAIM.delay) this.beginClaim(keeper);
    if (this.claim) {
      const c = this.claim;
      c.age++;
      const keeperNow = this.room.actors?.find(a => a.spec.boss);
      if (keeperNow) keeperNow.drained = c.age / CLAIM.ticks;
      if (c.age === CLAIM.ticks) {
        if (keeperNow) keeperNow.cold = 1; // the Sin drawn out of him
        this.fade = { kind: "out", age: 0, length: DOOR_FADE_OUT * 2, then: () => this.arriveAtDoor() };
      }
    }
    // A lock still to break breaks once the Vessel, standing, has the Door in view (after a claim, or
    // on the first visit after an older save's claim), never in the dark or in the cage.
    if (!this.lockBreak && this.room.greatDoor && !this.fade && !this.ride && !this.talk && this.player.b.grounded && doorInView(this.camera)) this.beginLockBreak();
    // With all seven locks broken and the Door still shut, it opens (4.4), under the same conditions.
    // Never before: six broken locks leave it shut.
    if (!this.lockBreak && !this.opening && !this.doorOpened && this.room.greatDoor && this.locksBroken.length === 7 && !this.fade && !this.ride && !this.talk && this.player.b.grounded && doorInView(this.camera)) {
      this.opening = { age: 0 };
      this.cue("door-blaze");
    }
    if (this.opening) {
      const o = this.opening;
      o.age++;
      if (o.age === OPENING.rumble) { this.cue("door-open"); this.camera.hit(1, true); }
      if (o.age > OPENING.rumble && o.age < OPENING.swing && o.age % 12 === 0) this.camera.hit(1, false);
      if (o.age >= OPENING.ticks) {
        this.opening = null;
        if (this.story) { this.story.opened = true; this.save(); }
        else this.practiceOpened = true;
      }
    }
    if (this.lockBreak && ++this.lockBreak.age === LOCK_CUE) this.cue("lock-break");
    if (this.lockBreak && this.lockBreak.age >= LOCK_TICKS) {
      const { wing } = this.lockBreak;
      this.lockBreak = null;
      if (this.story) { if (!this.story.locks.includes(wing)) this.story.locks.push(wing); this.save(); }
      else this.practiceLocks.add(wing);
    }
    if (this.forging && ++this.forging.age >= FORGING.ticks) {
      const { wing, choice } = this.forging, npc = this.room.npcs.find(n => n.id === "cassian");
      this.forging = null;
      this.talk = new Talk(npc, this.campaign, this.cue, { pages: [FORGED_LINE[choice](wing)], topics: [] });
    } else if (this.forging && FORGING.blows.includes(this.forging.age)) { this.cue("hammer", { x: this.forging.x }); this.camera.hit(1, false); }
    if (this.saintOpen && ++this.saintOpen.age >= SAINT.draw) {
      const { saint } = this.saintOpen;
      this.saintOpen = null;
      this.talk = new Talk({ id: "saint", x: saint.x, feet: saint.feet, face: -1 }, this.campaign, this.cue, pageConversation(this, saint));
    }
    return Boolean(this.rite || this.claim || this.lockBreak || this.opening || this.forging || this.saintOpen);
  }

  // Write the story record: the Vessel's place in a checkpoint room, its Soul and active slot.
  checkpoint() {
    if (!this.story || !CHECKPOINT_ROOMS.has(this.room.id)) return;
    this.story.checkpoint = { room: this.room.id, x: this.player.x, feet: this.player.feet };
    this.save();
  }

  save() {
    const record = this.story;
    if (!record) return null;
    Object.assign(record, { hp: this.player.hp, soul: this.player.soul, active: this.player.active });
    this.lastSave = { tick: this.tick, room: record.checkpoint.room, result: this.persist?.(record) ?? null };
    return this.lastSave.result;
  }

  reset() {
    if (this.ending || this.tearing) return;
    if (this.campaign?.ending?.id === "B" && !this.campaign.ending.seen && this.room?.id === "last-climb") return; // his last breath
    // an ending, or the tearing-out, is not reset out of
    // A Keeper on his knees has already lost: R goes to his claim, not back past it.
    const won = this.unclaimed;
    if (won) return this.beginClaim(won);
    // The story's reset (R) returns to the checkpoint without counting a death.
    if (this.story) return this.respawn(false);
    // Practice keeps its lit shrine: a death or a reset goes back to it.
    if (this.shrine) return this.respawnAtShrine();
    this.cleared = new Set();
    this.bossesDown = new Set();
    this.kindled = new Set();
    this.restored = new Set();
    this.player = this.stripped();
    // The campaign record NPCs read (Keepers fallen, Relics given, Confessions). It starts as a new
    // game: the practice build strips the Vessel to prove zero-Relic routes, but no Relic has been
    // given in the story yet, so the NPCs speak as at a first meeting. No save system yet.
    this.campaign = { kills: [], gates: [], pages: [], presented: [], rolandRedeemed: Boolean(this.practiceSigned), witness: false };
    if (this.practiceSlain) Object.assign(this.campaign, { kills: [0, 1, 2, 3, 4, 5, 6], vespera: "dead" });
    if (this.practiceFreed) Object.assign(this.campaign, { kills: [0, 1, 2, 3, 4, 5, 6], vespera: "freed" });
    this.enter(this.start);
    if (this.start === "outside") { this.winFight(); startEpilogue(this); } // ?room=outside: Ending B by itself (5.10)
  }

  enter(id, fromPortal = false) {
    this.tearing = null;
    this.room = this.build(id);
    this.target = this.room.target;
    this.room.actors = this.spawn(this.room);
    const { spawn, portals } = this.room;
    const portal = portals[0];
    const x = id === "chamber" && fromPortal ? portal.center - 28 : spawn.x;
    this.player.place(x, spawn.feet);
    this.player.b.facing = id === "chamber" && fromPortal ? -1 : 1;
    this.camera.reset(this.room, this.player);
    this.fallApex = this.player.feet;
    this.lastLanding = null;
    this.safe = { x: this.player.x, feet: this.player.feet };
    this.splash = null;
    this.lock = 0;
    this.talk = null;
    this.fade = null;
    this.resting = null;
    this.rite = this.claim = this.lockBreak = this.opening = this.forging = this.saintOpen = this.ride = null;
    armFor(this);
  }

  // 0 (clear) to 1 (black): how far the frame is veiled by a door or edge fade.
  get veil() {
    if (this.ending) return endingVeil(this.ending);
    if (this.tearing) return tearingVeil(this.tearing);
    if (this.ride) return rideVeil(this.ride);
    const f = this.fade;
    if (!f) return 0;
    const t = Math.min(1, f.age / f.length);
    if (f.kind === "out") return t;
    if (f.kind === "in") return 1 - t * t * (3 - 2 * t);
    return EDGE_VEIL * (1 - t);
  }

  // Levers pulled for good (cistern.js): the story's record, or the practice session's.
  get leversPulled() { return this.story ? (this.story.levers ??= []) : [...(this.practiceLevers ??= new Set())]; }
  throwLever(id) {
    if (this.leversPulled.includes(id)) return;
    if (this.story) this.story.levers.push(id); else this.practiceLevers.add(id);
  }
  // A room as the levers have left it.
  build(id) {
    const room = buildRoom(id);
    if (room.flood && this.leversPulled.includes(room.flood.lever)) dryFlood(room);
    // The seventh lock takes Vespera below: her perch holds only the words she scratched (5.5).
    for (const npc of room.npcs ?? []) if (npc.id === "vespera") npc.away = (this.campaign?.kills.length ?? 0) >= 7;
    return room;
  }
  // Up at a lever: the Vessel hauls it over, held still; it is saved at once, before the water moves.
  pull(lever) {
    const { player, room } = this;
    this.throwLever(lever.id);
    room.flood.age = 0;
    player.b.vx = 0;
    player.b.facing = lever.x >= player.x ? 1 : -1;
    player.action = null;
    this.lock = LEVER.lock;
    this.lastPull = { tick: this.tick, id: lever.id };
    this.cue("lift-stop");
    this.cue("cistern-drain");
    this.save();
  }

  // Through a door: arrive at the matching door of the destination room.
  travel(door) {
    // Through a passage's latch side, its far hatch is unbarred for good (saved with the arrival).
    const latched = door.latch && door.latchSide && this.story && !(this.story.latches ??= []).includes(door.latch);
    if (latched) this.story.latches.push(door.latch);
    this.room = this.build(door.to);
    if (this.room.flood && this.room.doors.find(d => d.id === door.door)?.drains) { this.throwLever(this.room.flood.lever); dryFlood(this.room); }
    this.target = this.room.target;
    this.room.actors = this.spawn(this.room);
    const arrival = arrivalAt(this.room, door.door);
    this.player.place(arrival.x, arrival.feet);
    this.player.b.facing = arrival.facing;
    this.camera.reset(this.room, this.player);
    this.fallApex = this.player.feet;
    this.lastLanding = null;
    this.lastDoor = { tick: this.tick, from: door, to: this.room.id };
    this.safe = { x: this.player.x, feet: this.player.feet };
    this.splash = null;
    this.lock = 0;
    this.talk = null;
    this.resting = null;
    this.fade = { kind: "in", age: 0, length: DOOR_FADE_IN };
    armFor(this);
    this.checkpoint();
    if (latched) this.save();
  }

  // Up at the lift's cage: the Vessel steps to the cage's centre and stands still; the gate drops and
  // the cage leaves (lift.js). The room changes once the frame is black.
  beginRide(door) {
    const { player } = this;
    player.place(door.x, door.feet);
    player.b.vx = 0;
    player.action = null;
    this.ride = { phase: "leave", age: 0, dir: door.ride, door, from: this.room.id };
    this.cue("lift", { dir: door.ride });
  }

  // A ride's tick: the Vessel held in the cage. At the end of the leave the room changes (saved as a
  // door arrival would be) and the cage arrives; at the end of the arrival the Vessel is free.
  stepRide() {
    const r = this.ride;
    r.age++;
    if (r.phase === "leave" && r.age >= LIFT.leave) {
      this.travel(r.door);
      this.fade = null;
      this.ride = { phase: "arrive", age: 0, dir: r.dir, door: r.door, from: r.from };
    } else if (r.phase === "arrive" && r.age === LIFT.arrive - LIFT.gate) this.cue("lift-stop");
    else if (r.phase === "arrive" && r.age >= LIFT.arrive) {
      this.lastRide = { tick: this.tick, from: r.from, to: this.room.id };
      this.ride = null;
    }
  }

  // The cage's drawn offset from its floor during a ride (px, + down); 0 at rest.
  get rideOffset() { return rideOffset(this.ride, this.player.feet); }

  // Carry the body, velocity and fall apex across a stacked-room edge.
  cross(id, edge) {
    const from = this.room;
    this.room = this.build(id);
    this.target = this.room.target;
    this.room.actors = this.spawn(this.room);
    const shift = edge === "bottom" ? -from.height : this.room.height;
    this.player.b.y += shift;
    this.fallApex += shift;
    // The body is mid-air at a seam: a drowning before it lands returns it to the room's spawn.
    this.safe = this.room.spawn ? { ...this.room.spawn } : { x: this.player.x, feet: this.player.feet };
    this.splash = null;
    this.talk = null;
    this.fade = { kind: "edge", age: 0, length: EDGE_FADE };
    this.camera.reset(this.room, this.player);
  }

  // Sinking into deep water costs one mask and returns the Vessel to the last place it stood,
  // briefly invulnerable. Open slag is the same, but free just after a blow, so a hit that knocks the Vessel in
  // never costs two. The splash is remembered for the art (rings on the surface).
  drown(pool) {
    const player = this.player;
    this.splash = { x: player.x, line: pool.line, tick: this.tick };
    player.hp = Math.max(pool.gentle ? 1 : 0, player.hp - (pool.free || ((pool.slag || pool.thorns) && player.invul > 0) ? 0 : 1));
    if (pool.slag) this.cue("slag-burn"); else if (pool.thorns) this.cue("thorns"); else this.cue("splash");
    if (player.hp <= 0) return;
    const facing = player.b.facing;
    player.place(this.safe.x, this.safe.feet);
    player.b.facing = facing;
    player.invul = CONFIG.hurtTicks;
    player.action = null;
    this.lock = DROWN_LOCK;
    this.fallApex = player.feet;
    this.lastDrown = { tick: this.tick, at: { ...this.safe } };
  }

  // Place an actor in the current room (authored rooms list theirs; tools and tests add them here).
  addActor(spec) {
    const actor = new Actor(spec);
    this.room.actors.push(actor);
    return actor;
  }

  // Step every actor; a dead one is cleared for this life, and leaves once it has faded.
  stepActors() {
    const { room } = this;
    for (const actor of room.actors) {
      const wasAlive = actor.alive;
      actor.step(this);
      if (wasAlive && !actor.alive) {
        this.cleared.add(actorKey(room.id, actor.id));
        if (actor.spec.boss) (this.bossesDown ??= new Set()).add(actorKey(room.id, actor.id));
      }
    }
    room.actors = room.actors.filter(a => !a.gone);
  }

  step(input) {
    const { player, room, target, camera } = this;
    const { grounded, vy } = player.b;
    const feet = player.feet;
    this.tick++;
    if (this.ending) { stepEnding(this, input); return 0; }
    if (this.story) this.story.elapsedTicks++;
    if (this.tearing) { stepTearing(this, input); return 0; }
    // Riding the lift: nothing moves but the cage.
    if (this.ride) {
      this.stepRide();
      this.upHeld = Boolean(input.up);
      this.downHeld = Boolean(input.down);
      return 0;
    }
    // Fading out through a door: the Vessel waits at the door; the room changes once it is black.
    if (this.fade?.kind === "out") {
      if (++this.fade.age >= this.fade.length) {
        if (this.fade.door) this.travel(this.fade.door);
        else { const then = this.fade.then; this.fade = null; then(); }
      }
      return 0;
    }
    if (this.fade && ++this.fade.age >= this.fade.length) this.fade = null;
    stepFlood(room);
    for (const npc of room.npcs ?? []) {
      const talking = this.talk?.npc === npc, distance = Math.hypot(player.x - npc.x, player.feet - npc.feet);
      if (hammerLands(npc, player, this.tick, talking)) this.cue("anvil", { distance });
      if (quillStarts(npc, player, this.tick, talking)) this.cue("quill", { distance });
    }
    // During the drowning lock the Vessel stands still, but held buttons are still tracked, so a
    // button held through the lock is not a fresh press when it ends.
    if (this.resting && ++this.resting.age >= REST_TICKS) this.resting = null;
    // A ritual, claim or lock break holds the Vessel still too.
    const locked = this.stepRites() || this.lock > 0 || Boolean(this.resting) || room.actors.some(a => a.state === "freeing");
    if (this.lock > 0) this.lock--;
    const upPressed = !locked && Boolean(input.up) && !this.upHeld;
    const downPressed = Boolean(input.down) && !this.downHeld;
    this.upHeld = Boolean(input.up);
    this.downHeld = Boolean(input.down);
    if (locked) input = { move: 0 };
    // Talking: the Vessel stands still and the presses drive the conversation. Up at an NPC opens
    // it; Jump or Attack advances or picks; Dash leaves.
    let talking = false;
    if (this.talk) {
      this.talk.instant = Boolean(this.instantText);
      if (!this.talk.closed) this.talk.step({ confirm: input.jump || input.command === "attack", cancel: input.command === "dash", up: upPressed, down: downPressed });
      if (this.talk.closed) {
        this.lastTalk = { tick: this.tick, id: this.talk.id, heard: [...this.talk.heard] };
        this.talk = null;
      }
      talking = true;
      input = { move: 0 };
    } else if (upPressed && canFree(room.actors.find(a => a.kind === "vespera"), player)) {
      vesperaFree(room.actors.find(a => a.kind === "vespera"), this);
      input = { move: 0 };
    } else if (upPressed) {
      const npc = speakerAt(room, player), station = npc ? null : restAt(room, player), saint = npc || station ? null : saintAt(room, player);
      // The altar, or the barred arch beside it (Up there asks the altar).
      const barred = npc || station ? null : room.doors.find(d => gateBarred(this, d) && player.b.grounded && Math.abs(player.feet - d.feet) < 2 && Math.abs(player.x - d.x) <= 10);
      const altar = npc || station ? null : altarAt(room, player) ?? (barred ? room.altars.find(a => a.wing === barred.wing) : null);
      const lever = npc || station || saint || altar ? null : leverAt(room, player);
      const great = npc || station || saint || altar || lever || this.doorOpened ? null : greatDoorAt(room, player);
      const sign = npc || station || saint || altar || lever || great || room.sealed ? null : signAt(room, player);
      if (lever) {
        this.pull(lever);
        input = { move: 0 };
      } else if (great) {
        this.talk = new Talk({ id: "great-door", x: great.x, feet: great.feet, face: -1 }, this.campaign, this.cue, doorConversation(this));
        player.b.facing = 1;
        player.b.vx = 0;
        talking = true;
        input = { move: 0 };
      } else if (sign) {
        this.talk = new Talk({ id: sign.id, x: sign.x, feet: sign.feet, face: -1 }, this.campaign, this.cue, signConversation(this, sign));
        player.b.facing = 1;
        player.b.vx = 0;
        talking = true;
        input = { move: 0 };
      } else if (saint) {
        if (!this.openSaint(saint) && this.campaign.pages.includes(saint.page)) this.talk = new Talk({ id: "saint", x: saint.x, feet: saint.feet, face: -1 }, this.campaign, this.cue, emptyNiche(saint));
        player.b.facing = saint.x >= player.x ? 1 : -1;
        player.b.vx = 0;
        talking = Boolean(this.talk);
        input = { move: 0 };
      } else if (altar) {
        this.talk = new Talk({ id: "altar", x: altar.x, feet: altar.feet, face: -1 }, this.campaign, this.cue, altarConversation(this, altar));
        player.b.facing = altar.x >= player.x ? 1 : -1;
        player.b.vx = 0;
        talking = true;
        input = { move: 0 };
      } else if (station) {
        this.rest(station);
        input = { move: 0 };
      } else if (npc) {
        this.talk = this.npcTalk(npc);
        player.b.facing = speakerX(npc) >= player.x ? 1 : -1;
        player.b.vx = 0;
        talking = true;
        input = { move: 0 };
      }
    }
    stepSky(this);
    stepDecks(this);
    player.step(input, room, [target, ...room.actors.filter(a => a.alive), ...(room.hazards ?? []).filter(h => h.pogoAnchors), ...(room.decks ?? []).filter(d => d.pogoAnchors)]);
    stepTarget(target, player);
    this.stepActors();
    if (tearingReady(this)) { startTearing(this); return 0; }
    stepHazards(this);
    const shrine = player.hp > 0 ? restAt(room, player) : null;
    if (shrine && (!this.shrineLit(room.id) || (this.story ? this.story.checkpoint.room !== room.id || this.story.checkpoint.x !== shrine.x : this.shrine?.room !== room.id))) this.kindle(shrine);

    if (player.b.grounded) {
      if (!grounded) {
        const distance = Math.max(0, player.feet - this.fallApex);
        this.lastLanding = { tick: this.tick, distance, shake: camera.land(distance) };
        this.cue("land", { distance, shake: this.lastLanding.shake });
      }
      this.fallApex = player.feet;
      // The last place the Vessel stood firmly on, ground 8 px either side of its centre (never a
      // lip edge): where a drowning returns it.
      if (!poolAt(room, player) && firmUnder(room, player) && footing(room, player.x - 8, player.feet) && footing(room, player.x + 8, player.feet)) {
        this.safe = { x: player.x, feet: player.feet };
      }
    } else {
      if (grounded || (vy >= 0 && player.b.vy < 0)) this.fallApex = feet;
      this.fallApex = Math.min(this.fallApex, player.feet);
      if (grounded && player.b.vy < 0) this.cue("jump");
    }

    const stop = player.hitStopMs;
    if (stop > 0) {
      player.hitStopMs = 0;
      camera.hit(player.impactX, stop >= 85);
    }
    // A win is never lost: dying to the fight's last blow, or leaving before the Keeper's line is done,
    // begins the claim at once. (Otherwise he would stay down with no Remembrance saved.)
    const won = this.unclaimed;
    if (won && player.hp <= 0) { player.hp = caps(this.story ?? player.state).hp; this.beginClaim(won); }
    const pool = player.hp > 0 ? poolAt(room, player) ?? skyFall(this) : null;
    if (pool) this.drown(pool);
    if (player.hp <= 0) {
      if (this.story) this.respawn(true);
      else this.reset();
    } else if (pool) {
      camera.follow(room, player);
    } else {
      const portal = portalAt(room, player);
      // No door during the fade-in from the last one, so a quick second press cannot flash the frame.
      let door = portal || room.sealed || this.fade?.kind === "in" ? null : doorAt(room, player, upPressed && !talking && !this.resting);
      if (gateBarred(this, door)) door = null;
      if (door && won) { if (!this.claim) this.beginClaim(won); door = null; }
      const edge = portal || door ? null : verticalExitAt(room, player);
      if (portal) this.enter(portal.destination, true);
      else if (door?.mode === "lift") this.beginRide(door);
      else if (door) {
        this.fade = { kind: "out", age: 0, length: DOOR_FADE_OUT, door };
        this.cue("door");
        camera.follow(room, player);
      }
      else if (edge) this.cross(edge.destination, edge.edge);
      else camera.follow(room, player);
    }
    return stop;
  }
}
