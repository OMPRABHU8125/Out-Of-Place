(function (global) {
  'use strict';

  const Game = (global.TangledGame = global.TangledGame || {});

  function createZombieManager(config, layout, solidObstacles, callbacks) {
    const cfg = config.ZOMBIES;
    const Collision = Game.Collision;
    const pb = layout.playableBounds;
    const navigation = Game.ZombieNavigation.create(pb, solidObstacles, cfg.NAV_CELL_SIZE);

    let zombies = [];
    let nextId = 1;
    let spawnTimer = 0;
    let killCount = 0;
    let onZombieKilled = callbacks && typeof callbacks.onZombieKilled === 'function'
      ? callbacks.onZombieKilled
      : null;

    // Build candidate spawn anchors at map edges and behind buildings / block alleys
    const spawnAnchors = buildSpawnAnchors(layout, pb);

    function buildSpawnAnchors(cityLayout, bounds) {
      const anchors = [];

      // Map-edge road entrances (top, bottom, left, right)
      for (const vr of cityLayout.verticalRoads) {
        const cx = vr.x + vr.w / 2;
        anchors.push({ x: cx, y: bounds.y + 24 });
        anchors.push({ x: cx, y: bounds.y + bounds.h - 24 });
      }
      for (const hr of cityLayout.horizontalRoads) {
        const cy = hr.y + hr.h / 2;
        anchors.push({ x: bounds.x + 24, y: cy });
        anchors.push({ x: bounds.x + bounds.w - 24, y: cy });
      }

      // Behind buildings / block alley entrances (sidewalk corridors around each block)
      for (const b of cityLayout.blocks) {
        anchors.push({ x: b.x + b.w * 0.25, y: b.y - 16 });
        anchors.push({ x: b.x + b.w * 0.75, y: b.y - 16 });
        anchors.push({ x: b.x + b.w * 0.25, y: b.y + b.h + 16 });
        anchors.push({ x: b.x + b.w * 0.75, y: b.y + b.h + 16 });
        anchors.push({ x: b.x - 16, y: b.y + b.h * 0.5 });
        anchors.push({ x: b.x + b.w + 16, y: b.y + b.h * 0.5 });
      }

      return anchors;
    }

    function pickZombieType(bigChance) {
      if (typeof bigChance === 'number') {
        return Math.random() < bigChance ? 'big' : 'small';
      }
      const smallWeight = cfg.TYPES.small.spawnWeight;
      const bigWeight = cfg.TYPES.big.spawnWeight;
      const roll = Math.random() * (smallWeight + bigWeight);
      return roll < smallWeight ? 'small' : 'big';
    }

    function isValidSpawnRect(rect, playerCenter) {
      if (
        rect.x < pb.x ||
        rect.y < pb.y ||
        rect.x + rect.w > pb.x + pb.w ||
        rect.y + rect.h > pb.y + pb.h
      ) {
        return false;
      }

      const cx = rect.x + rect.w / 2;
      const cy = rect.y + rect.h / 2;
      if (Math.hypot(cx - playerCenter.x, cy - playerCenter.y) < cfg.MIN_SPAWN_DISTANCE_FROM_PLAYER) {
        return false;
      }

      for (let i = 0; i < solidObstacles.length; i++) {
        if (Collision.rectsOverlap(rect, solidObstacles[i])) {
          return false;
        }
      }

      for (let i = 0; i < zombies.length; i++) {
        if (zombies[i].active && Collision.rectsOverlap(rect, zombies[i])) {
          return false;
        }
      }

      return true;
    }

    function trySpawnZombie(playerCenter, difficulty) {
      const maxActive = difficulty ? difficulty.maxActive : cfg.MAX_ACTIVE;
      const speedMult = difficulty ? difficulty.speedMultiplier : 1;
      const bigChance = difficulty ? difficulty.bigZombieChance : undefined;

      if (zombies.length >= maxActive || spawnAnchors.length === 0) return false;

      const typeKey = pickZombieType(bigChance);
      const spec = cfg.TYPES[typeKey];

      for (let attempt = 0; attempt < 14; attempt++) {
        const anchor = spawnAnchors[Math.floor(Math.random() * spawnAnchors.length)];
        const jitterX = (Math.random() - 0.5) * 36;
        const jitterY = (Math.random() - 0.5) * 36;
        const rect = {
          x: Math.round(anchor.x - spec.w / 2 + jitterX),
          y: Math.round(anchor.y - spec.h / 2 + jitterY),
          w: spec.w,
          h: spec.h,
        };

        if (!isValidSpawnRect(rect, playerCenter)) continue;

        zombies.push({
          id: `zombie-${nextId++}`,
          type: typeKey,
          x: rect.x,
          y: rect.y,
          w: spec.w,
          h: spec.h,
          baseSpeed: spec.speed,
          speed: spec.speed * speedMult,
          hitsRemaining: spec.maxHits,
          maxHits: spec.maxHits,
          contactDamage: spec.contactDamage,
          animFps: spec.animFps,
          facing: 'down',
          animTime: Math.random() * 0.5,
          animFrame: 0,
          hitFlashTimer: 0,
          active: true,
        });
        return true;
      }

      return false;
    }

    function pushApartPair(a, b, aWeight, bWeight) {
      if (!Collision.rectsOverlap(a, b)) return;

      const overlapX = Math.min(a.x + a.w, b.x + b.w) - Math.max(a.x, b.x);
      const overlapY = Math.min(a.y + a.h, b.y + b.h) - Math.max(a.y, b.y);
      if (overlapX <= 0 || overlapY <= 0) return;

      const aCx = a.x + a.w / 2;
      const aCy = a.y + a.h / 2;
      const bCx = b.x + b.w / 2;
      const bCy = b.y + b.h / 2;

      if (overlapX < overlapY) {
        const sign = aCx <= bCx ? -1 : 1;
        Collision.moveWithCollision(a, sign * overlapX * aWeight, 0, solidObstacles, pb);
        Collision.moveWithCollision(b, -sign * overlapX * bWeight, 0, solidObstacles, pb);
      } else {
        const sign = aCy <= bCy ? -1 : 1;
        Collision.moveWithCollision(a, 0, sign * overlapY * aWeight, solidObstacles, pb);
        Collision.moveWithCollision(b, 0, -sign * overlapY * bWeight, solidObstacles, pb);
      }
    }

    function applyPlayerContactDamage(player) {
      if (!player || player.health <= 0 || player.contactCooldownTimer > 0) return;

      const contactMargin = 2;
      const contactBox = {
        x: player.x - contactMargin,
        y: player.y - contactMargin,
        w: player.w + contactMargin * 2,
        h: player.h + contactMargin * 2,
      };

      const pCx = player.x + player.w / 2;
      const pCy = player.y + player.h / 2;
      let highestDamage = 0;
      let pushX = 0;
      let pushY = 0;

      for (let i = 0; i < zombies.length; i++) {
        const z = zombies[i];
        if (!z.active) continue;
        if (!Collision.rectsOverlap(contactBox, z)) continue;

        if (z.contactDamage > highestDamage) {
          highestDamage = z.contactDamage;
        }

        const dx = pCx - (z.x + z.w / 2);
        const dy = pCy - (z.y + z.h / 2);
        const dist = Math.hypot(dx, dy);
        if (dist > 1e-4) {
          pushX += dx / dist;
          pushY += dy / dist;
        }
      }

      if (highestDamage > 0) {
        if (Math.hypot(pushX, pushY) < 1e-4) {
          pushX = 0;
          pushY = 1;
        }
        player.applyDamage(highestDamage, pushX, pushY);
      }
    }

    function resolvePlayerCollision(player) {
      applyPlayerContactDamage(player);
      for (let i = 0; i < zombies.length; i++) {
        const z = zombies[i];
        if (!z.active) continue;
        pushApartPair(player, z, 0.7, 0.3);
      }
    }

    function resolveZombieBlocking(player) {
      for (let pass = 0; pass < 2; pass++) {
        for (let i = 0; i < zombies.length; i++) {
          const a = zombies[i];
          if (!a.active) continue;

          for (let j = i + 1; j < zombies.length; j++) {
            const b = zombies[j];
            if (!b.active) continue;
            pushApartPair(a, b, 0.5, 0.5);
          }

          if (player) {
            pushApartPair(a, player, 0.85, 0.15);
          }
        }
      }
    }

    function computeSeparation(index, z) {
      const zx = z.x + z.w / 2;
      const zy = z.y + z.h / 2;
      const zr = z.w * 0.5;
      let sepX = 0;
      let sepY = 0;

      for (let j = 0; j < zombies.length; j++) {
        if (j === index) continue;
        const other = zombies[j];
        if (!other.active) continue;

        const ox = other.x + other.w / 2;
        const oy = other.y + other.h / 2;
        const minDist = zr + other.w * 0.5 + cfg.SEPARATION_PADDING;
        const dx = zx - ox;
        const dy = zy - oy;
        const dist = Math.hypot(dx, dy);

        if (dist < minDist) {
          if (dist < 0.001) {
            const angle = (index * 2.39996) % (Math.PI * 2);
            sepX += Math.cos(angle);
            sepY += Math.sin(angle);
          } else {
            const weight = (minDist - dist) / minDist;
            sepX += (dx / dist) * weight;
            sepY += (dy / dist) * weight;
          }
        }
      }

      return { x: sepX, y: sepY };
    }

    function updateFacing(z, vx, vy) {
      if (Math.abs(vx) < 1e-3 && Math.abs(vy) < 1e-3) return;
      if (Math.abs(vx) > Math.abs(vy)) {
        z.facing = vx < 0 ? 'left' : 'right';
      } else {
        z.facing = vy < 0 ? 'up' : 'down';
      }
    }

    function moveZombieSafely(z, moveX, moveY) {
      const dist = Math.hypot(moveX, moveY);
      const maxStep = 10;
      const steps = dist > maxStep ? Math.ceil(dist / maxStep) : 1;
      const stepX = moveX / steps;
      const stepY = moveY / steps;

      for (let s = 0; s < steps; s++) {
        Collision.moveWithCollision(z, stepX, stepY, solidObstacles, pb);
      }
    }

    function update(dt, player, waveState) {
      if (!player) return;

      const playerCenter = player.getCenter();
      navigation.updateTarget(playerCenter.x, playerCenter.y);

      const difficulty = waveState && waveState.difficulty ? waveState.difficulty : null;
      const isBreak = Boolean(waveState && waveState.isBreak);
      const speedMult = difficulty ? difficulty.speedMultiplier : 1;
      const spawnInterval = difficulty ? difficulty.spawnInterval : cfg.SPAWN_INTERVAL;

      if (waveState && waveState.waveStarted) {
        spawnTimer = Math.min(spawnTimer, 0.25);
      }

      if (!isBreak) {
        spawnTimer -= dt;
        if (spawnTimer <= 0) {
          trySpawnZombie(playerCenter, difficulty);
          spawnTimer = spawnInterval;
        }
      }

      for (let i = 0; i < zombies.length; i++) {
        const z = zombies[i];
        if (!z.active) continue;

        if (z.hitFlashTimer > 0) {
          z.hitFlashTimer = Math.max(0, z.hitFlashTimer - dt);
        }

        z.speed = z.baseSpeed * speedMult;

        const zCx = z.x + z.w / 2;
        const zCy = z.y + z.h / 2;
        const navDir = navigation.getMoveDirection(zCx, zCy, playerCenter.x, playerCenter.y, z.w * 0.42);
        const sep = computeSeparation(i, z);

        const vx = navDir.x * z.speed + sep.x * cfg.SEPARATION_STRENGTH;
        const vy = navDir.y * z.speed + sep.y * cfg.SEPARATION_STRENGTH;

        const mag = Math.hypot(vx, vy);
        const clampedSpeed = Math.min(mag, z.speed * 1.15);
        const moveX = mag > 1e-4 ? (vx / mag) * clampedSpeed * dt : 0;
        const moveY = mag > 1e-4 ? (vy / mag) * clampedSpeed * dt : 0;

        moveZombieSafely(z, moveX, moveY);
        updateFacing(z, navDir.x, navDir.y);

        z.animTime += dt;
        z.animFrame = Math.floor(z.animTime * z.animFps) % 4;
      }

      applyPlayerContactDamage(player);
      resolveZombieBlocking(player);
      zombies = zombies.filter((z) => z.active);
    }

    function onBulletHit(zombie) {
      if (!zombie || !zombie.active) return;

      zombie.hitsRemaining -= 1;
      zombie.hitFlashTimer = 0.09;

      if (zombie.hitsRemaining <= 0) {
        zombie.active = false;
        killCount += 1;
        if (onZombieKilled) {
          onZombieKilled(zombie);
        }
      }
    }

    function reset(player, initialDifficulty) {
      zombies = [];
      killCount = 0;
      spawnTimer = 0.4;
      navigation.reset();

      if (player) {
        const playerCenter = player.getCenter();
        for (let i = 0; i < cfg.INITIAL_SPAWN_COUNT; i++) {
          trySpawnZombie(playerCenter, initialDifficulty);
        }
      }
    }

    return {
      update,
      reset,
      onBulletHit,
      resolvePlayerCollision,
      setOnZombieKilled: function (cb) {
        onZombieKilled = typeof cb === 'function' ? cb : null;
      },
      getZombies: function () {
        return zombies;
      },
      getKillCount: function () {
        return killCount;
      },
    };
  }

  Game.ZombieManager = {
    create: createZombieManager,
  };
})(window);
