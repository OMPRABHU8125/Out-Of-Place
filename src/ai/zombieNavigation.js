(function (global) {
  'use strict';

  const Game = (global.TangledGame = global.TangledGame || {});

  /**
   * Practical grid-based BFS flow field for zombie navigation around
   * city buildings, vehicles, and perimeter barricades.
   */
  function createZombieNavigation(playableBounds, solidObstacles, cellSize) {
    const size = cellSize || 32;
    const originX = playableBounds.x;
    const originY = playableBounds.y;
    const cols = Math.ceil(playableBounds.w / size);
    const rows = Math.ceil(playableBounds.h / size);
    const total = cols * rows;

    const blocked = new Uint8Array(total);
    const distField = new Int32Array(total);
    const bfsQueue = new Int32Array(total);

    let lastTargetCol = -1;
    let lastTargetRow = -1;

    function idx(c, r) {
      return r * cols + c;
    }

    function inBounds(c, r) {
      return c >= 0 && c < cols && r >= 0 && r < rows;
    }

    function cellCenter(c, r) {
      return {
        x: originX + (c + 0.5) * size,
        y: originY + (r + 0.5) * size,
      };
    }

    function worldToCell(wx, wy) {
      const c = Math.max(0, Math.min(cols - 1, Math.floor((wx - originX) / size)));
      const r = Math.max(0, Math.min(rows - 1, Math.floor((wy - originY) / size)));
      return { c, r };
    }

    // Precompute blocked cells against solid obstacles
    const pad = 2;
    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        const cellRect = {
          x: originX + c * size + pad,
          y: originY + r * size + pad,
          w: size - pad * 2,
          h: size - pad * 2,
        };
        for (let i = 0; i < solidObstacles.length; i++) {
          if (Game.Collision.rectsOverlap(cellRect, solidObstacles[i])) {
            blocked[idx(c, r)] = 1;
            break;
          }
        }
      }
    }

    function findNearestWalkable(startC, startR) {
      if (!blocked[idx(startC, startR)]) return { c: startC, r: startR };
      for (let radius = 1; radius <= 4; radius++) {
        for (let dr = -radius; dr <= radius; dr++) {
          for (let dc = -radius; dc <= radius; dc++) {
            const nc = startC + dc;
            const nr = startR + dr;
            if (inBounds(nc, nr) && !blocked[idx(nc, nr)]) {
              return { c: nc, r: nr };
            }
          }
        }
      }
      return { c: startC, r: startR };
    }

    const DIRS = [
      { dc: 1, dr: 0, diag: false },
      { dc: -1, dr: 0, diag: false },
      { dc: 0, dr: 1, diag: false },
      { dc: 0, dr: -1, diag: false },
      { dc: 1, dr: 1, diag: true },
      { dc: 1, dr: -1, diag: true },
      { dc: -1, dr: 1, diag: true },
      { dc: -1, dr: -1, diag: true },
    ];

    function updateTarget(targetX, targetY) {
      const raw = worldToCell(targetX, targetY);
      const start = findNearestWalkable(raw.c, raw.r);

      if (start.c === lastTargetCol && start.r === lastTargetRow) {
        return;
      }

      lastTargetCol = start.c;
      lastTargetRow = start.r;
      distField.fill(-1);

      let head = 0;
      let tail = 0;
      const startIndex = idx(start.c, start.r);
      distField[startIndex] = 0;
      bfsQueue[tail++] = startIndex;

      while (head < tail) {
        const current = bfsQueue[head++];
        const c = current % cols;
        const r = Math.floor(current / cols);
        const nextDist = distField[current] + 1;

        for (let i = 0; i < DIRS.length; i++) {
          const d = DIRS[i];
          const nc = c + d.dc;
          const nr = r + d.dr;
          if (!inBounds(nc, nr)) continue;

          const nIndex = idx(nc, nr);
          if (blocked[nIndex] || distField[nIndex] !== -1) continue;

          // Prevent diagonal corner-cutting around solid obstacles
          if (d.diag) {
            if (blocked[idx(c + d.dc, r)] || blocked[idx(c, r + d.dr)]) {
              continue;
            }
          }

          distField[nIndex] = nextDist;
          bfsQueue[tail++] = nIndex;
        }
      }
    }

    function hasClearLineOfSight(x1, y1, x2, y2, halfWidth) {
      const dx = x2 - x1;
      const dy = y2 - y1;
      const len = Math.hypot(dx, dy);
      if (len < 1e-4) return true;

      const nx = (-dy / len) * halfWidth;
      const ny = (dx / len) * halfWidth;

      for (let i = 0; i < solidObstacles.length; i++) {
        const obs = solidObstacles[i];
        if (
          Game.Collision.segmentIntersectsRect(x1 + nx, y1 + ny, x2 + nx, y2 + ny, obs) ||
          Game.Collision.segmentIntersectsRect(x1 - nx, y1 - ny, x2 - nx, y2 - ny, obs)
        ) {
          return false;
        }
      }
      return true;
    }

    function getMoveDirection(cx, cy, targetX, targetY, entityHalfWidth) {
      const dx = targetX - cx;
      const dy = targetY - cy;
      const dist = Math.hypot(dx, dy);
      if (dist < 1e-4) return { x: 0, y: 0 };

      if (hasClearLineOfSight(cx, cy, targetX, targetY, entityHalfWidth || 8)) {
        return { x: dx / dist, y: dy / dist };
      }

      const rawCell = worldToCell(cx, cy);
      const cell = findNearestWalkable(rawCell.c, rawCell.r);
      const curDist = distField[idx(cell.c, cell.r)];

      let bestC = cell.c;
      let bestR = cell.r;
      let bestDist = curDist === -1 ? Infinity : curDist;

      for (let i = 0; i < DIRS.length; i++) {
        const d = DIRS[i];
        const nc = cell.c + d.dc;
        const nr = cell.r + d.dr;
        if (!inBounds(nc, nr)) continue;

        const nIndex = idx(nc, nr);
        if (blocked[nIndex] || distField[nIndex] === -1) continue;

        if (d.diag) {
          if (blocked[idx(cell.c + d.dc, cell.r)] || blocked[idx(cell.c, cell.r + d.dr)]) {
            continue;
          }
        }

        if (distField[nIndex] < bestDist) {
          bestDist = distField[nIndex];
          bestC = nc;
          bestR = nr;
        }
      }

      if (bestC === cell.c && bestR === cell.r) {
        return { x: dx / dist, y: dy / dist };
      }

      const nextPos = cellCenter(bestC, bestR);
      const ndx = nextPos.x - cx;
      const ndy = nextPos.y - cy;
      const nLen = Math.hypot(ndx, ndy);
      return nLen > 1e-4 ? { x: ndx / nLen, y: ndy / nLen } : { x: 0, y: 0 };
    }

    function reset() {
      lastTargetCol = -1;
      lastTargetRow = -1;
    }

    return {
      updateTarget,
      getMoveDirection,
      reset,
    };
  }

  Game.ZombieNavigation = {
    create: createZombieNavigation,
  };
})(window);
