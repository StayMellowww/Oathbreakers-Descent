# Aurelia, Keeper of Pride: fight design

**Proposal, not approved.** Written by GPT-6.2 Astra on 2026-12-12 from [this brief](briefs/aurelia-design.md), with read-only access to the project. Unedited below this line. Read it with the [review](../reviews/m04-aurelia-design.md), which asks for changes.

---

# 4.5d · Aurelia, Choir-Seraph, Keeper of Pride

## 1. Who she is in the fight

Aurelia was the lesser angel who stopped singing when she heard what the new liturgy fed. Her choir guard, Ansel, followed her down. Vespera remembers her as a sister-in-arms. V1 gives her the bearing of a precentor and the decisive movement of a diving bird. Both belong in this fight.

Pride has made the choir’s highest place more important to Aurelia than the hymn itself. She can hold a dangerous note for as long as she has breath. Put the Vessel on the choir step above her and she breaks off in the middle of it. The player learns this by climbing one wall and hearing her voice stop.

## 2. Three candidate gimmicks

| Candidate | How it plays |
|---|---|
| **The highest voice** | Aurelia points out the next corbel as she begins her hymn. If the Vessel takes it, she cuts her own note short and flies up to conduct from that height. The player chooses where the next exchange happens. |
| **The offered staff** | Aurelia holds the arched bell out for a kneeling chorister. A downstroke on its crown instead lifts the Vessel over her shoulder, while her rigid ceremonial posture gives the player time to strike on the way down. |
| **The formal salute** | Before changing sides, Aurelia turns to salute the great bell. The player can read which way she must face and pass behind her during the salute, even halfway up a wall. |

**Choose the highest voice.** It gives the 80 px wall climbs a combat purpose. A player can make a decision about the boss by moving, without spending Soul or landing a preliminary hit. It also gives the fight its ending. For the first time, Aurelia lets someone stand above her.

## 3. The Gilded Spire

Use the current `spireTrialGrid`. Coordinates are logical pixels from the upper left. The room is 640 × 360. Both camera coordinates stay fixed.

| Feature | Geometry | Combat use |
|---|---|---|
| Floor and entrance | Floor top `y=312`, from `x=32` to `608`. The west walk door is in column 4. Entry from Choir Landing puts the Vessel near `x=56`. | Safe arrival and a continuous return route under every ledge. Falling costs position. There is always a wall to climb back up. |
| Walls | West face `x=32`, east face `x=608`. Ceiling underside `y=16`. | Both are continuous kick surfaces. A player can choose either side for the first ascent. |
| Low corbels | Tops `y=232`. West `x=32–80`, east `x=560–608`. | First fighting height, reached by a wall jump. Also the first place a player on the floor can claim during a hymn. |
| Middle corbels | Same spans, tops `y=152`. | Destination of the opening hymn. From here the player can fight at staff height or leave the inner lip to intercept a dive below. |
| High corbels | Same spans, tops `y=72`. | Last place Aurelia can be challenged for. The top exchange uses folded wings beneath the vault. There is no target above it. |
| Great bell | Hung at screen centre from two straps on a beam seated in the vault. | The still bell gives the height of both fighters a visible reference. Its clapper sounds once at half health. It has no combat collision. |

**Grid change proposed: none.** Keep all six one-way corbels. The current `rooms.js` sidecar names only the west and east low climbs. Add the middle climb `232→152` and high climb `152→72` on each named wall when building the fight. The existing Spire route proves only the low pair in the trial.

The lock requests two or three storeys. The first room critic suggested extra screens or an owner waiver. Use three architectural storeys **inside this screen**. Gilt string courses and the six visible bracket braces can show all three heights at once. The approach through Bell Shaft already supplies the stacked-room ascent.

## 4. Body, flight and ways past

Follow the turnaround for the arched-bell staff, gold cuirass, gold-edged cream robe and shoulder-rooted wings. Aim for an 80 px standing silhouette including the halo, about five Vessels tall. The older reference estimate asked for two to three. The final lock says about five. Draw a true profile from the three-quarter study. Her halo is a **cracked white ring of light**. Use the tell sheet for poses and the separate flat-wing study for Wingbeat.

| Pose | Hurtbox and contact box | Read |
|---|---|---|
| Standing | 26 × 60, centred above her feet | Breastplate through weighted hem. The halo, outer feathers and staff ornament add height without enlarging contact. |
| Flying or conducting | 24 × 40, centred above the hem | The robe gives the player a continuous target while the wings move. |
| Diving or drawing out of a dive | 32 × 24 | Breastplate, head and folded shoulders form a low diagonal. The upper shoulder is the pogo surface. |
| Staggered | 24 × 30 | One knee down, staff laid aside, wings resting around her. |

Contact costs one Ward. Each named attack also costs one Ward. The body takes normal damage in tells, attacks, flight, recovery, stagger and the phase beat. Only the shapes listed below deal weapon damage. A blade through the cream robe counts even if it comes from behind.

For the tables, **`S` is the height of the occupied floor or corbel. `u` is distance from its wall toward the middle of the room.** West `u=32` means world `x=64`. East `u=32` means `x=576`. A corbel ends at `u=48`. Aurelia conducts just beyond it, centred at `u=62`, with her hem at `S−4`. A Vessel at `u=32` is alongside her, with room to strike and withdraw.

She flies between positions in view. On a change of tier she travels outside the inner lip, leaving the wall lane open. The player can climb beside her, drop off the lip behind her, or cross beneath her during level flight with at least 24 px under the hem for the 16 px body. During the low dive, a player coming from above can pogo the folded shoulder. A dash crosses open space and grants no protection against her body.

## 5. Phase one

Times are simulation ticks at 60 Hz. Each tell begins with the pose on tick 1. The sound follows at the tick shown. Recoveries hold their stated position for the full window.

| Move | When | Tell · pose then sound | Active | Answer | Punish |
|---|---|---|---|---|---|
| **Wingbeat** | Close, at the floor or any corbel. Fixed opener. | Wings spread flat, staff tucked vertically against her breast. Dry feather snap at tick 7. **32 ticks.** | One downbeat sends an **8-tick**, **50 × 10** gust across the support, `u=0–50`, from `S−10` to `S`. Its edge starts at her wing. | **Jump the downbeat.** Hold position on the wall side of her body. | **46 ticks.** She hangs at `u=62` smoothing the bent flight feathers. Slash from the ledge, or catch the side of her robe during the jump. |
| **Cantor’s Dive** | The Vessel leaves a lip, stands farther along the floor, or holds the upper corbel. | She folds both wings into a point and sights down the bell staff. A single clapper knock at tick 8. **40 ticks.** | From `u=98`, hem `S−52`, she dives to `u=62`, hem `S`, in **18 ticks**. At the high corbel she starts at `S−28` to clear the ceiling. The **32 × 24** body and a visible **6 × 6** staff tip ahead of it sweep the committed line. No retargeting. | **Step to the wall side of the tip.** Finish at `u≤32`. She passes in front of the Vessel. | **50 ticks.** She holds the low folded pose at the lip while bringing the staff back under her. A grounded side cut reaches the shoulder. An early attacker can meet it from above. |
| **Hymn of Precedence** | Same wall, floor through middle corbel, with the Vessel on that support within `u=44`. The target is exactly one corbel higher. | She raises the arched bell towards that corbel and opens her free hand to the choir. A held, unaccompanied vowel starts at tick 9. **36 ticks.** The indicated bracket catches a thin white reflection. | Her note occupies a **26 × 56** strip at the old lip, `u=36–62`, `y=S−56…S`, for up to **72 ticks**. The wall lane stays clear. The first grounded footfall on the named corbel cuts the note immediately. She flies up **80 px in 24 ticks** at `u=62`. An early arrival takes effect as the tell ends. | **Take the higher place.** Go to the wall, jump, kick and land on the indicated corbel. The cut in her voice confirms that she has seen the Vessel. | **66 ticks.** She faces the absent choir and gives the rest of the bar in silence. Strike from the new lip. If the player misses the climb, she finishes the note and gives the same silent bar at the old lip. |

The note can end because Aurelia abandons it or because she finishes singing it. In both cases the punish is the same visible mistake. She keeps conducting after the sound has stopped.

## 6. Phase two

At **420 of 840 HP**, finish the current committed trajectory and honour any punish already earned. Clear the note before the phase beat. Aurelia closes her hand as if to cut off the choir. The great bell sounds anyway. For **42 ticks** she holds herself beside the current support. The crack in the white halo opens by a pixel. The music takes up her missing note. Hits still count.

| Move | When | Tell · pose then sound | Active | Answer | Punish |
|---|---|---|---|---|---|
| **Wingbeat** | Close, on any tier | Flat wings, feather snap at tick 6. **28 ticks.** | **9 ticks**, **50 × 12**, at the same lip. | **Jump the downbeat.** | **40 ticks** at `u=62`. Cut the robe on descent or after landing. |
| **Cantor’s Dive** | A departure from a lip, floor spacing, or the high corbel | Folded point, clapper knock at tick 7. **34 ticks.** | Same locked start, end and boxes, crossed in **15 ticks**. | **Step to the wall side of the tip.** | **40 ticks** in the low pose. One deliberate cut fits after the sidestep. |
| **Hymn of Precedence** | A higher corbel exists and the player is in the climb lane | Staff raised toward the next corbel, vowel at tick 8. **34 ticks.** | Same **26 × 56** note for up to **66 ticks**. A successful claim cuts it and brings her up in **24 ticks**. | **Take the higher place.** | **56 ticks** conducting in silence at the resulting lip. |
| **Bell Reach** | The Vessel is close to the wall, especially after taking a higher place | She turns the bell mouth towards the wall and slides one hand to the foot of the shaft. A brass scrape at tick 7. **30 ticks.** | The shaft passes overhead. Only the bell head swings down into the wall lane, `u=0–24`, `y=S−20…S`, for **8 ticks**. Her body holds at `u=62`. | **Step towards her hand.** At `u=34` the head passes behind the Vessel and the body is still ahead. | **32 ticks.** She draws the bell back hand over hand. Face into the room and cut her from the safe spot. |

Bell Reach makes the old refuge a decision. A flat pair of wings asks for a jump. A bell turned towards the wall asks for one step **towards** Aurelia. Both reads work with the sound muted.

## 7. Reveal, opener and move choice

Aurelia is listening below the great bell, one hand held up to silence a choir that has long since gone. The Vessel can cross the floor and see the wall brackets before fighting. The first landing on either low corbel seals the west door. Aurelia turns first, glides to that lip and spreads her wings. Show **Aurelia, Choir-Seraph**. Start the music on the first Wingbeat tell. Keep control throughout. If an early blade reaches her on approach, debit the hit and start the encounter.

1. **Open with Wingbeat, then Hymn of Precedence.** A player who holds the first ledge learns both the low attack and the climb in the first exchange. If they fall, bring the second move to the floor at the foot of their wall. Its target becomes the low corbel. Begin the hymn only once they are in its climb lane.
2. **Afterwards, choose by position.** At a supported lip, prefer Wingbeat for close spacing and Dive for a departure or wider spacing. In phase two, weight Bell Reach twice when `u≤24`. Rotate tied choices deterministically. Exclude the previous attack. Use an eligible hymn at least once in three eligible choices. At the top, use the local attacks until the player descends.
3. **Meet a fall.** After the committed move and its recovery, descend to the player’s floor. For a player in mid-room, translate the Dive pattern so `u=32` is their sampled position and the dive starts on the open side. Lock that position at the first pose. If Dive was the last move, use the translated Wingbeat. After one such floor exchange, fly towards the nearer low corbel at **1.5 px/tick**, with the hem **24 px above the floor**. The player can pursue at 2 px/tick and up-cut along the way. A retreat never starts a sequence of attacks from the far wall.
4. **Commit once.** Moving to another ledge during a tell earns the advantage of reading it. Aurelia acquires the player again after the punish. A drop, side change or phase threshold cannot turn a partly shown pose into a different attack.

## 8. HP, stagger and length

| Measure | Proposal |
|---|---|
| Health | **840 HP ÷ 20 per Oathblade hit = 42 hits.** Half health falls on hit 21. Malakor takes `520 ÷ 20 = 26`. The stripped Oathblade keeps its full damage. |
| Stagger | **5 damaging attack beats in 108 ticks.** At the next safe stop she settles one knee onto the nearest real lip or the floor for **54 ticks**. Move visibly into a clear landing. Leave the earned recovery intact if it is longer. Hits during the kneel deal damage. Clear the count on rising and require one completed attack before a new stagger. Defeat takes priority, then the phase beat, then stagger. |
| Swing budget | An Oathblade swing lasts `4 + 5 + 9 = 18` ticks. Five well-placed swings span **72 ticks** from first hit to fifth. A 66-tick hymn punish can fit four fresh attacks. Earning a stagger usually asks for a hit during the approach, tell or preceding exchange. |
| Expected length | **About 100–115 seconds for a learned, measured clear.** At a provisional 132 ticks per exchange including flight, nine landed cuts per ten exchanges gives `42 × 132 ÷ (0.9 × 60) ≈ 103 seconds`, plus reveal and phase beat. This is a pacing target. Time the first pose through zero HP in playtests. An aggressive clear should beat it by taking attack-time hits. |

## 9. Zero-Relic reach check

The production controller gives the 8 × 16 Vessel a **2 px/tick** top run speed, **⅓ px/tick²** ground acceleration, **0.65×** air steering and a held jump launched at **4.75 px/tick**. The measured full rise is **43.25 px**. A wall kick launches at **2⅓ px/tick** out and **4.75 px/tick** up, with six following ticks of steering lock.

I stepped the production `Player` against the current trial grid in memory with all seven Relics given, zero Soul and the Oathblade. From rest, **all six** 80 px ascents took **48 ticks** from `u=4`, **63** from `u=28`, and **71** from `u=44`. Each used a ground jump and one wall kick. The wall-first route reached a maximum centre distance of **27.57 px** during the kick. Including the half-body, its outside edge reached **31.57**, leaving more than 4 px to the hymn strip. These are room-and-controller measurements. The encounter timings below are **first numbers for the boss verifier to prove**.

| Move | Answer margin | Blade access and punish margin |
|---|---|---|
| **Wingbeat, both phases** | On the floor, the jump clears **12.75 px by tick 3**, **23.25 by tick 6** and lands on tick 42. Taking off eight ticks before the gust covers its entire 8- or 9-tick active span. At the top there are 40 px of usable rise after allowing for the Vessel’s body. Replay the ceiling contact there. | From `u=32`, the near edge of her flying body is `62−12=50`, **18 px** from the swing origin. Oathblade range is **28 px**, swept on action ages **5–9**. A static production strike at this spacing and hem height connected on ages 5–8. The shorter 40-tick recovery also allows the jumper to land and swing. |
| **Cantor’s Dive, both phases** | At the closest point the tip reaches `62−16−6=40`. At `u=32` the Vessel’s outer edge is 36. From the corbel lip at `u=44`, moving 12 px towards safety takes about **9 ticks** from rest, inside the shorter 34-tick tell. The open-floor version uses the same relative geometry. | Folded body edge `u=46` leaves **14 px** from the safe spot. A normal cut reaches it. For the optional intercept, the shoulder ends **24 px** above the support, below the **43.25 px** jump apex. Pogo needs action age ≥3 and descending feet crossing the actual moving top. Oathblade launch is **240 px/s**, about **30 px** of rebound. Prove the crossing and escape together. |
| **Hymn, both phases** | Worst measured rest start was **71 ticks**. The shorter phrase gives `34+66=100` ticks to land. That leaves **29 ticks** beyond the measured climb. Going wallward during the tell clears the old lip before it sings. A 43.25 px standing jump alone cannot claim the 80 px rise. | After landing at the wall, the Vessel has the **24-tick** rise to walk from `u=4` towards `u=32`. The 28 px walk takes about **17 ticks**. At the new lip the same 18 px side cut works, with at least **56 ticks** of silence. A player already climbing can strike her moving robe as it comes level. |
| **Bell Reach** | From the tightest position, `u=4`, gaining 30 px to `u=34` takes about **18 ticks** from rest. The tell gives 30. At the destination the Vessel occupies `u=30–38`, clear of both the head ending at 24 and the body starting at 50. | Body edge is **16 px** away. The answer ends facing the target. Even the last active blade frame arrives by age 9 of the **32-tick** punish. |
| **Flight after a fall** | A standing Vessel has **8 px** of head clearance under a hem 24 px up. A stripped dash moves **56 px** in open space after three freeze ticks. No route depends on dashing through contact. | The grounded swing origin is 8 px above the floor. The hem is **16 px above that origin**, within the rotated 28 px up-cut. The Vessel gains **0.5 px/tick** on level return flight once running. Verify a moving up-cut, with recoil, before she reaches the wall. |

## 10. What the wing teaches

| Place or teacher | Lesson | Payoff in the trial |
|---|---|---|
| **Pilgrim Landing** | Give the first three arches room to breathe. Show the gilded height ahead. The pilgrims’ buttress rises from 256 to 176, an **80 px** climb on either face. | The first belfry ledge asks for the same ascent. |
| **Bell Shaft, foot** | The bell wall rises from 312 to 136. Its long face teaches the kick and return. The brackets above teach stopping on a narrow support. | The player can take the higher place and arrive ready to strike. |
| **Bell Shaft, head · Bell Moth** | In the side bay, the moth tips its bell mouth forward. A hard 1 px rim catches the light before the clapper-led dive. Give it one committed line and room to step clear. The main climb stays open. | Read the direction of Cantor’s Dive and Bell Reach from the mouth of the bell. The moth is optional, so Aurelia’s first dive retains its full tell. The current playable bay is west; the locked reference describes a right niche. Stage the lesson in the mapped bay. |
| **Choir Landing · Choir Sentinel** | Place the gold-armoured guard on the broad slab. Guard, overhead preparation, low hip-height lunge-sweep. Jump the low strike and punish beside the guard. Keep the fight clear of the shrine and the final approach. | Wingbeat uses the same jump and return cut. The contrast between the Sentinel’s high preparation and low active weapon teaches the player to read the whole pose. |
| **Choir Archive** | The optional bracket loop reaches Ansel’s Hymnal behind a carved saint’s face. Ansel heard Aurelia stop mid-hymn and saw His Eminence’s ring on the thing the choir fed. The far opening drops back to the landing. | The broken note has a history. Reading C2 changes the meaning of the move without being required to understand its tell. |
| **Choir Landing, east end** | Keep the final stretch quiet. The distant singing stops before the threshold. From the shrine near `x=100` to the east door near `x=948` is about **7.1 seconds** of full-speed running before encounter or door overhead. Keep the direct runback under 20 seconds. | A retry goes straight back to the first climb. The Sentinel belongs earlier on the slab, outside this quiet final stretch. |
| **Gilded Spire trial** | The floor lets the player see both wall routes. The first ascent is undisturbed. Wingbeat comes before the first invitation to climb higher. | This is where the player learns the one rule unique to Aurelia. |

## 11. The end

At zero HP, cut her voice and clear every damaging shape on that tick. Unseal the door. If she is airborne, fan the wings to brake and descend in view. She sets the staff on the stone floor, lowers one knee, then folds her wings. The great bell stays still. Give the player time to see that she is alive.

Her line recalls the choirboy in her Remembrance, **The Low Note**.

I remember the boy’s voice.

Use the existing claim cadence. The impaled Relic draws Pride into the Vessel and the Remembrance rises. Fade to the **Great Door hall** for Pride’s lock to break, then return by lift. The Spire remains open for Ansel’s page. Vespera stays at her Narthex perch and keeps her existing trust gates. The claim grants neither a double jump nor a damage increase.

## 12. Verifier traces for the builder

Use the production player, room, actor, collision and fixed-tick order, as in `malakor-routes.mjs`. Record inputs that replay from the door. A check that places the player on a ledge can isolate a fault; the complete clear must climb there.

| Trace | Pass condition |
|---|---|
| **V1 record and V2 windows** | Record the V1 encounter as the 4.5d historical baseline. For each V2 move and phase, log pose tick, sound tick, target, first and last active tick, contact, blade hit, recovery and next decision. Capture the active silhouettes at native resolution. |
| **Arrival and traversal** | Start at the real door, seal on the first ascent and run the opener from either wall. Replay floor→low→middle→high and every return at zero Relics. Include a fall to mid-floor, a side change and a missed climb. Camera stays `(0,0)` throughout. |
| **Each answer and punish** | Mirror both phases at each legal height. Drive each table answer for zero Ward loss, then land at least one normal 20-damage hit inside its punish. Include both ceiling-constrained attacks, the tightest wall start, reversed facing, air drift, melee recoil and the translated floor dive. |
| **The hymn** | Log the named support, the player’s grounded tick, the last note hitbox and Aurelia’s arrival. Passing upward through the shelf does not claim it. Landing claims it exactly once. Test an early arrival, last eligible tick, timeout, a fall mid-climb and the top-tier exclusion. Leave no note behind after interruption. |
| **Aggressive access** | Land hits in tells, active moves, inter-tier flight and the half-health beat. Demonstrate a real shoulder pogo and a moving up-cut during her floor return. Cross under the hem without dash invulnerability. Log a deliberate body hit and a deliberate weapon hit for one Ward each. |
| **Two complete clears** | First run no-strike avoidance through every move of both phases. Then win once using recovery cuts only and once by pursuing and intercepting. Both clears start at zero Soul with all seven Relics sacrificed and the Oathblade. Spend no Soul, lose no Wards and use no double jump. Report hits, staggers, duration, and the longest interval spent outside blade reach while actively pursuing. |
| **Thresholds and persistence** | Test a threshold hit during a dive, a hymn claim, a stagger and a recovery. Defeat on any of those ticks must clear hazards and produce one kneel. Test checkpoint retry, claim interruption/reload, one Remembrance, one broken lock and peaceful re-entry. Keep story-side effects out of practice. |

## 13. Risks and owner decisions

| Decision | Recommendation |
|---|---|
| **Can Pride ever be entered with Wings still equipped?** The brief, boss seed and Vespera’s line assume the double jump is gone. The current altar accepts any worn Relic, and the player checks whether `wings` was actually given. | Make **Wings already surrendered** the Pride entry condition. Count Wings surrendered at an earlier arch. Preserve paid saves. Resolve the legacy case of a paid Pride arch with Wings still worn at the progression layer before shipping. Silently disabling a worn move inside the arena would make the sacrifice rules hard to trust. |
| **Does taking a corbel have enough authority over a Keeper?** | Approve a grounded footfall cutting her hymn immediately. Her visible turn, the silence and the 80 px flight are the reward. Keep ordinary damage live throughout. |
| **Scale and height** | Approve the final lock’s roughly five-Vessel silhouette and three visible storeys in a single fixed frame. Fold the wings at the highest lip. Keep the white ring, shoulder and active bell head readable against the pale windows at 1×. |
| **Fight length** | Start at **840 HP**. Judge the 100–115 second target against learned human clears and compare with Malakor. If time disappears into chasing, shorten the flight before tuning HP. The important test is whether the player can keep fighting on the way up. |