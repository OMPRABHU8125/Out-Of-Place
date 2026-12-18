# One More Try

A 2.5D pixel-art top-down survival shooter set in a compact modern city that progressively deteriorates as endless zombie waves escalate.

## Overview & Core Mechanics

- **Survivor Selection:** Choose between the Male or Female survivor before entering the city.
- **Independent Aiming & Automatic Firing:** Aim your weapon with the mouse cursor independently of movement. A dashed aiming line shows your firing direction and range (`260` units), automatically firing non-piercing projectiles on a `0.5s` cooldown when a zombie intersects the line.
- **Two Zombie Types:**
  - **Small Zombies:** Faster (`118` speed), `5` HP contact damage, defeated in `1` shot, `50%` chance to drop a `+25` HP health pickup.
  - **Big Zombies:** Slower (`72` speed), `10` HP contact damage, defeated in `2` shots, never drop pickups.
- **Health, Knockback & Regeneration:** Starts at `100` HP. Simultaneous zombie contacts apply only the highest single zombie's damage with knockback and a `0.75s` contact cooldown. After `5` seconds without taking damage, health regenerates `+10` HP every `5` seconds up to `100` HP.
- **Endless Waves:** Each wave lasts `60` seconds followed by a `3`-second inter-wave break. Zombie population, spawn rate, movement speed, and big-zombie ratio scale endlessly.
- **4-Stage Visual Progression:** At wave milestones (Waves `1`, `3`, `5`, `7+`), the city and survivor transform together through 4 stages (Clean City → Damaged City → Heavily Damaged City → Ruined City) with brief `2.6s` cinematic transitions.
- **Scoring & High Score:** Score combines survival time (`10` pts/sec) and zombie kills (`50` pts/kill), with local high-score and settings persistence via `localStorage`.

## Controls

- **Move:** `W`, `A`, `S`, `D`
- **Randomized Controls:** Every `10` seconds, `W`, `A`, `S`, and `D` are randomly permuted across all four directions (`up`, `down`, `left`, `right`). A `2`-second warning and countdown appear in the top-right controls guide before each swap. (Can be toggled in **Settings**.)
- **Aim:** Mouse cursor (automatic firing when a zombie enters the aiming line within range)
- **Pause / Resume:** `Escape`

## Project Structure

- `index.html` — Entry page, canvas viewport, Main Menu, Settings, HUD, Pause, and Game Over overlays
- `styles/main.css` — Responsive pixel-art UI styling
- `src/config.js` — Tunable world, player, weapon, zombie, wave, scoring, and audio constants
- `src/map/cityLayout.js` — City blocks, roads, intersections, buildings, parked vehicles, barricades, and props
- `src/physics/collision.js` — Axis-separated AABB collision and segment-vs-AABB intersection
- `src/entities/player.js` — Player movement, aiming, health, knockback, and regeneration
- `src/entities/zombieManager.js` — Zombie spawning, pursuit, separation, blocking, and contact damage
- `src/ai/zombieNavigation.js` — Grid BFS flow-field navigation around buildings and vehicles
- `src/combat/weaponSystem.js` — Aiming line, automatic firing, cooldown, and non-piercing projectiles
- `src/combat/pickupManager.js` — Health pickup drops, collection, and feedback effects
- `src/input/randomizedControls.js` — Permutation generator and pause-safe `10s` remap timer
- `src/waves/waveManager.js` — `60s` wave / `3s` break cycle and endless difficulty scaling
- `src/progression/visualProgression.js` — 4-stage milestone tracking and cinematic transitions
- `src/scoring/scoreManager.js` — Score calculation and `localStorage` persistence
- `src/audio/audioManager.js` — Web Audio API sound effects with mute and volume controls
- `src/effects/effectsManager.js` — Muzzle flash, hit sparks, zombie death bursts, and damage vignette
- `src/platform/crazyGamesAdapter.js` — Safe CrazyGames SDK lifecycle adapter (`gameplayStart`, `gameplayStop`, `happytime`, `requestAd`)
- `src/render/` — 2.5D pixel-art city, player, zombie, and combat renderers (with offscreen static ground caching)
- `src/main.js` — Central game loop, state lifecycle, and UI wiring

## Technologies Used

- Plain HTML5 (`<canvas>`), CSS3, and modular vanilla JavaScript (`IIFE` namespace `window.TangledGame`)
- Web Audio API for procedural retro sound effects
- Browser `localStorage` for high-score and settings persistence
- Zero external frameworks or build tools required

## How to Run Locally

Serve the project directory over any static HTTP server (or open `index.html` in a modern desktop browser):

1. Start a local static server from the project root (for example, `python -m http.server 8080` or VS Code Live Server).
2. Open `http://localhost:8080` in Chrome, Firefox, or Edge.

## CrazyGames Deployment Preparation

`src/platform/crazyGamesAdapter.js` already wraps `window.CrazyGames.SDK` calls (`init`, `gameplayStart`, `gameplayStop`, `happytime`, `requestAd`) with safe local fallbacks so the game runs both locally and on CrazyGames.

### Remaining Manual Steps Before Submission

1. **Include the Official CrazyGames SDK Script:** Add the current official CrazyGames SDK `<script>` tag to `index.html` per the latest CrazyGames HTML5 SDK documentation.
2. **Custom Audio Assets (Optional):** The game currently uses procedural Web Audio API sound effects and has no background music track. Add licensed `.mp3`/`.ogg` SFX or background music files if desired.
3. **Browser & QA Verification:** Run full playthrough testing across target desktop browsers, verify long-run wave performance, and validate CrazyGames QA Inspector checks before packaging the zip for upload.
