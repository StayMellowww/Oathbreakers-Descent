// Narthex dialogue. Rewritten from V1 src/game/narrative.js on 2026-12-05 at the owner's direction:
// keep the cast, the stage order and the occasional old-fashioned turn of phrase, but make the
// plot plain from talking to the four NPCs. Cryptic, Dark Souls style writing belongs in item
// and lore cards, not here.
//
// The plot as the NPCs tell it (see docs/design/WORLD.md):
// - Below the cathedral lies the Abyss. The Church holds it shut with an oath sworn in the names of
//   the dead vanguard, who were never asked. Vespera split the oath's weight among seven Keepers.
// - Cassian built the Vessel to carry that oath forever, from linen, salts and the breath of the
//   vanguard, taken from them while they were still alive. Roland's roll lists them as dead.
// - The Vessel woke and refused the oath, so the Church calls it an oathbreaker. Roland holds the
//   warrant for its execution, stayed while the Vessel lays the seven Keepers down: then the oath
//   is whole again and will be judged (the Verdict Dais: bind the seal, or read the names).
// - The Ring opens a Keeper's arch only when the Vessel pins one of its seven Relics to it. Each
//   fallen Keeper returns its share of the oath to Vespera. Each Relic given weakens the Vessel.
// - The vanguard's last words (the five Confessions) lie hidden in the Keepers' halls. Brought to
//   Roland, they put the dead back on the record, so they have a say at the judgment (the second
//   verdict). Vespera wants rid of the oath "one way or another": she is the final trial.
//
// STAGES[id][K] is the greeting after K Keepers have fallen. SACRIFICE_STAGES adds a line for the
// Relics given (1-3, 4-6, 7). ASK lists each NPC's standing questions.

export const NAMES = { cassian: "Brother Cassian", maelis: "Sister Maelis", vespera: "Vespera", roland: "Sir Roland" };
export const TITLES = { vespera: "Crestfallen Seraph", cassian: "Penitent Smith", roland: "Lieutenant of the Gilded Order", maelis: "Blind Confessor" };

export const STAGES = {
  vespera: [
    "“So the Church's saint has woken. They finished your hands before they gave you a name. Come closer, little Vessel. I should like to see what they think a person looks like.”",
    "“One Keeper is quiet, and a seventh of the oath has come home to me. Do you hear the Ring breathing differently? No? Then perhaps it is only me.”",
    "“Two colours in my hem now, one for each Keeper you have laid down. In the rain they run together.”",
    "“Three Keepers silent. You have been walking the lower roads. Have the dead spoken to you yet? They will, if you stop to listen.”",
    "“Four shares of the oath are mine again. It is heavy, Vessel. Heavier than I remember agreeing to.”",
    "“Five. Someone below has begun to finish my old prayer in the dark. It uses the voice I had before they called me holy.”",
    "“Six. One Keeper left, and one lamp along the far wall. Sit with me until it goes out. You may keep your hand on your hilt.”",
    "Words scratched into the wet stone of the empty perch: “I have gone below, to the Abyssal Sanctum, with the whole of the oath. Come when you are ready. I will be waiting where the seven vows end.”",
  ],
  cassian: [
    "“Steady now. Give us your wrist. Too tight under the gilt? I left a finger's room for winter. I never thought to leave room for waking.”",
    "“A Keeper fallen, and you've brought back what the fire spared. A Remembrance, that is. Lay it on the anvil and I'll beat it into a blade for you.”",
    "“Every Remembrance takes an edge. Some of them cut on the inside. Those I wrap for you myself.”",
    "“Your cuff's worn through. See the blue thread? I had but the one spool. Your skin and my apron came off it together.”",
    "“A body wants linen, salts and a pattern. To make it rise I needed folk with breath still in them. The Church sent me a wagon.”",
    "“I put a breath in every fold of you. When you first woke there were five different cries. I told the clerk the flue was blocked.”",
    "“I gave you a mouth. Who taught you to hold it shut while another spoke? I'd like to thank them.”",
    "“The mould's gone cold. If the Church wants another saint, they can put their own hands in the bath. Come here; let me mend your hem.”",
  ],
  roland: [
    "“Halt. Sir Roland, of the Gilded Order. I hold a warrant for your execution, Vessel. The Church names you oathbreaker. For now, the warrant is stayed. Give me cause to leave it so.”",
    "“One Keeper fallen. I entered it under victories. There is no column for what the dead were made to carry.”",
    "“Two names have come back to my desk. The Church scraped them off this roll once already. I will not scrape them off twice.”",
    "“You walk as if your armour has grown heavier. Mine has too. I had it polished so I would not have to look at the hands beneath.”",
    "“I signed for a wagon of wounded men bound for the hospital. It went to the smith's forge instead. I knew where it was going when I signed.”",
    "“I wrote their names in pencil. One was my corporal. I had to look up her given name. I keep the paper beside my commission.”",
    "“Six Keepers silent. The warrant still says execution. I can no longer make the word fit.”",
    "“All seven silent. No order can make that quiet righteous. If you go below, take the truth with you. I will keep the record here.”",
  ],
  maelis: [
    "“Mind the loose board. There, I know you by the pause before you breathe. Come in, child. I hear every confession in this house, even the ones nobody says aloud.”",
    "“One of the seven bells has fallen silent. That is one Keeper at rest. My teacup rattled for an hour after.”",
    "“Two empty halls sound different from one. The air has learned to go round a corner.”",
    "“Three names in the evening office now. I leave a space after each, in case a friend has come.”",
    "“I heard the smith sit down halfway through a blow. Forty years I have known him. He has never once done that.”",
    "“Five bells gone, and someone in the well below has begun to sing the rests.”",
    "“I used to know you by your step. Today you put a hand on the door so I would know you had come.”",
    "“All seven bells are quiet, and the lift has gone down to the bottom. Stay for a cup if you like. Even the end of the world can wait for it to cool.”",
  ],
};

export const SACRIFICE_STAGES = {
  vespera: {
    early: "“You are giving up the bright pieces first. I thought I would be glad to see the light leave you.”",
    late: "“Four, five, six Relics on the Ring. Every pin you drive in, I feel on my side. My hands will not keep still.”",
    all: "“All seven Relics given. Now I can see the shape of what they meant you to be. I am sorry I helped them make it.”",
  },
  cassian: {
    early: "“Your heartbeat's further off. Each Relic you take off, I feel the thread give. I stitched every one of them on.”",
    late: "“More of your Relics gone, and your pulse is a knock from the next room. Ask me what you're made of, if you've the stomach. I'll not lie to you.”",
    all: "“Nothing left on you now but what I built. The borrowed breath has nowhere to hide. I should have told you sooner.”",
  },
  roland: {
    early: "“The breastplate sits loose on you now. I used to call that weakness. I had never watched anyone give a thing away freely.”",
    late: "“Your heartbeat is nearly gone, and my armour has never sounded so loud. The warrant is still in my pocket. I have not been able to read it aloud.”",
    all: "“Seven Relics given. There is no sentence in the warrant for what you have done. I shall have to write one myself.”",
  },
  maelis: {
    early: "“I can count the spaces between your heartbeats now. Every Relic you give, you make less sound. Come closer; I will remember the rest by touch.”",
    late: "“The pulse is gone from the floorboards. Under it there is only a hum from the Abyss, held so long it has forgotten how to end.”",
    all: "“No beat at all now. Only that low note below the well. I will keep its place for you at the grille.”",
  },
};

// Standing questions: always offered (unless `when` says otherwise). They carry the plot.
// `when(s)` reads the campaign: k Keepers fallen, loss Relics given, pages found.
export const ASK = {
  vespera: [
    ["Who are you?", "“Vespera. I was the Church's seraph. When they swore the oath that holds the Abyss shut, I split its weight among seven Keepers so that no single one would break. Each of them holds a share still.”"],
    ["The oath", "“A promise laid over the Abyss, sworn in the names of the dead vanguard. Nobody asked the dead whether they agreed. You were made to carry that promise forever. That is what a saint is, here.”"],
    ["Why fight the Keepers?", "“Each Keeper you lay down returns its share of the oath to me. When all seven are silent, it is whole again, and it can be ended or sworn anew. I mean to be rid of it, one way or another.”"],
  ],
  cassian: [
    ["Who are you?", "“Brother Cassian, smith to the Church. I made your body, little one, every seam of it. Whether that makes me your father or your jailer, I've not yet settled.”"],
    ["The forge", "“Lay a Keeper to rest and bring me what's left of them. A Remembrance, we call it. I'll forge it into a weapon, and it'll outlast the hand that made it.”"],
    ["What am I made of?", "“Flax for flesh. Vitriol to carry a current. And breath, to make the salts move: the breath of the vanguard, the Church's own soldiers. Taken, not given. They were alive when I drew it. I signed the recipe anyway.”", s => s.loss >= 4 || s.pages.includes(2)],
  ],
  roland: [
    ["Who are you?", "“Lieutenant of the Gilded Order, and keeper of the muster roll. Every soldier the Church sends out is entered here, and struck off when they fall. I also carry your warrant.”"],
    ["The warrant", "“When you woke, you would not take the oath you were made for. That is oathbreaking, and the sentence is death. The Church granted one stay: lay the seven Keepers down, and the oath will be judged again. Until then my sword stays sheathed.”"],
    ["The vanguard", "“The Church's last vanguard, struck off my roll as dead in the field. If there is proof otherwise, written in their own hands, bring it to me. I will enter it, whatever it costs me.”"],
  ],
  maelis: [
    ["Who are you?", "“Sister Maelis, confessor. My eyes went long ago, so the Church gave me this grille and I listen. The dead have been talking under this floor for a long while. Nobody else stops to hear them.”"],
    ["The seven arches", "“Behind each arch, one for each of the seven sins, waits a Keeper who holds a share of the old oath. The Ring will open an arch only if you pin one of your Relics to it. Each gift leaves you weaker. I am sorry, child. That is the toll.”"],
    ["The dead below", "“The vanguard's last words were written down and hidden in the Keepers' halls, behind the carved saints' faces. Take them to Sir Roland. If he enters their names, the dead will have a say when the oath is judged. Without them, only the Church speaks.”"],
  ],
};

export const RELIC_REACTIONS = {
  vespera: {
    wings: ["The feather at the pin", "“You pinned the Wings to the Ring to reach Aurelia, Keeper of Pride. She is my sister. Her feather was wound round that pin so it would not hurt you. I told her you would not feel it.”"],
    lantern: ["The last wick", "“You pinned the Lantern to the Ring to reach Ignis, Keeper of Lust. I used to watch its little circle of light from my window. Now I watch the dark where it was.”"],
  },
  cassian: {
    wings: ["The feather seams", "“Those feathers were stitched into your shoulders for balance. I told myself they were decoration. Your body knew better than I did.”"],
    lantern: ["The wick in the linen", "“I tested your breath-tubes by that Lantern's wick. It was the only light that didn't gutter when the first body opened its eyes.”"],
  },
  roland: {
    wings: ["The order at the choir", "“Aurelia, Keeper of Pride, called the Wings contraband in her report. I signed the confiscation. The feather on that pin was smaller than the seal on my orders.”"],
    lantern: ["The witness lamp", "“Ignis, Keeper of Lust, kept a lamp burning over the names I struck from the roll. I told her it was against regulations. I did not tell her to put it out.”"],
  },
  maelis: {
    wings: ["The falling feather", "“I heard the feather leave you. It makes no sound on stone, but I knew where it landed. I have been keeping that little silence.”"],
    lantern: ["The dark between breaths", "“You gave the Lantern away. The dark has not made you disappear. I can still hear you choosing to stay.”"],
  },
};

// Other Relic-specific topics: [npc, relic, label, line].
export const RELIC_TOPICS = [
  ["cassian", "censer", "The chain pin", "“A hot bead once rolled down that censer chain and settled in your fist. It was the first thing you ever held.”"],
  ["cassian", "chalice", "The second cup", "“I gave you two measures of salts because the first kept leaking through the linen. It took a week to teach a stitch to close.”"],
  ["roland", "crown", "His badge", "“My father paid a month's bread for this gold wash. Look where my lapel has rubbed it down to tin.”"],
  ["roland", "aegis", "The folded shield", "“At inspection, the men with bad arms held their shields up with straps. I marked every one of them fit.”"],
  ["maelis", "veil", "The listening grille", "“Thank you for the Veil. I heard myself breathe twice through that cloth. Once is quite enough.”"],
];

export const VESPERA_TREMBLING = ["Her trembling hands", "“When you take those things off, I feel the pins come through on my side. I cannot tell which of us is shaking.”"];
export const VESPERA_LOWER_ROAD = ["The lower road", "“Did the soldiers whose words you found remember me? You need only nod. I have forgotten what a true answer sounds like.”"];
export const MAELIS_HUM = ["The hum below", "“I cannot hear the bells any more. There is only the hum of the Abyss, waiting under every word.”"];
export const MAELIS_READ = "There. That is how long a life takes to say when nobody hurries you.";

export const ROLAND_CONFESSION_RESPONSES = [
  "“Yseld counted five living men in that cart. I entered them as five empty crates, so that no one would ask after them. I can still feel the pen pressing through the paper.”",
  "“Ansel drew the key. I knew the cart was locked from the outside. I stood there and called it a transport detail.”",
  "“Brann drew how the smith stitched their breath into you. I ordered his diagram burned so no one could prove it. I will not ask you to forgive the man who signed that order.”",
  "“Odile sold six of her teeth to pay for your salts, and the Church still billed her daughter. I balanced the column and called it honest.”",
  "“Perrin was awake. They were all awake. I will not let another page call them cargo. I am done carrying out the warrant; I will stand beside you.”",
];
export const ROLAND_CHALLENGE = [
  "“It is my signature. I dispute the date.”",
  "“It is the date too. I dispute the word ‘voluntary.’”",
  "“There is no one left to cross-examine but me.”",
  "“I will not dispute the pages. I dispute the order that made them necessary.”",
];
export const ROLAND_REDEEMED_LINE = "“The five pages are entered. I have no defence left to make, and no order left to obey. I will stand witness beside you.”";
export const ROLAND_WITNESS_LINE = "“I delivered them breathing. Put that before my rank. My name is Roland, and I will answer for the signature.”";
export const FINAL_WARNING = STAGES.vespera[7];

// Maelis listens to the Vessel's heart. One line per Relic given (0-7).
export const HEART = [
  "“A hard double knock. Like a visitor sure of a bed.”",
  "“The second knock comes from further down the hall.”",
  "“There is a little air between the two now. I could slip a word in there.”",
  "“One knock, and the memory of its partner. Hold still; I am listening for the floorboards.”",
  "“The floor answers first now. Your chest answers the floor.”",
  "“A low note with a nick in it. The nick is where your heart comes in.”",
  "“I must put my hand on your sleeve to tell where the note begins.”",
  "“There is only the hum. And yet it was you who moved your chair closer to mine.”",
];
