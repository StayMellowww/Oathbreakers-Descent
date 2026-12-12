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
// - The seven Confessions are the heroes' and their followers' testimony. Countersigned by Roland, they prove the
//   Archbishop a usurper, so no command of his binds anyone: the key to Vespera and Ending B.
//
// STAGES[id][K] is the greeting after K Keepers have fallen. SACRIFICE_STAGES adds a line for the
// Relics given (1-3, 4-6, 7). ASK lists each NPC's standing questions, gated by trust. Lines carry no
// quotation marks (owner, 2026-12-06).

export const NAMES = { cassian: "Brother Cassian", maelis: "Sister Maelis", vespera: "Vespera", roland: "Sir Roland" };
export const TITLES = { vespera: "Bound Archangel", cassian: "Penitent Smith", roland: "Crusader of the Gilded Order", maelis: "Blindfolded Archivist" };

export const STAGES = {
  vespera: [
    "So Cassian's new Vessel has woken. I have watched others like you go down those stairs, little one. None came back. Come closer. Let me see what the Church thinks a saint looks like.",
    "One Keeper fallen, and one lock on the Great Door has broken. I felt it through my collar. Do you feel heavier? You will.",
    "Two. My halo was whole once. I broke it on that Door, in the war. Ask me how when you are less his.",
    "Three Keepers silent. Have you found their soldiers' words yet, down in the halls? Read them. The Church never did.",
    "Four locks broken. His command pulls at me harder each time, like a hand on a leash. I am sorry. I cannot stop it.",
    "Five. I can hear him now, under the floor of the world. He is patient. He has been patient for ten years.",
    "Six. When the last Keeper falls, the Door will open, and his command will take me down to stand before it. Do not make me fight you, Vessel. I will have no choice.",
    "Words scratched into the wet stone of the empty perch: The command has taken me below. I stand at the Great Door, and I must guard it. If you come down by the lift, I will be waiting, and I will not be able to stop. Forgive me.",
  ],
  cassian: [
    "Up you get. Joints clean, seams tight, all seven Relics seated. You're Church property, Vessel, and a fine piece of work. Off to the wings with you, and mind you come back in one piece.",
    "A Keeper down, and you came back up the stairs. None of the others ever did. That's my work, that is. Bring me what you carried out of there, a Remembrance, and I'll forge it into a weapon.",
    "Two Keepers! The clerks called you the smith's folly. Let them say it now. Hold still; I want a look at those seams. Not a stitch pulled. Not one.",
    "Three. Your cuff's worn through, mind. See the blue thread? I had but the one spool. Your linen and my apron came off it together. Best work I ever did.",
    "You flinched when I touched that seam. Hardware doesn't flinch. And I can hear your chest from across the forge. That's no bellows. That's a heartbeat, and I never built one.",
    "Five Sins in you, and you still stop to listen to an old man. I keep waiting for something else to look out of that hood. Forgive me. I made you to be filled.",
    "I was proud of you. Proud of a bucket I made to be emptied at the end. I'm sorry. Whatever you decide down there, I'll arm you for it.",
    "The mould's gone cold. If the Church wants another Vessel, they can put their own hands in the bath. Come here; let me mend your hem before you go down.",
  ],
  roland: [
    "Halt. Inquisitor-Vessel, Church property, sworn at your forging to His Eminence the Archbishop. Your orders are the seven traitors in the wings. Stray from them, and I hold the warrant that unmakes you.",
    "One traitor executed. I have entered it under victories. Report to the next arch.",
    "Two. You do not report, Vessel. You linger. Property does not linger.",
    "You walk as if your armour has grown heavier. Mine has too. I had it polished so I would not have to look at the hands beneath.",
    "I signed transport warrants once, for the wounded of the vanguard, bound for the hospital. Not one was ever entered as discharged. I never asked why.",
    "I wrote their names in pencil. One was my corporal. I had to look up her given name. I keep the paper beside my commission.",
    "Six locks broken. The warrant still calls you property. I can no longer make the word fit.",
    "All seven fallen. The Door is open below. Whatever you carry down, carry the truth with it.",
  ],
  maelis: [
    "Mind the loose board. There. You knock twice inside, like a clock with a cough. Come in, child. I keep the Church's records, and I keep my eyes covered. Both for good reason.",
    "One of the seven locks has broken. I heard the Great Door shift below us. The whole floor sighed.",
    "Two Keepers at rest. I have added their names to the evening office. The Church struck them out long ago.",
    "Three. Have you found the soldiers' pages yet? Look behind the carved saints' faces in the halls. The dead hid them where the Church never looks: at itself.",
    "I heard the smith sit down halfway through a blow. Forty years I have known him. He has never once done that.",
    "Five locks gone, and the hum under the floor has grown louder. That is no bell, child. That is breathing.",
    "I used to know you by your step. Today you put a hand on the door so I would know you had come. Child, without proof, the only way left to keep him shut would be to become the lock yourself.",
    "All seven are quiet, and the lift has gone down to the bottom. Stay for a cup if you like. Even the end of the world can wait for it to cool.",
  ],
};

// Roland before any Confession is presented: the stiff loyalist, whatever the Keeper count. His
// doubting greetings (STAGES.roland 3-6) and sacrifice lines wait for the first page he reads.
export const ROLAND_STIFF = {
  greetings: [null, null, null,
    "Three executed. The roll is in order. Report to the next arch.",
    "Four. The victories column is filling. His Eminence will be pleased, when the Door opens.",
    "Five traitors struck off. Keep your report short, Vessel. I have entries to make.",
    "Six. One more, and the Door opens to free him. Do not linger now."],
  late: "More plate gone. The warrant covers damage in the field. Carry on.",
  all: "Seven Relics given. The warrant still stands. Property is property.",
};
export const VESPERA_LOWER_ROAD_GUARDED = ["The soldiers' words", "Soldiers' words. Keep them close, and read them yourself. Do not show them to the smith."];

export const SACRIFICE_STAGES = {
  vespera: {
    early: "You are giving up the Church's bright pieces first. I wonder if they told you that you could.",
    late: "Four, five, six Relics given. Every one you drive in, I feel through my collar. My hands will not keep still.",
    all: "All seven Relics given. Nothing of the Church is left on you. Now I can see what you are under it. I am sorry I watched them make you.",
  },
  cassian: {
    early: "A Relic gone, and the plate came off clean. I seated those forks myself; not a burr on them. Fine work, if I say so.",
    late: "More of your Relics gone, and your pulse is a knock from the next room. Ask me what you're made of, if you've the stomach. I'll not lie to you.",
    all: "Nothing left on you now but linen and what I put inside it. No armour between your mind and those Sins. Mind yourself, little one.",
  },
  roland: {
    early: "The breastplate sits loose on you now. I used to call that weakness. I had never watched anyone give a thing away freely.",
    late: "I can hear your heart across the desk. Property has no heart. The warrant is still in my pocket. I have not been able to read it aloud.",
    all: "Seven Relics given. There is no clause in the warrant for what you have become. I shall have to write one myself.",
  },
  maelis: {
    early: "Your knock is changing. Each Relic you give, a little clockwork goes out of it. Come closer; let me listen.",
    late: "There is a pulse under the knock now, quick and uneven. A real one. I have not heard one in this room in years.",
    all: "No clockwork left at all. Only a heart, beating too fast. Welcome, child. It frightens everyone at first.",
  },
};

// Standing questions, gated by trust (owner, 2026-12-06: information comes out as the Vessel
// progresses and gathers Confessions; at first most NPCs are too wary to say much, so the prologue's
// Church version holds). `when(v)` reads the campaign: v.k Keepers fallen, v.loss Relics given,
// v.p Confessions found, v.n presented to Roland. A topic may appear twice under one label with
// exclusive conditions: the guarded answer first, the open one once trust is earned.
//
// The ladder (see docs/design/STORY.md, "What each NPC reveals, and when"):
// - New game: the Church's version, and each NPC's character. Cassian tells the craft, Roland the
//   orders, Vespera and Maelis little but hints. No one says demon, usurper or "not traitors".
// - First Keeper fallen: the Vessel came back, which no Vessel did. Cassian opens the forge.
// - First Confession found: Maelis stops pretending; the Keepers were not traitors.
// - Two Keepers and two Confessions: Vespera tells the truth about the Archbishop.
// - Four Keepers or four Relics given: Cassian's guilt (what the Vessel is made of, what the Sins are
//   for); Vespera's collar and the way to break it; Maelis's hum.
// - Roland moves only with the Confessions presented to him.
export const opened = v => v.k >= 2 && v.p >= 2;
// Personal memories of the Keepers (Relic reactions) wait for the same trust as the plot.
export const confides = { vespera: opened, maelis: v => v.p >= 1, cassian: () => true, roland: v => v.n >= 1 };
export const ASK = {
  vespera: [
    ["Who are you?", "Vespera. I fought in the war against the Abyss, long before they stitched you. Now I keep this perch. That is all I will tell the Church's Vessel.", v => !opened(v)],
    ["Who are you?", "An archangel of that war. Divine law binds me to the Office of the Church, whoever holds it. I cannot disobey it. That is my collar, and it is why I spoke so little to you.", opened],
    ["The Great Door", "Seven locks hold the Great Door at the foot of the lift, and the Keepers are the locks. Each one you kill breaks one. The Church tells that to everyone."],
    ["The Archbishop", "I will not speak of His Eminence to his own sworn Vessel. Whatever I tell you, I tell him. Come back when you are less his.", v => !opened(v)],
    ["The Archbishop", "He is no man. A demon of the Abyss took his throne during the war and wore the Church like a robe. Seven heroes found him out and tore his seven Sins from him. He sealed them away, and himself with them.", opened],
    ["My collar", "If anyone proved he never truly held the Office, the law would have nothing left to hold me by. It would take a witness the Church cannot dismiss. One of its own.", v => opened(v) && (v.k >= 4 || v.p >= 4)],
  ],
  cassian: [
    ["Who are you?", "Brother Cassian, smith. I made your body on His Eminence's standing edict. You're not the first I made. Mind you're the first to come back up."],
    ["The Relics", "Seven Relics, each tuned like a fork to one Keeper's seal. Impale one at its arch and the seal rings open. It takes Church plate off you, mind, and you'll be weaker for it."],
    ["The Keepers", "Seven traitors, sealed in the wings with what they did. That's what the edict says, and I don't argue with edicts. I make what they ask for.", v => v.k < 4],
    ["The Keepers", "I called them traitors because the edict did. You've been down there four times now. You tell me what they are.", v => v.k >= 4],
    ["The Sins", "Each traitor carries one of the seven Sins. Kill one and its Relic draws the Sin into you, so it can't foul the wing. Bring it home, and the Church will see to it.", v => v.k < 4 && v.loss < 4],
    ["The Sins", "Truth is, the Sins were his, and you're the bucket. You carry them back to his Door and he pours them out of you. I was told it wouldn't hurt.", v => v.k >= 4 || v.loss >= 4],
    ["The forge", "Lay a Keeper to rest and bring me what's left of them. A Remembrance, we call it. I'll forge it into a weapon that outlasts the hand that made it.", v => v.k >= 1],
    ["What am I made of?", "Linen for flesh. Salts to carry a current. And breath, to make the salts move: the dying breaths of the vanguard, the heroes' own soldiers. They were alive when I drew it. I followed the recipe anyway.", v => v.loss >= 4],
  ],
  roland: [
    ["Who are you?", "Sir Roland, of the Gilded Order, keeper of the muster roll. Every soldier the Church sends out is entered here, and struck off when they fall. I also hold your warrant."],
    ["My orders", "The seven Keepers are traitors. They attacked His Eminence and locked him behind the Great Door. Execute them, and the Door opens to free him. Refuse, and you are an oathbreaker, and my warrant unmakes you."],
    ["The vanguard", "The soldiers who marched below with the seven traitors. Those who came back, I signed over as accomplices, for transport to the hospital before trial. If you find papers in their hand, bring them to me. The roll must be complete.", v => v.n === 0],
    ["The vanguard", "I have read what you brought. I signed those carts. I will hear every page before I say another word about the vanguard.", v => v.n > 0 && v.n < 7],
  ],
  maelis: [
    ["Who are you?", "Sister Maelis, archivist. I keep the Church's records. The blindfold is my own business, child.", v => v.p < 1],
    ["Who are you?", "I was novice to Ignis, the High Confessor, before she became a Keeper. She burned out her own eyes rather than look on the Archbishop's false miracles. I only cover mine, so I never see his gilded idols.", v => v.p >= 1],
    ["The records", "Records keep what they are told to keep. The dead were never told. If you see a carved saint's face in the halls, look behind it, and read what you find yourself.", v => v.p < 1],
    ["The seven arches", "Seven arches, one for each Sin, and behind each a Keeper. The records call them traitors. I copy what the records say.", v => v.p < 1],
    ["The seven arches", "Behind each arch waits a Keeper: one of seven heroes, sealed in with the Sin they took. They are not traitors, child. But ten years with a Sin inside you would rot anyone.", v => v.p >= 1],
    ["The soldiers' pages", "So you found one. Those who followed each hero down wrote what they saw, and two heroes wrote their own: seven Confessions, hidden behind the carved saints' faces. Take them to Sir Roland. If he countersigns, the lie will not hold.", v => v.p >= 1],
  ],
};

export const RELIC_REACTIONS = {
  vespera: {
    wings: ["The feather at the arch", "You gave up the Wings. Those were Aurelia's feathers first, the Keeper of Pride. She was my sister-in-arms in the war, a choir-seraph. She would not sing his new hymns. I knew those feathers before you ever wore them."],
    lantern: ["The last wick", "You gave up the Lantern. That light was Ignis's first, the Keeper of Lust. She heard his true voice through her grille and burned out her eyes rather than see him. I used to watch her little light from my window."],
  },
  cassian: {
    wings: ["The feather seams", "Those feathers were stitched into your shoulders for balance. I told myself they were decoration. Your body knew better than I did."],
    lantern: ["The wick in the linen", "I tested your breath-tubes by that Lantern's wick. It was the only light that didn't gutter when the first Vessel opened its eyes."],
  },
  roland: {
    wings: ["The traitors' list", "Aurelia, Keeper of Pride. I wrote her name on the traitors' list in my best hand. She sang at my knighting."],
    lantern: ["The witness lamp", "Ignis, Keeper of Lust. She kept a lamp burning over the names I struck from the roll. I told her it was against regulations. I did not tell her to put it out."],
  },
  maelis: {
    wings: ["The falling feather", "I heard the feather leave you. It makes no sound on stone, but I knew where it landed. I have been keeping that little silence."],
    lantern: ["My teacher's light", "You gave up the Lantern. That was Ignis's light once, when she still heard confessions. I am glad it has gone back to her."],
  },
};

// Other Relic-specific topics: [npc, relic, label, line].
export const RELIC_TOPICS = [
  ["cassian", "censer", "The chain pin", "A hot bead once rolled down that censer chain and settled in your fist. It was the first thing you ever held."],
  ["cassian", "chalice", "The second cup", "I gave you two measures of salts because the first kept leaking through the linen. It took a week to teach a stitch to close."],
  ["roland", "crown", "His badge", "My father paid a month's bread for this gold wash. Look where my lapel has rubbed it down to tin."],
  ["roland", "aegis", "The folded shield", "At inspection, the men with bad arms held their shields up with straps. I marked every one of them fit."],
  ["maelis", "veil", "The listening grille", "Thank you for the Veil. I heard myself breathe twice through that cloth. Once is quite enough."],
];

export const VESPERA_TREMBLING = ["Her trembling hands", "When you give those Relics up, I feel the forks ring through my collar. I cannot tell which of us is shaking."];
export const VESPERA_LOWER_ROAD = ["The soldiers' words", "Did the soldiers whose words you found remember me? I asked the smith if they were asleep. He said yes. I wanted to believe him."];
export const MAELIS_HUM = ["The hum below", "Under the floor there is a hum, deeper than any bell. It is the thing on the Archbishop's throne, breathing behind his Door. It grows louder with every lock you break."];
export const MAELIS_READ = "There. That is how long a life takes to say when nobody hurries you.";

// The seven Confessions, one hidden in each wing behind a carved saint's face: left by those who
// followed that wing's hero against the Archbishop, or (Sloth, Envy) by the hero. Item text, so it
// may be cryptic. Indexed by page id, which is also the wing order.
export const CONFESSIONS = [
  { id: "C1", sin: "wrath", author: "Yseld", title: "Yseld's Tally", text: "We went into his sanctum behind the Executioner. I saw the brand raised at the throne, and the thing on the throne stood up. I cut a cross in the stone for each of us still breathing. Five." },
  { id: "C2", sin: "pride", author: "Ansel", title: "Ansel's Hymnal", text: "Written in the back of my hymnal. The Lady Aurelia stopped mid-hymn and said the choir was feeding something. We followed her down. I will not write what sat on the throne. Only that it wore His Eminence's ring, on a hand that was never his." },
  { id: "C3", sin: "gluttony", author: "Brann", title: "Brann's Count", text: "The beast swallowed what they threw down to it, so the rot would not reach the city. They were not sinners. I counted the ones whose eyes were still open. Then I stopped counting." },
  { id: "C4", sin: "sloth", author: "Obediah", title: "Obediah's Last Drawing", text: "The Great Pendulum keeps no hours. It keeps count, of every soul taken at penance. I mean to jam it at the third wheel. If the gears have me when you read this, someone must finish it." },
  { id: "C5", sin: "greed", author: "Odile", title: "Odile's Ledger", text: "True copy. Tithes received, in coin: none. In souls: four hundred and six. Entered by Odile, clerk to the Treasurer. If they take me, find my daughter. I owe her four pennies." },
  { id: "C6", sin: "envy", author: "Syrinx", title: "Syrinx's Confession", text: "I was paid to kill a man. My blade went in and found no man there. It looked back at me, and now I am in every mirror at once. Tell them I did not miss." },
  { id: "C7", sin: "lust", author: "Perrin", title: "Perrin's Last Watch", text: "The High Confessor heard his true voice through the grille and put out her own eyes. We went down with her. The thing on the throne laughed. I was awake to hear it." },
];
// Roland's reply to each page, keyed by page id (whatever order they are presented in).
// ROLAND_COUNTERSIGN follows whichever page is presented seventh.
export const ROLAND_CONFESSION_RESPONSES = [
  "Yseld came back up with four others breathing. I entered all five as remains, for the smith, on an order I did not read. She watched me write it.",
  "Ansel says the thing on the throne wore His Eminence's ring. I kissed that ring at my knighting. Then I locked Ansel's cart from the outside and called it a transport detail.",
  "Brann stood the catacomb watch. When he stopped reporting, I struck him off as lost to plague. I never asked to see a body.",
  "Obediah built this cathedral. I entered him as a traitor without a second thought. He was trying to stop a clock that ate men.",
  "Odile's ledger. I signed her transport a week after she copied it. Her daughter is still on my roll, as a traitor's dependent.",
  "An assassin's word counts for little in a court. She says her blade found no man in him. I stood at his door for years and never once looked at his face.",
  "Perrin went down with the High Confessor and came back up with her lamp still lit. I put it out myself, on the cart.",
];
export const ROLAND_COUNTERSIGN = "That is all seven. Every page says the same: no traitors, only seven heroes and a demon on the throne. I am done with his warrant. Give me the pen.";
export const ROLAND_CHALLENGE = [
  "It is my signature. I dispute the charge it carries.",
  "It is the date too. I dispute the word accomplice.",
  "There is no one left to cross-examine but me.",
  "I will not dispute the pages. I dispute the order that made them necessary.",
];
export const ROLAND_REDEEMED_LINE = "The seven pages are entered and countersigned. The Archbishop is a usurper. The Office was never his, so no command of his binds anyone. Not you. Not Vespera.";
export const ROLAND_WITNESS_LINE = "I delivered them breathing. Put that before my rank. My name is Roland, and I will answer for the signature.";
export const FINAL_WARNING = STAGES.vespera[7];

// Maelis listens to the Vessel's heart. One line per Relic given (0-7): the Church's clockwork
// knock gives way to a human pulse.
export const HEART = [
  "A hard double knock, even as a clock. Nothing in it but the work.",
  "Still the double knock. But the second one came a little late, as if it stopped to look round.",
  "There is a little air between the two now. I could slip a word in there.",
  "A flutter under the knock. Hold still; I am listening.",
  "The clockwork is fading. Under it something answers, soft and uneven, like a sleeper turning over.",
  "That is a pulse. It quickened when I took your sleeve. Clockwork does not do that.",
  "Quick and warm and a little frightened. I know that beat. Every novice has it on their first night.",
  "A heart, child. A whole one. It is yours now, whatever they built it to carry.",
];
