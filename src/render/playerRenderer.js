(function (global) {
  'use strict';

  const Game = (global.TangledGame = global.TangledGame || {});

  const SURVIVOR_PALETTES = {
    male: {
      1: {
        skin: '#e2b48f',
        skinShadow: '#c7936e',
        hair: '#3a2b22',
        hairHighlight: '#543f32',
        jacket: '#2e638c',
        jacketShadow: '#204766',
        shirt: '#d6dde3',
        pants: '#2f3640',
        shoes: '#1c2026',
        band: null,
      },
      2: {
        skin: '#dcb08b',
        skinShadow: '#bf8c68',
        hair: '#3a2b22',
        hairHighlight: '#4e3b2f',
        jacket: '#2a587a',
        jacketShadow: '#1c3e59',
        shirt: '#c4cbd1',
        pants: '#2c323b',
        shoes: '#1b1f24',
        band: null,
      },
      3: {
        skin: '#d4a682',
        skinShadow: '#b3815e',
        hair: '#362820',
        hairHighlight: '#47362b',
        jacket: '#274963',
        jacketShadow: '#193245',
        shirt: '#aeb5bc',
        pants: '#272c33',
        shoes: '#191c21',
        band: '#c94a42',
      },
      4: {
        skin: '#cca07c',
        skinShadow: '#a87857',
        hair: '#2f241d',
        hairHighlight: '#403128',
        jacket: '#4f593b',
        jacketShadow: '#363d28',
        shirt: '#6e5c4a',
        pants: '#2c2925',
        shoes: '#181614',
        band: '#b53f38',
      },
    },
    female: {
      1: {
        skin: '#e8bc99',
        skinShadow: '#cc9b76',
        hair: '#6b3324',
        hairHighlight: '#8f4734',
        jacket: '#c44943',
        jacketShadow: '#94322e',
        shirt: '#eef2f5',
        pants: '#34495e',
        shoes: '#1f242b',
        band: null,
      },
      2: {
        skin: '#e0b491',
        skinShadow: '#c2926e',
        hair: '#663123',
        hairHighlight: '#854332',
        jacket: '#ad423d',
        jacketShadow: '#822d2a',
        shirt: '#d7dde2',
        pants: '#304254',
        shoes: '#1e2229',
        band: null,
      },
      3: {
        skin: '#d9ac89',
        skinShadow: '#b88864',
        hair: '#5c2c20',
        hairHighlight: '#783c2d',
        jacket: '#8f3a36',
        jacketShadow: '#692724',
        shirt: '#bfc6cc',
        pants: '#2a3847',
        shoes: '#1b1f24',
        band: '#e0b336',
      },
      4: {
        skin: '#d1a381',
        skinShadow: '#ad7d5b',
        hair: '#52281e',
        hairHighlight: '#6b3629',
        jacket: '#5b5241',
        jacketShadow: '#3f382c',
        shirt: '#7a4f3d',
        pants: '#2b2d30',
        shoes: '#18191c',
        band: '#d4a32c',
      },
    },
  };

  function drawCharacterAt(ctx, baseX, baseY, w, h, gender, facing, animFrame, isMoving, shadowColor, visualStage) {
    const P = Game.PixelPrimitives;
    const stage = Math.max(1, Math.min(4, visualStage || 1));
    const genderKey = gender === 'female' ? 'female' : 'male';
    const pal = SURVIVOR_PALETTES[genderKey][stage];

    const cx = Math.round(baseX + w / 2);
    const feetY = Math.round(baseY + h);

    // 4-frame walk cycle offsets
    const stepCycle = isMoving ? animFrame : 0;
    const leftLegLift = stepCycle === 1 ? -2 : 0;
    const rightLegLift = stepCycle === 3 ? -2 : 0;
    const bob = isMoving && (stepCycle === 1 || stepCycle === 3) ? -1 : 0;
    const armSwing = stepCycle === 1 ? 2 : stepCycle === 3 ? -2 : 0;

    // Ground shadow
    if (shadowColor) {
      P.rect(ctx, cx - 8, feetY - 5, 16, 6, shadowColor);
    }

    // Legs & shoes
    if (facing === 'left' || facing === 'right') {
      const stride = stepCycle === 1 ? 3 : stepCycle === 3 ? -3 : 0;
      // Back leg
      P.rect(ctx, cx - 3 - stride, feetY - 8 + rightLegLift, 5, 6, pal.pants);
      P.rect(ctx, cx - 3 - stride, feetY - 3 + rightLegLift, 5, 3, pal.shoes);
      // Front leg
      P.rect(ctx, cx - 2 + stride, feetY - 8 + leftLegLift, 5, 6, pal.pants);
      P.rect(ctx, cx - 2 + stride, feetY - 3 + leftLegLift, 5, 3, pal.shoes);
    } else {
      P.rect(ctx, cx - 5, feetY - 8 + leftLegLift, 4, 6, pal.pants);
      P.rect(ctx, cx - 5, feetY - 3 + leftLegLift, 4, 3, pal.shoes);
      P.rect(ctx, cx + 1, feetY - 8 + rightLegLift, 4, 6, pal.pants);
      P.rect(ctx, cx + 1, feetY - 3 + rightLegLift, 4, 3, pal.shoes);
    }

    // Torso (jacket + shirt)
    const torsoY = feetY - 19 + bob;
    if (facing === 'left' || facing === 'right') {
      P.rect(ctx, cx - 5, torsoY, 10, 11, pal.jacket);
      P.rect(ctx, cx - 5, torsoY + 8, 10, 3, pal.jacketShadow);
      // Arm
      const armX = cx - 2 + Math.round(armSwing * 0.7);
      P.rect(ctx, armX, torsoY + 2, 4, 7, pal.jacketShadow);
      P.rect(ctx, armX, torsoY + 8, 4, 2, pal.skin);
    } else {
      P.rect(ctx, cx - 6, torsoY, 12, 11, pal.jacket);
      P.rect(ctx, cx - 6, torsoY + 8, 12, 3, pal.jacketShadow);
      if (facing === 'down') {
        P.rect(ctx, cx - 2, torsoY + 1, 4, 8, pal.shirt);
      }
      // Left & right arms
      P.rect(ctx, cx - 9, torsoY + 1 + armSwing, 3, 7, pal.jacketShadow);
      P.rect(ctx, cx - 9, torsoY + 7 + armSwing, 3, 2, stage === 4 ? '#3a342c' : pal.skin);
      P.rect(ctx, cx + 6, torsoY + 1 - armSwing, 3, 7, pal.jacketShadow);
      P.rect(ctx, cx + 6, torsoY + 7 - armSwing, 3, 2, stage === 4 ? '#3a342c' : pal.skin);
    }

    // Stage 2-4 clothing wear, dirt, and scavenged strap details
    if (stage >= 2) {
      P.rect(ctx, cx - 4, torsoY + 5, 2, 2, '#4a3d33');
      P.rect(ctx, cx + 2, torsoY + 3, 2, 3, pal.jacketShadow);
    }
    if (stage >= 3) {
      P.rect(ctx, cx - 3, torsoY + 2, 3, 2, '#5c4d41');
      P.rect(ctx, cx + 1, torsoY + 7, 3, 2, '#42372e');
    }
    if (stage === 4) {
      // Scavenged cross-body strap / rugged vest accent
      P.rect(ctx, cx - 4, torsoY + 1, 2, 7, '#8c7250');
      P.rect(ctx, cx - 2, torsoY + 4, 4, 2, '#8c7250');
    }

    // Head
    const headY = torsoY - 11;
    P.rect(ctx, cx - 5, headY, 10, 10, pal.skin);
    P.rect(ctx, cx - 5, headY + 8, 10, 2, pal.skinShadow);

    // Hair & facial direction cues
    if (facing === 'down') {
      P.rect(ctx, cx - 5, headY - 1, 10, 4, pal.hair);
      P.rect(ctx, cx - 4, headY - 1, 8, 2, pal.hairHighlight);
      // Eyes
      P.rect(ctx, cx - 3, headY + 4, 2, 2, '#1d2228');
      P.rect(ctx, cx + 1, headY + 4, 2, 2, '#1d2228');
      if (gender === 'female') {
        // Side hair strands
        P.rect(ctx, cx - 6, headY + 1, 2, 8, pal.hair);
        P.rect(ctx, cx + 4, headY + 1, 2, 8, pal.hair);
      }
    } else if (facing === 'up') {
      P.rect(ctx, cx - 5, headY - 1, 10, 9, pal.hair);
      P.rect(ctx, cx - 4, headY, 8, 3, pal.hairHighlight);
      if (gender === 'female') {
        // Ponytail / longer back hair
        P.rect(ctx, cx - 3, headY + 7, 6, 5, pal.hair);
      }
    } else if (facing === 'left') {
      P.rect(ctx, cx - 5, headY - 1, 10, 4, pal.hair);
      P.rect(ctx, cx, headY + 2, 5, 6, pal.hair);
      P.rect(ctx, cx - 4, headY + 4, 2, 2, '#1d2228');
      if (gender === 'female') {
        P.rect(ctx, cx + 3, headY + 3, 4, 7, pal.hair);
      }
    } else if (facing === 'right') {
      P.rect(ctx, cx - 5, headY - 1, 10, 4, pal.hair);
      P.rect(ctx, cx - 5, headY + 2, 5, 6, pal.hair);
      P.rect(ctx, cx + 2, headY + 4, 2, 2, '#1d2228');
      if (gender === 'female') {
        P.rect(ctx, cx - 7, headY + 3, 4, 7, pal.hair);
      }
    }

    // Facial scratch / dirt cues in Stages 2-4
    if (stage >= 2 && facing !== 'up') {
      P.rect(ctx, cx - 3, headY + 6, 2, 1, '#a35649');
    }
    if (stage >= 3 && facing !== 'up') {
      P.rect(ctx, cx + 1, headY + 6, 2, 2, '#7d6350');
    }

    // Headband (male) / hairband (female) in Stages 3-4
    if (pal.band) {
      P.rect(ctx, cx - 5, headY + 1, 10, 2, pal.band);
      if (facing === 'up') {
        P.rect(ctx, cx + 3, headY + 2, 2, 3, pal.band);
      }
    }
  }

  function drawPlayerGun(ctx, player) {
    const origin = player.getGunOrigin
      ? player.getGunOrigin()
      : { x: player.x + player.w / 2, y: player.y + player.h - 13 };
    const angle = typeof player.aimAngle === 'number' ? player.aimAngle : 0;

    ctx.save();
    ctx.translate(origin.x, origin.y);
    ctx.rotate(angle);

    // Hand / grip
    ctx.fillStyle = '#c7936e';
    ctx.fillRect(1, -1, 4, 3);

    // Gun receiver & barrel (aligned with aimAngle up to barrel length 13)
    ctx.fillStyle = '#252c35';
    ctx.fillRect(2, -2, 10, 4);
    ctx.fillStyle = '#5c6773';
    ctx.fillRect(3, -2, 9, 2);
    ctx.fillStyle = '#8d99a6';
    ctx.fillRect(11, -1, 2, 2);

    ctx.restore();
  }

  function drawPlayer(ctx, player, palette) {
    if (player.isBlinking) {
      return;
    }

    drawCharacterAt(
      ctx,
      player.x,
      player.y,
      player.w,
      player.h,
      player.gender,
      player.facing,
      player.animFrame,
      player.isMoving,
      palette.shadowDeep,
      player.visualStage || 1
    );
    drawPlayerGun(ctx, player);

    if (player.hitFlashTimer > 0) {
      ctx.save();
      ctx.fillStyle = 'rgba(235, 72, 72, 0.45)';
      ctx.fillRect(Math.round(player.x - 2), Math.round(player.y - 12), player.w + 4, player.h + 12);
      ctx.restore();
    }
  }

  function drawPreview(canvas, gender) {
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    ctx.imageSmoothingEnabled = false;
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    ctx.save();
    const scale = 2;
    ctx.scale(scale, scale);
    drawCharacterAt(
      ctx,
      canvas.width / (2 * scale) - 10,
      canvas.height / (2 * scale) - 4,
      20,
      20,
      gender,
      'down',
      0,
      false,
      'rgba(8, 11, 16, 0.35)'
    );
    ctx.restore();
  }

  function drawAfterimage(ctx, img) {
    const alpha = Math.max(0, (img.life / img.maxLife) * 0.48);
    if (alpha <= 0) return;

    ctx.save();
    ctx.globalAlpha = alpha;
    drawCharacterAt(
      ctx,
      img.x,
      img.y,
      img.w,
      img.h,
      img.gender,
      img.facing,
      img.animFrame,
      true,
      null,
      img.visualStage || 1
    );
    ctx.fillStyle = 'rgba(124, 232, 255, 0.28)';
    ctx.fillRect(Math.round(img.x - 2), Math.round(img.y - 12), img.w + 4, img.h + 12);
    ctx.restore();
  }

  Game.PlayerRenderer = {
    drawPlayer,
    drawAfterimage,
    drawPreview,
  };
})(window);
