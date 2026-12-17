# Stage 5 — Combat and Health

## Goal
Complete the core combat loop by adding player health, zombie contact damage, knockback, regeneration and health pickups.

## Implement
- Set player starting and maximum health to 100 HP.
- Small zombie contact damage: 5 HP.
- Big zombie contact damage: 10 HP.
- When multiple zombies contact the player in the same contact event, apply only the highest individual damage value, not the sum. For example, a big and small zombie together cause 10 HP damage.
- Prevent continuous frame-by-frame damage while the same contact event persists. Use a clear contact/cooldown or separation approach so repeated hits are fair and understandable.
- Apply knockback that pushes the player away from the contacting zombie(s).
- Start health regeneration after 5 seconds without taking damage. Restore 10 HP every 5 seconds thereafter, capped at 100 HP. Any new hit resets the regeneration delay.
- Add health pickups dropped only by small zombies, with a 50% drop chance per small-zombie kill.
- A health pickup restores 25 HP, capped at 100. Big zombies never drop pickups.
- End the run when health reaches zero. A temporary game-over state is acceptable; the full results screen is Stage 9.

## Not in scope
Wave progression, randomized controls, city/survivor visual progression, final HUD or complete menu flow.

## Acceptance criteria
- Health starts at 100 and never exceeds 100.
- Each zombie type applies the specified contact damage.
- Simultaneous contact applies only the highest single damage value.
- Contact does not drain health every frame without a controlled repeat interval/event.
- Knockback visibly separates the player from zombies.
- Regeneration follows the specified delay and interval and resets after damage.
- Only small zombies can drop health pickups, with the specified chance and restore amount.
- Reaching zero health ends active gameplay.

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
