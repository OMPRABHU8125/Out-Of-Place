(function (global) {
  'use strict';

  const Game = (global.TangledGame = global.TangledGame || {});

  function createCityRenderer(config) {
    const P = config.PALETTE;
    const Prim = Game.PixelPrimitives;

    function render(ctx, layout, camera, player, combatState) {
      const camState = camera.getState();

      // Clear full viewport in device pixels
      ctx.setTransform(1, 0, 0, 1, 0, 0);
      ctx.fillStyle = P.outerVoid;
      ctx.fillRect(0, 0, camState.viewportWidth * camState.dpr, camState.viewportHeight * camState.dpr);

      // Apply world-to-screen camera transform
      camera.applyTransform(ctx);

      // Outer perimeter ground
      Prim.rect(ctx, 0, 0, layout.worldWidth, layout.worldHeight, P.outerGround);

      // Playable asphalt base
      const pb = layout.playableBounds;
      Prim.rect(ctx, pb.x, pb.y, pb.w, pb.h, P.asphalt);

      // Subtle asphalt pixel texture
      drawAsphaltTexture(ctx, pb);

      // Road lane markings and crosswalks
      drawRoadMarkings(ctx, layout);

      // Sidewalks and curbs for each city block
      drawSidewalks(ctx, layout);

      // Ground-level road props (manholes)
      for (const prop of layout.props) {
        if (prop.kind === 'manhole') {
          Prim.drawStreetProp(ctx, prop, config.DEPTH_SCALE, P);
        }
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
          Prim.drawExtrudedBuilding(ctx, entry.item, config.DEPTH_SCALE, P);
        } else if (entry.type === 'vehicle') {
          Prim.drawStackedVehicle(ctx, entry.item, config.DEPTH_SCALE, P);
        } else if (entry.type === 'barricade') {
          Prim.drawBarricade(ctx, entry.item, config.DEPTH_SCALE, P);
        } else if (entry.type === 'prop') {
          Prim.drawStreetProp(ctx, entry.item, config.DEPTH_SCALE, P);
        } else if (entry.type === 'player' && Game.PlayerRenderer) {
          Game.PlayerRenderer.drawPlayer(ctx, entry.item, P);
        } else if (entry.type === 'zombie' && Game.ZombieRenderer) {
          Game.ZombieRenderer.drawZombie(ctx, entry.item, P);
        }
      }

      if (player && combatState && Game.CombatRenderer) {
        if (combatState.pickups) {
          Game.CombatRenderer.drawPickups(ctx, combatState.pickups);
        }
        if (combatState.weaponSystem && !combatState.isGameOver) {
          Game.CombatRenderer.drawAimLine(ctx, combatState.weaponSystem.getAimLine(), config);
          Game.CombatRenderer.drawProjectiles(ctx, combatState.weaponSystem.getProjectiles(), config);
        }
        if (combatState.pickupEffects) {
          Game.CombatRenderer.drawPickupEffects(ctx, combatState.pickupEffects);
        }
        if (combatState.waveState && !combatState.isGameOver) {
          Game.CombatRenderer.drawWaveBreakBanner(ctx, camState, combatState.waveState);
        }
        if (combatState.isGameOver) {
          Game.CombatRenderer.drawGameOverOverlay(ctx, camState);
        }
      }
    }

    function drawAsphaltTexture(ctx, pb) {
      ctx.fillStyle = P.asphaltSpeck;
      for (let y = pb.y + 8; y < pb.y + pb.h; y += 24) {
        for (let x = pb.x + ((y % 48 === 8) ? 10 : 22); x < pb.x + pb.w; x += 32) {
          ctx.fillRect(x, y, 4, 2);
        }
      }
    }

    function drawRoadMarkings(ctx, layout) {
      // Dashed yellow centerlines on vertical roads (skipping intersections)
      for (const vr of layout.verticalRoads) {
        const cx = Math.round(vr.x + vr.w / 2) - 2;
        for (let y = vr.y + 10; y < vr.y + vr.h - 10; y += 28) {
          const inIntersection = layout.horizontalRoads.some(
            (hr) => y + 14 > hr.y - 6 && y < hr.y + hr.h + 6
          );
          if (!inIntersection) {
            Prim.rect(ctx, cx, y, 4, 14, P.roadLineYellow);
          }
        }
      }

      // Dashed yellow centerlines on horizontal roads (skipping intersections)
      for (const hr of layout.horizontalRoads) {
        const cy = Math.round(hr.y + hr.h / 2) - 2;
        for (let x = hr.x + 10; x < hr.x + hr.w - 10; x += 28) {
          const inIntersection = layout.verticalRoads.some(
            (vr) => x + 14 > vr.x - 6 && x < vr.x + vr.w + 6
          );
          if (!inIntersection) {
            Prim.rect(ctx, x, cy, 14, 4, P.roadLineYellow);
          }
        }
      }

      // Zebra crosswalks at intersection edges bordering blocks
      for (const inter of layout.intersections) {
        // Top & bottom crosswalks if road continues
        if (inter.y > layout.playableBounds.y + 20) {
          drawCrosswalkH(ctx, inter.x + 14, inter.y - 16, inter.w - 28);
        }
        if (inter.y + inter.h < layout.playableBounds.y + layout.playableBounds.h - 20) {
          drawCrosswalkH(ctx, inter.x + 14, inter.y + inter.h + 4, inter.w - 28);
        }
        // Left & right crosswalks
        if (inter.x > layout.playableBounds.x + 20) {
          drawCrosswalkV(ctx, inter.x - 16, inter.y + 14, inter.h - 28);
        }
        if (inter.x + inter.w < layout.playableBounds.x + layout.playableBounds.w - 20) {
          drawCrosswalkV(ctx, inter.x + inter.w + 4, inter.y + 14, inter.h - 28);
        }
      }
    }

    function drawCrosswalkH(ctx, x, y, width) {
      for (let sx = x; sx < x + width - 6; sx += 16) {
        Prim.rect(ctx, sx, y, 8, 12, P.crosswalk);
      }
    }

    function drawCrosswalkV(ctx, x, y, height) {
      for (let sy = y; sy < y + height - 6; sy += 16) {
        Prim.rect(ctx, x, sy, 12, 8, P.crosswalk);
      }
    }

    function drawSidewalks(ctx, layout) {
      for (const b of layout.blocks) {
        // Curb shadow on asphalt
        Prim.rect(ctx, b.x - 2, b.y + b.h, b.w + 4, 4, P.curbShadow);
        // Sidewalk base
        Prim.rect(ctx, b.x, b.y, b.w, b.h, P.sidewalk);
        // Top/left curb highlight
        Prim.rect(ctx, b.x, b.y, b.w, 3, P.curbLight);
        Prim.rect(ctx, b.x, b.y, 3, b.h, P.curbLight);
        // Bottom/right curb edge
        Prim.rect(ctx, b.x, b.y + b.h - 3, b.w, 3, P.curbShadow);
        Prim.rect(ctx, b.x + b.w - 3, b.y, 3, b.h, P.curbShadow);

        // Subtle sidewalk paving lines
        ctx.fillStyle = P.sidewalkTile;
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
