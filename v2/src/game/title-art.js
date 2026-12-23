// The title screen (owner, 2026-12-06: "big and prominent"; redrawn 2026-12-22 in the menus' lead and glass, ui-art.js):
// the crest, the name in bone with the break run through it, and the menu under it, over the descent art, whose beam of
// light runs down the centre line. Layout is in logical pixels (640 x 360).
import { CONFIG } from "../config.js";
import { ORNAMENT } from "./ui-art.js";
export const TITLE_W = 640, TITLE_H = 360;
// The Vessel follows the descent the seven took before it (owner, 2026-12-06).
export const TAGLINE = "Seven went before";
export const VERSION = CONFIG.IS_DEMO ? "Demo · the Narthex and Wrath" : "V2 · practice build";

// Menu rows (logical px): centre y of each option, and the clickable band around it.
export const MENU = { y: 166, step: 19, width: 150, height: 17 };
export const menuRow = i => ({ x: TITLE_W / 2 - MENU.width / 2, y: MENU.y + i * MENU.step - MENU.height / 2, w: MENU.width, h: MENU.height });

// Everything but the menu's own buttons. The name is laid twice, each half clipped to one side of the break.
export const titleHtml = `<div class="crest">${ORNAMENT.crest}</div>
  <div class="logo"><span class="upper">Oathbreaker’s</span><span class="main"><i>DESCENT</i><i>DESCENT</i></span></div>
  <p class="tagline">${TAGLINE}</p><p class="version">${VERSION}</p>`;
