// The menus' own look (the owner, 2026-12-22): lead and stained glass. Everything the Vessel has is a lit pane;
// everything lost or not yet found is the empty lead it sat in. Lines are bone on near black, with pointed arches,
// cusps and thorns in place of curls; the crest is the broken halo over the sword of the oath. All of it is drawn here as
// SVG, so that it is sharp at any size and needs no files.
import { hash } from "./materials.js";
export const BONE = "#ece6f4", LEAD = "#8a80a0", GOLD = "#e8cf94", SOUL = "#9a78ee", INK = "#0a0811";
// In wing order (progression.js): Wrath, Pride, Gluttony, Sloth, Greed, Envy, Lust.
export const SIN = ["#e2643c", "#cfc6f2", "#c23a52", "#7f9cd6", "#e6b84e", "#58b594", "#ee9ab0"];
const DIM = ["#5a241c", "#4d476e", "#4e1626", "#2b3a5e", "#6a4a1a", "#1d4a42", "#6a3044"];
const G1 = "#2b2538", G2 = "#1a1624", STEEL = "#b9b4cc", IRON = "#5a5470", WOOD = "#6b4a3a", HIDE = "#8a6248", WAX = "#e9dcc4";

const p = (d, fill = "none", stroke = BONE, w = 1.5, more = "") => `<path d="${d}" fill="${fill}" stroke="${stroke}" stroke-width="${w}" stroke-linejoin="round" stroke-linecap="round" ${more}/>`;
const c = (x, y, r, fill = "none", stroke = BONE, w = 1.5) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${fill}" stroke="${stroke}" stroke-width="${w}"/>`;
const e = (x, y, rx, ry, fill, stroke = BONE, w = 1.5) => `<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="${fill}" stroke="${stroke}" stroke-width="${w}"/>`;
const g = (t, s) => `<g transform="${t}">${s}</g>`;
const flip = s => s + g("matrix(-1 0 0 1 48 0)", s);
const NO = "none";

// ---- A mark for each Sin, 16 px square, in one line ----
export const SIGIL = [
  "M8 1.5C9 5 13 6.5 12.5 10.5C12.2 13 10.3 14.5 8 14.5S3.8 13 3.5 10.5C3.3 8.5 5 7.5 5.5 5.5C6.5 6.3 6.8 7 7 8C8 6 8.3 4 8 1.5Z",
  "M8 14.5V6M8 6C4 7 2 4.5 1.5 1.5C5 1.5 7.5 3 8 6ZM8 6C12 7 14 4.5 14.5 1.5C11 1.5 8.5 3 8 6ZM8 11C5.5 11.5 4 10 3.5 8M8 11C10.5 11.5 12 10 12.5 8",
  "M2 3C4 5 12 5 14 3C13.5 9 11.5 12 8 14.5C4.5 12 2.5 9 2 3ZM5 5L6 9L7.2 5.2M8.8 5.2L10 9L11 5",
  "M3.5 1.5H12.5M3.5 14.5H12.5M4.5 1.5C4.5 6 7.5 6.5 7.5 8S4.5 10 4.5 14.5M11.5 1.5C11.5 6 8.5 6.5 8.5 8S11.5 10 11.5 14.5M6.3 12.5H9.7",
  "M8 1.8A6.2 6.2 0 1 0 8.01 1.8ZM8 5L10.6 8L8 11L5.4 8Z",
  "M1 8C4 3.5 12 3.5 15 8C12 12.5 4 12.5 1 8ZM8 5.6A2.4 2.4 0 1 0 8.01 5.6ZM8 1V2.6M4 2L4.8 3.4M12 2L11.2 3.4",
  "M8 14.5C4 11 1.5 8.5 1.5 5.5C1.5 3.5 3 2 4.8 2C6.3 2 7.5 3 8 4.5C8.5 3 9.7 2 11.2 2C13 2 14.5 3.5 14.5 5.5C14.5 8.5 12 11 8 14.5ZM8 4.5V9M5.8 6.8H10.2",
];
export const sigil = (i, colour = SIN[i], w = 1.2) => `<svg viewBox="0 0 16 16" aria-hidden="true">${p(SIGIL[i], NO, colour, w)}</svg>`;

// ---- The things themselves, 48 px square ----
const chain = (x0, y0, x1, y1, n) => Array.from({ length: n }, (_, i) => { const t = (i + 0.5) / n; return e(x0 + (x1 - x0) * t, y0 + (y1 - y0) * t, 1.3, 2.2, NO, LEAD, 1); }).join("");
const ART = {
  "relic-censer": () => p("M31 14C35 10 30 7 34 3M17 13C13 9 18 7 14 3", NO, SIN[0], 1.2) + c(24, 4.5, 2.6) + chain(24, 7, 11, 25, 6) + chain(24, 7, 37, 25, 6) + p("M12 25C12 17 18 16 24 10C30 16 36 17 36 25Z", G1) + p("M24 14V23M18 19V23M30 19V23", NO, SIN[0], 2.4) + p("M10 25H38L36.5 28C36 36 31 39 24 39C17 39 12 36 11.5 28Z", G2) + p("M15 30C17 34 20 35.5 24 35.5S31 34 33 30", DIM[0], SIN[0], 1.2) + p("M20 39L17 44H31L28 39", G1),
  "relic-wings": () => flip(p("M23 14C18 5 9 4 2 8C5 9 6 10 7 12C5 12.5 3.6 14 3 17C6 16 8 16.5 9.5 18C8 20 7.5 22 8 25C10.5 22.5 12.5 22 14.5 23C13.7 26 14 28.5 15.5 31.5C17 28 20 26 23 25Z", G1) + p("M22 16C17 9 11 8 7 9.5M21.5 19C17 14 12 14 8.5 15M21.5 22C18 19 14.5 19 12 20.5", NO, SIN[1], 1.1)) + p("M24 12V38M21.5 34L24 43L26.5 34", NO, BONE, 1.6),
  "relic-chalice": () => p("M11 7H37C37 20 32 26 24 27C16 26 11 20 11 7Z", G1) + p("M13.2 14H34.8C33.6 20.5 29.6 24 24 24.6C18.4 24 14.4 20.5 13.2 14Z", SIN[2], NO, 0) + p("M13 14L16 10.5L18.5 14L21.3 10.5L24 14L26.7 10.5L29.5 14L32 10.5L35 14", BONE, INK, 0.7) + p("M22 27L21 32A3.6 3.6 0 0 0 21 36L17 40.5H31L27 36A3.6 3.6 0 0 0 27 32L26 27", G2) + p("M14 43.5H34L31 40.5H17Z", G1) + p("M34 17C37 21 35.5 24 36.5 27", NO, SIN[2], 1.6),
  "relic-aegis": () => p("M7 8C13 9 19 7 24 3.5C29 7 35 9 41 8C42 26 36 38 24 45C12 38 6 26 7 8Z", G2) + p("M11.5 12.5C16 13 20.5 11.5 24 9C27.5 11.5 32 13 36.5 12.5C37 25 32.5 34 24 39.8C15.5 34 11 25 11.5 12.5Z", G1, SIN[3], 1.1) + p("M15 22C18 27 30 27 33 22M18 25.4L16.5 28M24 26.4V29.4M30 25.4L31.5 28", NO, BONE, 1.7) + p("M24 9V17M24 33V39", NO, SIN[3], 1.2),
  "relic-crown": () => p("M7 35L4 13L14 23L18.5 7L24 21L29.5 7L34 23L44 13L41 35Z", DIM[4]) + p("M10 32L8.4 20L15 27L18.8 14L24 27L29.2 14L33 27L39.6 20L38 32Z", SIN[4], NO, 0) + p("M7 35H41V40H7Z", G2) + [14, 24, 34].map((x, i) => p(`M${x} 35.6L${x + 2.4} 37.5L${x} 39.4L${x - 2.4} 37.5Z`, i === 1 ? SIN[2] : BONE, NO, 0)).join("") + c(4, 12, 1.8, GOLD, BONE, 1) + c(18.5, 6, 1.8, GOLD, BONE, 1) + c(29.5, 6, 1.8, GOLD, BONE, 1) + c(44, 12, 1.8, GOLD, BONE, 1) + p("M12 40V44M35 40V46", NO, SIN[4], 2),
  "relic-veil": () => p("M10 10C16 3 32 3 38 10C41 21 40 31 43 43C38 39 35 45 31 40C28 46 20 46 17 40C13 45 10 39 5 43C8 31 7 21 10 10Z", G2) + p("M14 12C13 22 14 30 11 38M20 9C19 13 19 15 19.5 17M34 12C35 22 34 30 37 38M28 9C29 13 29 15 28.5 17M20 31C20 35 20 37 19 40M28 31C28 35 28 37 29 40", NO, SIN[5], 1.1) + p("M16 22C18 19.5 21 20 22 23C20 25 17.5 25 16 22ZM32 22C30 19.5 27 20 26 23C28 25 30.5 25 32 22Z", INK, BONE, 1.2) + p("M8 11C16 7 32 7 40 11", NO, BONE, 1.8),
  "relic-lantern": () => c(24, 5, 3) + p("M14 15L24 8L34 15Z", G1) + p("M15.5 15H32.5L35 37H13Z", DIM[6]) + p("M24 18C26 23 30 25 29 30C28.4 33 26.5 34.5 24 34.5S19.6 33 19 30C18.6 27 21 25.5 21.6 23C23 24 23 25 23.2 26C24.4 23.5 24.4 21 24 18Z", "#ffd9a0", SIN[6], 1.2) + p("M18.8 15L17 37M29.2 15L31 37", NO, BONE, 1.1) + p("M11 37H37L34.5 43H13.5Z", G2),
  "weapon-0": () => g("rotate(45 24 24)", p("M20.6 31V1L24 -7L27.4 1V31Z", STEEL) + p("M24 -4V28", NO, IRON, 1.3) + p("M12 29C16 32 20 31 24 31S32 32 36 29L34 34C30 35 27 34.5 24 34.5S18 35 14 34Z", GOLD) + p("M22.4 35H25.6V46H22.4Z", G1) + c(24, 48.6, 2.8, SIN[0])),
  "weapon-1": () => p("M5 43L15 33", NO, BONE, 6) + p("M5.6 42.4L14.4 33.6", NO, HIDE, 3.4) + [[17.5, 29.5, 50], [22, 25.5, 25], [27.5, 25.5, -20], [31.5, 21.5, -60], [32, 16, -85], [29, 11.5, 40], [24, 9.5, 5]].map(([x, y, a], i) => g(`rotate(${a} ${x} ${y})`, e(x, y, 3.5, 2.2, i % 2 ? G1 : NO, i === 4 ? GOLD : STEEL, 1.6))).join("") + p("M20.5 9.5L9 5L13 9.7L7 13Z", SIN[0]),
  "weapon-2": () => { const blade = p("M24 34C18 22 19 8 24 -5C29 8 30 22 24 34Z", STEEL) + p("M24 -1V31M24 7L20.8 11M24 14L20 18.5M24 21L20.5 25.5M24 7L27.2 11M24 14L28 18.5M24 21L27.5 25.5", NO, IRON, 1) + p("M18 34H30", NO, GOLD, 2.6) + p("M24 35V44", NO, BONE, 4.4) + p("M24 35.6V43.4", NO, SIN[1], 2); return g("rotate(38 24 27)", blade) + g("rotate(-38 24 27)", blade); },
  "weapon-3": () => g("translate(3 4.4) scale(0.86) rotate(45 24 24)", p("M16 28V-4C18 -8 22 -10 24 -10S30 -8 32 -4V28Z", STEEL) + p("M21.5 26V-3H26.5V26Z", DIM[2], NO, 0) + Array.from({ length: 6 }, (_, i) => p(`M21.5 ${i * 4.6 - 2}L24 ${i * 4.6 - 0.4}L21.5 ${i * 4.6 + 1.2}ZM26.5 ${i * 4.6 + 0.3}L24 ${i * 4.6 + 1.9}L26.5 ${i * 4.6 + 3.5}Z`, BONE, NO, 0)).join("") + c(24, 31, 6, DIM[2]) + c(24, 31, 2.8, INK, SIN[2], 1.4) + p("M15 31H9M33 31H39", NO, BONE, 3) + p("M24 38V52", NO, BONE, 5) + p("M24 39V51", NO, HIDE, 2.6)),
  "weapon-4": () => g("translate(3.5 6) scale(0.82) rotate(38 24 24)", p("M24 16V54", NO, BONE, 4.6) + p("M24 17V53", NO, WOOD, 2.4) + p("M12 9C12 -4 18 -8 24 -8S36 -4 36 9L39 14H9Z", G1) + p("M14.6 8C15 -1 19 -5 24 -5.4", NO, SIN[3], 1.4) + p("M12.6 9H35.4", NO, GOLD, 1.6) + c(24, 17, 3.2, STEEL) + c(24, -10.5, 2.4)),
  "weapon-5": () => Array.from({ length: 8 }, (_, i) => g(`rotate(${i * 45} 24 24)`, p("M20 9.5C22 7 25 4 30 2.5C29 6 28.5 8 28.5 10.5Z", STEEL, BONE, 1.2))).join("") + c(24, 24, 15.5, DIM[4]) + c(24, 24, 12.6, NO, SIN[4], 1.4) + c(24, 24, 8, INK) + p("M24 9.6V13M24 35V38.4M9.6 24H13M35 24H38.4", NO, GOLD, 1.6),
  "weapon-6": () => { const spear = (s, f, w) => p("M24 12V58", NO, s, w + 2) + p("M24 13V57", NO, f, w) + p("M24 -10L29 3L24 13L19 3Z", f === WOOD ? STEEL : NO, s, 1.5) + p("M24 -7V11", NO, f === WOOD ? IRON : s, 1) + p("M19.5 14H28.5", NO, f === WOOD ? GOLD : s, 2); return g("translate(4 4) scale(0.8)", g("translate(9 4) rotate(45 24 24)", `<g opacity="0.55">${spear(SIN[5], DIM[5], 1.6)}</g>`) + g("translate(-4 -4) rotate(45 24 24)", spear(BONE, WOOD, 1.8))); },
  "weapon-7": () => p("M12 46L33 8", NO, BONE, 4.6) + p("M12.4 45.2L32.6 8.8", NO, WOOD, 2.4) + p("M34 7C24 0 9 3 3 18C11 11 21 11 30 15Z", STEEL) + p("M31 9.5C23 5 13 7 7.5 13.5", NO, SIN[6], 1.5) + p("M17 9L15.4 4.6L20.5 7.6M25 8.4L25 3.6L28.6 8M22.6 27L18.4 25.6L20.6 30.4M27 19L31.4 20.4L28 14", BONE, BONE, 0.8),
  "remembrance-0": () => [[9, 38], [16.5, 31], [24, 24], [31.5, 17]].map(([x, y], i) => g(`rotate(-43 ${x} ${y})`, e(x, y, 6, i % 2 ? 2.2 : 3.8, i % 2 ? STEEL : NO, STEEL, 2))).join("") + g("rotate(-43 39 10)", e(39, 10, 6.4, 4.2, NO, HIDE, 4) + p("M35 7.4L36.6 5M38.6 6.6L39.8 4M42.4 7.4L44 5M35.6 12.8L34.6 15M39.4 13.6L39 16", NO, BONE, 1)),
  "remembrance-1": () => [14, 20, 26, 32].map(y => p(`M5 ${y}H43`, NO, LEAD, 1)).join("") + p("M10 9V37", NO, BONE, 1.4) + [[14, 14], [20, 17], [26, 14]].map(([x, y]) => p(`M${x} ${y - 2.6}H${x + 5}V${y + 2.6}H${x}Z`, SIN[1], BONE, 1)).join("") + p("M33 29H39V35.4H33ZM39 35V43", GOLD, BONE, 1.3),
  "remembrance-2": () => p("M39 15A18 18 0 1 1 31 8.4C31 12 33 12.4 34.6 12C34.4 14.4 36.6 16 39 15Z", DIM[2]) + c(24, 25, 12.6, NO, SIN[2], 1.2) + p("M18 17V21C18 24 21 24 21 21V17M19.5 17V33M28.5 17C31.5 20 31 25 28.5 26V33", NO, BONE, 1.8),
  "remembrance-3": () => p("M24 3V24", NO, BONE, 4.6) + p("M24 4V24", NO, IRON, 2.4) + c(24, 4, 3.4) + c(24, 33, 10, G1) + p("M14.6 29.6C19 33 29 33 33.4 29.6M14 34C19 38 29 38 34 34M20 24L28 42M29 24.6L18.6 41.4", NO, WAX, 2) + p("M32 39C36 40 36 44 40 45M33 37C37 37 39 40 43 39", NO, WAX, 1.8),
  "remembrance-4": () => g("rotate(-14 24 24)", p("M25 7A17 17 0 0 0 20 40.5L28 23Z", DIM[4]) + p("M22.6 12A12 12 0 0 0 18.4 34.4", NO, SIN[4], 1.3) + p("M25 7L28 23L20 40.5C32 44 45 35 43.4 23C42 13 34 7 25 7Z", SIN[4]) + p("M29 12C35 13 38.6 18 38.6 24C38.6 31 33 36 27.4 36.4", NO, DIM[4], 1.3) + p("M33.6 19.4C31 18 30.4 22 32.4 23.4L31 29H36.6L35.2 23.4C37 21.6 36 19 33.6 19.4Z", DIM[4], NO, 0) + p("M25 7L28 23L20 40.5", NO, BONE, 1.8)),
  "remembrance-5": () => e(24, 18, 13, 15, G1) + e(24, 18, 10, 12, DIM[5], SIN[5], 1.2) + p("M19 14L21.6 15.4M29 14L26.4 15.4M23.6 17L22.8 20.4H25M19.6 24.6L22 23L24.4 25L27 23L28.6 25.4", NO, BONE, 1.3) + p("M22 33H26L27.4 45H20.6Z", G2) + c(24, 33.6, 2.4, STEEL),
  "remembrance-6": () => p("M24 18C20 13 28 10 23 3", NO, LEAD, 1.6) + p("M24 25V18", NO, SIN[6], 2) + p("M15 27C17 24 21 26 24 25S31 24 33 27V40H15Z", WAX) + p("M15 30C17 30 17 36 19 36S20.4 31 22 31M33 31C31 31 31 34 29.4 34", NO, "#a8937c", 1.4) + p("M8 40H40C38 45 32 45 24 45S10 45 8 40Z", G2) + c(42, 40, 2.6),
};
const confession = i => p("M10 5H33L40 12V43H10Z", "#d9ccb0") + p("M33 5V12H40", "#b3a27f", INK, 1) + p("M15 13H28M15 18H34M15 23H33M15 28H27", NO, "#6d5a48", 1.3) + c(30, 35, 7.6, DIM[i], SIN[i], 1.6) + g("translate(24 29) scale(0.75)", p(SIGIL[i], NO, "#fff3e6", 1.5));
export function icon(name, wing = 0) {
  const draw = name === "confession" ? confession(wing) : ART[name === "remembrance" ? `remembrance-${wing}` : name]();
  return `<svg viewBox="-2 -2 52 52" aria-hidden="true">${draw}</svg>`;
}
export const ICONS = [...Object.keys(ART), "confession"];

// ---- Lead: the ornaments ----
// The crest: a halo, broken, with its rays, and the sword of the oath through it, snapped near its point.
const RAYS = Array.from({ length: 15 }, (_, i) => { const a = -165 + i * 23.5; if (a > -62 && a < -22) return ""; const long = i % 2 ? 7 : 12; return g(`rotate(${a} 0 0)`, p(`M22 -1.3L${22 + long} 0L22 1.3Z`, "currentColor", NO, 0)); }).join("");
const crest = p("M9.2 -16.5A19 19 0 1 0 17.2 -8", NO, "currentColor", 2) + p("M8 -13A15.4 15.4 0 1 0 14 -6.4", NO, "currentColor", 0.9) + RAYS + p("M-1.9 -11H1.9V20L-0.4 17.6L-1.9 21ZM-1.4 24L0.2 21.6L1.9 23V28L0 35L-1.9 28Z", "currentColor", NO, 0) + p("M-10 -11C-5 -8.6 5 -8.6 10 -11L8.6 -7.6C4 -6.4 -4 -6.4 -8.6 -7.6Z", "currentColor", NO, 0) + p("M-1.4 -13H1.4V-22H-1.4Z", "currentColor", NO, 0) + `<circle cx="0" cy="-24" r="2.2" fill="currentColor"/>`;
// An arm of tracery from the middle outward: a long tapering line, two cusped arches under it, thorns over it.
const arm = (n) => p(`M0 -0.9L${n} 0L0 0.9Z`, "currentColor", NO, 0) + p(`M4 1C8 11 18 11 22 1.4C25 8.6 33 8.6 37 1.2C39.6 6 45 6 48 0.8`, NO, "currentColor", 1.2) + p("M13 8.4L13 13.4M29.4 6.8V10.6M42.6 4.8V7.4", NO, "currentColor", 1.1) + p(`M16 -0.8L20 -6L20.6 -0.6ZM34 -0.6L39.4 -4.6L38.6 -0.4ZM${n * 0.62} -0.4L${n * 0.62 + 5} -3.4L${n * 0.62 + 4.6} -0.2Z`, "currentColor", NO, 0) + `<path d="M${n - 1} 0L${n + 3} -2.4L${n + 7} 0L${n + 3} 2.4Z" fill="currentColor"/>`;
const pair = (at, n) => g(`translate(${at} 0)`, arm(n)) + g(`translate(${-at} 0) scale(-1 1)`, arm(n));
export const ORNAMENT = {
  crest: `<svg viewBox="-150 -38 300 76" aria-hidden="true">${crest}${g("translate(0 6)", pair(27, 104))}</svg>`,
  foot: `<svg viewBox="-110 -9 220 22" aria-hidden="true">${p("M0 -7L4.6 0L0 9L-4.6 0Z", NO, "currentColor", 1.3)}${p("M0 -3L1.9 0L0 4L-1.9 0Z", "currentColor", NO, 0)}${pair(8, 88)}</svg>`,
  head: `<svg viewBox="-190 -10 380 26" aria-hidden="true">${pair(0, 176)}</svg>`,
  // A corner: the frame's two lines meeting in a pointed arch, with its cusps and thorns.
  corner: colour => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64" style="color:${colour}">${p("M1.2 62.8L1.2 20C1.2 9 9 1.2 20 1.2L62.8 1.2L20 3C10.6 3.4 3.4 10.6 3 20Z", colour, NO, 0)}${p("M6 40C6 30 9 24 16 22C14 16 16 14 22 16C24 9 30 6 40 6", NO, colour, 1.3)}${p("M16 22C22 22 22 22 22 16M9.4 28L4.6 26M28 9.4L26 4.6", NO, colour, 1.1)}${p("M22 22L30 30L24.6 27.6L27.6 24.6Z", colour, NO, 0)}${p("M6 40L4 46L6 52L8 46ZM40 6L46 4L52 6L46 8Z", colour, NO, 0)}</svg>`,
  // The mark beside what is chosen: a thorn and its barb, pointing at it.
  thorn: `<svg viewBox="0 0 26 16" aria-hidden="true">${p("M25 8L13 5.4L9 1.6L9.4 5.6L1 8L9.4 10.4L9 14.4L13 10.6Z", "currentColor", NO, 0)}</svg>`,
  // Round what is chosen in the inventory: four cusps of lead.
  frame: `<svg viewBox="0 0 60 60" preserveAspectRatio="none" aria-hidden="true">${[0, 90, 180, 270].map(a => g(`rotate(${a} 30 30)`, p("M2 18V7C2 4 4 2 7 2H18M6 13C6 9 9 6 13 6", NO, "currentColor", 1.8) + p("M2 2L8 8", NO, "currentColor", 1.4))).join("")}</svg>`,
};
// Over a boss's name: the mark of his Sin set in lead (all seven for the one who took them back), between two arms of tracery.
export function cardEmblem(sins) {
  const step = 21, half = sins.length ? (sins.length - 1) * step / 2 + 14 : 9;
  const marks = sins.map((s, i) => g(`translate(${(i - (sins.length - 1) / 2) * step} 0)`, p("M0 -12L9.6 0L0 12L-9.6 0Z", INK, BONE, 1.1) + p("M0 -8.6L6.9 0L0 8.6L-6.9 0Z", DIM[s], SIN[s], 0.6) + g("translate(-4.8 -4.8) scale(0.6)", p(SIGIL[s], NO, "#fff", 1.5)))).join("");
  return `<svg viewBox="-190 -14 380 30" aria-hidden="true">${sins.length ? marks : p("M0 -9L5 0L0 9L-5 0Z", INK, BONE, 1.3) + p("M0 -4L2.2 0L0 4L-2.2 0Z", BONE, NO, 0)}${pair(half, 176 - half)}</svg>`;
}
export const asUrl = svg => `url("data:image/svg+xml,${encodeURIComponent(svg)}")`;
// A pane of the great window: a lancet in its lead, lit in its colour or dark.
export function pane(colour, lit) {
  const d = "M4 69V29C4 15 16 5 30 2C44 5 56 15 56 29V69Z", id = `p${colour.slice(1)}${lit ? 1 : 0}`;
  return `<svg viewBox="0 0 60 72" aria-hidden="true"><defs><radialGradient id="${id}" cx="0.5" cy="0.46" r="0.62"><stop offset="0" stop-color="${colour}" stop-opacity="${lit ? 0.44 : 0.05}"/><stop offset="1" stop-color="${colour}" stop-opacity="${lit ? 0.07 : 0.01}"/></radialGradient></defs>${p(d, "#0b0912", NO, 0, 'fill-opacity="0.82"')}${p(d, `url(#${id})`, lit ? LEAD : "#40394f", 1.6)}${p("M8 66V30C8 18 18 9.6 30 6.6C42 9.6 52 18 52 30V66", NO, lit ? colour : "#2c2638", 0.8, `opacity="${lit ? 0.7 : 1}"`)}${p("M4 30L8 31M56 30L52 31M30 2V6.6M4 58H8M56 58H52", NO, lit ? LEAD : "#40394f", 1.2)}</svg>`;
}
// The Relic page: the great window, seven lights under one arch, in the order of the wings. A lost Relic's glass has fallen out.
export const LIGHTS = Array.from({ length: 7 }, (_, i) => ({ x: 28 + i * 44, y: 122 }));
const DARK = "#463f56", TOP = [74, 50, 32, 20, 32, 50, 74], LOW = 178;
export function greatWindow(items) {
  const one = (c, i) => {
    const { x } = LIGHTS[i], t = TOP[i], w = 18, d = `M${x - w} ${LOW}V${t + 20}C${x - w} ${t + 9} ${x - 9} ${t + 2} ${x} ${t - 4}C${x + 9} ${t + 2} ${x + w} ${t + 9} ${x + w} ${t + 20}V${LOW}Z`, colour = SIN[i];
    let glass = "";
    for (let r = 0, y = t - 6; y < LOW; r++, y += 13) for (let k = -2; k < 3; k++) {
      const cx = x + k * 14 + (r % 2 ? 7 : 0), q = `M${cx} ${y}L${cx + 7} ${y + 13}L${cx} ${y + 26}L${cx - 7} ${y + 13}Z`, far = Math.hypot(cx - x, y + 13 - 122);
      if (c.lit) glass += p(q, colour, INK, 0.9, `fill-opacity="${(0.24 + hash(r, k + i * 9, 3) * 0.3 - (far < 30 ? 0.2 : 0)).toFixed(2)}"`);
      else if (hash(r, k + i * 9, 7) > 0.88 && far > 34) glass += p(q, colour, DARK, 0.6, 'fill-opacity="0.16"');
    }
    const broken = c.lit ? "" : p(`M${x - 14} ${LOW - 1}L${x - 9} ${LOW - 8}L${x - 6} ${LOW - 1}ZM${x + 3} ${LOW - 1}L${x + 6} ${LOW - 6}L${x + 12} ${LOW - 1}Z`, colour, DARK, 0.6, 'fill-opacity="0.4"');
    return `<clipPath id="light-${i}"><path d="${d}"/></clipPath>${p(d, "#0a0811", NO, 0)}<g clip-path="url(#light-${i})">${glass}</g>${broken}${p(d, "none", c.lit ? BONE : DARK, 1.7)}<g transform="translate(${x - 6} ${t + 15}) scale(0.75)">${p(SIGIL[i], c.lit ? INK : "none", c.lit ? BONE : "#6d6482", 1.4)}</g>`;
  };
  return `<svg viewBox="0 0 320 216" aria-hidden="true">${p(`M4 ${LOW + 4}V72C40 58 116 34 160 3C204 34 280 58 316 72V${LOW + 4}Z`, "#0d0a16", LEAD, 1.6, 'fill-opacity="0.75"')}${p("M8 74C44 60 118 37 160 8.5C202 37 276 60 312 74", "none", LEAD, 0.7)}${p(`M2 ${LOW + 4}H318`, "none", BONE, 2)}${items.map(one).join("")}</svg>`;
}

// ---- Wards and Soul ----
// A Ward is a small shield of glass, dark and cracked once it is lost. `was` is how many there were a moment ago: those
// between break as they go.
export const WARD_W = 12;
export function wards({ hp, most, was = hp }) {
  const d = "M1 1.4C3 1.6 4.2 1.2 5.5 0.4C6.8 1.2 8 1.6 10 1.4C10.4 7.4 9 11 5.5 14C2 11 0.6 7.4 1 1.4Z";
  return `<svg viewBox="0 0 ${most * WARD_W + 2} 18" aria-hidden="true">${Array.from({ length: most }, (_, i) => {
    const full = i < hp, at = `translate(${i * WARD_W + 1.5} 1.5)`;
    if (full) return g(at, p(d, INK, INK, 2.6) + p(d, "#b7a9d6", INK, 0.6) + p("M5.5 0.9C6.8 1.6 8 2 9.5 1.9C9.8 7.2 8.6 10.6 5.5 13.3Z", "#8d7cb8", NO, 0) + p("M1.6 2C3.2 2.1 4.4 1.7 5.5 1L5.5 7.6L1.7 6.2Z", "#ffffff", NO, 0) + p("M5.5 1V13.2M1.6 6.2L5.5 7.6L9.5 6.2", NO, INK, 0.7));
    return g(at, p(d, INK, INK, 2.6) + p(d, "#171322", LEAD, 0.8, 'opacity="0.75"') + p("M6.6 1.6L4.4 5.4L6.6 7.2L4.6 12", NO, "#584f6e", 0.8)) + (i < was ? `<g class="ward-break" transform="${at}">${p("M1 1.4C3 1.6 4.2 1.2 5.5 0.4L4 6L1 6.4Z", "#fff", NO, 0)}${p("M6 0.6C7 1.3 8 1.6 10 1.4L9.6 6.6L5 5.6Z", "#e3dbf4", NO, 0)}${p("M1.4 7.4L6 7L5.4 13.6C3 11.6 1.8 9.8 1.4 7.4Z", "#cdbfe8", NO, 0)}</g>` : "");
  }).join("")}</svg>`;
}
// Soul: the broken halo, filling with violet light, thorned at each Focus it can pay for; whole Focuses kindle its rays.
// `id` keeps one drawing's gradient from another's: a hidden one's cannot be borrowed.
export function soulGlass({ soul, most, cost, id = "hud" }) {
  const k = Math.min(1, soul / most), R = 11.4, y = R - 2 * R * k, n = Math.floor(soul / cost), ready = n > 0, wave = `M-13 ${y}Q-6.5 ${y - 1.4} 0 ${y}T13 ${y}V13H-13Z`;
  const marks = []; for (let c0 = cost; c0 <= most; c0 += cost) { const v = R - 2 * R * (c0 / most), x = Math.sqrt(Math.max(0, R * R - v * v)); marks.push(p(`M${-x - 0.6} ${v}L${-x - 5.2} ${v - 1.5}L${-x - 4} ${v + 1.5}Z`, soul >= c0 ? GOLD : LEAD, INK, 0.7)); }
  return `<svg viewBox="-20 -18 40 36" aria-hidden="true"><defs><clipPath id="soul-clip-${id}"><circle r="${R}"/></clipPath><linearGradient id="soul-fill-${id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#d6c2ff"/><stop offset="0.3" stop-color="${SOUL}"/><stop offset="1" stop-color="#4b2f96"/></linearGradient></defs>${c(0, 0, 14.6, INK, INK, 2)}${c(0, 0, R, "#120e1e", NO, 0)}<g clip-path="url(#soul-clip-${id})">${k > 0.005 ? p(wave, `url(#soul-fill-${id})`, NO, 0) + p(`M-13 ${y}Q-6.5 ${y - 1.4} 0 ${y}T13 ${y}`, NO, "#ffffff", 0.9) : ""}<g opacity="${ready ? 0.8 : 0.34}">${p("M-1.3 -6H1.3V7L0 9.6L-1.3 7ZM-4.4 -5.4C-2 -4.4 2 -4.4 4.4 -5.4L3.6 -3.6C1.6 -3 -1.6 -3 -3.6 -3.6ZM-0.8 -6.4H0.8V-9H-0.8Z", ready ? "#fff" : LEAD, NO, 0)}</g>${p("M-8.6 -4.6A9.8 9.8 0 0 1 -4 -8.9", NO, "#ffffff", 1, 'opacity="0.5"')}</g>${p("M5.6 -12A13.2 13.2 0 1 0 11.6 -6.4", NO, INK, 4)}${p("M5.6 -12A13.2 13.2 0 1 0 11.6 -6.4", NO, ready ? BONE : LEAD, 1.7)}${p("M6.4 -13.4L11.4 -17L8.6 -12M12.4 -7.6L17.4 -9.4L13.6 -5.6", ready ? BONE : LEAD, INK, 0.7)}${marks.join("")}</svg>`;
}
// The lead that ties the two together, thorned, running out under the Wards.
export const STEM = w => `<svg viewBox="0 0 ${w} 9" aria-hidden="true">${p(`M0 2.4L${w - 6} 3.4L0 4.6Z`, BONE, INK, 0.8)}${p("M7 4.4C9 8 14 8 16 4.2C18 7 22 7 24 4", NO, INK, 2.6)}${p("M7 4.4C9 8 14 8 16 4.2C18 7 22 7 24 4", NO, BONE, 1)}${p(`M${w - 7} 3.4L${w - 4} 1.4L${w - 1} 3.4L${w - 4} 5.4Z`, BONE, INK, 0.7)}</svg>`;
