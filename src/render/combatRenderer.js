(function (global) {
  'use strict';

  const Game = (global.TangledGame = global.TangledGame || {});

  function drawAimLine(ctx, aimLine, config) {
    if (!aimLine) return;
    const cfg = config.WEAPON;
    const color = aimLine.hasTarget ? cfg.AIM_LINE_ACTIVE_COLOR : cfg.AIM_LINE_COLOR;

    ctx.save();
    ctx.strokeStyle = color;
    ctx.lineWidth = 1.5;
    ctx.setLineDash([6, 5]);
    ctx.beginPath();
    ctx.moveTo(aimLine.x1, aimLine.y1);
    ctx.lineTo(aimLine.x2, aimLine.y2);
    ctx.stroke();

    // Range-limit indicator at the end of the aiming line
    ctx.setLineDash([]);
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.arc(aimLine.x2, aimLine.y2, 2.5, 0, Math.PI * 2);
    ctx.fill();

    if (aimLine.hitPoint) {
      ctx.beginPath();
      ctx.arc(aimLine.hitPoint.x, aimLine.hitPoint.y, 3, 0, Math.PI * 2);
      ctx.fill();
    }

    ctx.restore();
  }

  function drawProjectiles(ctx, projectiles, config) {
    if (!projectiles || projectiles.length === 0) return;
    const cfg = config.WEAPON;

    ctx.save();
    for (let i = 0; i < projectiles.length; i++) {
      const p = projectiles[i];
      if (!p.active) continue;

      const tailX = p.x - Math.cos(p.angle) * 8;
      const tailY = p.y - Math.sin(p.angle) * 8;

      ctx.strokeStyle = cfg.PROJECTILE_COLOR;
      ctx.lineWidth = cfg.PROJECTILE_RADIUS;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(tailX, tailY);
      ctx.lineTo(p.x, p.y);
      ctx.stroke();

      ctx.fillStyle = cfg.PROJECTILE_CORE_COLOR;
      ctx.beginPath();
      ctx.arc(p.x, p.y, cfg.PROJECTILE_RADIUS * 0.55, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }

  function drawTestTargets(ctx, targets) {
    if (!targets || targets.length === 0) return;

    ctx.save();
    for (let i = 0; i < targets.length; i++) {
      const t = targets[i];
      if (!t || t.active === false) continue;

      ctx.fillStyle = 'rgba(220, 68, 68, 0.75)';
      ctx.fillRect(t.x, t.y, t.w, t.h);
      ctx.strokeStyle = '#ffd166';
      ctx.lineWidth = 1.5;
      ctx.strokeRect(t.x, t.y, t.w, t.h);
    }
    ctx.restore();
  }

  function drawPickups(ctx, pickups) {
    if (!pickups || pickups.length === 0) return;

    ctx.save();
    for (let i = 0; i < pickups.length; i++) {
      const p = pickups[i];
      if (!p.active) continue;

      const bob = Math.sin(p.pulseTime * 5) * 1.5;
      const x = Math.round(p.x);
      const y = Math.round(p.y + bob);
      const w = p.w;
      const h = p.h;

      // Ground shadow
      ctx.fillStyle = 'rgba(8, 11, 16, 0.36)';
      ctx.fillRect(x + 1, Math.round(p.y + h - 2), w - 2, 4);

      // Medkit box
      ctx.fillStyle = '#1f2933';
      ctx.fillRect(x - 1, y - 1, w + 2, h + 2);
      ctx.fillStyle = '#eef4f7';
      ctx.fillRect(x, y, w, h);
      ctx.fillStyle = '#cdd9e0';
      ctx.fillRect(x, y + h - 3, w, 3);

      // Green health cross
      const cx = x + Math.floor(w / 2);
      const cy = y + Math.floor(h / 2);
      ctx.fillStyle = '#2eb866';
      ctx.fillRect(cx - 1, cy - 4, 3, 8);
      ctx.fillRect(cx - 4, cy - 1, 8, 3);
    }
    ctx.restore();
  }

  function drawPickupEffects(ctx, effects) {
    if (!effects || effects.length === 0) return;

    ctx.save();
    for (let i = 0; i < effects.length; i++) {
      const eff = effects[i];
      const progress = 1 - Math.max(0, eff.life / eff.maxLife);
      const alpha = Math.max(0, 1 - progress);

      if (eff.kind === 'ring') {
        ctx.strokeStyle = eff.color;
        ctx.globalAlpha = alpha * 0.85;
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.arc(eff.x, eff.y, 6 + progress * 16, 0, Math.PI * 2);
        ctx.stroke();
      } else if (eff.kind === 'text') {
        ctx.globalAlpha = alpha;
        ctx.font = 'bold 11px monospace';
        ctx.textAlign = 'center';
        ctx.fillStyle = '#0f141a';
        ctx.fillText(eff.text, eff.x + 1, eff.y - progress * 18 + 1);
        ctx.fillStyle = eff.color;
        ctx.fillText(eff.text, eff.x, eff.y - progress * 18);
      }
    }
    ctx.restore();
  }

  function drawGameOverOverlay(ctx, camState) {
    const w = camState.viewportWidth * camState.dpr;
    const h = camState.viewportHeight * camState.dpr;

    ctx.save();
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.fillStyle = 'rgba(10, 14, 20, 0.62)';
    ctx.fillRect(0, 0, w, h);

    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillStyle = '#f25f5c';
    ctx.font = `bold ${Math.round(36 * camState.dpr)}px monospace`;
    ctx.fillText('GAME OVER', w / 2, h / 2);
    ctx.restore();
  }

  function drawWaveBreakBanner(ctx, camState, waveState) {
    if (!waveState || !waveState.isBreak) return;

    const w = camState.viewportWidth * camState.dpr;
    const dpr = camState.dpr;
    const boxW = Math.round(280 * dpr);
    const boxH = Math.round(44 * dpr);
    const boxX = Math.round((w - boxW) / 2);
    const boxY = Math.round(16 * dpr);

    ctx.save();
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.fillStyle = 'rgba(18, 24, 32, 0.86)';
    ctx.fillRect(boxX, boxY, boxW, boxH);
    ctx.strokeStyle = '#e5b94c';
    ctx.lineWidth = 2 * dpr;
    ctx.strokeRect(boxX, boxY, boxW, boxH);

    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillStyle = '#e5b94c';
    ctx.font = `bold ${Math.round(14 * dpr)}px monospace`;
    ctx.fillText(
      `WAVE ${waveState.nextWaveNumber} IN ${waveState.timeRemaining.toFixed(1)}s`,
      w / 2,
      boxY + boxH / 2
    );
    ctx.restore();
  }

  function drawVisualTransition(ctx, camState, visualState) {
    if (!visualState || !visualState.isTransitioning) return;

    const p = visualState.transitionProgress;
    const toStage = visualState.transitionToStage;
    const ax = visualState.anchorX;
    const ay = visualState.anchorY;

    // World-space milestone event near the survivor
    ctx.save();
    if (toStage === 2) {
      // Nearby glass-breaking burst
      const spread = p * 34;
      for (let i = 0; i < 8; i++) {
        const ang = (i / 8) * Math.PI * 2 + 0.3;
        const gx = ax + 22 + Math.cos(ang) * spread;
        const gy = ay - 14 + Math.sin(ang) * spread * 0.6 + p * p * 18;
        ctx.fillStyle = i % 2 === 0 ? '#bfe8f7' : '#7ec2de';
        ctx.fillRect(Math.round(gx), Math.round(gy), 3, 3);
      }
    } else if (toStage === 3) {
      // Nearby falling concrete / stone slab
      const drop = Math.min(1, p * 2.2);
      const slabY = ay - 46 + drop * 42;
      ctx.fillStyle = '#5c6169';
      ctx.fillRect(Math.round(ax + 18), Math.round(slabY), 16, 10);
      ctx.fillStyle = '#8b929c';
      ctx.fillRect(Math.round(ax + 18), Math.round(slabY), 16, 3);
      if (drop >= 1) {
        const dust = (p - 0.45) * 45;
        ctx.fillStyle = 'rgba(160, 155, 148, 0.65)';
        ctx.fillRect(Math.round(ax + 14 - dust * 0.3), Math.round(ay - 2), 6, 4);
        ctx.fillRect(Math.round(ax + 32 + dust * 0.3), Math.round(ay - 2), 6, 4);
      }
    } else if (toStage === 4) {
      // Abandoned clothes bundle & outfit transformation shimmer
      ctx.fillStyle = '#4f593b';
      ctx.fillRect(Math.round(ax + 16), Math.round(ay + 2), 12, 8);
      ctx.fillStyle = '#8c7250';
      ctx.fillRect(Math.round(ax + 18), Math.round(ay + 4), 8, 3);
    }

    // Transformation flash around survivor at midpoint (p ~ 0.45)
    const flash = Math.max(0, 1 - Math.abs(p - 0.45) * 5);
    if (flash > 0) {
      ctx.strokeStyle = `rgba(229, 185, 76, ${flash.toFixed(2)})`;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(ax, ay - 6, 14 + (1 - flash) * 14, 0, Math.PI * 2);
      ctx.stroke();
    }
    ctx.restore();

    // Screen-space cinematic letterbox & milestone banner
    const w = camState.viewportWidth * camState.dpr;
    const h = camState.viewportHeight * camState.dpr;
    const dpr = camState.dpr;
    const barH = Math.round(32 * dpr);

    ctx.save();
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.fillStyle = 'rgba(10, 13, 18, 0.78)';
    ctx.fillRect(0, 0, w, barH);
    ctx.fillRect(0, h - barH, w, barH);

    const bannerW = Math.round(400 * dpr);
    const bannerH = Math.round(42 * dpr);
    const bannerX = Math.round((w - bannerW) / 2);
    const bannerY = Math.round(h - barH - bannerH - 18 * dpr);

    ctx.fillStyle = 'rgba(18, 24, 32, 0.9)';
    ctx.fillRect(bannerX, bannerY, bannerW, bannerH);
    ctx.strokeStyle = '#e5b94c';
    ctx.lineWidth = 2 * dpr;
    ctx.strokeRect(bannerX, bannerY, bannerW, bannerH);

    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillStyle = '#e5b94c';
    ctx.font = `bold ${Math.round(13 * dpr)}px monospace`;
    ctx.fillText(visualState.transitionTitle, w / 2, bannerY + bannerH / 2);
    ctx.restore();
  }

  function drawEffects(ctx, effectsState) {
    if (!effectsState) return;

    const mf = effectsState.muzzleFlash;
    if (mf && mf.life > 0) {
      ctx.save();
      ctx.translate(mf.x, mf.y);
      ctx.rotate(mf.angle);
      ctx.fillStyle = '#ffe066';
      ctx.fillRect(0, -3, 8, 6);
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(1, -1.5, 5, 3);
      ctx.restore();
    }

    const particles = effectsState.particles;
    if (particles && particles.length > 0) {
      ctx.save();
      for (let i = 0; i < particles.length; i++) {
        const p = particles[i];
        ctx.globalAlpha = Math.max(0, p.life / p.maxLife);
        ctx.fillStyle = p.color;
        ctx.fillRect(Math.round(p.x - p.size / 2), Math.round(p.y - p.size / 2), p.size, p.size);
      }
      ctx.restore();
    }
  }

  function drawDamageVignette(ctx, camState, alpha) {
    if (!alpha || alpha <= 0) return;

    const w = camState.viewportWidth * camState.dpr;
    const h = camState.viewportHeight * camState.dpr;
    const border = Math.round(18 * camState.dpr);

    ctx.save();
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.fillStyle = `rgba(220, 48, 48, ${alpha.toFixed(2)})`;
    ctx.fillRect(0, 0, w, border);
    ctx.fillRect(0, h - border, w, border);
    ctx.fillRect(0, border, border, h - border * 2);
    ctx.fillRect(w - border, border, border, h - border * 2);
    ctx.restore();
  }

  function drawAbilityEffects(ctx, abilityState) {
    if (!abilityState) return;

    const afterimages = abilityState.afterimages;
    if (afterimages && afterimages.length > 0 && Game.PlayerRenderer && Game.PlayerRenderer.drawAfterimage) {
      for (let i = 0; i < afterimages.length; i++) {
        Game.PlayerRenderer.drawAfterimage(ctx, afterimages[i]);
      }
    }

    const blinkRings = abilityState.blinkRings;
    if (blinkRings && blinkRings.length > 0) {
      ctx.save();
      for (let i = 0; i < blinkRings.length; i++) {
        const r = blinkRings[i];
        const progress = 1 - Math.max(0, r.life / r.maxLife);
        ctx.globalAlpha = Math.max(0, 1 - progress);
        ctx.strokeStyle = r.color;
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.arc(r.x, r.y, 8 + progress * 20, 0, Math.PI * 2);
        ctx.stroke();
      }
      ctx.restore();
    }
  }

  Game.CombatRenderer = {
    drawAimLine,
    drawProjectiles,
    drawTestTargets,
    drawPickups,
    drawPickupEffects,
    drawEffects,
    drawDamageVignette,
    drawAbilityEffects,
    drawGameOverOverlay,
    drawWaveBreakBanner,
    drawVisualTransition,
  };
})(window);
