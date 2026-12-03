// Keep this order aligned with the altar, keeper and Remembrance IDs in existing saves.
export const REGIONS = [
  {name:"Iron Cinder-Quarry", landmark:"crucible", shrine:"Forgefires of Fury", tint:[1,.64,.43], approach:144, gap:24, rise:16, terraceEnd:320, ridge:[28,60,92], page:0, passage:4, road:"Assay flue", lever:"Lower the slag grille"},
  {name:"Gilded Spire", landmark:"bell-tower", shrine:"Choir of the Gilded Spire", tint:[.77,.86,1], approach:192, gap:32, rise:16, terraceEnd:352, ridge:[32,64,96,128], page:1, passage:3, road:"Rope walk", lever:"Release the loft grille"},
  {name:"Osseous Maw", landmark:"ribcage", shrine:"Table of Abundance", tint:[.64,.90,.76], approach:176, gap:24, rise:24, terraceEnd:280, ridge:[24,52,84], passage:6, road:"Linen cartway", lever:"Drain the cistern"},
  {name:"Clockwork Cloister", landmark:"pendulum", shrine:"Sundial of Despair", tint:[.76,.72,.99], approach:216, gap:24, rise:16, terraceEnd:312, ridge:[28,60,88,120], page:2, passage:1, road:"Rope walk", lever:"Pin the counterweight"},
  {name:"Vault of Gilded Sorrow", landmark:"scales", shrine:"Altar of Avarice", tint:[1,.84,.46], approach:136, gap:24, rise:24, terraceEnd:352, ridge:[32,56,88], page:3, passage:0, road:"Assay flue", lever:"Release the scale bridge"},
  {name:"Mirror-Spire Gardens", landmark:"obelisks", shrine:"Font of Jealousy", tint:[.69,1,1], approach:192, gap:32, rise:16, terraceEnd:288, ridge:[28,60,92,120], passage:5, road:"Silvered corridor", lever:"Turn the mirror grille"},
  {name:"Ruby Sanctum", landmark:"ossuary", shrine:"Candle-Pyre Altar", tint:[1,.62,.76], approach:216, gap:24, rise:24, terraceEnd:320, ridge:[32,64,88,120], page:4, passage:2, road:"Linen cartway", lever:"Lift the thorn lattice"},
];
// Walkable processions between the evidence shaft and the service landing.
// Every rise can be climbed in either direction with a single base jump.
export const PROCESSIONS = [
  [16,40,64,40,16], [24,48,72,48,24], [-8,-24,-40,-24,-8],
  [16,40,16,40,16], [24,48,24,48,24], [-16,8,32,8,-16], [16,40,64,48,24],
];
export const SANCTUM = {name:"Abyssal Sanctum", landmark:"abyss", tint:[.70,.63,1], approach:160, gap:24, rise:16, terraceEnd:336, ridge:[28,60,92]};
