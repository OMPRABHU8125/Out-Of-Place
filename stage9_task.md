# Stage 9 — Menus, HUD and Scoring

## Goal
Add the complete player-facing interface and run lifecycle so the game can be played from the main menu through game over and retry.

## Implement

### Main menu
- Game title.
- Play.
- Settings.
- High Score.
- Retain the male/female survivor selection flow and make it clear before a run starts.

### In-game HUD
Display:
- Health bar.
- Current wave.
- Survival timer.
- Zombies killed.
- Control-remapping warning/countdown when relevant.

### Pause
- Escape opens the pause menu.
- Provide Resume, Restart and Main Menu actions.
- Pausing must freeze all gameplay systems: player and zombie movement, spawning, projectiles, wave timers, inter-wave countdown, control remapping and health regeneration.
- Resuming must continue from the same state without duplicate timers or entities.

### Game over and scoring
- When health reaches zero, stop active gameplay and show a results screen.
- Display survival time, total zombies killed, final score and high score.
- Calculate score from survival time and zombie kills. Choose sensible initial point values and keep them easy to tune.
- Store the high score locally in the browser.
- Provide an immediate Retry action and a route back to the Main Menu.

### Settings
- Provide only practical settings that can be implemented reliably in this version. Do not create nonfunctional controls.

## Not in scope
Large new gameplay systems, online leaderboards, accounts or backend services.

## Acceptance criteria
- The player can navigate from main menu into a run.
- HUD values accurately reflect live game state.
- Escape pauses and resumes every gameplay system without timers continuing in the background.
- Restart starts a clean run without duplicated entities or timers.
- Game over appears at zero health and reports the correct run statistics.
- Score and local high score work across browser reloads.
- Retry and Main Menu actions work.

---

## Instructions for the development agent

- Implement this stage as one coherent, end-to-end increment. Do not split it into tiny subtasks or ask for approval between routine implementation steps.
- Inspect the existing project before editing. Reuse working code and preserve completed stages.
- Stay within this stage's scope. Do not implement features assigned to later stages.
- Use plain HTML, CSS and JavaScript. Do not introduce a framework, build system, dependency or service unless the project already uses it or it is genuinely necessary; explain any new dependency.
- Keep code organized into sensible files/modules. Avoid giant files, unnecessary abstractions and premature optimization.
- Make reasonable implementation decisions for unspecified minor details. Do not stop to ask about them.
- Run the project and perform the relevant checks yourself. Fix issues caused by this stage before finishing.
- Do not claim something works unless you have actually tested it.
- At completion, report briefly: what was implemented, files changed, how to run it, tests performed, and any known limitations.
