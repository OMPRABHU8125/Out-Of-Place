(function (global) {
  'use strict';

  const Game = (global.TangledGame = global.TangledGame || {});

  /**
   * Random Ability System (replaces randomized controls):
   * Every 4 seconds, activates either:
   *  - Ability A (50%): Random Dash with pixel-art afterimages, stopping on obstacle/zombie contact
   *  - Ability B (50%): Random Teleportation (0.65s blink, interruptible on zombie hit)
   */
  function createRandomAbilitySystem(config, layout, solidObstacles) {
    const cfg = config.ABILITIES;
    const Collision = Game.Collision;
    const pb = layout.playableBounds;

    let timer = cfg.INTERVAL;
    let paused = false;

    // Active ability state: null | 'dash' | 'teleport'
    let activeAbility = null;

    // Dash state
    let dashDirX = 0;
    let dashDirY = 0;
    let dashTimer = 0;
    let trailSpawnTimer = 0;
    const afterimages = [];

    // Teleport state
    let teleportTimer = 0;
    let teleportStartHealth = 0;
    const blinkRings = [];

    function addBlinkRing(x, y, color) {
      blinkRings.push({
        x,
        y,
        color: color || '#7ce8ff',
        life: 0.36,
        maxLife: 0.36,
      });
    }

    function updateAfterimagesAndRings(dt) {
      let writeTrail = 0;
      for (let i = 0; i < afterimages.length; i++) {
        const img = afterimages[i];
        img.life -= dt;
        if (img.life <= 0) continue;
        afterimages[writeTrail++] = img;
      }
      afterimages.length = writeTrail;

      let writeRing = 0;
      for (let i = 0; i < blinkRings.length; i++) {
        const r = blinkRings[i];
        r.life -= dt;
        if (r.life <= 0) continue;
        blinkRings[writeRing++] = r;
      }
      blinkRings.length = writeRing;
    }

    function touchesAnyZombie(rect, zombies) {
      if (!zombies) return false;
      for (let i = 0; i < zombies.length; i++) {
        const z = zombies[i];
        if (z.active && Collision.rectsOverlap(rect, z)) {
          return true;
        }
      }
      return false;
    }

    function touchesAnyObstacle(rect) {
      for (let i = 0; i < solidObstacles.length; i++) {
        if (Collision.rectsOverlap(rect, solidObstacles[i])) {
          return true;
        }
      }
      return false;
    }

    function isOutsideBounds(rect) {
      return (
        rect.x < pb.x ||
        rect.y < pb.y ||
        rect.x + rect.w > pb.x + pb.w ||
        rect.y + rect.h > pb.y + pb.h
      );
    }

    function startDash(player) {
      const angle = Math.random() * Math.PI * 2;
      dashDirX = Math.cos(angle);
      dashDirY = Math.sin(angle);
      dashTimer = cfg.DASH_DURATION;
      trailSpawnTimer = 0;
      activeAbility = 'dash';

      if (Math.abs(dashDirX) > Math.abs(dashDirY)) {
        player.facing = dashDirX < 0 ? 'left' : 'right';
      } else {
        player.facing = dashDirY < 0 ? 'up' : 'down';
      }
    }

    function updateDash(dt, player, zombies) {
      const stepDist = cfg.DASH_SPEED * dt;
      const maxSubstep = 6;
      const steps = Math.max(1, Math.ceil(stepDist / maxSubstep));
      const dx = (dashDirX * stepDist) / steps;
      const dy = (dashDirY * stepDist) / steps;

      trailSpawnTimer -= dt;
      if (trailSpawnTimer <= 0) {
        afterimages.push({
          x: player.x,
          y: player.y,
          w: player.w,
          h: player.h,
          gender: player.gender,
          facing: player.facing,
          animFrame: player.animFrame,
          visualStage: player.visualStage || 1,
          life: 0.24,
          maxLife: 0.24,
        });
        trailSpawnTimer = 0.032;
      }

      let blocked = false;
      for (let s = 0; s < steps; s++) {
        const testRect = {
          x: player.x + dx,
          y: player.y + dy,
          w: player.w,
          h: player.h,
        };

        if (isOutsideBounds(testRect) || touchesAnyObstacle(testRect) || touchesAnyZombie(testRect, zombies)) {
          // Move cleanly up to solid obstacles if possible, then stop dash immediately
          Collision.moveWithCollision(player, dx, dy, solidObstacles, pb);
          if (touchesAnyZombie(player, zombies)) {
            player.x -= dx;
            player.y -= dy;
          }
          blocked = true;
          break;
        }

        player.x = testRect.x;
        player.y = testRect.y;
      }

      dashTimer -= dt;
      if (blocked || dashTimer <= 0) {
        activeAbility = null;
        dashTimer = 0;
      }
    }

    function startTeleport(player) {
      activeAbility = 'teleport';
      teleportTimer = cfg.TELEPORT_BLINK_DURATION;
      teleportStartHealth = player.health;
      player.isBlinking = true;
      const c = player.getCenter();
      addBlinkRing(c.x, c.y, '#7ce8ff');
    }

    function findTeleportDestination(player, zombies) {
      const pCenter = player.getCenter();
      const roads = layout.roads || [];
      const safeRadius = cfg.TELEPORT_ZOMBIE_SAFE_RADIUS;
      let bestCandidate = null;
      let bestScore = -Infinity;

      for (let attempt = 0; attempt < 36; attempt++) {
        if (roads.length === 0) break;
        const road = roads[Math.floor(Math.random() * roads.length)];
        const rx = road.x + 12 + Math.random() * Math.max(1, road.w - player.w - 24);
        const ry = road.y + 12 + Math.max(0, Math.random() * Math.max(1, road.h - player.h - 24));
        const cand = { x: Math.round(rx), y: Math.round(ry), w: player.w, h: player.h };

        if (isOutsideBounds(cand) || touchesAnyObstacle(cand)) continue;

        const cx = cand.x + cand.w / 2;
        const cy = cand.y + cand.h / 2;
        const distFromPlayer = Math.hypot(cx - pCenter.x, cy - pCenter.y);
        if (distFromPlayer < cfg.TELEPORT_MIN_DIST || distFromPlayer > cfg.TELEPORT_MAX_DIST) {
          continue;
        }

        let tooCloseToZombie = false;
        let nearbyZombieScore = 0;

        if (zombies) {
          for (let zIdx = 0; zIdx < zombies.length; zIdx++) {
            const z = zombies[zIdx];
            if (!z.active) continue;
            const zx = z.x + z.w / 2;
            const zy = z.y + z.h / 2;
            const zDist = Math.hypot(cx - zx, cy - zy);
            if (zDist < safeRadius + z.w * 0.5) {
              tooCloseToZombie = true;
              break;
            }
            if (zDist <= 220) {
              nearbyZombieScore += 1;
            }
          }
        }

        if (tooCloseToZombie) continue;

        const score = nearbyZombieScore * 2 + Math.random() * 1.5;
        if (score > bestScore) {
          bestScore = score;
          bestCandidate = cand;
        }
      }

      return bestCandidate;
    }

    function updateTeleport(dt, player, zombies) {
      // Interrupt teleportation immediately if a zombie hits the player during blink
      if (player.health < teleportStartHealth) {
        player.isBlinking = false;
        activeAbility = null;
        teleportTimer = 0;
        const c = player.getCenter();
        addBlinkRing(c.x, c.y, '#ff6b6b');
        return 'interrupted';
      }

      teleportTimer -= dt;
      if (teleportTimer <= 0) {
        const dest = findTeleportDestination(player, zombies);
        const oldC = player.getCenter();
        addBlinkRing(oldC.x, oldC.y, '#7ce8ff');

        if (dest) {
          player.x = dest.x;
          player.y = dest.y;
          const newC = player.getCenter();
          addBlinkRing(newC.x, newC.y, '#9bf6ff');
        }

        player.isBlinking = false;
        activeAbility = null;
        teleportTimer = 0;
        return 'teleported';
      }

      return 'blinking';
    }

    function update(dt, player, zombies) {
      updateAfterimagesAndRings(dt);

      if (paused || dt <= 0 || !player || player.health <= 0) {
        return { activated: null, activeAbility, event: null };
      }

      let activated = null;
      let event = null;

      if (activeAbility === 'dash') {
        updateDash(dt, player, zombies);
      } else if (activeAbility === 'teleport') {
        event = updateTeleport(dt, player, zombies);
      }

      timer -= dt;
      if (timer <= 0 && !activeAbility) {
        timer = cfg.INTERVAL;
        if (Math.random() < 0.5) {
          startDash(player);
          activated = 'dash';
        } else {
          startTeleport(player);
          activated = 'teleport';
        }
      }

      return {
        activated,
        activeAbility,
        event,
        timeRemaining: Math.max(0, timer),
      };
    }

    function reset(player) {
      timer = cfg.INTERVAL;
      paused = false;
      activeAbility = null;
      dashTimer = 0;
      teleportTimer = 0;
      afterimages.length = 0;
      blinkRings.length = 0;
      if (player) {
        player.isBlinking = false;
      }
    }

    function setPaused(value) {
      paused = Boolean(value);
    }

    return {
      update,
      reset,
      setPaused,
      isDashing: function () {
        return activeAbility === 'dash';
      },
      isTeleporting: function () {
        return activeAbility === 'teleport';
      },
      getState: function () {
        return {
          activeAbility,
          afterimages,
          blinkRings,
          timeRemaining: Math.max(0, timer),
        };
      },
    };
  }

  Game.RandomAbilitySystem = {
    create: createRandomAbilitySystem,
  };
})(window);
