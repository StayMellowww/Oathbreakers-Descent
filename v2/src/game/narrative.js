// Narthex dialogue. Rewritten from V1 src/game/narrative.js on 2026-12-05 at the owner's direction
// (keep the cast, the stage order and the occasional old-fashioned turn of phrase, but make the
// plot plain from talking to the four NPCs), then rewritten again the same day for the owner's new
// premise (docs/design/STORY.md). Cryptic, Dark Souls style writing belongs in item and lore
// cards, not here.
//
// The plot as the NPCs tell it:
// - A demon of the Abyss took the Archbishop's throne during the celestial war. Seven heroes found
//   him out, led the vanguard against him and tore his seven Sins from him, each taking one into
//   their own body. He sealed the seven in the wings and himself behind the Great Door at the foot
//   of the Abyssal lift, held by seven locks: the seven Keepers. Kill all seven and the Door opens.
// - His Church still obeys his edicts. Officially the Keepers are traitors who imprisoned His
//   Eminence. Cassian built the Vessel-Inquisitor to execute them, from linen, salts and the dying
//   breaths of the vanguard, taken alive on transport warrants Roland signed. It was sworn to the
//   Archbishop's service at its forging; refusing makes it an oathbreaker, and Roland holds the
//   warrant to unmake it. Earlier Vessels went down; none came back.
// - Seven Relics are tuning forks, one per seal. Impaled at a wing's arch, a Relic opens it and
//   takes Church plate off the Vessel (level-down). When the Keeper falls, its Sin passes into the
//   Vessel: a weight, not a power. The Vessel's clockwork knock turns into a human heartbeat.
// - Vespera is an archangel bound by divine law to obey the Office of the Church. The Archbishop's
//   last command makes her guard his Door; at seven kills it takes her below.
// - The five Confessions are the vanguard's testimony. Countersigned by Roland, they prove the
//   Archbishop a usurper, so no command of his binds anyone: the key to Vespera and Ending B.
//
// STAGES[id][K] is the greeting after K Keepers have fallen. SACRIFICE_STAGES adds a line for the
// Relics given (1-3, 4-6, 7). ASK lists each NPC's standing questions.

export const NAMES = { cassian: "Brother Cassian", maelis: "Sister Maelis", vespera: "Vespera", roland: "Sir Roland" };
export const TITLES = { vespera: "Bound Archangel", cassian: "Penitent Smith", roland: "Crusader of the Gilded Order", maelis: "Blindfolded Archivist" };

export const STAGES = {
  vespera: [
    "“So Cassian's new Vessel has woken. I have watched others like you go down those stairs, little one. None came back. Come closer. Let me see what the Church thinks a saint looks like.”",
    "“One Keeper fallen, and one lock on the Great Door has broken. I felt it through my collar. Do you feel heavier? You will.”",
    "“Two. My halo was whole once. I broke it on that Door, trying to bind it shut so that no command could ever open it. The binding failed. So did I.”",
    "“Three Keepers silent. Have you found their soldiers' words yet, down in the halls? Read them. The Church never did.”",
    "“Four locks broken. His command pulls at me harder each time, like a hand on a leash. I am sorry. I cannot stop it.”",
    "“Five. I can hear him now, under the floor of the world. He is patient. He has been patient since the day they sealed him.”",
    "“Six. When the last Keeper falls, the Door will open, and his command will take me down to stand before it. Do not make me fight you, Vessel. I will have no choice.”",
    "Words scratched into the wet stone of the empty perch: “The command has taken me below. I stand at the Great Door, and I must guard it. If you come down by the lift, I will be waiting, and I will not be able to stop. Forgive me.”",
  ],
  cassian: [
    "“Up you get. Joints clean, seams tight, all seven Relics seated. You're Church property, Vessel, and a fine piece of work. Off to the wings with you, and mind you come back in one piece.”",
    "“A Keeper down, and you came back up the stairs. That's more than the others managed. Bring me what you carried out of there, a Remembrance, and I'll forge it into a weapon.”",
    "“You flinched when I touched that seam. Hardware doesn't flinch. I'll be gentler with the tongs.”",
    "“Your cuff's worn through. See the blue thread? I had but the one spool. Your linen and my apron came off it together.”",
    "“I can hear your chest from across the forge now. That's no bellows. That's a heartbeat, and I never built one.”",
    "“Five Sins in you, and you still stop to listen to an old man. I keep waiting for something else to look out of that hood. Forgive me. I made you to be filled.”",
    "“I built you to be emptied at the end, like a bucket at a well. I'm sorry. Whatever you decide down there, I'll arm you for it.”",
    "“The mould's gone cold. If the Church wants another Vessel, they can put their own hands in the bath. Come here; let me mend your hem before you go down.”",
  ],
  roland: [
    "“Halt. Inquisitor-Vessel, Church property, sworn at your forging to His Eminence the Archbishop. Your orders are the seven traitors in the wings. Stray from them, and I hold the warrant that unmakes you.”",
    "“One traitor executed. I have entered it under victories. Report to the next arch.”",
    "“Two. You do not report, Vessel. You linger. Property does not linger.”",
    "“You walk as if your armour has grown heavier. Mine has too. I had it polished so I would not have to look at the hands beneath.”",
    "“I signed transport warrants once, for the wounded of the vanguard, bound for the hospital. Not one was ever entered as discharged. I never asked why.”",
    "“I wrote their names in pencil. One was my corporal. I had to look up her given name. I keep the paper beside my commission.”",
    "“Six locks broken. The warrant still calls you property. I can no longer make the word fit.”",
    "“All seven fallen. The Door is open below. Whatever you carry down, carry the truth with it.”",
  ],
  maelis: [
    "“Mind the loose board. There. You knock twice inside, like a clock with a cough. Come in, child. I keep the Church's records, and I keep my eyes covered. Both for good reason.”",
    "“One of the seven locks has broken. I heard the Great Door shift below us. The whole floor sighed.”",
    "“Two Keepers at rest. I have added their names to the evening office. The Church struck them out long ago.”",
    "“Three. Have you found the soldiers' pages yet? Look behind the carved saints' faces in the halls. The dead hid them where the Church never looks: at itself.”",
    "“I heard the smith sit down halfway through a blow. Forty years I have known him. He has never once done that.”",
    "“Five locks gone, and the hum under the floor has grown louder. That is no bell, child. That is breathing.”",
    "“I used to know you by your step. Today you put a hand on the door so I would know you had come. Child, without proof, the only way left to keep him shut would be to become the lock yourself.”",
    "“All seven are quiet, and the lift has gone down to the bottom. Stay for a cup if you like. Even the end of the world can wait for it to cool.”",
  ],
};

export const SACRIFICE_STAGES = {
  vespera: {
    early: "“You are giving up the Church's bright pieces first. Good. They were never armour. They were a leash, like mine.”",
    late: "“Four, five, six Relics given. Every one you drive in, I feel through my collar. My hands will not keep still.”",
    all: "“All seven Relics given. Nothing of the Church is left on you. Now I can see what you are under it. I am sorry I watched them make you.”",
  },
  cassian: {
    early: "“A Relic gone, and the plate came off clean. I seated those forks myself. Odd. You look less finished, and more alive.”",
    late: "“More of your Relics gone, and your pulse is a knock from the next room. Ask me what you're made of, if you've the stomach. I'll not lie to you.”",
    all: "“Nothing left on you now but linen and what I put inside it. No armour between your mind and those Sins. Mind yourself, little one.”",
  },
  roland: {
    early: "“The breastplate sits loose on you now. I used to call that weakness. I had never watched anyone give a thing away freely.”",
    late: "“I can hear your heart across the desk. Property has no heart. The warrant is still in my pocket. I have not been able to read it aloud.”",
    all: "“Seven Relics given. There is no clause in the warrant for what you have become. I shall have to write one myself.”",
  },
  maelis: {
    early: "“Your knock is changing. Each Relic you give, a little clockwork goes out of it. Come closer; let me listen.”",
    late: "“There is a pulse under the knock now, quick and uneven. A real one. And under the floor, the thing behind the Door is listening to it too.”",
    all: "“No clockwork left at all. Only a heart, beating too fast. Welcome, child. It frightens everyone at first.”",
  },
};

// Standing questions: always offered (unless `when` says otherwise). They carry the plot.
// `when(s)` reads the campaign: k Keepers fallen, loss Relics given, pages found.
export const ASK = {
  vespera: [
    ["Who are you?", "“Vespera, archangel. I fought in the war against the Abyss. Divine law binds me to the Office of the Church, whoever holds it; I cannot disobey. That is my collar. If anyone proved he never truly held the Office, it would have nothing to hold me by.”"],
    ["The Archbishop", "“He is no man. A demon of the Abyss took the Archbishop's throne during the war and wore the Church like a robe. Seven heroes found him out. They tore his seven Sins from him, and he sealed them away, and himself with them.”"],
    ["The Great Door", "“He waits behind the Great Door at the foot of the lift, held by seven locks: the seven Keepers. Each Keeper you kill breaks one. When all seven fall, the Door opens, and his last command sends me to guard it.”"],
  ],
  cassian: [
    ["Who are you?", "“Brother Cassian, smith. I made your body on the Archbishop's standing edict; he left orders before he sealed himself, and the Church keeps them. You're not the first I made. You're the first that came back up the stairs.”"],
    ["The Relics", "“Seven Relics, each tuned like a fork to one Keeper's seal. Impale one at its arch and the seal rings open, but it takes Church plate off you, and you'll be weaker for it.”"],
    ["The Sins", "“Kill a Keeper, and its Relic draws their Sin into you. That's the real work: you carry his Sins back to his Door, and he pours them out of you. I was told it wouldn't hurt.”"],
    ["The forge", "“Lay a Keeper to rest and bring me what's left of them. A Remembrance, we call it. I'll forge it into a weapon, and it'll outlast the hand that made it.”"],
    ["What am I made of?", "“Linen for flesh. Salts to carry a current. And breath, to make the salts move: the dying breaths of the vanguard, the heroes' own soldiers. Taken, not given. They were alive when I drew it. I followed the recipe anyway.”", s => s.loss >= 4 || s.pages.includes(2)],
  ],
  roland: [
    ["Who are you?", "“Sir Roland, of the Gilded Order, keeper of the muster roll. Every soldier the Church sends out is entered here, and struck off when they fall. I also hold your warrant.”"],
    ["My orders", "“The seven Keepers are traitors. They attacked His Eminence and locked him behind the Great Door. Execute them, and the Door opens to free him. Refuse, and you are an oathbreaker, and my warrant unmakes you.”"],
    ["The vanguard", "“The soldiers who marched below with the seven traitors. Those who came back, I signed over for transport as accomplices. If you find papers in their hand, bring them to me. The roll must be complete, whatever it says.”"],
  ],
  maelis: [
    ["Who are you?", "“Sister Maelis, archivist. I was novice to Ignis, the High Confessor, before she became a Keeper. She burned out her own eyes rather than look on the Archbishop's false miracles. I only cover mine, so I never see his gilded idols.”"],
    ["The seven arches", "“Behind each arch, one for each of the seven Sins, waits a Keeper: one of the seven heroes, sealed in with the Sin they took. They are not traitors, child. But years with a Sin inside you would rot anyone.”"],
    ["The soldiers' pages", "“Five of the vanguard wrote down what they saw before the Church took them. Their Confessions are hidden in the Keepers' halls, behind the carved saints' faces. Take them to Sir Roland. If he countersigns, the Archbishop's lie will not hold.”"],
  ],
};

export const RELIC_REACTIONS = {
  vespera: {
    wings: ["The feather at the arch", "“You gave up the Wings to reach Aurelia, Keeper of Pride. She was my sister-in-arms in the war, a choir-seraph. She would not sing his new hymns. I knew those feathers before you ever wore them.”"],
    lantern: ["The last wick", "“You gave up the Lantern to reach Ignis, Keeper of Lust. She heard his true voice through her grille and burned out her eyes rather than see him. I used to watch her little light from my window.”"],
  },
  cassian: {
    wings: ["The feather seams", "“Those feathers were stitched into your shoulders for balance. I told myself they were decoration. Your body knew better than I did.”"],
    lantern: ["The wick in the linen", "“I tested your breath-tubes by that Lantern's wick. It was the only light that didn't gutter when the first Vessel opened its eyes.”"],
  },
  roland: {
    wings: ["The traitors' list", "“Aurelia, Keeper of Pride. I wrote her name on the traitors' list in my best hand. She sang at my knighting.”"],
    lantern: ["The witness lamp", "“Ignis, Keeper of Lust. She kept a lamp burning over the names I struck from the roll. I told her it was against regulations. I did not tell her to put it out.”"],
  },
  maelis: {
    wings: ["The falling feather", "“I heard the feather leave you. It makes no sound on stone, but I knew where it landed. I have been keeping that little silence.”"],
    lantern: ["My teacher's light", "“You gave up the Lantern. That was Ignis's light once, when she still heard confessions. I am glad it has gone back to her.”"],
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

export const VESPERA_TREMBLING = ["Her trembling hands", "“When you give those Relics up, I feel the forks ring through my collar. I cannot tell which of us is shaking.”"];
export const VESPERA_LOWER_ROAD = ["The soldiers' words", "“Did the soldiers whose words you found remember me? I asked the smith if they were asleep. He said yes. I wanted to believe him.”"];
export const MAELIS_HUM = ["The hum below", "“Under the floor there is a hum, deeper than any bell. It is the Archbishop, breathing behind his Door. It grows louder with every lock you break.”"];
export const MAELIS_READ = "There. That is how long a life takes to say when nobody hurries you.";

export const ROLAND_CONFESSION_RESPONSES = [
  "“Yseld counted five living soldiers in that cart. I entered them as five empty vessels, so that no one would ask after them. I moved her hand to write it.”",
  "“Ansel kept the key. I knew the cart was locked from the outside. I knew where it was going. I stood there and called it a transport detail.”",
  "“Brann drew how the smith stitched their breath into you. I ordered his diagram burned so no one could prove it. I will not ask you to forgive the man who signed that order.”",
  "“The Church took six of Odile's teeth for your salts, and still billed her daughter four pennies. I balanced the column and called it honest.”",
  "“Perrin was awake. They were all awake, and every page says what they saw below: no traitors, only seven heroes and a demon on the throne.”",
];
// Keyed by Confession page id (C1-C5), whatever order they are presented in. The countersignature
// line follows whichever page is presented fifth.
export const ROLAND_COUNTERSIGN = "“That is all five. I am done with his warrant. Give me the pen; I will countersign every page.”";
export const ROLAND_CHALLENGE = [
  "“It is my signature. I dispute the charge it carries.”",
  "“It is the date too. I dispute the word ‘accomplice.’”",
  "“There is no one left to cross-examine but me.”",
  "“I will not dispute the pages. I dispute the order that made them necessary.”",
];
export const ROLAND_REDEEMED_LINE = "“The five pages are entered and countersigned. The Archbishop is a usurper. The Office was never his, so no command of his binds anyone. Not you. Not Vespera.”";
export const ROLAND_WITNESS_LINE = "“I delivered them breathing. Put that before my rank. My name is Roland, and I will answer for the signature.”";
export const FINAL_WARNING = STAGES.vespera[7];

// Maelis listens to the Vessel's heart. One line per Relic given (0-7): the Church's clockwork
// knock gives way to a human pulse.
export const HEART = [
  "“A hard double knock, even as a clock. Nothing in it but the work.”",
  "“Still the double knock. But the second one came a little late, as if it stopped to look round.”",
  "“There is a little air between the two now. I could slip a word in there.”",
  "“A flutter under the knock. Hold still; I am listening.”",
  "“The clockwork is fading. Under it something answers, soft and uneven, like a sleeper turning over.”",
  "“That is a pulse. It quickened when I took your sleeve. Clockwork does not do that.”",
  "“Quick and warm and a little frightened. I know that beat. Every novice has it on their first night.”",
  "“A heart, child. A whole one. It is yours now, whatever they built it to carry.”",
];
