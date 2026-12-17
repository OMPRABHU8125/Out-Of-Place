(function (global) {
  'use strict';

  const Game = (global.TangledGame = global.TangledGame || {});

  const ZOMBIE_PALETTES = {
    small: {
      skin: '#83a86d',
      skinShadow: '#5e804b',
      hair: '#2b332c',
      shirt: '#435861',
      shirtShadow: '#2f3f47',
      pants: '#2b3038',
      shoes: '#1a1d22',
      eyes: '#e05a47',
    },
    big: {
      skin: '#6c8562',
      skinShadow: '#4b6144',
      hair: '#272926',
      shirt: '#6e3a3a',
      shirtShadow: '#4a2525',
      pants: '#292c33',
      shoes: '#17191d',
      eyes: '#f0a848',
    },
  };

  function drawSmallZombie(ctx, z, P, pal, shadowColor) {
    const cx = Math.round(z.x + z.w / 2);
    const feetY = Math.round(z.y + z.h);
    const step = z.animFrame;
    const leftLift = step === 1 ? -2 : 0;
    const rightLift = step === 3 ? -2 : 0;
    const bob = step === 1 || step === 3 ? -1 : 0;

    if (shadowColor) {
      P.rect(ctx, cx - 7, feetY - 4, 14, 5, shadowColor);
    }

    // Legs
    if (z.facing === 'left' || z.facing === 'right') {
      const stride = step === 1 ? 2 : step === 3 ? -2 : 0;
      P.rect(ctx, cx - 2 - stride, feetY - 7 + rightLift, 4, 5, pal.pants);
      P.rect(ctx, cx - 2 - stride, feetY - 2 + rightLift, 4, 2, pal.shoes);
      P.rect(ctx, cx - 1 + stride, feetY - 7 + leftLift, 4, 5, pal.pants);
      P.rect(ctx, cx - 1 + stride, feetY - 2 + leftLift, 4, 2, pal.shoes);
    } else {
      P.rect(ctx, cx - 4, feetY - 7 + leftLift, 3, 5, pal.pants);
      P.rect(ctx, cx - 4, feetY - 2 + leftLift, 3, 2, pal.shoes);
      P.rect(ctx, cx + 1, feetY - 7 + rightLift, 3, 5, pal.pants);
      P.rect(ctx, cx + 1, feetY - 2 + rightLift, 3, 2, pal.shoes);
    }

    // Torso & outstretched arms
    const torsoY = feetY - 16 + bob;
    if (z.facing === 'left' || z.facing === 'right') {
      const dir = z.facing === 'left' ? -1 : 1;
      P.rect(ctx, cx - 4, torsoY, 8, 9, pal.shirt);
      P.rect(ctx, cx - 4, torsoY + 6, 8, 3, pal.shirtShadow);
      // Outstretched zombie arm
      const armX = dir < 0 ? cx - 9 : cx + 2;
      P.rect(ctx, armX, torsoY + 2, 7, 3, pal.skin);
    } else {
      P.rect(ctx, cx - 5, torsoY, 10, 9, pal.shirt);
      P.rect(ctx, cx - 5, torsoY + 6, 10, 3, pal.shirtShadow);
      const armY = z.facing === 'down' ? torsoY + 3 : torsoY;
      P.rect(ctx, cx - 8, armY, 3, 6, pal.skin);
      P.rect(ctx, cx + 5, armY, 3, 6, pal.skin);
    }

    // Head
    const headY = torsoY - 9;
    P.rect(ctx, cx - 4, headY, 8, 8, pal.skin);
    P.rect(ctx, cx - 4, headY + 6, 8, 2, pal.skinShadow);

    if (z.facing === 'down') {
      P.rect(ctx, cx - 4, headY - 1, 8, 3, pal.hair);
      P.rect(ctx, cx - 3, headY + 3, 2, 2, pal.eyes);
      P.rect(ctx, cx + 1, headY + 3, 2, 2, pal.eyes);
    } else if (z.facing === 'up') {
      P.rect(ctx, cx - 4, headY - 1, 8, 7, pal.hair);
    } else if (z.facing === 'left') {
      P.rect(ctx, cx - 4, headY - 1, 8, 3, pal.hair);
      P.rect(ctx, cx, headY + 1, 4, 5, pal.hair);
      P.rect(ctx, cx - 3, headY + 3, 2, 2, pal.eyes);
    } else {
      P.rect(ctx, cx - 4, headY - 1, 8, 3, pal.hair);
      P.rect(ctx, cx - 4, headY + 1, 4, 5, pal.hair);
      P.rect(ctx, cx + 1, headY + 3, 2, 2, pal.eyes);
    }
  }

  function drawBigZombie(ctx, z, P, pal, shadowColor) {
    const cx = Math.round(z.x + z.w / 2);
    const feetY = Math.round(z.y + z.h);
    const step = z.animFrame;
    const leftLift = step === 1 ? -2 : 0;
    const rightLift = step === 3 ? -2 : 0;
    const bob = step === 1 || step === 3 ? -1 : 0;

    if (shadowColor) {
      P.rect(ctx, cx - 11, feetY - 6, 22, 7, shadowColor);
    }

    // Heavy legs
    if (z.facing === 'left' || z.facing === 'right') {
      const stride = step === 1 ? 3 : step === 3 ? -3 : 0;
      P.rect(ctx, cx - 4 - stride, feetY - 10 + rightLift, 6, 7, pal.pants);
      P.rect(ctx, cx - 4 - stride, feetY - 3 + rightLift, 6, 3, pal.shoes);
      P.rect(ctx, cx - 2 + stride, feetY - 10 + leftLift, 6, 7, pal.pants);
      P.rect(ctx, cx - 2 + stride, feetY - 3 + leftLift, 6, 3, pal.shoes);
    } else {
      P.rect(ctx, cx - 7, feetY - 10 + leftLift, 5, 7, pal.pants);
      P.rect(ctx, cx - 7, feetY - 3 + leftLift, 5, 3, pal.shoes);
      P.rect(ctx, cx + 2, feetY - 10 + rightLift, 5, 7, pal.pants);
      P.rect(ctx, cx + 2, feetY - 3 + rightLift, 5, 3, pal.shoes);
    }

    // Broad torso & thick arms
    const torsoY = feetY - 23 + bob;
    if (z.facing === 'left' || z.facing === 'right') {
      const dir = z.facing === 'left' ? -1 : 1;
      P.rect(ctx, cx - 7, torsoY, 14, 14, pal.shirt);
      P.rect(ctx, cx - 7, torsoY + 10, 14, 4, pal.shirtShadow);
      const armX = dir < 0 ? cx - 13 : cx + 3;
      P.rect(ctx, armX, torsoY + 3, 10, 5, pal.skin);
      P.rect(ctx, armX, torsoY + 6, 10, 2, pal.skinShadow);
    } else {
      P.rect(ctx, cx - 9, torsoY, 18, 14, pal.shirt);
      P.rect(ctx, cx - 9, torsoY + 10, 18, 4, pal.shirtShadow);
      const armY = z.facing === 'down' ? torsoY + 4 : torsoY + 1;
      P.rect(ctx, cx - 13, armY, 4, 9, pal.skin);
      P.rect(ctx, cx + 9, armY, 4, 9, pal.skin);
    }

    // Large head
    const headY = torsoY - 11;
    P.rect(ctx, cx - 6, headY, 12, 11, pal.skin);
    P.rect(ctx, cx - 6, headY + 9, 12, 2, pal.skinShadow);

    if (z.facing === 'down') {
      P.rect(ctx, cx - 6, headY - 1, 12, 4, pal.hair);
      P.rect(ctx, cx - 4, headY + 4, 3, 2, pal.eyes);
      P.rect(ctx, cx + 1, headY + 4, 3, 2, pal.eyes);
    } else if (z.facing === 'up') {
      P.rect(ctx, cx - 6, headY - 1, 12, 9, pal.hair);
    } else if (z.facing === 'left') {
      P.rect(ctx, cx - 6, headY - 1, 12, 4, pal.hair);
      P.rect(ctx, cx, headY + 2, 6, 6, pal.hair);
      P.rect(ctx, cx - 5, headY + 4, 3, 2, pal.eyes);
    } else {
      P.rect(ctx, cx - 6, headY - 1, 12, 4, pal.hair);
      P.rect(ctx, cx - 6, headY + 2, 6, 6, pal.hair);
      P.rect(ctx, cx + 2, headY + 4, 3, 2, pal.eyes);
    }
  }

  function drawZombie(ctx, zombie, palette) {
    const P = Game.PixelPrimitives;
    const isBig = zombie.type === 'big';
    const pal = isBig ? ZOMBIE_PALETTES.big : ZOMBIE_PALETTES.small;

    if (isBig) {
      drawBigZombie(ctx, zombie, P, pal, palette.shadowDeep);
    } else {
      drawSmallZombie(ctx, zombie, P, pal, palette.shadowDeep);
    }

    if (zombie.hitFlashTimer > 0) {
      ctx.save();
      ctx.fillStyle = 'rgba(255, 255, 255, 0.45)';
      ctx.fillRect(Math.round(zombie.x), Math.round(zombie.y - 10), zombie.w, zombie.h + 10);
      ctx.restore();
    }
  }

  Game.ZombieRenderer = {
    drawZombie,
  };
})(window);
