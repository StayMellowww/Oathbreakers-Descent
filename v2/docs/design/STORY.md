# Story

Canon adopted on 2026-12-05 from the owner's notes ("Lore and character ideas") and the decisions that followed. It replaces the V1 oath premise. The areas, enemies and boss movesets in the owner's notes are a base for later milestones, not commitments; they are summarised in [WORLD](WORLD.md) as each region is built.

## Premise

- **The war and the usurper.** During a long war between the heavenly hosts and the Abyss, a demon of the highest rank climbed into the Church and took the Archbishop's throne in the Grand Reliquary. He is called only *the Archbishop* in play. His true name is kept for Ending B; it must not echo Malakor, the Wrath Keeper.
- **The seven heroes.** Seven champions found him out and led the vanguard into his sanctum below the cathedral. They could not kill a demon's essence, so they tore his seven Sins out of him and each bound one into their own body.
- **The sealing**, ten years ago. With what strength he had left, he sealed the seven heroes, each with their Sin, in the seven wings, and sealed himself behind the **Great Door** at the foot of the Reliquary. It is one binding: the Door is held by seven locks, and the locks are the Keepers. He knew the Sins would rot the heroes long before they could get out, and that one day someone would kill them for him.
- **The Church.** His Church still obeys his standing edicts. Its official story: the seven are traitors who attacked His Eminence and locked him away, and their seals must be broken to free him. The surviving vanguard were branded accomplices. Sir Roland signed their transport warrants "to the hospital"; they went to Cassian's forge alive.
- **The Vessel.** Brother Cassian built the Vessel-Inquisitor on the Archbishop's order from consecrated black linen, salts and the vanguard's dying breaths, and fitted it with seven Relics. It was sworn to the Archbishop's service at its forging. Its official task is to execute the seven traitors; in truth it is a siphon sent to gather his Sins. Earlier Vessels went down; none came back.
- **The oath and the title.** The Vessel's oath is its forging oath to the Archbishop. Refusing it makes the Vessel an oathbreaker, and Roland holds the warrant to unmake it. Ending B, *Oathbreaker*, is where the Vessel breaks that oath for good.
- **What the title means** (owner, 2026-12-06). The seven heroes were the first oathbreakers: sworn to the Church, they turned on the thing on its throne and went down into his sanctum. *Oathbreaker's Descent* is the Vessel following the same road down that they took. The title screen's tagline, *Seven Went Before*, says it both ways: the Church's seven traitors, and the seven heroes the Vessel follows.

## Mechanics in the story

- **Wards** are the Vessel's health (owner, 2026-12-05; V1 called them Masks): blessed protections stitched into its linen. Code keeps the internal names (`hp`, `masksByLoss`).
- **Relics are tuning forks**, one keyed to each seal. Impaling a Relic at its wing's arch rings the seal open and strips a piece of the Church's armour from the Vessel (the level-down system; abilities are only ever taken away).
- **A Sin needs an empty place** (owner, 2026-12-22). The Vessel has seven places in its linen, filled by the Church with Relics. A Sin can only be carried where a Relic has been taken out, so each Sin costs a Relic. When the Archbishop tears the Sins out, the places are empty, the Ring is broken, and the Relics come back to the one they were made for ([ARCHBISHOP](ARCHBISHOP.md)).
- **Sins are weight, not power.** When a Keeper falls, its Relic draws the Keeper's Sin into the Vessel and one lock on the Great Door breaks. Sins give no stats. NPCs notice them; Cassian fears the unshielded mind will turn monstrous.
- **The heartbeat.** As the Church's plate comes off, the Vessel's clockwork double knock gives way to a human pulse. Maelis tracks it ("Listen to my heart", one line per Relic given).
- **Confessions.** Seven pages, one hidden in each wing behind a carved saint's face (owner, 2026-12-05). Each was left by those who followed that wing's hero against the Archbishop, or, for Sloth (Obediah) and Envy (Syrinx), by the hero. Together they prove the "traitors" were heroes fighting a demon on the throne. Presented to Roland, they break his denial. His response is keyed to each page, and after the seventh page, whatever the order, he countersigns. Followers hid their pages in their hero's hall on the way back up, before the seals closed; the two heroes wrote theirs inside their own wings. Texts: `CONFESSIONS` in [`narrative.js`](../../src/game/narrative.js).

  | Page | Wing | Author | What it proves |
  | --- | --- | --- | --- |
  | C1 Yseld's Tally | Wrath | Yseld, of Malakor's company | The thing on the throne stood up at the brand; five came back alive |
  | C2 Ansel's Hymnal | Pride | Ansel, Aurelia's choir guard | The choir fed something; it wore His Eminence's ring |
  | C3 Brann's Count | Gluttony | Brann, warden of Vorag's vaults | The dead thrown to Vorag were citizens, not sinners |
  | C4 Obediah's Last Drawing | Sloth | Obediah, the hero | The Great Pendulum counts souls taken at penance |
  | C5 Odile's Ledger | Greed | Odile, clerk to Midas-Vane | Souls received, no tithes |
  | C6 Syrinx's Confession | Envy | Syrinx, the hero | Her blade found no man under the disguise |
  | C7 Perrin's Last Watch | Lust | Perrin, of Ignis's guard | Ignis heard his true voice; the thing on the throne laughed |
- **The countersignature** is the legal witness that the Archbishop is a usurper. If the Office was never his, no command of his binds anyone. That is what frees Vespera.

## The cast

| NPC | Title | Who they are | Arc (by Keepers fallen and Relics given) |
| --- | --- | --- | --- |
| Vespera | Bound Archangel | An archangel of the war, bound by divine law to obey the Office of the Church, whoever holds it (her "collar"). The Archbishop's last command makes her guard his Door. She broke her halo on the Door trying to keep it shut, and cannot leave the Narthex. Aurelia, Keeper of Pride, was her sister-in-arms. | Warns the Vessel, tells the truth plainly, feels each broken lock through her collar. At seven kills the command takes her below; her perch holds only a scratched note. |
| Brother Cassian | Penitent Smith | Built the Vessel and the Relics. Reforges Remembrances into weapons. | Tool, then pride, then guilt (owner, 2026-12-05): treats the Vessel as hardware at first; swells with pride as it comes back from Keeper after Keeper ("best work I ever did"); at four Keepers hears its heartbeat, and the pride turns to guilt; arms it for whatever it decides. |
| Sir Roland | Crusader of the Gilded Order (then Penitent Ally, Sworn Witness) | Keeps the muster roll. Signed the vanguard's transport warrants. Holds the Vessel's warrant. | Hostile: the Vessel is Church property. Doubt grows with each Keeper. The seven Confessions break him; he countersigns. |
| Sister Maelis | Blindfolded Archivist | Keeps the Church's records. Was novice to Ignis, the High Confessor, who burned out her own eyes rather than see the Archbishop's false miracles. Maelis covers hers so she never sees his gilded idols. | Listens to the Vessel's heart and the Door's hum; points to where the Confessions are hidden. |

## Keepers

The seven heroes, each sealed in a wing with one Sin. Names, wings and Relics stay as before; their stories are the owner's.

| Sin · wing | Keeper | Who they were | Relic |
| --- | --- | --- | --- |
| Wrath · Iron Cinder-Quarry | Malakor, the Iron Executioner | The Church's High Executioner; turned his brand on the throne when he saw the demon's shadow. | Censer of Wrath |
| Pride · Gilded Spire | Aurelia, Choir-Seraph | A lesser angel, Vespera's sister-in-arms; refused to sing the new liturgy that fed the demon. | Wings of Pride |
| Gluttony · Osseous Maw | Vorag, the Ossuary Leviathan | The catacombs' consecrated guardian beast; swallowed the blight of the sacrificed dead to keep it from the surface. | Chalice of Gluttony |
| Sloth · Clockwork Cloister | Obediah, the Grand Horologist | Architect of the Reliquary; tried to jam the Great Pendulum to stop the "penance harvests". | Aegis of Sloth |
| Greed · Vault of Gilded Sorrow | Midas-Vane, the Blood-Auditor | High Treasurer; found the ledger of sacrifices kept as tithes. | Crown of Greed |
| Envy · Mirror-Spire Gardens | Syrinx, the Silver Shadow | An assassin who pierced the demon's disguise. | Veil of Envy |
| Lust · Ruby Sanctum | Ignis, the Blind Pyre-Cantor | The High Confessor; heard his true voice through her grille. Maelis's teacher. | Lantern of Lust |

## The finale

The Abyssal lift descends from the Undercroft to a final level below. The **Reliquary Ring is redesigned as the centre of the Great Door** that the Archbishop is sealed behind (owner, 2026-12-05). Its seven locks break as the Keepers fall; when all seven are broken the Door opens.

1. **Vespera, the Bound Archangel.** His command forces her to guard the Door. She fights while pleading with the Vessel to stop.
2. **Ending A, The Seal of Ash** (the seven Confessions not all presented). The Vessel defeats Vespera, and she dies at the gate, still bound (owner, 2026-12-22). With no proof to break the Archbishop's authority, it steps into the Ring and seals itself into the Door with the seven Sins. The Archbishop stays sealed; the world gets a long quiet; nothing is fixed.
3. **Ending B, Oathbreaker** (all seven Confessions presented and Roland's countersignature). Mid-fight, the countersigned testimony breaks Vespera's binding and she is freed. The Archbishop comes through the Door and tears the seven Sins out of the Vessel, then the wings and the light out of Vespera, who lives. He takes his true form, a towering black shape in six stolen wings whose attacks are the seven Sins. The Relics return to the Vessel on the way up to him, and it fights him at full strength (owner, 2026-12-22). He can be killed now because the countersignature strips him of the Office that shielded him from the seven heroes. The Ring shatters, and the Vessel walks out into the rain with Cassian, Maelis, Roland and Vespera.

## Changes this makes to the build

- **The Great Door level** replaces the Abyssal Sanctum, Vespera's Sanctuary and the Verdict Dais in the old map.
- **Where Relics are given.** The Ring with its glowing sockets moves below. Owner-approved (2026-12-05), not yet built: each wing's arch gets its own Relic altar where the Relic is impaled; the matching socket on the Door's Ring fills and glows when it is. The hub's centre room keeps its approved art as the Narthex crossing (font and statue) until the hub rework.
- **Vespera's Door fight** stays in both endings; Ending B adds her liberation and the Archbishop.

## Prologue

Before the game, a short prologue tells the world as the common folk know it: the Church's version. In eight panels it covers mankind's defeat in the long war of Heaven and Hell, the retreat to the Reliquary, the Archbishop's "miracle" and victory, and the seven champions who turned traitor ten years ago and sealed him behind the Great Door. It ends with the Vessel's charge: "You were sworn at your forging to the Church's service. Go down into the seven wings and put the heretical traitors to death. Fulfil the purpose for which you were made." (Adapted from the owner's wording.) The prologue plays once per browser; Esc or B asks before skipping; `?prologue` replays it. After the charge (or a skip), the shade lifts from the descent art and the title screen appears over it: a large gold pixel-lettered logo with the tagline *Seven Went Before*, then New Game and Continue, centred on the art's beam of light. Later visits open on the title screen. Continue waits for a save system. It never reveals the demon. The text is in [`prologue.js`](../../src/game/prologue.js). Three panels are the owner's own pixel-art mockups and the rest are generated in their style; all ship by owner exception ([`assets/prologue/`](../../assets/prologue/README.md)). The last panel shows the Vessel, in black, beginning the descent, with the charge laid over it. **The betrayal panel is a placeholder:** the seven heroes are not designed yet, before or after corruption, so it must be replaced once they are. The Vessel panel shows Cassian's workshop with his notes, not a forge-and-anvil scene.

## Dialogue rules

- When an NPC tells the plot, they tell it plainly; occasional old-fashioned phrasing is fine. Cryptic writing belongs in item and lore cards.
- Lines carry no quotation marks (owner, 2026-12-06).
- **Trust comes with progress** (owner, 2026-12-06). At a first meeting the NPCs keep to the Church's version, so the prologue holds, and each acts in character. Topics open as Keepers fall and Confessions are found. Some topics have a guarded answer and an open one under the same label.

### What each NPC reveals, and when

| Stage | Vespera (honest, bound, wary of the Church's Vessel) | Cassian (proud craftsman, parrots the edict) | Roland (rigid loyalist) | Maelis (kind, careful archivist) |
| --- | --- | --- | --- | --- |
| New game | Little: the war, her perch, the Door's seven locks (the Church's own account). Won't discuss the Archbishop with his sworn Vessel. | The craft: who he is, the Relics, the Keepers as traitors, the Sins in the Church's framing | The orders, the warrant, the vanguard as accomplices; bring him any papers. He stays stiff, whatever the Keeper count, until a Confession is presented. | Guarded: records keep what they're told; look behind the carved saints' faces and read what you find yourself; the Keepers as the records name them |
| First Keeper fallen | | The forge and Remembrances | | |
| First Confession found | | | | Opens up: Ignis and her blindfold, the Keepers were heroes, the seven Confessions and where they hide, take them to Roland |
| Two Keepers and two Confessions | Opens up: her binding to the Office, the demon on the throne, the seven heroes and his Sins; her memories of Aurelia and Ignis | | | |
| Four Keepers, or four Relics given | Her collar: proof he never held the Office would free her, from a witness the Church can't dismiss (with four Keepers or four pages) | Guilt: the Sins are the Archbishop's and the Vessel is the bucket; the Vessel is made from the vanguard's breath, taken alive | | The hum below (also needs two Confessions) |
| Confessions presented | | | His doubts surface (greetings, Relic memories); each page moves him; after the seventh he countersigns | |

The verifier checks that a first meeting gives away none of the secrets (demon, usurper, "not traitors", the Sins' purpose, the vanguard taken alive, the countersignature). It also checks a player who kills Keepers but finds no Confessions: no one confides in them. It checks that every NPC's topics grow as the Vessel progresses, and that late in the game the NPCs together tell the whole plot.
- The text lives in [`src/game/narrative.js`](../../src/game/narrative.js).
