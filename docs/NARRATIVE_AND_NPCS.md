# The Narthex and its witnesses
## Narrative, dialogue and inventory text

The Church commissioned a saint who could take an oath on behalf of the dead. Cassian made the Vessel's body from linen, salts and the last breaths of a failed vanguard. Vespera distributed the force of the oath among seven keepers. Every impalement returns that force to her, while the stripped Vessel retains something she overlooked: the right to testify. The story turns on who gets to say what the dead agreed to.

### The ruined courtyard

Use local hub coordinates measured east from the west wall, in gameplay pixels. The baseline is the ambulatory floor. The camera follows a 1,200 px courtyard. Roofs have fallen in above the road. Rain fills the chisel marks in a procession of faceless stone saints.

| Station | Location and staging | Interaction and changes |
|---|---|---|
| Brother Cassian's Forge | x88, beneath a split rain gutter. Water contracts a hot blade with an audible click. | Talk or Forge from the road. Seven empty blade hooks fill as weapons are made. |
| Sister Maelis | x224, open confessional with a wooden ear trumpet wired into the floor. | Talk or Listen. Her fingers mark the Vessel's pulse. At seven sacrifices she holds them still. |
| Font and Reliquary Ring | x400 font, x480 ring. Seven inward-facing empty sockets enclose a dry well. | Rest at font. Examine any named socket for its Relic's cost and paired gate. At impalement a pin-shaped effigy fills the socket. At kill its wick catches. A paid, undefeated socket stays dark. |
| Vespera's perch | x576, the broken lip of a choir screen. Her trailing stole reaches the road. | Speak from below. With each impalement a matching color appears in her stole. At seven kills a player can examine the loose threads left on the stone. |
| Sir Roland and the muster desk | x696. A field desk faces the gates. A second stool has been set for a clerk who never came home. | Talk or Present evidence. The records stay open after the seventh kill. Each witnessed sheet goes beneath a separate brass weight. |
| Seven Sin arches | x780, 840, 900, 960, 1020, 1080, 1140 in Wrath through Lust order. | Each arch has its keeper's sigil cut at hand height. Read destination, paid state and victory state before travel. |
| Abyssal Descent | x520, a grate beside the well. Its counterweight hangs over an old freight cage. | After seven Sin kills the grate opens. Call the cage from either end. Walk from the lower landing to Vespera's arena or return to the hub. |

Broken paving at x300–336 has a wick for an optional swift crossing. Its public understreet slopes down and up with a continuous solid floor and joins the road on both sides. All talk prompts reach the flat road. The well, perch and pit share a skyline but have distinct interaction footprints. The freight cage and a jamb beside it carry an arrow to the return lever.

### Dialogue state and delivery

Stable wing IDs are wrath, pride, gluttony, sloth, greed, envy, lust. Let K be the number of unique Sin deaths and S the number of unique impalements. 0 ≤ K ≤ S ≤ 7. Evidence IDs C1–C5 have separate discovered and presented sets. Roland accepting a page sets its presented bit and leaves a readable copy in the inventory. Forging, speaking, and presenting remain explicit choices throughout a conversation.

On talk, combine the current K greeting with the current S response (S=1–3, S=4–6, or S=7). Skipped stages remain in the script for other orders and playthroughs. Then show the NPC's menu, including eligible special subjects. The Wings of Pride and Lantern of Lust each have a unique reaction from all four NPCs. Cassian's alchemy confession and Maelis's Abyssal hum become available at S≥4. At K=7 Vespera's absence takes priority over all her hub speech; interacting with her empty perch displays her final warning. Roland answers each of the five presented Confessions individually. Presenting the fifth sets `rolandRedeemed`; countersigning remains a separate, explicit action which sets `witness`. The other three NPCs remain until an ending is chosen. Every spoken word appears in text.

#### Vespera, the Crestfallen Seraph

Her first lines are delivered from above the screen's broken lip. At K=4 she has climbed down without mentioning it. At K=6 she stands on the road, listening for the lift.

| K | Arrival line or environmental line |
|---:|---|
| 0 | “They finished your face before they remembered to give it a name. Turn around, little vessel. I should like to see what the Church thinks a person looks like.” |
| 1 | “One keeper is quiet. Do you hear how the Ring has changed its breathing? No? Then perhaps it is only me.” |
| 2 | “Two colors in my hem now. They run together in the rain. I used to know which one belonged to whom.” |
| 3 | “You came back by the lower road. I had forgotten the court had a road beneath it. Who taught you where to look?” |
| 4 | “Give me your hand. Palm up. There was a sentence written there yesterday. I can only read the holes today.” |
| 5 | “I heard someone finish my prayer in the dark. It used the voice I had before they called me holy.” |
| 6 | “There is one lamp left along the far wall. Sit with me until it goes. You may keep your hand on the hilt.” |
| 7 | Read the warning left at the empty perch: “The rain has left a message where I stood: I have gone below, into the Abyssal Sanctum. Come when you are ready. I will be waiting where the seven vows end.” |

- **Ask about the seal** (K≤2). “A seal is a promise with something heavy laid across it.” Choose **Who promised?** → “Why, everybody whose name the clerk could fit.” Choose **Leave her to the view** → she bows without taking her eyes off the Ring.
- **Ask who showed you the road** (K=3–6). **A dead soldier** (any Confession discovered) → “Did the soldier remember me? You need only nod.” **I found it** → “Then there is a part of this court the architect never drew.”
- **The feather at the pin** (Pride impaled). “You gave Aurelia the wings. My sister's feather was wrapped around that pin so it would not hurt the child. I told her the child would not feel it.”
- **The last wick** (Lust impaled). “You took the Lantern to Ignis. I used to count its little circle from my window. I have been looking at the dark place it left.”
- **Show the seam diagram** (C3 discovered, K<7). “He marked the place to cut me loose. I thought it was a dress pattern. I kept it folded under my pillow.”
- **Her trembling hands** (S≥5, K<7, including K=0). “When you take those things off, I feel the pins come through on my side. I cannot tell which of us is shaking.”

#### Brother Cassian, the Penitent Smith

| K | At the forge |
|---:|---|
| 0 | “Give us your wrist. Too tight under the gilt? I left a finger's room in winter. I should have allowed for waking.” |
| 1 | “Put what it left you on the green brick. The red one is for things a man wants rid of. It makes a difference to the work.” |
| 2 | “Every remembrance takes an edge. Some take it on the inside. Those are the ones I wrap for you myself.” |
| 3 | “Your cuff has worn through. See the blue thread? I only had the one spool. Your skin and my apron came off it together.” |
| 4 | “A body takes lime, water and a pattern. To make it rise I needed people who still had something to say. They sent me a wagon.” |
| 5 | “I put a breath in every fold. When you woke crying there were five different sounds. I told the clerk the flue was blocked.” |
| 6 | “I knew how to give you a mouth. Who taught you to keep it shut while another person spoke? I'd like to thank them.” |
| 7 | “The mold is cold. If they want another saint they can put their own hands in the bath. Come here and let me mend your hem.” |

- **Forge** → list acquired, unspent Remembrances with the resulting weapon and move preview. Select → “This shape will last longer than the hand that makes it. Shall I strike?” **Strike** → atomically forge, hang the hook, “Take it by the worn place.” **Keep the memory** → “It will keep on the green brick.” With none eligible → “Lay a keeper to rest and bring me what the fire spares.” Reopen a forged entry to read it.
- **The chain pin** (Wrath impaled). “A hot bead once rolled down that chain and settled in the child's fist. It was the first thing you ever held.”
- **The second cup** (Gluttony impaled). “I gave you two measures because the first kept leaking through the linen. It took a week to teach a stitch to close.”
- **Unfold the diagram** (C3 discovered). “That's my left thumb in the corner, in lampblack. The long stitch joins the choir to your lungs. Snip it and the choir can breathe for itself.” **Did they consent?** → “One of them asked me the time. I told him. That was the whole of our interview.” **Fold the page** → “Mind the greasy corner.”
- **Ask what you were made of** (S≥4 or C3 discovered). “Flax for flesh. Vitriol to carry a current. The vanguard's breath to persuade the salts to move. I knew it was taken, not given. I signed the recipe anyway.”

#### Sir Roland of the Gilded Order

| K | At the desk |
|---:|---|
| 0 | “The warrant says execution. Cassian calls you a vessel; I call you the last line of a bad report. Give me cause to leave my sword in its sheath.” |
| 1 | “One keeper dead. I entered it under victories. There is no column for what the dead were made to carry.” |
| 2 | “Two names have come back to my desk. The Church scraped them off the roll once already. I will not scrape them off twice.” |
| 3 | “You walk as if the armor has grown heavier. Mine does too. I had it polished so I would not have to look at the hands beneath it.” |
| 4 | “I signed for a wagon of casualties. It went to the furnace yard. My copy says hospital. I have stopped pretending not to know my own hand.” |
| 5 | “I wrote the names in pencil. One was my corporal. I had to look up her Christian name. I keep the paper beside my commission.” |
| 6 | “Seven places at the table, and every chair empty. The writ still calls this an execution. I can no longer make the word fit.” |
| 7 | “Seven keepers are silent. No order can make that quiet righteous. If you go below, take the truth with you. I will keep the record here.” |

- **Present evidence** → select any discovered, unpresented sheet. Read its case-specific line below. **Enter it** → persist the page in the presented set and place its brass weight. **Hold it back** → “I shall leave the space.” He never confiscates an unsubmitted or submitted text.
- **Touch the scales on his badge** (Greed impaled). “My father paid a month's bread for this gold wash. Look where my lapel has rubbed it down to tin.”
- **Ask about the folded shield** (Sloth impaled). “At inspection the men with bad arms held theirs up with straps. I marked every one fit.”
- **Challenge the roll** (at least one page presented). The answer shifts at 1–2, 3–4, and 5 pages; after redemption he admits he will not dispute the pages, only the order that made them necessary.
- **Countersign the testimony** (all five presented and `rolandRedeemed`, any K, unsigned). **Countersign** explicitly sets `witness`; presenting the fifth page never signs in his place. After signing, his greeting identifies him as a sworn witness.

| Page | Roland's response before entry |
|---|---|
| C1 | “Yseld counted five bodies. I entered five vessels. I can still feel my pen pressing through the paper where I made that word fit.” |
| C2 | “Ansel drew the key. I knew which side of the door the lock was on. I stood there and called it a transport detail.” |
| C3 | “Brann marked the seam that joins your breast to the choir rail. I ordered his diagram burned. I will not ask you to forgive the man who signed that order.” |
| C4 | “Odile paid for your salts with six teeth. The account charged her daughter for the envelope. I balanced the column and called it honest.” |
| C5 | “Perrin was awake. They were all awake. I will not let another page call them cargo. I am done carrying out the warrant; I will stand beside you.” |

#### Sister Maelis, the Blind Confessor

| K | At the listening grille |
|---:|---|
| 0 | “Put your heel on the loose board. My little house has better ears than I have.” |
| 1 | “One bell has fallen silent. My teacup rattled for an hour afterward.” |
| 2 | “Two empty rooms sound different from one. The air has learnt to go round a corner.” |
| 3 | “Three names in the evening office. I leave a space after each in case a friend has come.” |
| 4 | “I heard the smith sit down halfway through a blow. I have known him forty years. He has never done that.” |
| 5 | “Five bells gone, and someone in the well has begun to sing the rests.” |
| 6 | “I used to guide you by the sound of your step. Today you put a hand on the door so I would know you came.” |
| 7 | “The cage has reached the bottom. Stay for a cup if you like. Even the end of the world can wait for it to cool.” |

**Listen to my heart** reads S independently of K, including when several gates are paid before a single kill. Her finger taps once per audible beat. The visual subtitle carries the rhythm for silent play.

At S≥4, **The hum below** becomes available. All four NPCs have unique responses to the impaled Wings and Lantern.

| S | Pulse line |
|---:|---|
| 0 | “A hard double knock. Like a visitor sure of a bed.” |
| 1 | “The second knock comes from farther down the hall.” |
| 2 | “There is a little air between the two. I could slip a word in there.” |
| 3 | “One knock and the memory of its partner. Hold still; I am listening for the floorboards.” |
| 4 | “The floor answers first now. Your chest answers the floor.” |
| 5 | “A low note with a nick in it. The nick is where your heart comes in.” |
| 6 | “I must put my hand on your sleeve to tell where the note begins.” |
| 7 | “There is only the hum. And yet it was you who moved your chair closer to mine.” |

- **Lift the veil from her grille** (Envy impaled). “Thank you. I heard myself breathe twice through that cloth. Once is quite enough.”
- **Read her a name** (any discovered page). Choose a discovered ID. She speaks its paladin's name from the catalog, then “There. That is how long a life takes to say when nobody hurries you.”
- **The hum below** (S≥4). “I cannot hear the bells anymore. There is only the hum of the Abyss, waiting beneath every word.”

### Inventory cards

The mechanical sentence appears above the italic inscription. Spent Remembrances and presented Confessions retain their cards. “Power” is the current weapon power in [the combat tables](GDD.md). All seven impalements additionally take 10% of the initial HP cap, Soul cap and weapon power apiece.

#### Sacred Relics

| Title | Clear mechanical effect | Lore excerpt |
|---|---|---|
| Censer of Wrath | A third qualifying primary hit bursts for 0.50 power. Impale at Malakor's altar to open his gate and lose the burst. | *A small tooth rattles among the coals. The censer was already old when the tooth was new.* |
| Wings of Pride | Jump again once per airtime for 36 px of rise. Impale for Aurelia and lose the second jump. | *Each feather bears the initials of the novice who combed it. The last row was finished in a child's hand.* |
| Chalice of Gluttony | Completed Focus grants a delayed 6 HP echo. Impale for Vorag and lose the echo. | *The inner lip is marked in spoonfuls. Someone blew on each measure before bringing it to the mouth.* |
| Aegis of Sloth | Timed frontal guard catches one blockable hit and restores 4 Soul. Impale for Obediah and lose guard. | *Under the velvet grip the armorer found a shopping list. Eggs, lye, something sweet for the invalid upstairs.* |
| Gilded Crown of Greed | A primary melee award can add 3 Soul after 12f. Impale for Midas-Vane and lose the tithe. | *Seven rents were raised to pay for the gilding. The gold leaf left over would scarcely cover a thumbnail.* |
| Veil of Envy | Air-dash 40 px once per airtime. Impale for Syrinx and lose the dash. | *At her fitting the bride asked for a mirror. Six women held their breath while the seventh looked.* |
| Lantern of Lust | Casts an 80 px light and marks nearby Confession niches. Impale for Ignis and lose both effects. | *A curl of hair lies under the wick. Whenever it caught, an old woman three streets away would wake.* |

#### Armory

| Title | Clear mechanical effect | Lore excerpt |
|---|---|---|
| Inquisitor's Oathblade | Balanced slash, 6 Soul on primary contact. Technique fires a seal splinter. | *The blade was measured from a sleeping child's elbow to its fingertip. For many winters the sword was longer than the arm.* |
| Flayer's Chain-Whip | Long jointed sweep, 5 Soul. Technique pulls an ordinary foe toward you. | *Five links are smooth from handling. The butcher counted them whenever somebody asked him to begin.* |
| Seraphim's Wing-Blades | Paired cuts, 4 Soul once per primary. Technique throws two angled feathers. | *Aurelia trimmed the quills herself. An uneven pair had once made a choirboy fly in circles till dusk.* |
| Lamprey Greatsword | Heavy cleave, 9 Soul. Technique heals 3 HP after a successful bite. | *Along the fuller run the little grooves of milk teeth. On feast days Vorag set a place for every one.* |
| Sanctuary Bell-Staff | Narrow thrust, 7 Soul. Technique sends a wave along a continuous floor. | *The bell was dug from a plague field. Its clapper is wrapped in the hem of a dress to let the burial parties sleep.* |
| Aureate Chakram | Close circular sweep, 6 Soul. Technique can strike on its outward and return legs. | *A widow worked a file through the coin's soft center. She posted the shavings to the mint in lieu of tax.* |
| Mirage Twin-Spear | Long paired thrust, 6 Soul. Technique repeats a thrust from its recorded position. | *Syrinx kept the shadow of her first spear when the shaft was broken. In damp weather it still smells of ash wood.* |
| Cinder-Thorn Scythe | Hooked sweep, 7 Soul. Technique grows three damaging thorn pulses on nearby floor. | *The blade comes away warm from the grindstone. Ignis used to wrap it in a towel and leave it at the foot of a sickbed.* |

#### Boss Remembrances

Each comes from the named keeper's first defeat. At Cassian's forge exchange it once to own the indicated weapon permanently.

| Title | Clear mechanical effect | Lore excerpt |
|---|---|---|
| Malakor's Remembrance — The Fifth Link | Forge Flayer's Chain-Whip. | *On the fifth link a strip of leather kept the iron from his wrist. That, he said, was kindness.* |
| Aurelia's Remembrance — The Low Note | Forge Seraphim's Wing-Blades. | *At the height of the hymn she heard one boy singing in his speaking voice. She carried the note away with her.* |
| Vorag's Remembrance — Supper Token | Forge Lamprey Greatsword. | *One side says ADMIT ONE. A greasy thumb has worn the other clean.* |
| Obediah's Remembrance — Quiet Clapper | Forge Sanctuary Bell-Staff. | *He held it still with both palms while the last cart cleared the gate. The church called the delay negligence.* |
| Midas-Vane's Remembrance — Bent Penny | Forge Aureate Chakram. | *The auditor could make every coin lie flat except the one his mother gave him.* |
| Syrinx's Remembrance — Back of the Glass | Forge Mirage Twin-Spear. | *On the silvered back is a self-portrait scratched with a pin. No two sittings produced the same mouth.* |
| Ignis's Remembrance — Wick End | Forge Cinder-Thorn Scythe. | *It went out in the morning. The woman beside the bed had held her hand there through the night.* |

#### Fallen Paladin Confessions

Each sheet lies behind a hinged saint's face at the indicated wing's lever landing, before its shaft and altar. Use Interact at the incised hand, then Take. The carving and prompt remain legible after the Lantern is paid. All niches can be revisited after seven victories, including after the final battle before judgment.

| Title | Clear mechanical effect | Lore excerpt |
|---|---|---|
| C1 · Yseld's Tally | Cinder Foundry, soot-black face. Discover and present evidence of the vanguard headcount. | *I cut five crosses in the cart rail. The man who drew up the manifest wrote “five vessels, empty.” He had to move my hand to write it.* |
| C2 · Ansel's Spare Key | Inverted Choir, face with a tin tongue. Present evidence that the transport was locked. | *I kept the key in my boot. Hearing it scrape comforted me until I understood on which side of the door the lock had been fitted.* |
| C3 · Brann's Seam Diagram | Sepulchral Belfry, face stitched in copper. Present evidence of the forge procedure and open Cassian's diagram subject. | *The long stitch runs from the breast to the choir rail. Leave slack here, smith. A man may yet wish to turn his head.* |
| C4 · Odile's Receipt | Mint of Widows, face with a split lip. Present evidence of the Church's deductions. | *Received of Odile, six sound teeth for the salts. Balance owing to her daughter, four pennies. If you find the girl, pay her.* |
| C5 · Perrin's Last Watch | Briar Hospice, face with open eyes. Present testimony that the vanguard remained conscious. | *The seraph asked the smith if we were asleep. His answer came through the pipe quite clearly. I was awake to hear it.* |

### Verdict and endings

Beating Vespera sets `finalDefeated` in the same checkpoint that opens the dais and unlocks both arena doors. The battle stays resolved. Return by lift to present missed pages, forge, or countersign. The dais offers **Leave judgment for later** at all times until a verdict commits. A completed campaign retains its chosen ending in the ledger.

| Verdict choice | Exact conditions at confirmation | Result |
|---|---|---|
| Bind the seal — Ending A, The Seal of Ash | Full campaign, K=7, S=7, finalDefeated, ending unset, player confirms Bind. Available with any evidence state. | Set ending=A. The Vessel seats itself in the iron circle. Cassian opens his palm to catch the ash drifting up the well. A new clerk arrives. On his blank roll the player hears a pen try twice to start the first name. |
| Read the names — Ending B, The Hollow Saint | Full campaign, K=7, S=7, finalDefeated, ending unset, `rolandRedeemed` from presenting all five Confessions, player confirms Read. Redemption is set on the fifth unique presentation; Roland's separate countersignature is optional. | Set ending=B. Roland reads the five names in a workman's voice. The Vessel draws the long stitch from its breast. Vespera holds the loose end while five people draw one breath apiece. Maelis opens the courtyard doors to let the sound into the street. |

A locked reading choice shows how many names still need to be presented to Roland. Bind remains available after redemption. Canceling confirmation changes no flags. Commit the verdict before playback, then display the Penance Summary with the sacrifice order, forged weapons, active play time and deaths. Reload opens the summary and offers ending replay.
