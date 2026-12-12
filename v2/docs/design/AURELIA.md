# Aurelia, Keeper of Pride: fight design

**Approved by the owner (2026-12-12), with the corrections below.** Written by GPT-6.2 Astra on 2026-12-12 from [the first brief](briefs/aurelia-design.md) and [the second](briefs/aurelia-design-2.md), with read-only access to the project. Unedited below this line. Read it with the [review](../reviews/m04-aurelia-design-2.md), which measured the corrections. The first draft is in git at `6425114`.

## Approved corrections

These override the text below wherever they differ.

1. **Cantor's Descent flies at 2.5 px/tick horizontally**, not 1.5, in both phases. The Vessel runs at 2, so she cannot be chased and cut for free. The landing punish stays.
2. **The Descent's tell is about 74 ticks in both phases**, not 66 and 60. Leaving the wall corner of a high ledge takes 44.
3. **The west door seals on crossing `x=112` or on the first landing on any corbel**, whichever comes first.
4. **The roof note ends at `y=90`**, not 96, so a base jump on a middle ledge stays clear of it.
5. **Health is 1080 (54 cuts), half at 540**, not 840 and 420. Tuned after the owner approved the fight (2026-12-12): a practised clear takes about 107 seconds.

---

# 4.5d · Aurelia, Choir-Seraph, Keeper of Pride

| Review point | Change in the second draft | Section |
|---|---|---|
| No safe spot | The Dive aims at the Vessel. An unanswered Hymn sounds the whole old support. At 32 px from the wall, staying costs a Ward and loses the long opening. | Standing places |
| Bring the fight down | At the highest corbel Aurelia sings into the vault. Both upper galleries ring while she dives through the nave and finishes within sword reach on the far floor. | The descent |
| Seal the west door | Crossing `x=112` commits the fight. Turning back before the line takes the Vessel to Choir Landing. | Arrival |
| With and without Wings | A claim requires a footfall on the named corbel. Wings help correct a kick or catch a fall. Both kits have an answer and a sword punish for every move. | Reach checks |
| Use the middle | Cantor’s Descent passes beneath the great bell at `x=320`. Its second half is a low flight the Vessel can run under and attack. | Phase one |
| Change phase two | After a claim, Aurelia answers the chorister who took her place. The Vessel must yield one half of the ledge and keep its footing on the other. | Phase two |

**Take the step above Aurelia to cut her hymn short, then follow her down when she makes the vault itself sing.**

## The Keeper and her one rule

Aurelia was the lesser angel who heard what the Church’s new liturgy fed and stopped singing. Ansel, her choir guard, followed her down. Vespera knew her as a sister-in-arms. Keep the authority of V1’s precentor and the way she folds into a dive. In this fight her failing is audible. She can finish a phrase through sword blows, but the instant another singer takes the higher step, her voice breaks.

| Candidate | How it plays |
|---|---|
| **The highest voice · chosen by the owner** | Aurelia raises her staff toward a higher choir step. Land there and she abandons her phrase to come up after you. |
| The offered staff | She extends the arched bell for a chorister to kneel beneath. A downstroke on its crown would lift the Vessel past her shoulder while she still holds the ceremonial pose. |
| The formal salute | She turns to salute the great bell before changing walls. The Vessel could use that turn to cross behind her in mid-climb. |

The highest voice makes a wall climb an offensive act. Its reward is the silence, the boss coming into reach, and time for a deliberate cut. Her final kneel gives that same gesture a different meaning.

**Numbers.** The room dimensions, controller constants, weapon data and approved enemy figures below come from the project. The two climb timings are earlier empty-room measurements. **Every proposed encounter coordinate, box, duration, selection bound, margin and pacing estimate below is a first number for the verifier to prove.** The revised fight has no implementation trace yet. Times are simulation ticks at 60 Hz. Coordinates are logical pixels from the upper left.

## Arena and body

| Feature | Geometry and use |
|---|---|
| Belfry | One fixed 640 × 360 screen. Ceiling underside `y=16`. The great bell hangs from straps on a beam seated in the vault at screen centre. It gives the dive a visible landmark and has no collision. Keep the approved two architectural storeys within this screen. |
| Floor | Top `y=312`, between wall faces `x=32` and `608`. The west walk door is at column 4. The real entry from Choir Landing puts the Vessel near `x=56`. The floor under all six brackets is continuous. |
| West and east walls | On either wall the three one-way corbels have tops at `y=232, 152, 72`. West spans `x=32–80`, east `x=560–608`. Each rise is 80 px. The low corbel teaches the claim, the middle repeats it under pressure, and the high one starts the descent. Walk off the inner lip to fall. |
| Climb records | Keep both low climbs already named in `rooms.js`. Add **Belfry west wall, middle corbel** and **high corbel** at `x=32`, and the matching east pair at `x=608`. Their rises are `232→152` and `152→72`. **Grid changes: zero cells.** |

In the move tables, `S` is the top of a floor or shelf. `u` is centre distance from its wall toward the middle of the room. A shelf ends at `u=48`. A grounded 8 px body can overhang that lip slightly. Tests must include that overhang.

Use the locked turnaround for the arched-bell staff, cream robe, gold hem and cuirass, and wings rooted at the shoulders. Draw a true profile from its three-quarter view. The lock calls for about five Vessels of standing silhouette, roughly 80 px with halo, superseding the older smaller estimate. Her halo is a **cracked white ring of light**. Use the tell sheet for folded dive, raised staff and kneel. Use the flat spread from the separate Wingbeat study. Keep the dark face legible against the pale windows.

| Pose | Hurtbox and contact body | Way past |
|---|---|---|
| Standing | 26 × 60, ending at the hem | Pass while she lifts away. The halo, feathers and staff ornament are outside the body. |
| Flying or conducting | 24 × 40. At a corbel her centre is `u=68`, hem `S−4`. The near edge is `u=56`. | The wall and the full shelf remain usable. During level travel her hem clears a standing Vessel by at least 8 px. |
| Diving | 32 × 24, folded around the breastplate. During a aimed plunge the bell tip is 6 × 6, centred beneath the body and finishing flush with the support. | Step beside the committed line. A descending pogo can meet the shoulder. Keep the folded box through the punish. |
| Staggered | 24 × 30, one knee down | Strike either side of the robe. Expand the box on rising only when the visible body has room, as with the Sentinel. |

Body contact and each named attack cost one Ward. One sounding of a surface can charge a given Vessel only once. A blade that reaches the body deals normal damage during tells, attacks, ascent, recovery, stagger and the phase beat. Show every relocation as flight. Travel outside the inner lips for a climb. Keep the underpass open during level approaches. Give a player occupying the intended perch room to clear it before lowering the hem.

## Arrival

Aurelia hangs beneath the central bell, listening with one hand raised. From the west threshold the player can see her, the open doorway and the feet of both climbs. Her starting body is beyond Oathblade reach from the entrance.

Use Malakor’s `x=112` reveal line. On the first inward crossing by the Vessel’s **centre**, seal the west walk door on that tick. A jump or dash across the floor line counts. This extends Malakor’s grounded check to cover an airborne crossing. Before the line, walking back shows the open passage and returns to Choir Landing. There is no name card, music, pursuit or saved encounter. After the line, the door shuts visibly behind the Vessel and its walk transition is disabled. Its collision face still takes a wall kick.

Aurelia turns and flies down first. Show **Aurelia, Choir-Seraph**. Keep control. The music enters on her first flat-wing pose. The fixed opener is **Wingbeat, then Hymn**, ordinarily from the west floor toward the west low corbel. If the Vessel has already climbed, teach from its occupied support. A Vessel already at the roof gets the visible Descent tell there.

## Phase one

Each tell starts with the pose on tick 1. The number after the sound is its onset. The complete tell precedes damage. Each row has one intended answer and one punish.

| Move | When | Tell | Active | Answer | Punish |
|---|---|---|---|---|---|
| **Wingbeat** | Opener or close exchange on a floor or shelf | She spreads both wings flat and tucks the staff to her breast. Feather snap on 7. **32 ticks.** | An **8-tick**, **68 × 10** downbeat runs from her wing along the support to the wall. On open floor she takes the same pose beside the sampled Vessel and directs the gust across its feet. | Jump the downbeat. | **46 ticks** smoothing the bent feathers, hem at `S−4`. Cut from the support as the Vessel lands. |
| **Cantor’s Dive** | Floor spacing, a side change or a missed claim | She folds to a point and aims the bell mouth down at the sampled footing. Clapper knock on 8. **42 ticks.** | The final plunge takes **18 ticks**, hem from `S−32` to `S`. Folded body and visible tip descend on the line fixed at the first pose. | Step off the line to the clear side. | **50 ticks** drawing the staff out of the landing, shoulder low. Turn and cut beside it. |
| **Hymn of Precedence** | Floor, low or middle. Always points one tier up on a named wall. | Staff high, free hand open toward one bracket. Held vowel on 9. Its gold brace catches white light. **36 ticks** before the note takes hold. | The old support trembles as the note builds. A landing on the named step cuts it immediately. At the deadline, an unanswered note sounds the **entire old support**, from its surface to **64 px above**, for **60 ticks**. | Land on the indicated higher corbel. | She flies up **80 px in 24 ticks**, then conducts in silence at `u=68` for **66 ticks**. Cut the robe from the new lip. |
| **Cantor’s Descent** | The high place has been taken or the Vessel has climbed there ahead of her | Beneath the vault she turns the bell mouth upward and draws both wings back. Intake of breath on 10. The upper window ribs and both high brackets start to quiver. **66 ticks.** | The vault sounds across `x=32–608`, `y=16–96`. She folds and flies from the high lip, through the centre, down to the far floor. The upper note lasts until her staff touches down. | Leave the high lip inward and follow her below the note. | **60 ticks** low on the far floor as the staff stops ringing. Close beside her folded shoulder and cut. |

**Aim the Dive at a place the Vessel actually occupies.** On the open floor, sample its `x` and clamp the folded centre to `48–592` so the body stays within the walls. On a shelf, clamp to `u=16–32`. This leaves an escape toward the room at a wall pin, and toward the wall at the extreme lip. The vertical stroke is the dangerous part. Approach the marked line overhead with the hem at least 32 px up. If a long reposition is necessary, fly there visibly before beginning the tell. Never slide a live plunge after a moving player.

**Give the Hymn enough breath for a real climb.** From a shelf or nearby floor, the deadline is tick **112** from the first pose. On the floor choose the nearer wall, west on a tie. Add `ceil(max(0, u−44) / 2)` ticks for the run from open floor. Show the remaining breath in her closing hand and the growing vibration in the stone. The floor’s sounding area is the full 576 px width. A shelf’s is the full 48 px to the stone wall. The full area flashes only where it is about to sound. The climb lane is clear throughout the invitation.

Check for a fresh grounded landing on the exact named shelf after player movement and before resolving that tick’s note. A landing on the deadline wins. An early landing during the pose cuts the voice as soon as it begins and starts her ascent. Crossing the shelf upwards, reaching its height, touching the other wall, or landing a tier too high leaves the phrase intact. One invitation accepts one footfall.

On a miss she finishes the note and rises to the indicated step with her staff already lowered. The player hears the full cadence, sees her leave, and loses the silent conducting window. Someone who ran or fell clear takes no damage. Someone still standing on the old support loses one Ward. The next move comes to the Vessel’s actual position. This gives a learner a way out without paying them the same opening for declining every climb.

## Phase two

At **420 of 840 HP**, finish the committed attack and any earned punish. A claimed Hymn still brings her to the claimant. She then closes her hand to silence the choir. The great bell answers once. For **42 ticks** she hangs within reach at the current exchange; the white crack opens and the music carries her missing note. Hits count throughout.

From here, taking a step earns the same silence. **After that silence she turns the bell on the half of the step the Vessel occupies.** The player who climbed to the right place must now move across it. Her turned wrist and the lit half of the stone give the answer even with the audio muted.

| Move | When | Tell | Active | Answer | Punish |
|---|---|---|---|---|---|
| **Wingbeat** | Close | Flat wings, feather snap on 6. **28 ticks.** | **9 ticks**, **68 × 12** on the support. | Jump the downbeat. | **40 ticks**, robe beside the lip. |
| **Cantor’s Dive** | Floor spacing, change of side or missed claim | Folded wings, bell aimed at first pose, knock on 7. **36 ticks.** | **15 ticks**, same **32 × 24** body and **6 × 6** tip. | Step beside the fixed line. | **42 ticks** at the landing for a side cut. |
| **Hymn of Precedence** | Floor through middle | Raised staff, vowel on 8. **34 ticks** before the stone trembles. | Same **112-tick** claim deadline and floor travel allowance. Same **64 px**, **60-tick** sounding on a miss. | Land on the named step. | **24-tick** ascent and **56 ticks** conducting in silence. |
| **Bell Reply** | After a successful phase-two Hymn while the Vessel still holds that step | She turns the bell mouth toward the occupied half of the stone. Brass scrape on 7. **34 ticks.** | For **10 ticks** the named half sounds from `S` to `S−56`. Choose `u=0–24` for a centre at or inside 24, otherwise `24–48`. Her body stays outside the lip. | Cross the seam and stand in the other half. | **44 ticks** winding the bell back upright. Step into sword reach and cut. |
| **Cantor’s Descent** | Top exchange, after any earned Reply | Upturned bell, intake on 8. **60 ticks.** | Same upper note, folded crossing and low flight. | Leave the lip and follow her down. | **52 ticks** on the far floor. |

Lock Bell Reply’s half on its first pose. Holding the middle seam overlaps the sounding half. Leaving the ledge during the silence gives up the remaining cuts and avoids the Reply. Once its pose has begun, it plays out where shown.

## Standing places

These are selection rules as well as hitboxes. A move which covers a spot but never gets selected there would leave the original problem intact.

| Vessel stays here | Guaranteed threat in phase one | Guaranteed threat in phase two | What the player sees and can do |
|---|---|---|---|
| Floor at either wall, including the sealed door and `u=32` | Floor Hymn. The Dive can also land on these feet. | Same | The whole floor trembles. Climb the named wall for silence and a punish. Waiting at sword range through the cadence costs a Ward. |
| Floor under either lip, at either shoulder of the nave, or under the central bell | Floor Hymn reaches wall to wall. A floor Dive uses the sampled `x`, including centre. | Same | The pointed staff names the nearer climb. The longer breath pays for the run. Stepping aside can beat a Dive but cannot interrupt a Hymn. |
| Either low shelf, wall end through overhanging inner edge | Hymn sounds the entire low shelf. | Same, plus Reply after a claim | Take middle. Even at maximum overhang some of the body remains over the sounding stone. |
| Either middle shelf, full width | Hymn sounds the entire middle shelf. | Same, plus Reply after a claim | Take high. Dropping clear saves a Ward but concedes the opening above. |
| Either high shelf, including its wall corner, lip and space above it | Descent sounds both high shelves and the ceiling space over them. | Same, after the earned high punish and any Reply | Walk off inward. The clear space and the next sustained blade opening are below. Crossing to the other high shelf keeps the Vessel in the note. |

After the opener, use at most **one** local Wingbeat or Dive before a Hymn on floor, low or middle. Choose Wingbeat at close range and Dive for spacing. On open floor, place the Wingbeat so the sampled centre is about 32 px inside its strip; shift the strip inward at a wall. A completed Hymn always has a different move between it and the next Hymn. At the top, Descent takes precedence over another local exchange. After Descent, reacquire the Vessel. If it returned to the roof immediately, one aimed Dive there separates the next two Descents. There is no repeating high-ledge melee pattern.

Use the grounded support when available. While the Vessel is in flight, use the last footing for the next invitation, with the nearer wall on the floor. Reaching the high gallery’s airspace takes roof priority at the next decision, including repeated wall kicks above it. Commit targets at the pose. A fall or side change changes the **next** decision. After an unclaimed phrase, meet the player at the next exchange; do not wait at a distant empty shelf for a landing.

## The descent

From the high shelf on the Vessel’s side, the folded body starts at `u=68`, hem `y=44`. A standing Vessel has its head at `y=56` and can run under her. She flies diagonally to **`(320, 288)`**, measured at the hem. Here she levels out beneath the great bell. She skims at `y=288` to `u=68` on the opposite wall, then settles to `y=312` over **16 ticks**. Mirror the path east to west. Use **1.5 px/tick horizontally**. Only the visible body, the tip and the sounding vault deal damage. The diagonal leaves clear air behind her.

This gives the middle two fighting distances. A player dropping early can intercept beneath the bell. A patient player can run under the level half with 8 px of head clearance, keep pace, and stand beside the landing. The crossing ends because Aurelia sets her staff to stone and the note stops. The boss and the opening have both come down.

| A representative learned minute | Where the fight goes |
|---|---|
| About 0–10 seconds | Cross the seal, jump Wingbeat, take west low. Cut her as she catches up. |
| About 10–22 seconds | Read a local attack, take west middle and high, then leave the high lip on the upturned bell. Follow the descending robe under the great bell to the east floor. |
| About 22–42 seconds | Work back up the east wall. A missed middle claim can spill the exchange back to the floor. A clean high claim sends the next Descent west. |
| About 42–60 seconds | Meet her on the west floor again. Around half health the great bell answers her hand. On the next claim, cross the ledge when she points the bell at the half just won. |

These are pacing examples. Support, footfall, staff touchdown and HP choose the moves.

## Reach checks

The production Vessel is **8 × 16**. Stripped run speed is **2 px/tick**, ground acceleration **⅓ px/tick²**, air steering **0.65×**, and ordinary gravity **0.25 px/tick²** before apex hang. A held launch at **4.75 px/tick** rises **43.25 px**. A wall kick launches **2⅓ px/tick** out and **4.75 up**, with six following steering-lock ticks.

Wings give one airborne launch at **4 px/tick**, for **30.5 px** of held rise. A perfect open-air jump plus Wings gives **73.75 px**, still **6.25 px short** of the next shelf. Grounding refreshes Wings. A wall kick takes priority over Wings at the wall and during wall grace. A pogo refreshes the dash and can extend an aggressive route, but the boss’s shoulder is never a choir step.

The Oathblade deals **20**. Its directed 28 px arc is active on action ages **5–9** of an **18-tick** swing. Check actual swept sectors, facing and recoil. A distance inside the radius alone does not establish a hit.

| Move or climb | Base jump, wall jump and Oathblade | What Wings change |
|---|---|---|
| Floor → low, both walls | Run to the face, jump, kick back, land at `y=232`. Earlier direct inputs took **48–71 ticks** across all six climbs. The review’s route driver took **56–83**. A near-wall deadline of 112 leaves **29 ticks** beyond the slower result. At centre floor the allowance adds `ceil((288−44)/2)=122` ticks. | A late second launch away from wall grace can save a short kick. Two open-air jumps from the floor still finish below the shelf. Land there to take the note. |
| Low → middle, both walls | Same 80 px and same continuous face. The earlier wall-first kick reached about `u=27.57` at the centre. The wall lane stays open until the deadline. Land at `y=152`. | Wings can correct outward drift and return to the bracket. A flight through it earns nothing. |
| Middle → high, both walls | Repeat to `y=72`. There are 56 px from shelf to ceiling underside, or 40 px over a standing Vessel’s head. Fold Aurelia’s wings and leave the kick lane clear. | Ceiling contact limits a further jump above high. A footfall at high wins only when high was named. |
| Wingbeat | A held jump gains 12.75 px in three ticks and 23.25 in six. Take off about eight ticks before the downbeat. From `u=38`, the near edge of the robe at 56 is 18 px away. Land, face inward and cut in the 40-tick shorter recovery. Check the clipped high jump. | A second jump can delay landing for an air cut. The recovery is long enough for the ordinary jump. |
| Cantor’s Dive | On a shelf, for a target at `u≤25`, exit toward `u=48`; otherwise exit toward `u=4`. This puts the centre at least 21 px from the folded centre, beyond the 16 px half-body plus the Vessel’s 4. From rest even a 44 px crossing takes about 25 ticks against a 36-tick tell. On floor, step about 26 px to the open side of the target. Turn and cut the 24 px-high shoulder from beside it. | Wings permit a later aerial correction or a descending intercept. The line remains fixed. An optional pogo needs action age ≥3 and descending feet crossing the moving top. The Oathblade rebound launches at 240 px/s. |
| Hymn | At a claim, the 24-tick flight gives a wall-side claimant time to move from `u=4` to `38`, about 20 ticks from rest. The robe is then 18 px away for at least 56 ticks. On refusal, running or dropping clear gives up that window. | A double jump can briefly clear the 64 px sounding band. It cannot stay above it for 60 ticks on open floor or earn the silent bar. A pogo or wall kick can keep a skilled player moving; only the named landing interrupts her. |
| Bell Reply | For the inner half, move to `u=36`. For the outer half, move to `u=12`. The whole 8 px body clears the seam. Even the lip overhang to `u=12` is under 40 px of travel against 34 ticks of tell. After the sound ends, walk to `u=38` and cut. The longer return from 12 takes about 16 ticks plus the swing startup, within 44. | Wings give room to recover from stepping off the lip. An airborne dodge grants no new claim. Jumping in place over the named half gives up time beside the robe. |
| Cantor’s Descent | From `u=4`, about 49 px inward clears the lip with the whole body. Count about 28 ticks for the run, then about 19 more to fall until the head is below `y=96`. The shorter tell is 60 ticks. Stay inward of the lips while falling. Below the bell the low hem is 16 px above a grounded swing origin, within up-cut reach. Running gains 0.5 px/tick on her level flight. Finish 26 px beside the folded centre for the landing cut. | Wings can bend the falling line for an earlier mid-nave hit. A second launch toward the roof keeps the body in the sounding vault. The note outlasts an airborne jump and ends with the staff on the floor. |

A bare dash covers **56 px** after three freeze ticks. No answer needs dash invulnerability, Soul, a pogo target or a second jump. A player can pursue and strike throughout the fight. The long windows belong to the player who takes the step and follows the descent.

## Health, stagger and length

| Measure | Design target |
|---|---|
| Health | **840 HP ÷ 20 = 42 Oathblade hits**, against Malakor’s `520 ÷ 20 = 26`. Hit 21 reaches half health with ordinary cuts. |
| Stagger | **Five distinct damaging attack beats within 108 ticks.** Five consecutive Oathblade hits span at least `4 × 18 = 72` ticks from first to fifth. At the next safe landing, lower one knee for **54 ticks**. Preserve the longer of the earned punish and kneel. Clear the count on rising and require one completed attack before counting a new stagger. |
| Priority | Defeat clears damage immediately. Otherwise finish the committed move and earned window, play a pending phase beat, then resolve a pending stagger on solid footing. Hits during the kneel deal damage. |
| Learned length | Aim for **100–115 seconds**. A 105-second clear spends `105 × 60 ÷ 42 = 150` simulation ticks per landed cut on average before hit-stop and presentation overhead. Measure real elapsed time as well as simulation ticks. If the added seconds are spent chasing empty air, shorten the flight before changing HP. |

## What the Spire teaches

| Room or teacher | What is there | What carries into the fight |
|---|---|---|
| Pilgrim Landing | Three arches frame the gilded height. The pilgrims’ buttress rises from 256 to 176, with both faces climbable. | The first required rise in the belfry has the same 80 px height. |
| Bell Shaft, foot | The bell wall rises from 312 to 136. Brackets above it lead into the stacked room. | Kick, return to a face, and finish with feet on a narrow support. |
| Bell Shaft, head · Bell Moth | The approved Moth lives in the **west** bay, `x=8–226`. It tips its bell for **34 ticks**, fixes the line on the first tick, dives at **5 px/tick** and hangs ringing for **48**. The main climb leaves it asleep. The image lock described a right niche; use the built west bay. | Step off the line, turn and strike the ringing body. Aurelia’s Dive reads the same way. Its full tell also serves players who passed the bay. |
| Choir Landing · Choir Sentinel | It patrols `x=430–550`. It heaves the halberd overhead for **34 ticks**, drives **16 px** into a **14 px-high** lunge and kneels for **50**. Its upright body is 44 px high, its bent body 30. The archive bypass is open. | Jump the low attack, land beside the attacker, cut while it gathers itself. This is Wingbeat’s answer and punish. |
| Choir Archive | The bracket route rises above the Sentinel and drops back beyond it. Ansel’s Hymnal, planned for 4.5e, records the hymn Aurelia stopped and the ring on the hand the choir fed. | Taking a step and giving it back are familiar movements. The page gives the silence a history. |
| Choir Landing, east end | The shrine is at `x=100`. The door is near `948`. The Sentinel’s furthest approved reach is `621`, leaving the final approach quiet. Pure running time is `848 ÷ 120 ≈ 7.1 s` before acceleration, enemy and door handling. | Let the singing stop on the approach. Time the actual shrine retry against the project’s roughly 20-second runback goal. |
| Gilded Spire trial | The floor line gives a safe look and an explicit commitment. Wingbeat precedes the first invitation. | The wing teaches the jump and sidestep. Aurelia herself teaches what a higher footfall does to her song. |

## The kneel

At zero HP, cut the voice, clear every damaging shape and unseal the door on the same tick. If airborne, Aurelia opens her wings to brake and comes down in view. She sets the staff on the floor, lowers one knee and folds the wings. For the first time she lets the Vessel stand above her. Give the still pose time to read.

I remember the boy’s voice.

Her Remembrance is **The Low Note**. Use the established claim cadence. The Relic actually impaled at Pride’s arch draws the Sin. The claim leads to the Great Door hall, where Pride’s lock breaks in view, and the Vessel rides home. Keep the wing open for Ansel’s page. The player’s chosen sacrifice remains recorded.

## Verifier traces for the builder

Use the production `Player`, weapon sectors, room transitions, actor update order and fixed clock. Follow `malakor-routes.mjs` for separate avoidance, win and window traces. Log player input, centre, feet, supporting tile, Wings use, boss pose, target, sounding bounds, Ward loss and damage tick. Begin full clears at the real walk door.

| Trace | Pass condition |
|---|---|
| Entrance and retry | Walk back from just short of 112. Cross by walking, jumping and dashing. Check the exact seal tick, first pose and music onset. Return to the west face during combat and climb it. Retry from the kindled shrine. After victory the door stays open. |
| Standing-place sweep | In each phase park the Vessel at every legal integer standing centre on the floor and all six ledges, with fractional samples at wall clamps, seam and last grounded overhang. Run the real selector through its promised next threat. Continuing to stand costs a Ward. Include `u=32` with repeated Oathblade inputs and log the first lost punish. |
| Six claims in both kits | Replay all three rises on both walls from rest, outward drift and facing away. Include centre-floor invitation, seal at the west foot, first legal landing, deadline landing, one tick late, wrong wall, wrong shelf, upward crossing and a shelf reached before its invitation. Record the last sounding tick, ascent and first reachable sword frame. |
| Each move | Mirror every legal height and both phases. First stand in the attack to establish damage. Then take its intended answer and land a normal 20-damage punish with zero Ward loss. Include ceiling contact, wall-clamped Dive, both halves of Reply, recoil and returning from the lip overhang. |
| Roof and crossing | Start at the tight wall corner and outer edge of each high shelf. Reach the floor safely on foot, intercept at centre, run beneath the skim and cut at touchdown. Log the path through `x=320`, time outside blade reach and reacquisition after a fall. Repeated high jumps, wall kicks, pogo attempts and immediate returns to the roof must draw the shown threat and cannot award a claim. |
| Wings | Use an actual paid Pride gate with another Relic impaled and Wings worn. Spend the second jump early, at apex, during a missed wall return, through the named shelf, above an unanswered floor note and into the roof note. Verify wall-grace priority, one airborne use and grounding refresh. Compare opening count, Wards, landed hits and elapsed time with the stripped run. |
| Complete fights | Run no-strike avoidance through each phase. From the door, clear with recovery cuts and with aggressive intercepts, first at all seven Relics sacrificed, then with Wings worn. Use Oathblade, zero starting Soul, no Soul spending and zero Wards lost. Record both walls, claim, miss, Reply, Descent, stagger and the half-health beat across the replays. |
| Thresholds and aftermath | Cross half health and zero during a sounding, flight, claim, recovery and stagger. Honour earned windows at half. Clear hazards immediately at zero. Check one kneel, one claim, one Remembrance and one Door lock across interruption and reload. Practice has no campaign side effects. |
| Production review | Keep the V1 trace as a historical baseline. Capture V2 tells, both shelf halves, the upper sounding band and the moving robe at native 640 × 360 with HUD and sound off. Check the fixed camera, repeated-edge landing shake, hardware frame budget and actual runback. |

## Conflicts, risks and owner review

| Point | Resolution or recommendation |
|---|---|
| Wings and progression | The first brief, the boss seed and Vespera’s feather line assume Wings were given for Pride. The altar accepts any worn Relic. The owner has settled the rule in favour of the actual choice. Use the saved gift in the claim and condition the later dialogue about that sacrifice on what happened. |
| Belfry and baseline | The reference suggests two or three storeys. The owner approved two inside one fixed screen. The three **bracket heights** already exist in that room. The porting plan calls for a V1 comparison; the boss formula supersedes move-for-move parity with a redesign and fresh V2 traces. |
| Readability | The biggest risk is mistaking a sounding shelf for decorative gold light. Keep the staff pointed at the destination while the *old stone* visibly vibrates. At the roof, shake the upper ribs before damage and leave the entire descent path readable against the windows. |
| Owner judgement on phase two | Recommend testing Bell Reply with sound muted. The acceptance question is whether a player who has just won a ledge can read which half to yield from her wrist. Keep the full earned silence before the reply. |
| Owner judgement on length | Recommend starting at 840 HP. Approve the length against a learned clear in each kit, with the centre intercept and floor punish shown. The highest voice and the right to keep Wings are settled decisions. |