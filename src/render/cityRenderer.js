(function (global) {
  'use strict';

  const Game = (global.TangledGame = global.TangledGame || {});

  function createCityRenderer(config) {
    const P = config.PALETTE;
    const Prim = Game.PixelPrimitives;
    const staticGroundCache = {};

    function getStaticGroundCanvas(layout, stage) {
      if (staticGroundCache[stage]) {
        return staticGroundCache[stage];
      }

      const offscreen = document.createElement('canvas');
      offscreen.width = layout.worldWidth;
      offscreen.height = layout.worldHeight;
      const octx = offscreen.getContext('2d');
      if (!octx) return null;

      octx.imageSmoothingEnabled = false;

      // Outer perimeter ground
      const outerCol = stage >= 4 ? '#15191f' : stage === 3 ? '#1a2129' : P.outerGround;
      Prim.rect(octx, 0, 0, layout.worldWidth, layout.worldHeight, outerCol);

      // Playable asphalt base
      const pb = layout.playableBounds;
      const asphaltCol = stage === 1 ? P.asphalt : stage === 2 ? '#303640' : stage === 3 ? '#292d34' : '#212328';
      Prim.rect(octx, pb.x, pb.y, pb.w, pb.h, asphaltCol);

      drawAsphaltTexture(octx, pb, stage);
      drawRoadMarkings(octx, layout, stage);
      drawSidewalks(octx, layout, stage);

      for (let i = 0; i < layout.props.length; i++) {
        const prop = layout.props[i];
        if (prop.kind === 'manhole') {
          Prim.drawStreetProp(octx, prop, config.DEPTH_SCALE, P, stage, 0);
        }
      }

      staticGroundCache[stage] = offscreen;
      return offscreen;
    }

    function render(ctx, layout, camera, player, combatState) {
      const camState = camera.getState();
      const visualState = combatState && combatState.visualState ? combatState.visualState : null;
      const stage = visualState ? visualState.stage : 1;
      const visualTime = visualState ? visualState.visualTime : 0;

      // Clear full viewport in device pixels
      ctx.setTransform(1, 0, 0, 1, 0, 0);
      ctx.fillStyle = P.outerVoid;
      ctx.fillRect(0, 0, camState.viewportWidth * camState.dpr, camState.viewportHeight * camState.dpr);

      // Apply world-to-screen camera transform
      camera.applyTransform(ctx);

      const groundCanvas = getStaticGroundCanvas(layout, stage);
      if (groundCanvas) {
        ctx.drawImage(groundCanvas, 0, 0);
      }

      // Purely visual debris, cracks, rubble & street fires for Stages 2-4
      if (stage >= 2) {
        drawCityDamageDecals(ctx, layout, stage, visualTime);
      }

      // Depth-sorted 2.5D objects (sorted by ground base y + h)
      const renderables = [
        ...layout.buildings.map((item) => ({ type: 'building', sortY: item.y + item.h, item })),
        ...layout.vehicles.map((item) => ({ type: 'vehicle', sortY: item.y + item.h, item })),
        ...layout.barricades.map((item) => ({ type: 'barricade', sortY: item.y + item.h, item })),
        ...layout.props
          .filter((p) => p.kind !== 'manhole')
          .map((item) => ({ type: 'prop', sortY: item.y + item.h, item })),
      ];

      if (player) {
        renderables.push({ type: 'player', sortY: player.y + player.h, item: player });
      }

      if (combatState && combatState.zombies) {
        for (const z of combatState.zombies) {
          if (z.active) {
            renderables.push({ type: 'zombie', sortY: z.y + z.h, item: z });
          }
        }
      }

      renderables.sort((a, b) => a.sortY - b.sortY);

      for (const entry of renderables) {
        if (entry.type === 'building') {
          Prim.drawExtrudedBuilding(ctx, entry.item, config.DEPTH_SCALE, P, stage);
        } else if (entry.type === 'vehicle') {
          Prim.drawStackedVehicle(ctx, entry.item, config.DEPTH_SCALE, P, stage, visualTime);
        } else if (entry.type === 'barricade') {
          Prim.drawBarricade(ctx, entry.item, config.DEPTH_SCALE, P);
        } else if (entry.type === 'prop') {
          Prim.drawStreetProp(ctx, entry.item, config.DEPTH_SCALE, P, stage, visualTime);
        } else if (entry.type === 'player' && Game.PlayerRenderer) {
          Game.PlayerRenderer.drawPlayer(ctx, entry.item, P);
        } else if (entry.type === 'zombie' && Game.ZombieRenderer) {
          Game.ZombieRenderer.drawZombie(ctx, entry.item, P);
        }
      }

      if (player && combatState && Game.CombatRenderer) {
        if (combatState.abilityState) {
          Game.CombatRenderer.drawAbilityEffects(ctx, combatState.abilityState);
        }
        if (combatState.pickups) {
          Game.CombatRenderer.drawPickups(ctx, combatState.pickups);
        }
        if (combatState.weaponSystem && !combatState.isGameOver && !(visualState && visualState.isTransitioning)) {
          if (combatState.showAimLine !== false) {
            Game.CombatRenderer.drawAimLine(ctx, combatState.weaponSystem.getAimLine(), config);
          }
          Game.CombatRenderer.drawProjectiles(ctx, combatState.weaponSystem.getProjectiles(), config);
        }
        if (combatState.pickupEffects) {
          Game.CombatRenderer.drawPickupEffects(ctx, combatState.pickupEffects);
        }
        if (combatState.effectsState) {
          Game.CombatRenderer.drawEffects(ctx, combatState.effectsState);
          Game.CombatRenderer.drawDamageVignette(ctx, camState, combatState.effectsState.damageVignetteAlpha);
        }
        if (stage >= 3) {
          drawAtmosphereTint(ctx, camState, stage);
        }
        if (visualState && visualState.isTransitioning) {
          Game.CombatRenderer.drawVisualTransition(ctx, camState, visualState);
        }
        if (combatState.waveState && !combatState.isGameOver && !(visualState && visualState.isTransitioning)) {
          Game.CombatRenderer.drawWaveBreakBanner(ctx, camState, combatState.waveState);
        }
      }
    }

    function drawAtmosphereTint(ctx, camState, stage) {
      ctx.save();
      ctx.setTransform(1, 0, 0, 1, 0, 0);
      ctx.fillStyle = stage === 4 ? 'rgba(10, 10, 14, 0.24)' : 'rgba(24, 16, 12, 0.10)';
      ctx.fillRect(0, 0, camState.viewportWidth * camState.dpr, camState.viewportHeight * camState.dpr);
      ctx.restore();
    }

    function drawCityDamageDecals(ctx, layout, stage, visualTime) {
      // Scattered glass/debris along roads & intersections (purely visual)
      for (let i = 0; i < layout.intersections.length; i++) {
        const inter = layout.intersections[i];
        Prim.rect(ctx, inter.cx - 28, inter.cy - 18, 6, 4, '#5a636e');
        Prim.rect(ctx, inter.cx + 16, inter.cy + 14, 5, 3, '#7e99ab');
        Prim.rect(ctx, inter.cx - 10, inter.cy + 24, 8, 3, '#464d56');

        if (stage >= 3) {
          // Concrete rubble & street fire at select intersections
          Prim.rect(ctx, inter.cx + 22, inter.cy - 22, 10, 6, '#5c5854');
          Prim.rect(ctx, inter.cx + 24, inter.cy - 24, 6, 4, '#75706b');
          if (i % 3 === 1) {
            Prim.drawPixelFire(ctx, inter.cx - 24, inter.cy + 12, visualTime + i);
            Prim.drawSmokePlume(ctx, inter.cx - 19, inter.cy + 6, visualTime + i, 0.9);
          }
        }
        if (stage === 4) {
          // Ash & scorch patches
          Prim.rect(ctx, inter.cx - 34, inter.cy - 24, 18, 12, 'rgba(14, 14, 16, 0.42)');
          Prim.rect(ctx, inter.cx + 10, inter.cy + 8, 22, 14, 'rgba(14, 14, 16, 0.38)');
        }
      }
    }

    function drawAsphaltTexture(ctx, pb, stage) {
      ctx.fillStyle = stage >= 3 ? '#22252b' : P.asphaltSpeck;
      for (let y = pb.y + 8; y < pb.y + pb.h; y += 24) {
        for (let x = pb.x + ((y % 48 === 8) ? 10 : 22); x < pb.x + pb.w; x += 32) {
          ctx.fillRect(x, y, 4, 2);
        }
      }
    }

    function drawRoadMarkings(ctx, layout, stage) {
      const yellowCol = stage === 1 ? P.roadLineYellow : stage === 2 ? '#b89644' : stage === 3 ? '#806a36' : '#574a29';
      const crosswalkCol = stage === 1 ? P.crosswalk : stage === 2 ? '#a6adb5' : stage === 3 ? '#757b82' : '#52565c';

      // Dashed yellow centerlines on vertical roads (skipping intersections)
      for (const vr of layout.verticalRoads) {
        const cx = Math.round(vr.x + vr.w / 2) - 2;
        for (let y = vr.y + 10; y < vr.y + vr.h - 10; y += 28) {
          if (stage >= 3 && ((y + vr.x) % 56 === 10)) continue;
          const inIntersection = layout.horizontalRoads.some(
            (hr) => y + 14 > hr.y - 6 && y < hr.y + hr.h + 6
          );
          if (!inIntersection) {
            Prim.rect(ctx, cx, y, 4, 14, yellowCol);
          }
        }
      }

      // Dashed yellow centerlines on horizontal roads (skipping intersections)
      for (const hr of layout.horizontalRoads) {
        const cy = Math.round(hr.y + hr.h / 2) - 2;
        for (let x = hr.x + 10; x < hr.x + hr.w - 10; x += 28) {
          if (stage >= 3 && ((x + hr.y) % 56 === 10)) continue;
          const inIntersection = layout.verticalRoads.some(
            (vr) => x + 14 > vr.x - 6 && x < vr.x + vr.w + 6
          );
          if (!inIntersection) {
            Prim.rect(ctx, x, cy, 14, 4, yellowCol);
          }
        }
      }

      // Zebra crosswalks at intersection edges bordering blocks
      for (const inter of layout.intersections) {
        if (inter.y > layout.playableBounds.y + 20) {
          drawCrosswalkH(ctx, inter.x + 14, inter.y - 16, inter.w - 28, crosswalkCol);
        }
        if (inter.y + inter.h < layout.playableBounds.y + layout.playableBounds.h - 20) {
          drawCrosswalkH(ctx, inter.x + 14, inter.y + inter.h + 4, inter.w - 28, crosswalkCol);
        }
        if (inter.x > layout.playableBounds.x + 20) {
          drawCrosswalkV(ctx, inter.x - 16, inter.y + 14, inter.h - 28, crosswalkCol);
        }
        if (inter.x + inter.w < layout.playableBounds.x + layout.playableBounds.w - 20) {
          drawCrosswalkV(ctx, inter.x + inter.w + 4, inter.y + 14, inter.h - 28, crosswalkCol);
        }
      }
    }

    function drawCrosswalkH(ctx, x, y, width, color) {
      for (let sx = x; sx < x + width - 6; sx += 16) {
        Prim.rect(ctx, sx, y, 8, 12, color);
      }
    }

    function drawCrosswalkV(ctx, x, y, height, color) {
      for (let sy = y; sy < y + height - 6; sy += 16) {
        Prim.rect(ctx, x, sy, 12, 8, color);
      }
    }

    function drawSidewalks(ctx, layout, stage) {
      const swCol = stage === 1 ? P.sidewalk : stage === 2 ? '#808891' : stage === 3 ? '#626870' : '#4a4d52';
      const curbLight = stage === 1 ? P.curbLight : stage === 2 ? '#98a0a8' : '#717780';
      const curbShadow = stage === 1 ? P.curbShadow : '#3d424a';
      const tileCol = stage === 1 ? P.sidewalkTile : '#565c63';

      for (const b of layout.blocks) {
        Prim.rect(ctx, b.x - 2, b.y + b.h, b.w + 4, 4, curbShadow);
        Prim.rect(ctx, b.x, b.y, b.w, b.h, swCol);
        Prim.rect(ctx, b.x, b.y, b.w, 3, curbLight);
        Prim.rect(ctx, b.x, b.y, 3, b.h, curbLight);
        Prim.rect(ctx, b.x, b.y + b.h - 3, b.w, 3, curbShadow);
        Prim.rect(ctx, b.x + b.w - 3, b.y, 3, b.h, curbShadow);

        ctx.fillStyle = tileCol;
        for (let gx = b.x + 22; gx < b.x + b.w; gx += 24) {
          ctx.fillRect(gx, b.y + 3, 1, b.h - 6);
        }
        for (let gy = b.y + 22; gy < b.y + b.h; gy += 24) {
          ctx.fillRect(b.x + 3, gy, b.w - 6, 1);
        }
      }
    }

    return { render };
  }

  Game.CityRenderer = {
    create: createCityRenderer,
  };
})(window);
