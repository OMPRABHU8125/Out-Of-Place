# Stage 4 — Zombie System

## Goal
Introduce both zombie types and make them spawn and pursue the player around the city. By the end of this stage, the player should experience a basic survival encounter; full damage, health and wave systems come later.

## Implement
- Add two visually distinguishable pixel-art zombie types:
  - Small zombie: smaller and faster.
  - Big zombie: larger and slower.
- Spawn zombies from randomized valid locations at map edges and behind buildings / alley entrances. Avoid spawning directly on the player or inside solid geometry.
- Make zombies pursue the player from multiple directions.
- Make zombies navigate around buildings and vehicles rather than walking through them. Use a practical approach suitable for the map size; do not over-engineer pathfinding.
- Add zombie-to-zombie collision/soft separation so they do not remain stacked in the same position, while still allowing crowds to form.
- Make the player and zombies physically block one another, but do not add contact damage yet.
- Connect the existing shooting system to zombie hit detection:
  - Small zombie dies after one shot.
  - Big zombie dies after two shots.
- Track a basic zombie kill count internally for later HUD/scoring work.

## Not in scope
Health/damage, knockback, regeneration, health drops, randomized controls, wave progression, city deterioration or survivor transformations.

## Acceptance criteria
- Both zombie types spawn and pursue the player.
- Zombies do not spawn inside buildings, vehicles or outside the map.
- Zombies route around obstacles sufficiently to reach the player.
- Crowds separate instead of permanently occupying exactly the same position.
- The player cannot simply pass through zombies.
- Small zombies require one hit and big zombies require two hits.
- Existing aiming and firing mechanics work against zombies.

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
