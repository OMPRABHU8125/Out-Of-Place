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

  /**
   * Liang-Barsky / slab test for segment (x1,y1)->(x2,y2) vs AABB rect.
   * Returns { t, x, y } at first intersection in [0, 1], or null if no hit.
   */
  function segmentIntersectsRect(x1, y1, x2, y2, rect) {
    const dx = x2 - x1;
    const dy = y2 - y1;
    let tMin = 0;
    let tMax = 1;

    if (Math.abs(dx) < 1e-8) {
      if (x1 < rect.x || x1 > rect.x + rect.w) return null;
    } else {
      const invDx = 1 / dx;
      let t1 = (rect.x - x1) * invDx;
      let t2 = (rect.x + rect.w - x1) * invDx;
      if (t1 > t2) {
        const tmp = t1;
        t1 = t2;
        t2 = tmp;
      }
      tMin = Math.max(tMin, t1);
      tMax = Math.min(tMax, t2);
      if (tMin > tMax) return null;
    }

    if (Math.abs(dy) < 1e-8) {
      if (y1 < rect.y || y1 > rect.y + rect.h) return null;
    } else {
      const invDy = 1 / dy;
      let t1 = (rect.y - y1) * invDy;
      let t2 = (rect.y + rect.h - y1) * invDy;
      if (t1 > t2) {
        const tmp = t1;
        t1 = t2;
        t2 = tmp;
      }
      tMin = Math.max(tMin, t1);
      tMax = Math.min(tMax, t2);
      if (tMin > tMax) return null;
    }

    return {
      t: tMin,
      x: x1 + dx * tMin,
      y: y1 + dy * tMin,
    };
  }

  Game.Collision = {
    rectsOverlap,
    moveWithCollision,
    segmentIntersectsRect,
  };
})(window);
