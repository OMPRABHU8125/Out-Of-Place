(function (global) {
  'use strict';

  const Game = (global.TangledGame = global.TangledGame || {});

  /**
   * Modular aiming, automatic firing, cooldown, and projectile system.
   * Targets are expected to be AABB objects: { x, y, w, h, active? }.
   */
  function createWeaponSystem(config) {
    const cfg = config.WEAPON;
    const Collision = Game.Collision;

    let cooldownTimer = 0;
    let projectiles = [];
    const aimLine = {
      x1: 0,
      y1: 0,
      x2: 0,
      y2: 0,
      hasTarget: false,
      hitPoint: null,
    };

    function findFirstTargetHit(x1, y1, x2, y2, targets) {
      if (!targets || targets.length === 0) return null;

      let bestHit = null;
      let bestTarget = null;

      for (let i = 0; i < targets.length; i++) {
        const target = targets[i];
        if (!target || target.active === false) continue;

        const hit = Collision.segmentIntersectsRect(x1, y1, x2, y2, target);
        if (hit && (!bestHit || hit.t < bestHit.t)) {
          bestHit = hit;
          bestTarget = target;
        }
      }

      return bestHit ? { target: bestTarget, hit: bestHit } : null;
    }

    function hitsAnyObstacle(x1, y1, x2, y2, obstacles) {
      if (!obstacles || obstacles.length === 0) return false;
      for (let i = 0; i < obstacles.length; i++) {
        if (Collision.segmentIntersectsRect(x1, y1, x2, y2, obstacles[i])) {
          return true;
        }
      }
      return false;
    }

    function isOutsideBounds(x, y, bounds) {
      if (!bounds) return false;
      return (
        x < bounds.x ||
        y < bounds.y ||
        x > bounds.x + bounds.w ||
        y > bounds.y + bounds.h
      );
    }

    function spawnProjectile(x, y, angle) {
      const cos = Math.cos(angle);
      const sin = Math.sin(angle);
      projectiles.push({
        x,
        y,
        prevX: x,
        prevY: y,
        vx: cos * cfg.PROJECTILE_SPEED,
        vy: sin * cfg.PROJECTILE_SPEED,
        angle,
        radius: cfg.PROJECTILE_RADIUS,
        distanceTraveled: 0,
        maxDistance: cfg.RANGE + 16,
        active: true,
      });
    }

    function updateAimLine(player, targets) {
      const muzzle = player.getMuzzlePosition();
      const cos = Math.cos(player.aimAngle);
      const sin = Math.sin(player.aimAngle);
      const endX = muzzle.x + cos * cfg.RANGE;
      const endY = muzzle.y + sin * cfg.RANGE;

      const closest = findFirstTargetHit(muzzle.x, muzzle.y, endX, endY, targets);

      aimLine.x1 = muzzle.x;
      aimLine.y1 = muzzle.y;
      aimLine.x2 = endX;
      aimLine.y2 = endY;
      aimLine.hasTarget = Boolean(closest);
      aimLine.hitPoint = closest ? { x: closest.hit.x, y: closest.hit.y } : null;
    }

    function updateProjectiles(dt, targets, solidObstacles, playableBounds, onTargetHit, onObstacleHit) {
      if (dt <= 0) return;

      for (let i = 0; i < projectiles.length; i++) {
        const p = projectiles[i];
        if (!p.active) continue;

        const nextX = p.x + p.vx * dt;
        const nextY = p.y + p.vy * dt;

        // Swept segment check: stop at the very first valid target hit
        const targetHit = findFirstTargetHit(p.x, p.y, nextX, nextY, targets);
        if (targetHit) {
          p.prevX = p.x;
          p.prevY = p.y;
          p.x = targetHit.hit.x;
          p.y = targetHit.hit.y;
          p.active = false;
          if (typeof onTargetHit === 'function') {
            onTargetHit(targetHit.target, p, targetHit.hit);
          }
          continue;
        }

        if (
          hitsAnyObstacle(p.x, p.y, nextX, nextY, solidObstacles) ||
          isOutsideBounds(nextX, nextY, playableBounds)
        ) {
          p.active = false;
          if (typeof onObstacleHit === 'function') {
            onObstacleHit(p);
          }
          continue;
        }

        const stepDist = Math.hypot(nextX - p.x, nextY - p.y);
        p.prevX = p.x;
        p.prevY = p.y;
        p.x = nextX;
        p.y = nextY;
        p.distanceTraveled += stepDist;

        if (p.distanceTraveled >= p.maxDistance) {
          p.active = false;
        }
      }

      let writeIdx = 0;
      for (let i = 0; i < projectiles.length; i++) {
        if (projectiles[i].active) {
          projectiles[writeIdx++] = projectiles[i];
        }
      }
      projectiles.length = writeIdx;
    }

    function update(dt, player, targets, solidObstacles, playableBounds, onTargetHit, hooks) {
      if (cooldownTimer > 0) {
        cooldownTimer = Math.max(0, cooldownTimer - dt);
      }

      updateAimLine(player, targets);

      if (aimLine.hasTarget && cooldownTimer <= 0) {
        spawnProjectile(aimLine.x1, aimLine.y1, player.aimAngle);
        cooldownTimer = cfg.COOLDOWN;
        if (hooks && typeof hooks.onShot === 'function') {
          hooks.onShot(aimLine.x1, aimLine.y1, player.aimAngle);
        }
      }

      updateProjectiles(
        dt,
        targets,
        solidObstacles,
        playableBounds,
        onTargetHit,
        hooks && hooks.onObstacleHit
      );
    }

    function reset() {
      cooldownTimer = 0;
      projectiles = [];
      aimLine.x1 = 0;
      aimLine.y1 = 0;
      aimLine.x2 = 0;
      aimLine.y2 = 0;
      aimLine.hasTarget = false;
      aimLine.hitPoint = null;
    }

    return {
      update,
      reset,
      getAimLine: function () {
        return aimLine;
      },
      getProjectiles: function () {
        return projectiles;
      },
      getCooldownRemaining: function () {
        return cooldownTimer;
      },
    };
  }

  Game.WeaponSystem = {
    create: createWeaponSystem,
  };
})(window);
