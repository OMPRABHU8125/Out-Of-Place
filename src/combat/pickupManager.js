(function (global) {
  'use strict';

  const Game = (global.TangledGame = global.TangledGame || {});

  /**
   * Manages health pickups dropped exclusively by small zombies (50% chance),
   * collection healing (+25 HP capped at 100), and drop/collect visual feedback.
   */
  function createPickupManager(config) {
    const cfg = config.PICKUPS;
    const smallDropChance = config.ZOMBIES.TYPES.small.pickupDropChance;
    const Collision = Game.Collision;

    let pickups = [];
    let effects = [];
    let nextId = 1;

    function addEffect(kind, x, y, text, color, maxLife) {
      effects.push({
        kind,
        x,
        y,
        text: text || '',
        color: color || '#4cd97b',
        life: maxLife,
        maxLife,
      });
    }

    function tryDropFromZombie(zombie) {
      if (!zombie || zombie.type !== 'small') return null;
      if (Math.random() >= smallDropChance) return null;

      const size = cfg.SIZE;
      const cx = zombie.x + zombie.w / 2;
      const cy = zombie.y + zombie.h / 2;

      const pickup = {
        id: `pickup-${nextId++}`,
        kind: 'health',
        x: Math.round(cx - size / 2),
        y: Math.round(cy - size / 2),
        w: size,
        h: size,
        restoreAmount: cfg.HEALTH_RESTORE,
        pulseTime: 0,
        active: true,
      };

      pickups.push(pickup);
      addEffect('ring', cx, cy, '', '#52e088', 0.4);
      return pickup;
    }

    function update(dt, player) {
      for (let i = 0; i < pickups.length; i++) {
        const p = pickups[i];
        if (!p.active) continue;

        p.pulseTime += dt;

        if (player && player.health > 0 && Collision.rectsOverlap(player, p)) {
          const restored = player.heal(p.restoreAmount);
          p.active = false;
          const cx = p.x + p.w / 2;
          const cy = p.y + p.h / 2;
          addEffect('ring', cx, cy, '', '#8effb3', 0.35);
          addEffect('text', cx, cy - 8, restored > 0 ? `+${restored} HP` : 'MAX HP', '#8effb3', 0.75);
        }
      }

      for (let i = 0; i < effects.length; i++) {
        effects[i].life -= dt;
      }

      pickups = pickups.filter((p) => p.active);
      effects = effects.filter((e) => e.life > 0);
    }

    function reset() {
      pickups = [];
      effects = [];
    }

    return {
      tryDropFromZombie,
      update,
      reset,
      getPickups: function () {
        return pickups;
      },
      getEffects: function () {
        return effects;
      },
    };
  }

  Game.PickupManager = {
    create: createPickupManager,
  };
})(window);
