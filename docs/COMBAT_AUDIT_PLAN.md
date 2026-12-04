# Combat/Boss Fight Audit & Implementation Plan — LM Studio (qwen3.6-35b-a3b)
Source: direct LM Studio API call, 2026-12-03. Zero-dependency, 60Hz ticks, anti-softlock rule intact.

# Combat/Boss Fight Audit & Implementation Plan: Oathbreaker's Descent

## 1. Gap Audit: Current State vs. Target State

### A. Movement Physics (The "Floaty" Problem)
*   **Current:** `move input * 1.5` implies acceleration, but lacks snap. No apex cut logic exists beyond a generic `vy *= 0.5`. Dash is binary (`suspended=true`). Pogo height is static.
*   **Gap:** Lacks the "crisp" feel of Metroidvania standards. The lack of instant deceleration makes precision platforming difficult, especially with the Anti-Softlock rule (no double jump).
*   **Missing:** Apex variable cut logic, dash gravity arrest (physics freeze), pogo vertical lock frames, shadow trail buffer for dashes.

### B. Hit-Stop & Feedback (The "Silent" Problem)
*   **Current:** `hitStopMs` is applied only to the player's local state. Boss attacks do not trigger time stops. No camera shake.
*   **Gap:** Combat feels weightless. Without global hit-stop, boss impacts lack impact. The lack of camera recoil removes spatial awareness during high-speed exchanges.
*   **Missing:** Global `gameState.hitStop` counter, camera shake vector integration, parry window logic (currently missing).

### C. Boss AI & Telegraphs (The "Jittery" Problem)
*   **Current:** Telegraphs regenerate every tick in the `tell` state. No distinct wind-up animation state (just math). Recovery is calculated via `Math.max`.
*   **Gap:** Regenerating telegraphs creates visual noise and makes timing windows unpredictable for the player. The lack of a rigid "Wind-Up" phase removes the "readable" aspect crucial to boss fights.
*   **Missing:** Rigid State Machine (Idle -> Wind-Up -> Active -> Recovery), distinct visual/audio cues per phase, hit-stop integration on boss attacks.

---

## 2. Exact Implementation Specs

### A. Movement Snap & Physics (`src/engine/physics.js`)

**Constants to Add:**
```javascript
// src/engine/physics.js
export const ACCEL = 1.8;       // Instant accel factor (replaces move*1.5)
export const DECEL = 0.92;      // High decel for snappy stops
export const APEX_CUT_THRESHOLD_TICKS = 12; // ~200ms into jump to cut height
export const POGO_LOCK_TICKS = 3;   // Lock vertical velocity for 3 frames on pogo
export const DASH_GRAVITY_ARREST_TICKS = 6; // Freeze gravity accumulation during dash start
```

**Logic Changes:**
1.  **Instant Accel/Decel:** Replace `move * 1.5` with direct velocity clamping or high accel math.
    ```javascript
    // Inside stepBody (Player)
    if (input.x !== 0) {
        vx += input.x * ACCEL; // Instant snap to speed
    } else {
        vx *= DECEL; // Rapid stop
    }
    ```
2.  **Apex Variable Cut:** Check jump input release timing.
    ```javascript
    if (!input.jump && vy < 0) { // Released while rising
        const timeInAir = getJumpTimeElapsed();
        if (timeInAir < APEX_CUT_THRESHOLD_TICKS) {
            vy *= 0.5; // Cut height by half if released early
        }
    }
    ```
3.  **Dash Gravity Arrest:** Ensure `suspended=true` explicitly zeroes gravity accumulation for the first few frames to prevent "dipping" on dash start.

### B. Player Combat & Feedback (`src/game/player.js`)

**Constants to Add:**
```javascript
// src/game/player.js
export const HIT_STOP_LIGHT = 3;   // 45ms / 16.67 ≈ 2.7 ticks -> Round to 3
export const HIT_STOP_HEAVY = 5;   // 85ms / 16.67 ≈ 5.1 ticks -> Round to 5
export const PARRY_WINDOW_TICKS = 4; // ~66ms parry window
```

**Logic Changes:**
1.  **Global Hit-Stop Trigger:** `hurt()` must trigger a global state change, not just local animation.
    ```javascript
    hurt(damageType) {
        const stopTicks = damageType === 'light' ? HIT_STOP_LIGHT : HIT_STOP_HEAVY;
        gameState.triggerHitStop(stopTicks); // Global call
        this.applyDamage();
        this.spawnParticleSparks('hit'); // Directional sparks
    }
    ```
2.  **Shadow Dash Afterimages:** Add a trail buffer to the player render loop.
    ```javascript
    // In Player.update()
    if (this.isDashing) {
        this.trailBuffer.push({ x: this.x, y: this.y, alpha: 0.6 });
    }
    // In Player.render()
    this.trailBuffer.forEach((trail, i) => {
        ctx.globalAlpha = trail.alpha * (1 - i/this.trailBuffer.length);
        ctx.drawImage(this.sprite, trail.x, trail.y);
    });
    ```

### C. Boss AI & Telegraphs (`src/game/bosses/baseBoss.js`)

**Constants to Add:**
```javascript
// src/game/bosses/baseBoss.js
export const TELL_DURATION_TICKS = 30; // 0.5s wind-up (rigid)
export const ACTIVE_DURATION_TICKS = 12; // ~0.2s active hitbox
export const RECOVERY_TICKS = 45;      // ~0.75s recovery
```

**Logic Changes:**
1.  **Rigid State Machine:** Enforce transitions. No jumping from `TELL` to `ACTIVE`.
    ```javascript
    update() {
        switch (this.state) {
            case 'IDLE':
                this.ticksInState++;
                if (this.ticksInState > TELL_DURATION_TICKS) {
                    this.setState('ACTIVE'); // Rigid transition
                }
                break;
            case 'TELL':
                this.renderWindUp(); // Distinct visual layer
                if (this.ticksInState >= TELL_DURATION_TICKS) {
                    this.triggerAttackHitbox();
                    this.setState('ACTIVE');
                }
                break;
            // ...
        }
    }
    ```
2.  **Visual Layering:** Decouple logic from visuals. During `TELL`, render a "Glowing Core" sprite overlay and play a low-frequency audio cue (e.g., 100Hz hum).

---

## 3. Ordered File-Change List

### Phase 1: Physics & Global State (`src/engine/physics.js`)
1.  **Add Constants:** `ACCEL`, `DECEL`, `APEX_CUT_THRESHOLD_TICKS`, `POGO_LOCK_TICKS`.
2.  **Modify `stepBody`:** Implement instant accel/decel logic for horizontal movement.
3.  **Modify Jump Logic:** Add apex cut check based on input release timing.
4.  **Add Global Hit-Stop Handler:** `triggerHitStop(ticks)` function that sets a global flag.

### Phase 2: Player Combat (`src/game/player.js`)
1.  **Import Constants:** Load new physics constants and hit-stop values.
2.  **Modify `hurt()`:** Call `gameState.triggerHitStop()` based on damage type. Add directional particle spawn logic (sparks fly opposite to damage source).
3.  **Add Dash Afterimages:** Implement `trailBuffer` array in update loop; render semi-transparent copies in draw loop.
4.  **Pogo Lock:** In `stepBody`, if `isPogo` is true, lock `vy` for `POGO_LOCK_TICKS`.

### Phase 3: Boss AI (`src/game/bosses/baseBoss.js`)
1.  **Refactor State Machine:** Replace "telegraph regeneration" with rigid states: `IDLE -> TELL -> ACTIVE -> RECOVERY`.
2.  **Add Wind-Up Visuals:** Implement `renderWindUp()` method that draws a glowing core overlay and plays audio cues during the `TELL` state.
3.  **Integrate Hit-Stop:** On attack hitbox collision, call `gameState.triggerHitStop(5)` (heavy impact).

### Phase 4: Camera & Rendering (`src/engine/camera.js`)
1.  **Add Shake Logic:** Implement `shake(intensity)` function that offsets camera coordinates based on a random vector for `hitStopTicks`.
2.  **Sync with Hit-Stop:** Ensure shake duration matches hit-stop duration.

---

## 4. Test Cases (60Hz Ticks)

### A. Movement Snap Tests
1.  **Instant Stop:** Player moves right at max speed, releases input. `vx` should reach < 5px/s within 3 ticks (`DECEL^3`).
2.  **Apex Cut:** Player jumps and holds jump for 10 ticks (rising), then releases. `vy` should be multiplied by 0.5 immediately. If held > 12 ticks, no cut.
3.  **Pogo Lock:** Player lands on boss head. Vertical velocity must remain exactly 0 for 3 frames (`POGO_LOCK_TICKS`) before allowing downward movement.

### B. Hit-Stop & Feedback Tests
4.  **Global Freeze:** Player hits enemy with light attack. `gameState.hitStop` should be > 0 for 3 ticks. Physics updates (gravity, position) must NOT occur during these ticks.
5.  **Camera Shake:** Heavy hit triggers 5 ticks of hit-stop. Camera shake intensity should scale with damage type (Heavy = High Intensity).

### C. Boss Telegraph Tests
6.  **Rigid Wind-Up:** Boss enters `TELL` state. Visual core must glow continuously for exactly 30 ticks (`TELL_DURATION_TICKS`). No attack hitbox can appear before tick 30.
7.  **Parry Window:** If player attacks during the last 4 ticks of `TELL`, boss enters `STAGGER` state instead of `ACTIVE`.

### D. Anti-Softlock Golden Rule Tests
8.  **Traversal Check:** With all 7 relics sacrificed (no dash, no double jump), verify that the new instant accel/decel allows precise platforming in "Oathbreaker's Descent" region without requiring air-dash to cross gaps.
9.  **Pogo Traversal:** Verify pogo lock mechanics allow vertical traversal of shafts even without dash mobility.