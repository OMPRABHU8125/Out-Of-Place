# Stage 10 — Polish, Testing and CrazyGames Release

## Goal
Prepare the completed browser game for external play and CrazyGames submission. Focus on reliability, performance, usability and presentation rather than adding new gameplay scope.

## Implement and verify
- Review the full game flow from initial load to main menu, character selection, gameplay, pause, game over and retry.
- Improve visual consistency, readability, feedback and transitions without changing the agreed core mechanics.
- Add suitable sound effects and background audio if assets are available and licensing is clear. Provide a way to control or mute audio.
- Add appropriate feedback for hits, zombie deaths, health pickups, control remapping, wave transitions and game over.
- Optimize rendering, update loops, entity handling and asset loading for ordinary desktop browsers.
- Handle browser resizing and supported input focus behaviour cleanly.
- Check that pausing, restarting and returning to the menu do not leave stale timers, event listeners, projectiles or zombie entities.
- Test long runs and later waves for performance degradation, runaway spawning, timer errors and difficulty-scaling failures.
- Check common browser console errors and failed asset loads.
- Review CrazyGames' current integration and submission requirements before adding platform-specific SDK code. Integrate only the required features and follow their current documentation.
- Ensure the game remains playable if optional platform services are unavailable, where the platform requirements allow it.
- Add a concise README with local run instructions and any required release/build steps.

## Not in scope
Unapproved gameplay features, online accounts, multiplayer or paid services.

## Acceptance criteria
- The complete game loop works reliably from start to retry.
- No known critical gameplay bugs remain.
- Pause, restart and menu transitions clean up state correctly.
- Performance remains acceptable during crowded later waves.
- Audio and visual feedback are consistent and usable.
- The game works in the target desktop browsers tested.
- CrazyGames integration follows the current applicable requirements.
- The project has clear instructions for running and preparing the release.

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
