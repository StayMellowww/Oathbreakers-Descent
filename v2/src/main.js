import { STEP_MS } from "./engine/physics.js";
import { FOCUS } from "./game/player.js";
import { Smoother } from "./engine/smooth.js";
import { drawHud } from "./game/hud.js";
import { PAUSE_LABELS, Pause } from "./game/pause.js";
import { BEDS, CathedralAudio, HUB_ROOMS } from "./engine/audio.js";
import { GameClock } from "./engine/clock.js";
import { Input } from "./engine/input.js";
import { Renderer } from "./engine/renderer.js";
import { Practice } from "./game/practice.js";
import { ROOM_IDS } from "./game/rooms.js";
import { VIEWS } from "./engine/renderer.js";
import { figurePlace } from "./game/npc-rig.js";
import { PROLOGUE, Prologue, TITLE_OPTIONS } from "./game/prologue.js";
import { menuRow, titleHtml, TITLE_H, TITLE_W } from "./game/title-art.js";
import { BOARD, EQUIP_CHOICES, Inventory, PLACES, TABS, board, owned, stats } from "./game/inventory.js";
import { RELIC_PAGES } from "./game/relic-pages.js";
import { BONE, ORNAMENT, ROSE, SIN, asUrl, icon, pane, sigil, soulGlass, wards } from "./game/ui-art.js";
import { WEAPONS } from "./game/armory.js";
import { Saves, startFromTitle } from "./engine/storage.js";
import { caps } from "./game/progression.js";
import { KINDS } from "./game/actors.js";
import { bossFrame } from "./game/malakor.js";
import { syrinxLifted } from "./game/syrinx.js";
import { ignisTheme } from "./game/ignis.js";
import { voragTheme } from "./game/vorag.js";
import { vesperaTheme } from "./game/vespera.js";
import { nehushtarTheme } from "./game/nehushtar.js";
import { KEEPER_NAMES, REMEMBRANCE_NAMES } from "./game/altar.js";
import { CLAIM_BEATS } from "./game/altar-art.js";
import { RING_FALL, roadWords } from "./game/ending-road.js";
import { endingScene, endingText, summary } from "./game/ending.js";
import { FORGING, weaponOf } from "./game/forge.js";

// Prologue panels: generated art, shipped by owner exception (AGENTS.md). Sources in
// docs/reviews/m02b/prologue/.
const PROLOGUE_ART = "./assets/prologue/";

const canvas = document.querySelector("#game");
const error = document.querySelector("#error");
const hud = document.querySelector("#hud");
const pauseBox = document.querySelector("#pause"), pauseOptions = document.querySelector("#pause-options"), pauseNote = document.querySelector("#pause-note"), pauseKeys = document.querySelector("#pause-keys");
const sound = document.querySelector("#sound");
const roomLabel = document.querySelector("#room");
const masks = document.querySelector("#masks");
const controls = document.querySelector("#controls");
const dialogue = document.querySelector("#dialogue");
const speakerName = document.querySelector("#speaker-name");
const speakerTitle = document.querySelector("#speaker-title");
const speechTyped = document.querySelector("#speech-typed");
const speechFull = document.querySelector("#speech-full");
const topicList = document.querySelector("#topics");
const talkHint = document.querySelector("#talk-hint");
const prologueBox = document.querySelector("#prologue");
const prologueArt = document.querySelector("#prologue-art");
const prologueText = document.querySelector("#prologue-text");
const prologueHint = document.querySelector("#prologue-hint");
const titleMenu = document.querySelector("#title-menu");
const inventoryBox = document.querySelector("#inventory");
const inventoryTabs = document.querySelector("#inventory-tabs");
const inventoryList = document.querySelector("#inventory-list");
const inventoryBody = document.querySelector("#inventory-body");
const inventoryDetail = document.querySelector("#inventory-detail");
const inventorySlots = document.querySelector("#inventory-slots"), inventoryMark = document.querySelector("#inventory-mark"), inventoryBack = document.querySelector("#inventory-back");
const inventoryStats = document.querySelector("#inventory-stats");
const inventoryHint = document.querySelector("#inventory-hint");
const titleButtons = [...titleMenu.querySelectorAll("button")];
const titleHint = document.querySelector("#title-hint");
const bossBox = document.querySelector("#boss");
const bossBar = document.querySelector("#boss-bar");
const bossFill = document.querySelector("#boss-fill");
const bossLoss = document.querySelector("#boss-loss");
const bossLine = document.querySelector("#boss-line");
const claimBox = document.querySelector("#claim");
const claimName = document.querySelector("#claim-name");
const claimHead = document.querySelector("#claim small");
// The menus' ornaments (ui-art.js), each in its place, and as pictures for the style sheet.
document.querySelector("#title-art").innerHTML = titleHtml;
document.querySelector("#pause-crest").innerHTML = ORNAMENT.crest;
document.querySelector("#pause-foot").innerHTML = ORNAMENT.foot;
document.querySelector("#inventory-head").innerHTML = ORNAMENT.head;
inventoryMark.innerHTML = ORNAMENT.frame;
for (const [name, svg] of Object.entries({ corner: ORNAMENT.corner(BONE), thorn: ORNAMENT.thorn, foot: ORNAMENT.foot })) document.documentElement.style.setProperty(`--${name}`, asUrl(svg.replace("<svg ", `<svg ${name === "corner" ? "" : `xmlns="http://www.w3.org/2000/svg" style="color:${BONE}" `}`)));
titleButtons.forEach((button, i) => {
  const r = menuRow(i);
  Object.assign(button.style, { left: `${r.x / TITLE_W * 100}%`, top: `${r.y / TITLE_H * 100}%`, width: `${r.w / TITLE_W * 100}%`, height: `${r.h / TITLE_H * 100}%` });
});
const query = new URLSearchParams(location.search);
const verify = query.has("verify");
// The desktop app (5.13): the game alone, with sound from the start. ?app shows the same page in a browser.
const desktop = globalThis.__OATH_DESKTOP__ ?? null, app = Boolean(desktop) || query.has("app");
if (app) document.documentElement.classList.add("app");
const keyboardHelp = controls.textContent;
const reduced = matchMedia("(prefers-reduced-motion: reduce)");
const gameplayKeys = new Set([
  "KeyA", "KeyD", "KeyW", "KeyS", "ArrowLeft", "ArrowRight", "ArrowUp", "ArrowDown",
  "Space", "KeyJ", "KeyK", "KeyQ", "KeyU", "KeyC", "KeyM", "KeyL", "ShiftLeft", "ShiftRight",
  "KeyV", "KeyR", "KeyG", "KeyI",
]);
// The prologue plays before the title screen, once per browser (localStorage); ?prologue always
// plays it. Later visits open on the title screen. ?room= and verify mode skip both.
// Continue needs a readable save (engine/storage.js); New Game and Continue start the story.
const seenKey = "oathbreaker.prologueSeen";
const saves = new Saves();
const showPrologue = !verify && !query.has("room");
const titleOnly = showPrologue && !query.has("prologue") && Boolean(safeGet(seenKey));
function safeGet(key) { try { return localStorage.getItem(key); } catch { return null; } }
const startRoom = ROOM_IDS.includes(query.get("room")) ? query.get("room") : "chamber";

const RETURNS = {
  lantern: "its light shows stones that are not there without it", wings: "Jump again in the air", veil: "Dash through a curtain of light",
  aegis: "U or LB as a blade reaches you turns it back", censer: "every third blow bursts", chalice: "Focus (L) mends one Ward more", crown: "blows give back more Soul",
};
let shownReturn = null;
const ROOM_LABELS = {
  chamber: "Practice Chamber · Descent to the right",
  shaft: "Shaft Head · Drop through the pit · Chamber door on the left",
  "shaft-floor": "Shaft Floor · Climb the west stair back to the pit",
  // The wings' rooms show their own names (5.12).
  ring: "Narthex Crossing · Doors west and east · Up at the stairs: Choir Gallery above, Undercroft below",
  "west-walk": "West Walk · Cassian's forge · Maelis on the balcony: wall-jump the pier · Wrath's arch to the west · East: the crossing",
  "east-walk": "East Walk · Lust's arch on the bridge · Greed's arch atop the statue tier · West: the crossing",
  "choir-gallery": "Choir Gallery · Vespera's perch on the bridge: wall-jump a pier · Pride, Envy · Roland's desk · Up at a stair: down to the crossing",
  undercroft: "Undercroft · Gluttony's arch on the bridge: the Osseous Maw · Sloth on the quay · Up at the lift's cage: down to the Great Door · Up at the stair: up to the crossing",
  "door-hall": "The Great Door · Up at the Door to read it, or go through once it is open · Up at the lift's cage: back to the Undercroft",
  "door-passage": "The Passage Below · Up at the door: back to the Great Door · Up at the shrine to rest · Up at the scratched wall to read · East: the sealed gate",
  ascent: "The Ascent (grey) · Touch each light to take its Relic back · Second Jump in the air: Wings · Dash through violet curtains: Veil · Up at the shrine, then Up at the door",
  "last-stage": "The Archbishop's stage (grey) · Nehushtar · Cut him while he casts; Up with Attack strikes upward · Dash through the curtain of fire · Both sides are open",
  "last-climb": "The six stones (grey) · Nehushtar, from his fourth phase · Cut him from the stones beside him · Clock-hand walls: stand at the lit height · When the way opens, climb",
  ending: "The Seal of Ash",
  "ending-b": "Oathbreaker",
  tearing: "Before the Sealed Gate",
  "gate-hall-failing": "Before the Sealed Gate · Vespera is dead and the seal is failing · Up at the gate · West: the passage and its shrine",
  "gate-hall-freed": "Before the Sealed Gate · Vespera is free · Walk up to her",
  "gate-hall": "Before the Sealed Gate · Vespera guards the gate; get past her and stand on its step · West: the passage and its shrine",
};

if (verify) document.documentElement.classList.add("capture");

function start() {
  const renderer = new Renderer(canvas);
  const audio = new CathedralAudio();
  const input = new Input();
  const clock = new GameClock();
  const smoother = new Smoother();
  let pause = null, pauseShown = "", pausePress = {}, hudShown = "", frameAt = null;
  // Practice only (5.1): ?weapon=0-7 puts that weapon in hand.
  const weapon = query.has("room") && WEAPONS[Number(query.get("weapon"))] ? Number(query.get("weapon")) : 0;
  // Practice only (5.5): ?signed=1 carries all seven pages, signed, so that Vespera can be freed.
  const signed = query.has("room") && query.get("signed") === "1";
  // Practice only (5.6): ?room=gate-hall&ending=a starts with Vespera dead and Ending A waiting at the gate.
  const slain = query.get("room") === "gate-hall" && query.get("ending") === "a";
  // Practice only (5.9a): &ending=b starts with her freed; walk up to her and the tearing-out begins.
  const freed = query.get("room") === "gate-hall" && query.get("ending") === "b";
  const game = new Practice((cue, detail) => audio.play(cue, detail), startRoom, { weapon, signed, slain, freed });
  // Practice only: ?actors=dummy,walker places test actors ahead of the Vessel in the start room.
  for (const [i, kind] of (query.get("actors") ?? "").split(",").filter(k => k in KINDS).entries()) {
    game.addActor({ id: `test-${i}`, kind, x: game.player.x + 60 + i * 40, feet: game.player.feet, face: -1 });
  }
  const test = { paused: false, frame: null, drawing: null };
  let audioPending = null;
  let shownRoom, shownDevice, shownHealth, wardsCracked = false;
  // Preload the panel art so each fades in whole.
  if (showPrologue && !titleOnly) for (const { art } of PROLOGUE) if (art) new Image().src = `${PROLOGUE_ART}${art}.webp`;
  let prologue = showPrologue ? new Prologue(PROLOGUE, { title: titleOnly, canContinue: saves.exists }) : null;
  let prologueShown = { index: -1, title: null, device: null, choice: -1 }, lastNow = null, titleHeld = { up: false, down: false };
  // The inventory pauses the game while open. Keys and pad buttons pressed in it gather here.
  let inventory = null, inventoryLast = { tab: 0, selection: undefined }, inventoryPress = {}, shownInventory = { tab: -1, key: "", selected: null };
  const shownTalk = { talk: null, page: null, shown: -1, menu: null, choice: -1, layout: "", device: null };

  // The dialogue box and the inventory follow the presentation rectangle (set on their shared parent);
  // --u is one logical pixel in CSS pixels.
  function placeDialogue() {
    const v = renderer.viewport, dpr = globalThis.devicePixelRatio || 1;
    if (!v) return;
    const key = `${v.x},${v.y},${v.width},${v.height},${canvas.height},${dpr}`;
    if (key === shownTalk.layout) return;
    shownTalk.layout = key;
    dialogue.parentElement.style.setProperty("--u", `${v.width / 640 / dpr}px`);
    dialogue.parentElement.style.setProperty("--px", `${v.x / dpr}px`);
    dialogue.parentElement.style.setProperty("--pt", `${v.y / dpr}px`);
    dialogue.parentElement.style.setProperty("--pb", `${(canvas.height - v.y - v.height) / dpr}px`);
  }

  // The boss frame: the name card at the turn, the bar through the fight, the last line after.
  let bossShown = "";
  // The claim banner: the Keeper's Remembrance named as it rises to the Vessel (3.7).
  let claimShown = "";
  // The first use of the banner's lettering costs the browser one 50-85 ms frame, which would fall in the middle
  // of a claim. So it is laid out once as the page loads, too faint to see.
  claimHead.textContent = "Remembrance claimed"; claimName.textContent = "Remembrance · Forged";
  claimBox.style.opacity = "0.01"; claimBox.hidden = false;
  setTimeout(() => { if (!claimShown) claimBox.hidden = true; }, 400);
  // The same banner names what the forge made as it rises to the Vessel (3.8).
  function renderClaim() {
    const c = game.claim, f = game.forging, r = game.returned, back = r && !game.fade && game.room.sky ? game.tick - r.tick : 999;
    const banner = back < 230 ? { head: `${r.name} returned`, name: RETURNS[r.id].replace(/^./, l => l.toUpperCase()), fade: Math.max(0, Math.min(back / 20, (230 - back) / 20)) } : c && c.age >= CLAIM_BEATS.link[0]
      ? { head: "Remembrance claimed", name: `${KEEPER_NAMES[c.wing]}'s Remembrance · ${REMEMBRANCE_NAMES[c.wing]}`, fade: (c.age - CLAIM_BEATS.link[0]) / 30 }
      : f && f.age >= FORGING.rise
        ? f.choice === "weapon"
          ? { head: "Forged", name: weaponOf(f.wing).name, fade: (f.age - FORGING.rise) / 24 }
          : { head: "Ember", name: "+2 maximum Soul", fade: (f.age - FORGING.rise) / 24 }
        : null;
    const key = banner ? `${banner.head}|${banner.name}|${Math.min(1, banner.fade).toFixed(1)}` : "";
    if (key === claimShown) return;
    claimShown = key;
    claimBox.hidden = !banner;
    if (!banner) return;
    placeDialogue();
    claimHead.textContent = banner.head;
    claimName.textContent = banner.name;
    claimBox.style.opacity = String(Math.min(1, banner.fade));
  }

  function renderBoss() {
    const f = bossFrame(game);
    if (f) placeDialogue();
    const key = f ? `${f.name}|${f.mode}|${f.fill.toFixed(3)}|${f.overheated}|${f.line ?? ""}` : "";
    if (key === bossShown) return;
    bossShown = key;
    bossBox.hidden = !f || f.mode === "line";
    bossLine.hidden = !f?.line;
    if (!f) return;
    document.querySelector("#boss-name span").textContent = f.name;
    document.querySelector("#boss-name small").textContent = f.title;
    bossBar.setAttribute("aria-label", `${f.name}'s health`);
    bossBox.classList.toggle("card", f.mode === "card");
    bossBox.classList.toggle("speaking", Boolean(f.line) && f.mode === "bar"); // his words stand where his name was (5.9b)
    bossBox.classList.toggle("high", Boolean(f.high)); // over him, not across him (5.9a)
    bossBox.classList.toggle("overheated", f.overheated);
    bossFill.style.width = `${f.fill * 100}%`;
    bossLoss.style.width = `${f.fill * 100}%`;
    bossBar.setAttribute("aria-valuenow", String(Math.round(f.fill * 100)));
    if (f.line) bossLine.textContent = f.line;
  }

  // An ending (5.6): the epilogue's words over the game's own rooms, then the penance summary.
  const endingBox = document.querySelector("#epilogue"), endingWords = document.querySelector("#epilogue-text"), penance = document.querySelector("#penance"), endingHint = document.querySelector("#epilogue-hint");
  let endingShown = "";
  endingBox.addEventListener("click", () => { unlockAudio(); if (game.ending) game.ending.press = true; canvas.focus({ preventScroll: true }); });
  function renderEnding() {
    const e = game.ending, on = Boolean(e) && e.stage !== "sealing";
    if (on) { placeDialogue(); endingWords.style.setProperty("--fade", (reduced.matches ? 1 : endingText(e)).toFixed(3)); }
    const key = on ? `${e.stage}:${e.index}:${e.met ?? 0}:${Boolean(roadWords(e))}:${input.device}:${e.stage === "ring" && e.age > RING_FALL.read}` : "";
    if (key === endingShown) return;
    endingShown = key; endingBox.hidden = !on;
    if (!on) return;
    const road = e.id === "B" && e.stage !== "summary", read = road || e.stage === "epilogue", panel = road ? roadWords(e) ?? { text: "" } : e.panels[e.index];
    endingWords.hidden = !read; penance.hidden = read;
    if (read) { endingWords.hidden = !panel.text; endingWords.textContent = panel.name ? `${panel.name}\n${panel.text}` : panel.text; endingWords.className = `${panel.name ? "spoken" : ""} ${road ? "road" : ""} ${!road && game.player.feet < 200 ? "low" : ""} ${panel.final ? "final" : ""}`; }
    else {
      const s = summary(game.campaign), make = (tag, text, cls) => { const n = document.createElement(tag); if (text !== undefined) n.textContent = text; if (cls) n.className = cls; return n; }, list = make("dl");
      for (const [name, value] of s.rows) list.append(make("dt", name), make("dd", value));
      penance.replaceChildren(make("h2", s.title), list, make("h3", "Relics given, wing by wing"), make("p", s.relics.join(", ")), make("h3", "Weapons forged"), make("p", s.weapons.join(", ") || "None"), make("p", s.note, "note"));
    }
    endingHint.hidden = e.stage === "ring" && e.age <= RING_FALL.read;
    endingHint.textContent = e.stage === "walk" ? (input.device === "keyboard" ? "D or → to walk" : "Move right to walk") : `${input.device === "keyboard" ? "Space or J" : "A"} ${read ? "to continue" : "to return to the title"}`;
  }

  test.ending = renderEnding;

  function renderTalk() {
    const talk = game.talk;
    if (!talk) {
      if (shownTalk.talk) { dialogue.hidden = true; shownTalk.talk = null; }
      return;
    }
    placeDialogue();
    if (talk !== shownTalk.talk) {
      Object.assign(shownTalk, { talk, page: null, shown: -1, menu: null, choice: -1, device: null });
      speakerName.textContent = talk.name;
      speakerTitle.textContent = talk.title ?? "";
      // World y is screen y: the camera never moves vertically (AGENTS.md).
      dialogue.classList.toggle("low", figurePlace(talk.npc, null).top < 180);
      dialogue.hidden = false;
    }
    if (talk.line !== shownTalk.page) {
      shownTalk.page = talk.line;
      speechFull.textContent = talk.line;
      shownTalk.shown = -1;
    }
    const letters = Array.from(talk.line);
    const shown = reduced.matches || !talk.page ? letters.length : talk.shown;
    if (shown !== shownTalk.shown) {
      shownTalk.shown = shown;
      speechTyped.textContent = letters.slice(0, shown).join("");
    }
    if (talk.menu !== shownTalk.menu || talk.choice !== shownTalk.choice) {
      shownTalk.menu = talk.menu;
      shownTalk.choice = talk.choice;
      topicList.replaceChildren(...(talk.menu ? talk.topics.map(([label], i) => {
        const item = document.createElement("li");
        item.textContent = label;
        item.classList.toggle("selected", i === talk.choice);
        item.classList.toggle("heard", talk.heard.has(label));
        item.addEventListener("click", event => { event.stopPropagation(); talk.pick = i; canvas.focus({ preventScroll: true }); });
        return item;
      }) : []));
      topicList.querySelector(".selected")?.scrollIntoView({ block: "nearest" });
    }
    if (input.device !== shownTalk.device || talk.menu !== shownTalk.hintMenu) {
      shownTalk.device = input.device;
      shownTalk.hintMenu = talk.menu;
      const [a,, x,,, dash] = input.glyphs;
      const keyboard = input.device === "keyboard";
      talkHint.textContent = talk.menu
        ? (keyboard ? "↑/↓ choose · Space, J or Enter speak · Shift or Esc leave" : `Up/Down choose · ${a} speak · ${dash} leave`)
        : (keyboard ? "Space, J, Enter or click continue · Shift or Esc leave" : `${a} or ${x} continue · ${dash} leave`);
    }
  }

  function renderLabels() {
    const fate = game.room.id === "gate-hall" ? game.campaign?.vespera : null, label = game.ending ? (game.ending.id === "B" ? "ending-b" : "ending") : game.tearing ? "tearing" : fate === "dead" ? "gate-hall-failing" : fate === "freed" ? "gate-hall-freed" : game.room.id;
    if (label !== shownRoom) {
      shownRoom = label;
      roomLabel.textContent = ROOM_LABELS[label] ?? game.room.name;
    }
    // A Relic returned on the Ascent says so (5.4c).
    if ((game.returned ?? null) !== shownReturn) {
      shownReturn = game.returned ?? null;
      if (shownReturn) roomLabel.textContent = `${shownReturn.name} returned · ${RETURNS[shownReturn.id]}`;
    }
    if (input.device !== shownDevice) {
      shownDevice = input.device;
      const [jump,, attack,,, dash] = input.glyphs;
      controls.textContent = shownDevice === "keyboard" ? keyboardHelp
        : `Move stick or D-pad · Jump ${jump} (also off walls) · Attack ${attack} · Pogo down + ${attack} · Stairs up · Dash ${dash} · Inventory ${input.glyphs[7]}`;
    }
    if (game.player.hp !== shownHealth) {
      shownHealth = game.player.hp;
      masks.textContent = `Wards ${shownHealth}/${caps(game.player.state).hp}`;
    }
    // A blow that took two Wards cracks the display white (5.9a).
    const cracked = game.tick - (game.player.heavyAt ?? -99) < 45;
    if (cracked !== wardsCracked) masks.classList.toggle("cracked", wardsCracked = cracked);
  }

  function updateSound() {
    sound.textContent = !audio.context ? "Enable sound" : audio.muted ? "Unmute" : "Mute";
    sound.setAttribute("aria-pressed", String(!audio.muted));
  }

  function unlockAudio() {
    if (audio.context || audioPending) return;
    audioPending = audio.enable().catch(() => {}).finally(() => {
      audioPending = null;
      updateSound();
    });
  }

  function toggleSound() {
    if (!audio.context) unlockAudio();
    else {
      audio.setMuted(!audio.muted);
      updateSound();
    }
  }

  function reset() {
    input.clear();
    clock.reset();
    game.reset();
    canvas.focus({ preventScroll: true });
  }

  sound.addEventListener("click", toggleSound);
  // A click on the box turns the page (topics take their own clicks).
  dialogue.addEventListener("click", () => { if (game.talk && !game.talk.menu) game.talk.press = true; canvas.focus({ preventScroll: true }); });
  document.querySelector("#reset").addEventListener("click", reset);
  canvas.addEventListener("pointerdown", unlockAudio);
  prologueBox.addEventListener("click", () => { unlockAudio(); if (prologue && !prologue.title) prologue.press = true; canvas.focus({ preventScroll: true }); });
  titleButtons.forEach((button, i) => {
    button.addEventListener("click", event => { event.stopPropagation(); unlockAudio(); if (prologue?.title) prologue.pick = i; canvas.focus({ preventScroll: true }); });
    button.addEventListener("pointerenter", () => { if (prologue?.title && !button.disabled) prologue.choice = i; });
  });
  pauseBox.addEventListener("click", event => { const row = event.target.closest("[data-pick]"); if (row && pause) pausePress.pick = Number(row.dataset.pick); });
  if (desktop) unlockAudio();
  inventoryBox.addEventListener("click", event => {
    const tab = event.target.closest("[data-tab]"), item = event.target.closest("[data-item]");
    if (event.target.closest("#inventory-close")) inventoryPress.close = true;
    else if (tab && inventory) inventory.pickTab = Number(tab.dataset.tab);
    else if (item && inventory && !inventory.equip) { const i = Number(item.dataset.item); if (i === inventory.selection[inventory.tab]) inventoryPress.confirm = true; else inventory.pick = i; }
    const slot = event.target.closest("[data-slot]");
    if (slot && inventory) {
      if (inventory.equip) inventory.pickSlot = Number(slot.dataset.slot);
      else if (inventory.tabId === "armory") inventoryPress.confirm = true;
    }
  });
  addEventListener("keydown", event => {
    if (inventory) {
      // The arrows (or WASD) choose; Q/E turn the page; I or Esc closes.
      const press = { KeyI: "close", Escape: "close", KeyQ: "prev", KeyE: "next", ArrowLeft: "left", KeyA: "left",
        ArrowRight: "right", KeyD: "right", ArrowUp: "up", KeyW: "up", ArrowDown: "down", KeyS: "down",
        Enter: "confirm", Space: "confirm", KeyJ: "confirm" }[event.code];
      if (press || gameplayKeys.has(event.code)) event.preventDefault();
      // A held ↑/↓ repeats; tabs and closing take one press each.
      if (press && !(event.repeat && press !== "up" && press !== "down")) inventoryPress[press] = true;
      // In the Armory's slot choice, I closes the choice rather than the inventory.
      if (event.code === "KeyV" && !event.repeat) toggleSound();
      input.device = "keyboard";
      return;
    }
    if (pause) {
      const press = { Escape: "cancel", ArrowUp: "up", KeyW: "up", ArrowDown: "down", KeyS: "down", Enter: "confirm", Space: "confirm", KeyJ: "confirm" }[event.code];
      if (press || gameplayKeys.has(event.code)) event.preventDefault();
      if (press && !event.repeat) pausePress[press] = true;
      if (event.code === "KeyV" && !event.repeat) toggleSound();
      input.device = "keyboard";
      return;
    }
    if (!prologue && !game.talk && event.code === "Escape" && !event.repeat) {
      event.preventDefault();
      openPause();
      return;
    }
    if (!prologue && !game.talk && event.code === "KeyI" && !event.repeat) {
      event.preventDefault();
      openInventory();
      return;
    }
    if (prologue && !event.repeat && (event.code === "Escape" || event.code === "Enter")) {
      event.preventDefault();
      if (event.code === "Escape") prologue.skip = true;
      else prologue.press = true;
      return;
    }
    if (game.talk && !event.repeat && (event.code === "Escape" || event.code === "Enter" || /^Digit[1-9]$/.test(event.code))) {
      event.preventDefault();
      if (event.code === "Escape") game.talk.closed = true;
      else if (event.code === "Enter") game.talk.press = true;
      else game.talk.pick = Number(event.code.slice(5)) - 1;
      return;
    }
    if (!gameplayKeys.has(event.code) || event.target instanceof HTMLButtonElement) return;
    event.preventDefault();
    if (event.code === "KeyV") {
      if (!event.repeat) toggleSound();
      return;
    }
    if (app && (event.code === "KeyG" || event.code === "KeyR")) return; // for practice only
    if (event.code === "KeyG") {
      if (!event.repeat) game.view = VIEWS[(VIEWS.indexOf(game.view ?? "final") + 1) % VIEWS.length];
      return;
    }
    if (event.code === "KeyR") {
      if (!event.repeat) reset();
      return;
    }
    unlockAudio();
    input.keyboard(event.code, true, event.repeat);
  });
  addEventListener("keyup", event => input.keyboard(event.code, false));
  addEventListener("blur", () => input.clear());
  document.addEventListener("visibilitychange", () => {
    input.clear();
    clock.pause();
    audio.setPaused(document.hidden);
  });
  canvas.addEventListener("webglcontextlost", () => {
    input.clear();
    clock.pause();
    error.textContent = "Graphics context lost. Waiting for WebGL to recover.";
    error.hidden = false;
  });
  canvas.addEventListener("webglcontextrestored", () => { error.hidden = true; });

  // The prologue overlay: one panel at a time over a black frame, then the title screen over the
  // clean descent art. The game waits behind it.
  function renderPrologue(now = performance.now()) {
    if (prologue.index !== prologueShown.index || prologue.title !== prologueShown.title) {
      const panel = prologue.panel;
      Object.assign(prologueShown, { index: prologue.index, title: prologue.title, device: null, choice: -1 });
      prologueBox.classList.toggle("final", Boolean(panel.final));
      prologueBox.classList.toggle("title", prologue.title);
      prologueBox.setAttribute("aria-label", prologue.title ? "Title" : "Prologue");
      prologueArt.hidden = !panel.art;
      prologueArt.dataset.art = panel.art ?? "";
      // The closing charge reads over a shade; the title screen shows the art clean.
      const shade = panel.final && !prologue.title ? "linear-gradient(rgba(4, 3, 8, 0.5), rgba(4, 3, 8, 0.5)), " : "";
      prologueArt.style.backgroundImage = panel.art ? `${shade}url(${PROLOGUE_ART}${panel.art}.webp)` : "";
      prologueBox.style.setProperty("--backdrop", panel.final && panel.art ? `url(${PROLOGUE_ART}${panel.art}.webp)` : "none");
      prologueText.hidden = prologue.title;
      prologueText.textContent = prologue.title ? "" : panel.text;
      titleMenu.hidden = !prologue.title;
      titleButtons[TITLE_OPTIONS.indexOf("continue")].disabled = !prologue.canContinue;
      prologueBox.hidden = false;
    }
    prologueBox.style.setProperty("--fade", prologue.alpha.toFixed(3));
    // The art stays put when the title fades in over it.
    prologueBox.style.setProperty("--art-fade", prologue.title ? "1" : prologue.alpha.toFixed(3));
    if (prologue.title) {
      const [choose, select] = input.device === "keyboard" ? ["↑ ↓", "Space"] : ["D-pad", "A"];
      const words = prologue.confirmNew ? `${select} again to start over · the saved game will be lost` : `${choose} choose · ${select} select`;
      if (titleHint.textContent !== words) { titleHint.textContent = words; titleHint.classList.toggle("asked", Boolean(prologue.confirmNew)); }
    }
    if (prologue.title && prologue.choice !== prologueShown.choice) {
      prologueShown.choice = prologue.choice;
      titleButtons.forEach((button, i) => button.toggleAttribute("aria-current", i === prologue.choice));
    }
    const hintKey = `${input.device}:${prologue.confirmSkip}:${prologue.title}:${prologue.confirmNew}`;
    if (hintKey !== prologueShown.device) {
      prologueShown.device = hintKey;
      const keys = input.device === "keyboard" ? ["Space or J", "Esc", "↑/↓"] : ["A", "B", "D-pad"];
      prologueHint.textContent = prologue.confirmNew ? `Press ${keys[0]} again to start over · the saved game will be lost`
        : prologue.title ? `${keys[2]} to choose · ${keys[0]} to select`
        : prologue.confirmSkip ? `Press ${keys[1]} again to skip · ${keys[0]} to continue` : `${keys[0]} to continue · ${keys[1]} to skip`;
    }
  }

  // After an ending: the title again, its Continue waking the Vessel at the shrine (5.6).
  function toTitle() {
    game.ended = false;
    prologue = new Prologue(PROLOGUE, { title: true, canContinue: saves.exists });
    prologueShown = { index: -1, title: null, device: null, choice: -1 };
    input.clear();
  }

  function stepPrologue(now) {
    for (const event of input.poll(now)) input.queuePad(event);
    const s = input.sample();
    prologue.instant = reduced.matches;
    // Up and down are held axes; the title menu moves once per press.
    const up = s.up && !titleHeld.up, down = s.down && !titleHeld.down;
    titleHeld = { up: s.up, down: s.down };
    prologue.step({ confirm: s.jump || s.command === "attack", cancel: s.command === "dash", up, down }, Math.min(100, now - (lastNow ?? now)));
    if (!prologue.done) return renderPrologue(now);
    // New Game starts a fresh campaign in the Narthex and saves it at once; Continue resumes the
    // saved record at its checkpoint.
    const persist = record => {
      const result = saves.write(record);
      if (!result.ok) { error.textContent = `The game could not be saved. ${result.reason}`; error.hidden = false; }
      return result;
    };
    startFromTitle(game, saves, prologue.result, persist);
    prologue = null;
    prologueBox.hidden = true;
    try { localStorage.setItem(seenKey, "1"); } catch { /* private mode: it plays again next time */ }
    input.clear();
    clock.reset();
    canvas.focus({ preventScroll: true });
  }

  // The pause menu (5.13).
  function openPause() {
    if (pause || inventory || prologue || game.ending) return;
    pause = new Pause({ story: Boolean(game.story), desktop: Boolean(desktop) });
    pauseShown = ""; pausePress = {};
    input.clear();
    pauseBox.hidden = false;
  }

  function closePause() {
    pause = null;
    pauseBox.hidden = true;
    input.clear();
    clock.pause();
    canvas.focus({ preventScroll: true });
  }

  function toggleScreen() {
    if (desktop) desktop.toggleScreen();
    else if (document.fullscreenElement) document.exitFullscreen();
    else document.documentElement.requestFullscreen?.().catch(() => {});
  }

  function stepPause(now) {
    for (const event of input.poll(now)) {
      const press = { 9: "cancel", 1: "cancel", 0: "confirm", up: "up", down: "down" }[event];
      if (press) pausePress[press] = true;
    }
    const chosen = pause.step(pausePress);
    pausePress = {};
    if (chosen === "resume") return closePause();
    if (chosen === "sound") toggleSound();
    if (chosen === "screen") toggleScreen();
    if (chosen === "title") { closePause(); return toTitle(); }
    if (chosen === "quit") return desktop.quit();
    renderPause();
  }

  function renderPause() {
    placeDialogue();
    const on = Boolean(audio.context) && !audio.muted, key = `${pause.choice}:${pause.asked}:${on}:${input.device}`;
    if (key === pauseShown) return;
    pauseShown = key;
    pauseOptions.replaceChildren(...pause.options.map((id, i) => {
      const li = document.createElement("li"), name = document.createElement("span");
      li.append(name);
      name.textContent = id === "sound" ? `Sound: ${on ? "on" : "off"}` : PAUSE_LABELS[id];
      li.dataset.pick = i;
      li.classList.toggle("selected", i === pause.choice);
      return li;
    }));
    pauseNote.textContent = pause.asked ? `Choose it again to leave.${game.story ? " You will wake where the game last saved." : ""}` : "";
    const [a, b, x, y, lb, rb, rt, view] = input.glyphs;
    const rows = input.device === "keyboard"
      ? [["Move", "A/D or ←/→"], ["Jump", "Space, also off walls"], ["Attack", "J, with ↑ or ↓ to aim"], ["Technique", "K"], ["Dash", "Shift"], ["Focus", "Hold L to mend a Ward"], ["Guard", "U, with the Aegis"], ["Swap weapon", "Q"], ["Talk, enter", "↑ or W"], ["Inventory", "I"]]
      : [["Move", "Stick or D-pad"], ["Jump", `${a}, also off walls`], ["Attack", `${x}, with Up or Down to aim`], ["Technique", `Tap ${y}`], ["Dash", rb], ["Focus", `Hold ${y} to mend a Ward`], ["Guard", `${rt}, with the Aegis`], ["Swap weapon", lb], ["Talk, enter", "Up"], ["Inventory", view]];
    pauseKeys.replaceChildren(...rows.flatMap(([name, how]) => {
      const dt = document.createElement("dt"), dd = document.createElement("dd");
      dt.textContent = name; dd.textContent = how;
      const pair = document.createElement("div"); pair.append(dt, dd);
      return [pair];
    }));
  }

  // Wards and Soul in the frame's corner (5.13); away while someone speaks, in the endings and in captures.
  function renderHud() {
    const p = game.player, most = caps(p.state), shown = !verify && !prologue && !game.ending && !game.talk && !game.tearing && !inventory && !pause;
    const cracked = game.tick - (p.heavyAt ?? -99) < 45;
    const key = shown ? `${p.hp}/${most.hp}/${Math.floor(p.soul)}/${most.soul}/${cracked}` : "";
    if (shown) placeDialogue();
    if (key === hudShown) return;
    hudShown = key;
    hud.hidden = !shown;
    if (!shown) return;
    hud.setAttribute("aria-label", `Wards ${p.hp} of ${most.hp}, Soul ${Math.floor(p.soul)} of ${most.soul}`);
    drawHud(hud, { hp: p.hp, most: most.hp, soul: p.soul, soulMost: most.soul, cost: FOCUS.cost, cracked });
  }

  // Draws the game, between two steps on a fast screen.
  const paint = options => smoother.between(game, clock.elapsed / STEP_MS, () => renderer.draw(game, options));

  function openInventory() {
    if (pause || inventory || prologue || game.ending || game.talk || game.rite || game.claim || game.lockBreak || game.opening || game.forging || game.saintOpen) return;
    inventory = new Inventory(inventoryLast.tab, inventoryLast.selection);
    inventoryPress = {};
    Object.assign(shownInventory, { tab: -1, key: "", selected: null, marked: null, slots: null });
    input.clear();
    inventoryBox.hidden = false;
    renderInventory();
    inventoryTabs.querySelector('[aria-selected="true"]')?.focus({ preventScroll: true });
  }

  function closeInventory() {
    inventoryLast = { tab: inventory.tab, selection: inventory.selection };
    inventory = null;
    inventoryBox.hidden = true;
    input.clear();
    // Drop the paused time without catching up; a hit-stop in progress resumes where it was.
    clock.pause();
    canvas.focus({ preventScroll: true });
  }

  // The Armory's hands on the game: which row may be equipped, and the equip itself (saved in the story).
  const armory = {
    ownedAt: i => owned(game.player.state, i) ? i : null,
    slots: () => game.player.state.slots,
    equip: (slot, id) => game.equip(slot, id),
  };

  function stepInventory(now) {
    // Pad: View/Start or B closes, LB/RB turn the page, the D-pad chooses.
    for (const event of input.poll(now)) {
      const press = { 8: "close", 9: "close", 1: "close", 0: "confirm", 4: "prev", 5: "next", left: "left", right: "right", up: "up", down: "down" }[event];
      if (press) inventoryPress[press] = true;
    }
    const press = inventoryPress;
    inventoryPress = {};
    const lists = {};
    const list = id => lists[id] ??= board(id, game.player.state, game.campaign);
    inventory.step(press, id => list(id).length, armory);
    if (inventory.closed) return closeInventory();
    renderInventory(list(inventory.tabId));
  }

  // The Relic page's three candidates (?relics): 1, 2 and 3 change between them, until the owner chooses one.
  let relicPage = null, relicsLost = Number(query.get("lost") ?? 0); // 4 shows how a page looks with three given up
  function chooseRelicPage(id) { relicPage = RELIC_PAGES[id] ?? null; if (relicPage) PLACES.relics = relicPage.at; shownInventory.key = ""; shownInventory.tab = shownInventory.marked = -1; }
  if (query.has("relics")) { chooseRelicPage(query.get("relics") || "a"); addEventListener("keydown", event => { const id = { Digit1: "a", Digit2: "b", Digit3: "c", Digit4: "lost" }[event.code]; if (id === "lost") { relicsLost = relicsLost ? 0 : 3; shownInventory.key = ""; if (inventory?.tabId === "relics") renderInventory(); } else if (id && inventory?.tabId === "relics") { chooseRelicPage(id); renderInventory(); } }); }
  function renderInventory(items = board(inventory.tabId, game.player.state, game.campaign)) {
    if (relicPage && relicsLost && inventory.tabId === "relics") items = items.map((c, i) => [0, 2, 5].slice(0, relicsLost).includes(i) ? { ...c, lit: false, entry: { ...c.entry, status: "Impaled" } } : c);
    placeDialogue();
    const tab = inventory.tabId, slots = game.player.state.slots, choosing = inventory.equip, el = (tag, cls, html) => { const n = document.createElement(tag); if (cls) n.className = cls; if (html) n.innerHTML = html; return n; };
    const key = items.map(c => `${c.entry.id}:${c.entry.status}`).join("|"), place = (n, x, y) => Object.assign(n.style, { left: `${x / BOARD.w * 100}%`, top: `${y / BOARD.h * 100}%` });
    if (!inventoryTabs.childElementCount) inventoryTabs.append(...TABS.map((t, i) => {
      const b = document.createElement("button");
      Object.assign(b, { type: "button", textContent: t.label, id: `inventory-tab-${i}` });
      b.dataset.tab = i;
      b.setAttribute("role", "tab");
      b.setAttribute("aria-controls", "inventory-body");
      return b;
    }));
    if (inventory.tab !== shownInventory.tab || key !== shownInventory.key) {
      Object.assign(shownInventory, { tab: inventory.tab, key, selected: null });
      inventoryBox.dataset.page = tab;
      [...inventoryTabs.children].forEach((b, i) => { b.setAttribute("aria-selected", String(i === inventory.tab)); b.tabIndex = i === inventory.tab ? 0 : -1; });
      inventoryBody.setAttribute("aria-labelledby", `inventory-tab-${inventory.tab}`);
      const count = list => `${list.filter(c => c.had).length} of 7`;
      const page = tab === "relics" ? relicPage : null; inventoryBox.classList.toggle("bare", Boolean(page));
      inventoryBack.innerHTML = page ? page.back(items) : tab === "relics" ? `${ROSE}<div class="hub"><b>${items.filter(c => c.lit).length}</b><span>of 7 worn</span></div>`
        : tab === "records" ? `<h3 style="top:5%">Remembrances <small>${count(items.slice(0, 7))}</small></h3><h3 style="top:54%">Confessions <small>${count(items.slice(7))}</small></h3>` : "";
      inventoryList.replaceChildren(...items.map((cell, i) => {
        const li = document.createElement("li"), colour = SIN[cell.sin] ?? BONE, b = el("button", cell.lit ? "lit" : cell.icon ? "spent" : "empty", page ? "" : pane(colour, cell.lit));
        Object.assign(b, { type: "button" }); b.dataset.item = i;
        b.setAttribute("aria-label", `${cell.entry.title}, ${cell.entry.status}`);
        if (cell.icon) b.append(el("span", "thing", icon(cell.icon, cell.sin)));
        if (cell.wing !== null && !page) b.append(el("span", cell.icon ? "sigil" : "sigil alone", sigil(cell.wing, cell.lit ? colour : cell.icon ? "#a79fbd" : "#544c66")));
        if (cell.slot >= 0) { const n = el("em"); n.textContent = cell.slot ? "II" : "I"; b.append(n); }
        if (cell.label && (!page || page.small)) { const n = el("small"); n.textContent = cell.label; if (page?.does) { const d = el("i"); d.textContent = page.does[i]; n.append(d); } b.append(n); }
        if (page?.at[i].hidden) b.querySelector(".thing").style.opacity = 0; // the page draws it itself
        if (page) { li.style.zIndex = page.at[i].z; b.style.setProperty("--w", page.at[i].w); }
        place(li, PLACES[tab][i].x, PLACES[tab][i].y); li.append(b);
        return li;
      }));
      const p = game.player, most = caps(p.state), words = el("p");
      words.textContent = `Power ${stats(p)[2].text}`;
      inventoryStats.replaceChildren(el("span", "soul", soulGlass({ soul: p.soul, most: most.soul, cost: FOCUS.cost, id: "page" })), el("span", "wards", wards({ hp: p.hp, most: most.hp })), words);
      inventoryStats.setAttribute("aria-label", stats(p).map(x => `${x.label} ${x.text}`).join(", ")); inventoryStats.setAttribute("role", "img");
      inventoryStats.children[1].style.width = `calc(var(--u, 2px) * ${most.hp * 12 + 2})`;
    }
    // The two slots over the Armory's weapons: what each holds, and the one being chosen.
    const slotKey = tab === "armory" ? `${slots.join()}:${choosing?.choice ?? "-"}` : "";
    if (slotKey !== shownInventory.slots) {
      shownInventory.slots = slotKey;
      inventorySlots.replaceChildren(...(tab === "armory" ? EQUIP_CHOICES : []).flatMap((label, i) => {
        if (i === 2 && !choosing) return [];
        const b = el("button", i === 2 ? "cancel" : ""), held = WEAPONS[slots[i]];
        b.type = "button"; b.dataset.slot = i; b.classList.toggle("chosen", choosing?.choice === i);
        if (i === 2) { b.textContent = label; place(b, 160, 73); return [b]; }
        b.innerHTML = held ? icon(`weapon-${slots[i]}`) : ""; const n = el("small"); n.textContent = label; b.append(n);
        b.setAttribute("aria-label", `${label}: ${held?.name ?? "empty"}`); place(b, i ? 206 : 114, 34);
        return [b];
      }));
    }
    const selected = inventory.selection[inventory.tab], markKey = `${inventory.tab}:${selected}:${choosing?.choice ?? "-"}:${input.device}`;
    if (markKey === shownInventory.selected) return;
    shownInventory.selected = markKey;
    [...inventoryList.querySelectorAll("button")].forEach((b, i) => { b.classList.toggle("chosen", i === selected); b.setAttribute("aria-pressed", String(i === selected)); });
    // The mark goes to what is chosen: a pane, or a slot while one is being picked.
    const target = choosing ? inventorySlots.children[choosing.choice] : inventoryList.children[selected].firstElementChild, a = target.getBoundingClientRect(), o = inventoryMark.parentElement.getBoundingClientRect(), more = a.width * 0.09;
    inventoryMark.style.transition = shownInventory.marked === inventory.tab ? "" : "none"; shownInventory.marked = inventory.tab; // it glides along a page, never between two
    Object.assign(inventoryMark.style, { left: `${a.left - o.left - more}px`, top: `${a.top - o.top - more}px`, width: `${a.width + more * 2}px`, height: `${a.height + more * 2}px` });
    inventoryDetail.replaceChildren(...detail(items[selected]));
    const keys = input.device === "keyboard", yes = keys ? "Enter" : input.glyphs[0], no = keys ? "Esc" : input.glyphs[1];
    inventoryHint.textContent = choosing ? `Choose a slot · ${yes} equip · ${no} cancel`
      : `${keys ? "Arrows" : "D-pad"} choose · ${keys ? "Q / E" : `${input.glyphs[4]} / ${input.glyphs[5]}`} turn the page${tab === "armory" && items[selected].lit ? ` · ${yes} equip` : ""} · ${no} close`;
  }

  // What is chosen, large, with what it does; then what it is remembered for.
  function detail(cell) {
    const e = cell.entry, colour = SIN[cell.sin] ?? BONE, make = (tag, text, cls) => { const n = document.createElement(tag); if (text) n.textContent = text; if (cls) n.className = cls; return n; };
    const picture = make("div", null, `picture ${cell.lit ? "lit" : "spent"}`); picture.innerHTML = pane(colour, cell.lit) + (cell.icon ? icon(cell.icon, cell.sin) : sigil(cell.wing, "#544c66", 0.9)); picture.style.setProperty("--glass", colour);
    const out = [picture, make("small", e.kind, "item-kind"), make("h3", e.title), make("small", e.status, "item-status"), make("p", e.effect, "item-effect")];
    if (e.measures) {
      const table = make("div", null, "item-measures");
      for (const m of e.measures) {
        const row = make("div"), bar = make("span", null, "bar"), fill = make("i");
        fill.style.width = `${Math.round(m.value * 100)}%`;
        bar.append(fill);
        row.append(make("span", m.label), bar, make("span", m.text));
        table.append(row);
      }
      out.push(table);
    }
    if (e.note) out.push(make("p", e.note, "item-note"));
    if (e.lore) out.push(make("blockquote", e.lore, "item-lore"));
    return out;
  }

  function frame(now) {
    requestAnimationFrame(frame);
    if (renderer.lost || document.hidden) { lastNow = null; return; }
    if (!verify && frameAt !== null) smoother.measure(now - frameAt);
    frameAt = now;
    renderHud();
    if (prologue) { audio.setScene("title"); stepPrologue(now); lastNow = now; return; }
    // Each room with a bed plays it; the hub has its occasional music, and a Keeper his theme from
    // his reveal until he falls.
    const hub = HUB_ROOMS.includes(game.room.id);
    const keeper = game.room.actors?.find(a => a.spec.boss && a.revealed && a.alive);
    audio.setBed(game.room.id in BEDS ? game.room.id : null);
    audio.setScene(hub ? "hub" : keeper ? `boss:${keeper.kind}${keeper.kind === "syrinx" && syrinxLifted(keeper) ? ":lift" : keeper.kind === "ignis" ? ignisTheme(keeper) : keeper.kind === "vorag" ? voragTheme(keeper) : keeper.kind === "vespera" ? vesperaTheme(keeper) : keeper.kind === "nehushtar" ? nehushtarTheme(keeper) : ""}` : endingScene(game.ending));
    if (inventory) {
      stepInventory(now);
      if (inventory) test.drawing = paint({ profile: false });
      return;
    }
    if (pause) {
      stepPause(now);
      if (pause) test.drawing = paint({ profile: false });
      return;
    }
    const workStart = performance.now();
    let simulationMs = 0;
    game.instantText = reduced.matches;
    game.reducedMotion = reduced.matches;
    if (!test.paused) {
      for (const event of input.poll(now)) {
        // View opens the inventory and Menu the pause menu; the rest go to the game.
        if (event === 8 && !game.talk) { openInventory(); break; }
        if (event === 9 && !game.talk) { openPause(); break; }
        input.queuePad(event);
      }
      if (inventory || pause) return;
      const dt = clock.advance(now, () => { smoother.remember(game); return game.step(test.input?.() ?? input.sample()); });
      game.camera.animate(dt, reduced.matches);
      simulationMs = performance.now() - workStart;
    }
    renderLabels();
    renderTalk();
    renderBoss();
    renderClaim();
    renderEnding();
    if (game.ended) toTitle();
    test.drawing = paint({ profile: Boolean(test.frame) });
    test.frame?.({ now, cpuMs: performance.now() - workStart, simulationMs, drawing: test.drawing });
  }

  // Capture hooks: open the inventory at a tab and row (and a slot being chosen), or close it.
  test.inventory = (tab, row, choice = null) => {
    renderClaim();
    dialogue.hidden = true; shownTalk.talk = null;
    if (!inventory) openInventory();
    if (!inventory) return;
    inventory.tab = tab;
    inventory.selection[tab] = row;
    inventory.equip = choice === null ? null : { id: row, choice };
    renderInventory();
    document.activeElement?.blur?.(); // no focus ring in the capture
  };
  test.closeInventory = () => { if (inventory) closeInventory(); document.activeElement?.blur?.(); };
  if (verify) {
    import("../tools/verification.js").then(({ installVerification }) =>
      installVerification({ game, renderer, clock, audio, test }));
  }
  requestAnimationFrame(frame);
}

try { start(); }
catch (failure) {
  error.textContent = `Unable to start the practice area. ${failure.message}`;
  error.hidden = false;
  console.error(failure);
}
