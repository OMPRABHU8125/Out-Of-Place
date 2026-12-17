# Stage 1 — City Foundation

## Goal
Create the first visible, playable foundation of the game: a compact modern city map with a slightly angled top-down presentation. At the end of this stage, the browser should display a polished static game environment, even though the player and zombies are not implemented yet.

## Implement
- Set up the browser game entry point using HTML, CSS and JavaScript.
- Create a fixed, compact city layout with interconnected roads, buildings, parked vehicles and open intersections.
- Include an outer barricade that clearly marks the playable boundary.
- Establish the slightly angled top-down / 2.5D pixel-art visual direction. The world is 2D; use layered sprites or CSS/canvas drawing to suggest depth. Do not build a 3D engine.
- Make the scene fill the game viewport cleanly and adapt to common desktop browser sizes.
- Keep map geometry represented separately from its visual rendering where practical, so later stages can use the same geometry for collision and navigation.
- Use temporary original/simple pixel-art-style shapes or placeholders where final assets are unavailable. Do not spend time searching for or integrating large asset packs.

## Not in scope
Player, zombies, shooting, collision behaviour, waves, menus, audio, city destruction or survivor transformations.

## Acceptance criteria
- Opening the project in a browser displays the city scene without console errors.
- Roads, buildings, vehicles, intersections and outer barricades are visually distinguishable.
- The layout reads clearly from the selected camera angle and leaves usable road space.
- The map has a defined, stable coordinate/layout representation that later stages can build on.
- The scene remains correctly framed when the browser viewport is resized.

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
