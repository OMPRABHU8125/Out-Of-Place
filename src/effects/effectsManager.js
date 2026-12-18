(function (global) {
  'use strict';

  const Game = (global.TangledGame = global.TangledGame || {});

  /**
   * Manages lightweight pixel-art combat particles (muzzle flash, hit sparks,
   * zombie death bursts) and damage vignette feedback with a strict particle cap.
   */
  function createEffectsManager(config) {
    const maxParticles = (config.EFFECTS && config.EFFECTS.MAX_PARTICLES) || 120;
    const particles = [];
    let muzzleFlash = null;
    let damageVignetteTimer = 0;
    let damageVignetteDuration = 0.28;

    function pushParticle(x, y, vx, vy, size, color, life) {
      if (particles.length >= maxParticles) {
        particles.shift();
      }
      particles.push({ x, y, vx, vy, size, color, life, maxLife: life });
    }

    function spawnMuzzleFlash(x, y, angle) {
      muzzleFlash = {
        x,
        y,
        angle,
        life: 0.055,
        maxLife: 0.055,
      };
    }

    function spawnHitSparks(x, y, color) {
      const col = color || '#ffe066';
      for (let i = 0; i < 4; i++) {
        const ang = Math.random() * Math.PI * 2;
        const spd = 45 + Math.random() * 75;
        pushParticle(x, y, Math.cos(ang) * spd, Math.sin(ang) * spd, 2, col, 0.18 + Math.random() * 0.1);
      }
    }

    function spawnDeathBurst(zombie) {
      if (!zombie) return;
      const cx = zombie.x + zombie.w / 2;
      const cy = zombie.y + zombie.h / 2;
      const count = zombie.type === 'big' ? 12 : 8;
      const primary = zombie.type === 'big' ? '#6c8562' : '#83a86d';
      const accent = '#8f2e2e';

      for (let i = 0; i < count; i++) {
        const ang = (i / count) * Math.PI * 2 + (Math.random() - 0.5) * 0.5;
        const spd = 35 + Math.random() * 90;
        const size = i % 3 === 0 ? 4 : 3;
        const col = i % 2 === 0 ? primary : accent;
        pushParticle(cx, cy, Math.cos(ang) * spd, Math.sin(ang) * spd, size, col, 0.32 + Math.random() * 0.18);
      }
    }

    function triggerDamageVignette() {
      damageVignetteTimer = damageVignetteDuration;
    }

    function update(dt) {
      if (dt <= 0) return;

      if (muzzleFlash) {
        muzzleFlash.life -= dt;
        if (muzzleFlash.life <= 0) {
          muzzleFlash = null;
        }
      }

      if (damageVignetteTimer > 0) {
        damageVignetteTimer = Math.max(0, damageVignetteTimer - dt);
      }

      let writeIdx = 0;
      for (let i = 0; i < particles.length; i++) {
        const p = particles[i];
        p.life -= dt;
        if (p.life <= 0) continue;

        p.x += p.vx * dt;
        p.y += p.vy * dt;
        p.vx *= 0.92;
        p.vy *= 0.92;
        particles[writeIdx++] = p;
      }
      particles.length = writeIdx;
    }

    function reset() {
      particles.length = 0;
      muzzleFlash = null;
      damageVignetteTimer = 0;
    }

    return {
      spawnMuzzleFlash,
      spawnHitSparks,
      spawnDeathBurst,
      triggerDamageVignette,
      update,
      reset,
      getState: function () {
        return {
          particles,
          muzzleFlash,
          damageVignetteAlpha:
            damageVignetteTimer > 0 ? (damageVignetteTimer / damageVignetteDuration) * 0.36 : 0,
        };
      },
    };
  }

  Game.EffectsManager = {
    create: createEffectsManager,
  };
})(window);
