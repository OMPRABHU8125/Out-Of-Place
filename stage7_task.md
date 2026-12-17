# Stage 7 — Waves and Difficulty Progression

## Goal
Turn the current survival prototype into an endless wave-based game with a clear timer, inter-wave break and progressively increasing difficulty.

## Implement
- Each wave lasts 60 seconds.
- After a wave ends, show a 3-second inter-wave countdown, then start the next wave automatically.
- The player does not need to kill all remaining zombies to advance. Decide and implement a consistent rule for handling zombies already alive when a new wave begins; avoid unintentionally clearing the screen unless that is an explicit design choice.
- Increase difficulty with each wave by scaling:
  - Total zombie population / spawn frequency.
  - Zombie movement speed.
  - Proportion of big zombies.
  - Spawn frequency through shorter intervals.
- Keep the progression endless; do not add a fixed final wave or final boss.
- Start Wave 1 at a moderately challenging level, not as a trivial tutorial.
- Ensure difficulty values have sensible limits or a controlled scaling curve so they do not overflow or become technically unstable during long runs.
- Make all timers use the central game timing/update system so they can be paused in Stage 9.

## Not in scope
City deterioration and survivor appearance milestones, final scoring/HUD, sound or release integration.

## Acceptance criteria
- Waves run for 60 seconds, followed by a 3-second break.
- The next wave starts without requiring all zombies to be killed.
- Zombie count/spawn pressure, speed and big-zombie proportion increase over time.
- The game continues beyond any chosen test wave without a fixed ending.
- Difficulty remains playable and technically stable during extended testing.
- Existing combat, health, pickups and randomized controls continue working.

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
