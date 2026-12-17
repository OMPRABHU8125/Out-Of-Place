# Stage 3 — Aiming and Shooting

## Goal
Implement the complete player aiming and firing interaction in the city, using a temporary target if zombies are not yet available.

## Implement
- Make mouse position determine the gun's aim direction independently of player movement.
- Display a clear aiming line from the character's gun toward the cursor, limited to a defined firing range.
- Implement automatic firing: when a valid target intersects the aiming line within range, fire without requiring a mouse button press.
- Use a 0.5-second firing cooldown.
- Create bullets/projectiles that travel along the aim direction and stop on the first valid target hit. They must not pierce through multiple targets.
- Do not add automatic target selection or auto-aim.
- Keep the aiming line, gun direction and projectile direction consistent.
- If zombies are not yet implemented, use a temporary test target to verify hit detection; remove or disable the test target in the normal game.

## Not in scope
Zombie AI/spawning, damage and health systems, power-ups, randomized controls, waves or menus.

## Acceptance criteria
- The gun tracks the mouse direction while the player can move.
- The aiming line visibly indicates direction and firing range.
- Firing occurs automatically only when a target intersects the line within range.
- The cooldown prevents firing more often than once every 0.5 seconds.
- A projectile stops at the first target and cannot hit a second target behind it.
- No shoot button or automatic target selection is introduced.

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
