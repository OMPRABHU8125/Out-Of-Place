# Stage 6 — Randomized Movement Controls

## Goal
Implement the game's defining control challenge: remap the four movement keys every 10 seconds, with a 2-second warning before each change.

## Implement
- Replace the fixed WASD directional mapping with a randomly generated valid permutation every 10 seconds.
- Each of W, A, S and D must map to exactly one of up, down, left and right. No direction may be missing or assigned twice.
- Do not use a predictable repeating sequence or a small fixed set of patterns. Generate a fresh valid permutation.
- Display a clear 2-second warning/countdown before the new mapping takes effect.
- At the end of the countdown, apply the new mapping cleanly and update any on-screen control guidance.
- Preserve smooth movement, diagonal input, normalized diagonal speed and all existing collision behaviour.
- Ensure held keys do not cause stuck movement or unintended movement during remapping.
- The remapping timer must later be compatible with pausing; implement it using the game's central update/time system rather than an unmanaged timer if one exists.

## Not in scope
New movement modes, additional controls, waves or new combat mechanics.

## Acceptance criteria
- A valid random mapping is generated every 10 seconds.
- The player receives a visible 2-second warning before each remap.
- Every mapping assigns the four keys to four unique directions.
- Movement and collisions continue to work after every remap.
- Diagonal movement remains normalized.
- No key remains logically stuck after a remap.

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
