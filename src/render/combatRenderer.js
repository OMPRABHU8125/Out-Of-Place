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

  Game.CombatRenderer = {
    drawAimLine,
    drawProjectiles,
    drawTestTargets,
    drawPickups,
    drawPickupEffects,
    drawGameOverOverlay,
    drawWaveBreakBanner,
  };
})(window);
