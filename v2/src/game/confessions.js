// Milestone 3.8: the Confessions. Each wing hides one page behind a carved saint's face
// (STORY). Up at the face swings it aside and the page is kept (saved as it is found, so a
// reload finds the niche open and the page in the records). The page is read in the dialogue box,
// and again in the inventory. Presented to Sir Roland, each page draws his reply (keyed by page);
// the seventh, whichever it is, also brings his countersignature (5.1).
import { CONFESSIONS, ROLAND_CONFESSION_RESPONSES, ROLAND_COUNTERSIGN } from "./narrative.js";
import { LEAVE } from "./npcs.js";

export const SAINT_REACH = 12;
// The face swinging aside, then the page drawn out of the niche, before the page is read.
export const SAINT = { open: 36, draw: 60 };

export const pageTitle = i => CONFESSIONS[i].title;

// The saint's face the Vessel stands at, grounded on its floor.
export function saintAt(room, player) {
  if (!player.b.grounded) return null;
  return room.saints?.find(s => Math.abs(player.feet - s.feet) < 2 && Math.abs(player.x - s.x) <= SAINT_REACH) ?? null;
}

// The pages found: the story's, or the practice build's this session.
export const pagesFound = game => game.campaign.pages;

// The page in the dialogue box, once the face has swung aside.
export function pageConversation(game, saint) {
  const page = CONFESSIONS[saint.page];
  const kept = game.story ? `${page.title} is kept with your records. Sir Roland asked for any papers in a soldier's hand.` : `${page.title} is kept with the practice build's records until it closes.`;
  return { name: page.title, title: `A Confession, by ${page.author}`, silent: true, pages: [page.text, kept], topics: [] };
}

// What the saint's face says when its niche is already empty.
export function emptyNiche(saint) {
  const page = CONFESSIONS[saint.page];
  return { name: "A carved saint", title: "An empty niche", silent: true, pages: [`The face stands open on its hinge. ${page.title} was here; you carry it now.`], topics: [] };
}

// Sir Roland's topics for pages found and not yet presented. Each is saved before his reply.
export function presentTopics(game) {
  const record = game.campaign;
  return record.pages.filter(i => !record.presented.includes(i)).map(i => [`Present ${pageTitle(i)}`, talk => {
    if (!game.present(i)) {
      talk.queue = ["He does not take it. The game could not be saved, so the page is still yours."];
      talk.topics = [[LEAVE, null]];
      return talk.next();
    }
    talk.queue = [ROLAND_CONFESSION_RESPONSES[i], ...(record.rolandRedeemed ? [ROLAND_COUNTERSIGN] : [])];
    talk.topics = [...presentTopics(game), [LEAVE, null]];
    talk.next();
  }]);
}
