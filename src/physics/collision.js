(function (global) {
  'use strict';

  const Game = (global.TangledGame = global.TangledGame || {});

  function rectsOverlap(a, b) {
    return (
      a.x < b.x + b.w &&
      a.x + a.w > b.x &&
      a.y < b.y + b.h &&
      a.y + a.h > b.y
    );
  }

  function clampToBounds(rect, bounds) {
    if (rect.x < bounds.x) rect.x = bounds.x;
    if (rect.y < bounds.y) rect.y = bounds.y;
    if (rect.x + rect.w > bounds.x + bounds.w) {
      rect.x = bounds.x + bounds.w - rect.w;
    }
    if (rect.y + rect.h > bounds.y + bounds.h) {
      rect.y = bounds.y + bounds.h - rect.h;
    }
  }

  /**
   * Moves an entity rectangle by (dx, dy) with axis-separated AABB collision
   * resolution against solid map obstacles and playable world bounds.
   */
  function moveWithCollision(entity, dx, dy, obstacles, bounds) {
    // Resolve X axis
    if (dx !== 0) {
      entity.x += dx;
      clampToBounds(entity, bounds);

      for (let i = 0; i < obstacles.length; i++) {
        const obs = obstacles[i];
        if (!rectsOverlap(entity, obs)) continue;

        if (dx > 0) {
          entity.x = obs.x - entity.w;
        } else {
          entity.x = obs.x + obs.w;
        }
      }
    }

    // Resolve Y axis
    if (dy !== 0) {
      entity.y += dy;
      clampToBounds(entity, bounds);

      for (let i = 0; i < obstacles.length; i++) {
        const obs = obstacles[i];
        if (!rectsOverlap(entity, obs)) continue;

        if (dy > 0) {
          entity.y = obs.y - entity.h;
        } else {
          entity.y = obs.y + obs.h;
        }
      }
    }
  }

  Game.Collision = {
    rectsOverlap,
    moveWithCollision,
  };
})(window);
