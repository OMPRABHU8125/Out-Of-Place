# Stage 8 — City and Survivor Visual Progression

## Goal
Add the four fixed visual milestones that transform the city and the selected survivor from a modern outbreak setting into a post-apocalyptic survival setting.

## Implement
- Synchronize city appearance and survivor appearance at four fixed progression milestones.
- Stage 1: clean modern city; survivor has clean modern clothing, neat hair and no visible damage.
- Stage 2: city gains damaged vehicles, debris, smoke and broken streetlights. A nearby glass-breaking event accompanies the survivor gaining minor scratches, dirt and slightly torn clothing.
- Stage 3: city gains fires, rubble and more severe damage. A nearby stone/concrete slab event accompanies the survivor gaining more dust, damage and optionally a headband/hairband.
- Stage 4: city reaches its ruined, dark, post-apocalyptic appearance. The survivor finds abandoned clothes and changes into a rugged scavenged outfit.
- Present each survivor transformation as a short cinematic transition of approximately 2–3 seconds. Temporarily pause or safely control gameplay during the transition so it cannot unfairly damage the player.
- These are milestone events, not random events triggered by damage.
- Support both male and female survivor choices with consistent proportions and equivalent stage progression.
- After Stage 4, keep the city and survivor at their final visual states while gameplay difficulty continues increasing.
- Preserve the same map geometry, road layout, building positions and collision boundaries across all visual stages. Visual changes must not create new collision or navigation problems.

## Not in scope
Changing gameplay difficulty, adding new zombie types, new weapons or new power-ups.

## Acceptance criteria
- All four visual stages appear at the intended progression milestones.
- City and survivor changes remain synchronized.
- Both character choices have corresponding visual stages.
- Transitions are brief, readable and do not unfairly damage the player.
- After Stage 4, visuals remain at the final state while waves continue.
- Collision and navigation geometry remain unchanged throughout.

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
