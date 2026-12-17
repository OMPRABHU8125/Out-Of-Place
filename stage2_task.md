# Stage 2 — Player and Movement

## Goal
Add the selectable survivor character and reliable movement to the Stage 1 city. The player must move smoothly through the road network and be blocked by solid map objects and map boundaries.

## Implement
- Add a start/selection flow allowing the player to choose a male or female survivor. If final art is not ready, use clearly distinguishable pixel-art placeholders with the same gameplay footprint.
- Place the selected character in a safe starting location.
- Implement smooth WASD movement in four input directions, with diagonal movement allowed when two keys are pressed together. Normalize diagonal speed so it is not faster than straight movement.
- Use four-direction character movement animations where available; for diagonal travel, use the closest matching directional animation.
- Add collision against buildings, parked vehicles and outer barricades. The player must remain on walkable streets and must not pass through solid map objects.
- Make the camera smoothly follow the player while keeping the view within the city bounds.
- Keep the player and map positions in a consistent world coordinate system.

## Not in scope
Mouse aiming, bullets, zombies, zombie collision, health, randomized controls, waves, menus beyond the minimum character selection/start flow, and visual progression.

## Acceptance criteria
- Both character choices can enter the same map and move.
- WASD movement is smooth and responsive.
- Diagonal movement works and has consistent speed.
- The player cannot pass through buildings, vehicles or outer barricades.
- The camera follows without jitter and does not reveal unintended space outside the map.
- Existing Stage 1 environment and layout remain intact.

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
