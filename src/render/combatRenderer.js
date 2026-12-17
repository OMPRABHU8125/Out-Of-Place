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

  Game.CombatRenderer = {
    drawAimLine,
    drawProjectiles,
    drawTestTargets,
  };
})(window);
