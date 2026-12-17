# Endless Zombie Survival

## 1. Game Overview

  -----------------------------------------------------------------------
  Attribute                           Description
  ----------------------------------- -----------------------------------
  Genre                               Endless zombie survival

  Platform                            Browser-based game

  Technologies                        HTML, CSS and JavaScript

  Target platform                     CrazyGames

  Camera                              Slightly angled top-down (2.5D
                                      perspective)

  Visual style                        Pixel art with 3D-like depth
                                      created through sprite stacking

  Setting                             A modern city during a zombie
                                      outbreak

  Main objective                      Survive for as long as possible

  Game ending                         The game ends when the player's
                                      health reaches zero
  -----------------------------------------------------------------------

The player must survive increasingly difficult zombie waves while moving
through a city, aiming with the mouse and shooting automatically. A key
challenge is that the movement controls are randomly remapped every 10
seconds.

## 2. Core Gameplay

The player moves around the city, avoids approaching zombies and aims at
them using the mouse. Shooting happens automatically when a zombie
intersects the aiming line and is within firing range.

The game is endless: there is no final wave. Each wave increases the
pressure on the player until the player's health reaches zero.

### Core gameplay loop

1.  Start a wave.
2.  Move around the city and avoid zombie swarms.
3.  Aim and shoot zombies.
4.  Collect health pickups when available.
5.  Survive until the wave timer expires.
6.  Wait through a 3-second inter-wave break.
7.  Start the next, more difficult wave.
8.  Continue until the player dies.

## 3. Player and Controls

-   The player chooses between a male and a female survivor.
-   Characters use a modern pixel-art human style.
-   The camera follows the player smoothly.
-   Movement is continuous and uses WASD initially.
-   Movement controls are randomly remapped every 10 seconds.
-   A 2-second warning/countdown appears before each remapping.
-   Every remapping is a valid permutation: each of W, A, S and D maps
    to one unique movement direction.
-   Diagonal movement is allowed by pressing two movement keys together.
-   The character uses four directional movement animations; diagonal
    movement can use the closest matching animation.
-   The mouse controls the gun's aiming direction independently of
    movement.

## 4. Shooting Mechanics

-   The mouse determines the direction in which the gun aims.
-   A visible aiming line extends from the gun toward the cursor.
-   The aiming line has a limited range.
-   Shooting is automatic when a zombie intersects the aiming line
    within range.
-   There is no separate shoot button.
-   The firing cooldown is 0.5 seconds.
-   A bullet stops when it hits the first zombie.
-   Bullets do not pierce through multiple zombies.
-   The player must manage movement and aiming simultaneously.
-   There is no automatic target selection.

## 5. Zombie Types

The initial game contains two zombie types.

### Small zombie

-   Smaller and faster.
-   Requires one shot to kill.
-   Deals 5 HP contact damage.
-   Can drop a health pickup.

### Big zombie

-   Larger and slower.
-   Requires two shots to kill.
-   Deals 10 HP contact damage.
-   Never drops power-ups.

### Zombie spawning and behaviour

-   Zombies spawn randomly from map edges and from behind buildings or
    alley entrances.
-   They approach the player from multiple directions.
-   Spawn frequency and total population increase with each wave.
-   Zombie speed and the proportion of big zombies increase over time.
-   Zombies navigate around buildings and other obstacles.
-   Zombies physically block one another, with soft separation to
    prevent them from remaining overlapped or stuck.

## 6. Health and Damage

  Property                                            Value
  --------------------------------------- -----------------
  Starting health                                    100 HP
  Maximum health                                     100 HP
  Small zombie contact damage                          5 HP
  Big zombie contact damage                           10 HP
  Regeneration delay after damage                 5 seconds
  Health restored per regeneration tick               10 HP
  Regeneration interval                     Every 5 seconds

Additional rules:

-   Health regeneration starts after 5 seconds without taking damage.
-   Taking another hit resets the regeneration timer.
-   When multiple zombies contact the player simultaneously, only the
    highest individual damage value is applied. For example, contact
    with one big and one small zombie applies 10 HP damage, not 15 HP.
-   Contact causes knockback, pushing the player away from the zombies.
-   The game ends when health reaches zero.

## 7. Power-ups

The initial version has one power-up: an instant health pickup.

-   Only small zombies can drop it.
-   Each small zombie kill has a 50% chance to produce a health pickup.
-   Collecting it restores 25 HP.
-   Health cannot exceed the 100 HP maximum.
-   Big zombies never drop power-ups.
-   No weapon upgrades or additional power-ups are included in the
    initial version.

## 8. Waves and Difficulty Progression

  Property                      Decision
  ----------------------------- -----------------
  Wave duration                 60 seconds
  Break between waves           3 seconds
  Progression                   Automatic
  Kill requirement to advance   None
  Final wave                    No fixed ending

Difficulty increases as waves progress through:

-   More zombies.
-   Faster zombies.
-   A higher proportion of big zombies.
-   Shorter spawn intervals.

The next wave begins when the timer expires, even if zombies from the
previous wave remain alive.

## 9. City Environment

The game uses one fixed, compact modern-city map with:

-   Interconnected streets and roads.
-   Buildings.
-   Parked vehicles.
-   Open intersections.
-   Outer barricades around the playable area.

The city should provide enough connected road space for the player to
reposition and escape zombie swarms without feeling empty.

### Movement boundaries and collisions

-   Roads are walkable.
-   Buildings and parked vehicles are solid obstacles.
-   Zombies are solid to the player; the player cannot walk through
    them.
-   Outer barricades prevent the player from leaving the map.
-   Small gaps between buildings are blocked so they cannot become safe
    hiding places.
-   The road layout, building positions and collision boundaries remain
    unchanged as the city deteriorates.

### City deterioration

The city changes visually at four fixed stages:

  Stage   Environment
  ------- ---------------------------------------------------------
  1       Clean, modern city
  2       Damaged vehicles, debris, smoke and broken streetlights
  3       Fires, rubble and heavily damaged surroundings
  4       Ruined, dark, post-apocalyptic city

After Stage 4, the city appearance remains at its final state even
though wave difficulty continues to increase.

## 10. Survivor Appearance Progression

The player can select a male or female survivor. Both character choices
follow the same progression and use consistent proportions and gameplay
behaviour.

The survivor's appearance changes at four fixed milestones:

  -----------------------------------------------------------------------
  Stage                               Appearance
  ----------------------------------- -----------------------------------
  1                                   Clean modern clothing, neat hair
                                      and no visible damage

  2                                   Nearby breaking glass causes minor
                                      scratches, dirt and slightly torn
                                      clothing

  3                                   A nearby falling stone/concrete
                                      slab causes more dust and damage; a
                                      headband or hairband may appear

  4                                   The survivor finds abandoned
                                      clothes and changes into a rugged,
                                      scavenged outfit
  -----------------------------------------------------------------------

Rules:

-   These are fixed cinematic events, not random damage events.
-   The events must not unfairly damage the player.
-   Each transition takes approximately 2--3 seconds.
-   The final survivor appearance remains unchanged after Stage 4.
-   The survivor's visual progression is synchronized with city
    deterioration.
-   Gameplay difficulty continues increasing after visual progression
    stops.

## 11. Scoring and Game Over

The game ends when the player's health reaches zero.

The final results screen displays:

-   Survival time.
-   Total zombies killed.
-   Final score.
-   High score.

The score is based on survival time and zombies killed. Exact point
values will be balanced during gameplay testing.

The high score is stored locally in the browser. The player can retry
immediately after game over.

## 12. Menus and HUD

### Main menu

-   Game title.
-   Play.
-   Settings.
-   High Score.

### Pause menu

Pressing Escape opens the pause menu:

-   Resume.
-   Restart.
-   Main Menu.

Pausing must freeze all gameplay systems, including:

-   Player and zombie movement.
-   Zombie spawning.
-   Wave timer and countdown.
-   Health regeneration.
-   Other active gameplay processes.

### In-game HUD

The HUD displays:

-   Player health bar.
-   Current wave.
-   Survival timer.
-   Zombies killed.
-   Control-remapping warning and countdown.

## 13. Visual and Audio Direction

-   Pixel-art visual style.
-   Slightly angled top-down camera.
-   2D gameplay with 3D-like depth produced through sprite stacking.
-   Modern human-looking male and female survivor characters.
-   Clear visual distinction between small and big zombies.
-   City visuals become progressively more damaged across the four
    stages.
-   Audio, sound effects, visual effects and final animation details
    will be developed and refined during implementation.

## 14. Development Stages

The game will be built incrementally. Each stage should produce a
visible, testable improvement before development moves forward.

  -----------------------------------------------------------------------
  Stage                   Work                    Expected result
  ----------------------- ----------------------- -----------------------
  1\. City foundation     City map, roads,        Playable city
                          buildings and camera    environment

  2\. Player              Character, movement and Character can move
                          collisions              around the city

  3\. Shooting            Mouse aiming, bullets   Functional shooting
                          and automatic firing    

  4\. Zombies             Zombie types, spawning  Basic survival gameplay
                          and movement            

  5\. Combat              Health, damage,         Complete combat loop
                          knockback, regeneration 
                          and pickups             

  6\. Random controls     Timed remapping and     Core control challenge
                          warning countdown       

  7\. Waves               Timers and difficulty   Endless survival
                          scaling                 progression

  8\. Visual progression  City deterioration and  Evolving game world
                          survivor                
                          transformations         

  9\. Game interface      Main menu, HUD, pause,  Complete game
                          game over and scoring   experience

  10\. Polish and release Effects, audio,         Release-ready browser
                          optimization, testing   game
                          and CrazyGames          
                          integration             
  -----------------------------------------------------------------------

## 15. Implementation Notes

-   The game is browser-based and will be developed using HTML, CSS and
    JavaScript.
-   The implementation should be organized into maintainable
    modules/files rather than placing the entire game in one large
    script.
-   Each development stage must be tested before moving to the next.
-   Exact spawn rates, movement speeds, map dimensions, score values and
    difficulty scaling will be tuned through gameplay testing.
-   Performance and browser compatibility must be considered throughout
    development, with CrazyGames integration and release requirements
    checked before submission.

------------------------------------------------------------------------

## Current Scope

The initial release focuses on the core endless-survival experience: one
city map, two zombie types, two selectable survivor characters,
randomized movement controls, automatic aiming-line shooting, health
management, endless waves and four visual progression stages.

Features not defined in this document should not be added to the initial
scope without a deliberate design decision.
