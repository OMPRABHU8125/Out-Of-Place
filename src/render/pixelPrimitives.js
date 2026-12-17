(function (global) {
  'use strict';

  const Game = (global.TangledGame = global.TangledGame || {});

  function px(v) {
    return Math.round(v);
  }

  function rect(ctx, x, y, w, h, color) {
    ctx.fillStyle = color;
    ctx.fillRect(px(x), px(y), px(w), px(h));
  }

  function shadeColor(hex, percent) {
    const num = parseInt(hex.replace('#', ''), 16);
    const r = Math.min(255, Math.max(0, (num >> 16) + percent));
    const g = Math.min(255, Math.max(0, ((num >> 8) & 0x00ff) + percent));
    const b = Math.min(255, Math.max(0, (num & 0x0000ff) + percent));
    return '#' + ((1 << 24) + (r << 16) + (g << 8) + b).toString(16).slice(1);
  }

  /**
   * Draws a 2.5D extruded pixel-art building.
   * Footprint is [x, y, w, h]; roof extrudes upward by height * depthScale.
   */
  function drawExtrudedBuilding(ctx, b, depthScale, palette, visualStage) {
    const stage = Math.max(1, Math.min(4, visualStage || 1));
    const extrude = px(b.height * depthScale);
    const roofY = b.y - extrude;
    const darken = stage === 1 ? 0 : stage === 2 ? -14 : stage === 3 ? -32 : -52;
    const wallColor = shadeColor(b.wallColor, darken);
    const roofColor = shadeColor(b.roofColor, darken);
    const trimColor = shadeColor(b.trimColor, darken);

    // Ground cast shadow (bottom-right)
    rect(ctx, b.x + 8, b.y + 8, b.w, b.h, palette.shadow);

    // South-facing vertical facade
    const wallTop = b.y + b.h - extrude;
    rect(ctx, b.x, wallTop, b.w, extrude, wallColor);

    // Subtle right-side shading on facade
    rect(ctx, b.x + b.w - 6, wallTop, 6, extrude, shadeColor(wallColor, -20));

    // Base plinth
    rect(ctx, b.x, b.y + b.h - 6, b.w, 6, shadeColor(wallColor, -32));

    // Facade windows (rows based on building height)
    const floors = Math.max(1, Math.floor((extrude - 10) / 14));
    const winW = 10;
    const winH = 8;
    const winGapX = 18;
    const startX = b.x + 12;

    for (let f = 0; f < floors; f++) {
      const wy = wallTop + 6 + f * 14;
      if (wy + winH > b.y + b.h - 8) break;
      for (let wx = startX; wx + winW <= b.x + b.w - 10; wx += winGapX) {
        const hash = (wx * 7 + wy * 13) % 11;
        const isBroken = (stage === 2 && hash < 3) || (stage === 3 && hash < 6) || stage === 4;
        if (isBroken) {
          rect(ctx, wx, wy, winW, winH, '#1e2329');
          if (stage >= 3 && hash % 2 === 0) {
            rect(ctx, wx + 2, wy + 2, 3, 2, '#5a3b2e');
          }
        } else {
          rect(ctx, wx, wy, winW, winH, b.windowColor);
          rect(ctx, wx + 1, wy + 1, 3, 2, '#bfe8f7');
        }
      }
    }

    // Facade cracks & scorch marks in Stages 2-4
    if (stage >= 2) {
      rect(ctx, b.x + 16, wallTop + 8, 2, Math.min(14, extrude - 10), '#3a3f47');
      if (stage >= 3) {
        rect(ctx, b.x + b.w - 28, wallTop + 6, 8, Math.min(12, extrude - 10), '#2b2826');
      }
    }

    // Storefront awning if retail
    if (b.awningColor) {
      const awningY = b.y + b.h - 14;
      const awningCol = shadeColor(b.awningColor, darken);
      rect(ctx, b.x + 8, awningY, b.w - 16, 6, awningCol);
      for (let sx = b.x + 10; sx < b.x + b.w - 12; sx += 12) {
        if (stage >= 3 && (sx % 24 === 10)) continue;
        rect(ctx, sx, awningY, 5, 6, stage >= 3 ? '#9aa2ab' : '#f2f5f7');
      }
    }

    // Roof surface
    rect(ctx, b.x, roofY, b.w, b.h, roofColor);

    // Parapet trim around roof
    const p = 5;
    rect(ctx, b.x, roofY, b.w, p, trimColor);
    rect(ctx, b.x, roofY + b.h - p, b.w, p, shadeColor(trimColor, -18));
    rect(ctx, b.x, roofY, p, b.h, trimColor);
    rect(ctx, b.x + b.w - p, roofY, p, b.h, shadeColor(trimColor, -18));

    // Inner parapet shadow
    rect(ctx, b.x + p, roofY + p, b.w - p * 2, 3, shadeColor(roofColor, -22));

    // Rooftop details
    drawRoofDetail(ctx, b, roofY);

    // Rooftop soot & rubble patches in Stages 3-4
    if (stage >= 3) {
      rect(ctx, b.x + 14, roofY + 14, 16, 8, 'rgba(24, 22, 20, 0.45)');
      rect(ctx, b.x + b.w - 34, roofY + b.h - 28, 18, 10, 'rgba(24, 22, 20, 0.5)');
    }
    if (stage === 4) {
      rect(ctx, b.x + b.w * 0.4, roofY + 12, 24, 14, 'rgba(18, 16, 15, 0.55)');
    }
  }

  function drawRoofDetail(ctx, b, roofY) {
    const cx = b.x + b.w / 2;
    const cy = roofY + b.h / 2;

    if (b.roofDetail === 'hvac') {
      rect(ctx, b.x + 18, roofY + 18, 28, 20, '#8d97a3');
      rect(ctx, b.x + 22, roofY + 22, 10, 10, '#4a525c');
      rect(ctx, b.x + 34, roofY + 22, 8, 12, '#6c7580');
      rect(ctx, b.x + b.w - 46, roofY + b.h - 40, 24, 18, '#8d97a3');
    } else if (b.roofDetail === 'skylight') {
      const sw = Math.min(64, b.w - 44);
      const sh = Math.min(36, b.h - 44);
      rect(ctx, cx - sw / 2, cy - sh / 2, sw, sh, '#4d738a');
      rect(ctx, cx - sw / 2 + 3, cy - sh / 2 + 3, sw - 6, sh - 6, '#7ec2de');
      rect(ctx, cx - 2, cy - sh / 2, 4, sh, b.trimColor);
    } else if (b.roofDetail === 'helipad') {
      rect(ctx, cx - 32, cy - 32, 64, 64, '#3e4a59');
      rect(ctx, cx - 28, cy - 28, 56, 56, '#4c5b6e');
      // Yellow 'H'
      rect(ctx, cx - 14, cy - 16, 6, 32, '#e5b94c');
      rect(ctx, cx + 8, cy - 16, 6, 32, '#e5b94c');
      rect(ctx, cx - 14, cy - 3, 28, 6, '#e5b94c');
    } else if (b.roofDetail === 'cross') {
      rect(ctx, cx - 16, cy - 5, 32, 10, '#d14b4b');
      rect(ctx, cx - 5, cy - 16, 10, 32, '#d14b4b');
    } else if (b.roofDetail === 'parking') {
      for (let py = roofY + 24; py < roofY + b.h - 24; py += 26) {
        rect(ctx, b.x + 14, py, 28, 2, '#d4dbe3');
        rect(ctx, b.x + b.w - 42, py, 28, 2, '#d4dbe3');
      }
      rect(ctx, cx - 2, roofY + 18, 4, b.h - 36, '#e5b94c');
    } else if (b.roofDetail === 'vents') {
      rect(ctx, b.x + 20, roofY + 20, 14, 14, '#79828c');
      rect(ctx, b.x + 42, roofY + 20, 14, 14, '#79828c');
    }
  }

  /**
   * Draws a 2.5D sprite-stacked pixel-art vehicle.
   */
  function drawStackedVehicle(ctx, v, depthScale, palette, visualStage, visualTime) {
    const stage = Math.max(1, Math.min(4, visualStage || 1));
    const t = visualTime || 0;
    const bodyExtrude = px(v.height * 0.52 * depthScale);
    const cabinExtrude = px(v.height * 0.48 * depthScale);
    const darken = stage === 1 ? 0 : stage === 2 ? -18 : stage === 3 ? -38 : -58;
    const bodyColor = shadeColor(v.color, darken);
    const accentColor = shadeColor(v.accentColor, darken);

    // Ground shadow
    rect(ctx, v.x + 4, v.y + 4, v.w, v.h, palette.shadowDeep);

    // Tires
    if (v.orientation === 'h') {
      rect(ctx, v.x + 6, v.y - 2, 10, 4, '#1b1f24');
      rect(ctx, v.x + v.w - 16, v.y - 2, 10, 4, '#1b1f24');
      rect(ctx, v.x + 6, v.y + v.h - 2, 10, 4, '#1b1f24');
      rect(ctx, v.x + v.w - 16, v.y + v.h - 2, 10, 4, '#1b1f24');
    } else {
      rect(ctx, v.x - 2, v.y + 6, 4, 10, '#1b1f24');
      rect(ctx, v.x - 2, v.y + v.h - 16, 4, 10, '#1b1f24');
      rect(ctx, v.x + v.w - 2, v.y + 6, 4, 10, '#1b1f24');
      rect(ctx, v.x + v.w - 2, v.y + v.h - 16, 4, 10, '#1b1f24');
    }

    // Lower chassis (extruded)
    const chassisTopY = v.y - bodyExtrude;
    rect(ctx, v.x, v.y + v.h - bodyExtrude, v.w, bodyExtrude, accentColor);
    rect(ctx, v.x, chassisTopY, v.w, v.h, bodyColor);

    // Headlights / taillights (dimmed/broken in Stages 2-4)
    const headlightCol = stage === 1 ? '#f5e8a3' : stage === 2 ? '#8f8864' : '#353a40';
    const taillightCol = stage <= 2 ? '#d64545' : '#4a2525';
    if (v.orientation === 'h') {
      rect(ctx, v.x + v.w - 3, chassisTopY + 4, 3, 5, headlightCol);
      rect(ctx, v.x + v.w - 3, chassisTopY + v.h - 9, 3, 5, headlightCol);
      rect(ctx, v.x, chassisTopY + 4, 3, 5, taillightCol);
      rect(ctx, v.x, chassisTopY + v.h - 9, 3, 5, taillightCol);
    } else {
      rect(ctx, v.x + 4, chassisTopY + v.h - 3, 5, 3, headlightCol);
      rect(ctx, v.x + v.w - 9, chassisTopY + v.h - 3, 5, 3, headlightCol);
      rect(ctx, v.x + 4, chassisTopY, 5, 3, taillightCol);
      rect(ctx, v.x + v.w - 9, chassisTopY, 5, 3, taillightCol);
    }

    // Upper cabin (stacked layer)
    const isVanLike = v.kind === 'van' || v.kind === 'ambulance' || v.kind === 'suv';
    const insetX = v.orientation === 'h' ? (isVanLike ? 6 : 12) : 4;
    const insetY = v.orientation === 'h' ? 4 : (isVanLike ? 6 : 12);
    const cabW = v.w - insetX * 2;
    const cabH = v.h - insetY * 2;
    const cabX = v.x + insetX;
    const cabBaseY = chassisTopY + insetY;
    const cabRoofY = cabBaseY - cabinExtrude;

    // Cabin side / windshield band
    rect(ctx, cabX, cabBaseY + cabH - cabinExtrude, cabW, cabinExtrude, '#2e3c4a');
    // Cabin roof
    const baseRoof = v.kind === 'police' ? '#e8edf2' : shadeColor(v.color, 18);
    const roofColor = shadeColor(baseRoof, darken);
    rect(ctx, cabX, cabRoofY, cabW, cabH, roofColor);

    // Windshield highlight (shattered in Stages 2-4)
    const glassCol = stage === 1 ? '#6aa6c7' : '#242a30';
    if (v.orientation === 'h') {
      rect(ctx, cabX + cabW - 5, cabRoofY + 2, 4, cabH - 4, glassCol);
    } else {
      rect(ctx, cabX + 2, cabRoofY + cabH - 5, cabW - 4, 4, glassCol);
    }

    // Special vehicle markings
    if (v.kind === 'police') {
      const lx = cabX + cabW / 2 - 4;
      const ly = cabRoofY + cabH / 2 - 2;
      rect(ctx, lx, ly, 4, 4, stage >= 3 ? '#592828' : '#e04848');
      rect(ctx, lx + 4, ly, 4, 4, stage >= 3 ? '#263a59' : '#4287f5');
    } else if (v.kind === 'ambulance') {
      const cx = cabX + cabW / 2;
      const cy = cabRoofY + cabH / 2;
      rect(ctx, cx - 5, cy - 2, 10, 4, stage >= 3 ? '#752929' : '#cc3b3b');
      rect(ctx, cx - 2, cy - 5, 4, 10, stage >= 3 ? '#752929' : '#cc3b3b');
    } else if (v.kind === 'taxi') {
      rect(ctx, cabX + cabW / 2 - 3, cabRoofY + cabH / 2 - 3, 6, 6, stage >= 3 ? '#806e24' : '#f5d442');
    }

    // Vehicle damage, smoke & fire cues in Stages 2-4
    const vHash = (v.x + v.y) % 3;
    if (stage >= 2) {
      rect(ctx, cabX + 3, cabRoofY + 3, 6, 4, '#2a2826');
      if (vHash === 0) {
        drawSmokePlume(ctx, cabX + cabW / 2, cabRoofY, t, stage >= 3 ? 1.2 : 0.7);
      }
    }
    if (stage >= 3 && vHash === 1) {
      drawPixelFire(ctx, cabX + cabW / 2 - 4, cabRoofY + 2, t);
      drawSmokePlume(ctx, cabX + cabW / 2, cabRoofY - 4, t + 1.1, 1.1);
    }
    if (stage === 4 && vHash === 2) {
      rect(ctx, v.x + 4, chassisTopY + 3, v.w - 8, v.h - 6, 'rgba(20, 18, 16, 0.45)');
      drawSmokePlume(ctx, cabX + cabW / 2, cabRoofY, t + 2.3, 1.0);
    }
  }

  /**
   * Draws an outer barricade segment (Jersey barrier or hazard roadblock).
   */
  function drawBarricade(ctx, bar, depthScale, palette) {
    const extrude = px(bar.height * depthScale);
    const topY = bar.y - extrude;

    rect(ctx, bar.x + 3, bar.y + 3, bar.w, bar.h, palette.shadow);

    // Front face
    rect(ctx, bar.x, bar.y + bar.h - extrude, bar.w, extrude, palette.barrierConcreteDark);
    // Top face
    rect(ctx, bar.x, topY, bar.w, bar.h, palette.barrierConcrete);

    if (bar.style === 'roadblock') {
      // Hazard stripes across top/front
      const step = 14;
      if (bar.orientation === 'h') {
        for (let sx = bar.x + 4; sx < bar.x + bar.w - 8; sx += step) {
          rect(ctx, sx, topY + 4, 7, bar.h - 8, palette.barrierStripeOrange);
          rect(ctx, sx + 7, topY + 4, 5, bar.h - 8, palette.barrierStripeDark);
        }
      } else {
        for (let sy = topY + 4; sy < topY + bar.h - 8; sy += step) {
          rect(ctx, bar.x + 4, sy, bar.w - 8, 7, palette.barrierStripeOrange);
          rect(ctx, bar.x + 4, sy + 7, bar.w - 8, 5, palette.barrierStripeDark);
        }
      }
    } else {
      // Concrete seam lines
      rect(ctx, bar.x + 2, topY + 2, bar.w - 4, 2, '#cdd4dc');
    }
  }

  /**
   * Draws sidewalk street props (trees, streetlights, manholes).
   */
  function drawStreetProp(ctx, prop, depthScale, palette, visualStage, visualTime) {
    const stage = Math.max(1, Math.min(4, visualStage || 1));
    const t = visualTime || 0;

    if (prop.kind === 'manhole') {
      rect(ctx, prop.x, prop.y, prop.w, prop.h, '#4a525e');
      rect(ctx, prop.x + 3, prop.y + 3, prop.w - 6, prop.h - 6, '#39404a');
      return;
    }

    if (prop.kind === 'tree') {
      const extrude = px(prop.height * depthScale);
      const cx = prop.x + prop.w / 2;
      const baseY = prop.y + prop.h;
      rect(ctx, prop.x + 4, prop.y + 4, prop.w, prop.h, palette.shadow);
      rect(ctx, prop.x - 2, prop.y, prop.w + 4, prop.h, stage >= 3 ? '#52575e' : '#7b848e');
      rect(ctx, cx - 2, baseY - extrude + 4, 4, extrude - 6, stage === 4 ? '#3d2e24' : palette.trunk);

      const canopyY = baseY - extrude - 6;
      if (stage === 1) {
        rect(ctx, cx - 12, canopyY, 24, 18, palette.foliageDark);
        rect(ctx, cx - 10, canopyY - 4, 20, 16, palette.foliageMid);
        rect(ctx, cx - 6, canopyY - 2, 12, 8, palette.foliageLight);
      } else if (stage === 2) {
        rect(ctx, cx - 12, canopyY, 24, 18, '#3d5939');
        rect(ctx, cx - 10, canopyY - 4, 20, 16, '#4f7045');
        rect(ctx, cx - 5, canopyY - 1, 10, 7, '#688a56');
      } else if (stage === 3) {
        rect(ctx, cx - 10, canopyY + 2, 20, 14, '#4a4332');
        rect(ctx, cx - 7, canopyY - 2, 14, 12, '#5e523a');
      } else {
        // Withered charred branches in Stage 4
        rect(ctx, cx - 8, canopyY + 6, 16, 3, '#382c24');
        rect(ctx, cx - 2, canopyY + 1, 4, 10, '#382c24');
      }
      return;
    }

    if (prop.kind === 'streetlight') {
      const extrude = px(prop.height * depthScale);
      const baseY = prop.y + prop.h;
      const hash = (prop.x + prop.y) % 4;
      rect(ctx, prop.x + 2, prop.y + 2, 6, 4, palette.shadow);
      rect(ctx, prop.x, baseY - extrude, 4, extrude, stage >= 3 ? '#323840' : '#49525e');
      rect(ctx, prop.x - 2, baseY - extrude - 3, 8, 4, '#2a3038');

      let lit = stage === 1;
      if (stage === 2) lit = hash !== 0 && Math.sin(t * 7 + prop.x) > -0.6;
      else if (stage === 3) lit = hash === 1 && Math.sin(t * 11 + prop.y) > 0.35;

      rect(ctx, prop.x - 1, baseY - extrude, 6, 2, lit ? '#f5e298' : '#3a4048');
    }
  }

  function drawSmokePlume(ctx, x, y, t, scale) {
    const s = scale || 1;
    for (let i = 0; i < 3; i++) {
      const phase = ((t * 0.7 + i * 0.33) % 1);
      const py = y - phase * 22 * s;
      const pxOff = Math.sin(t * 2 + i * 1.7) * 4 * s;
      const size = Math.round((5 + phase * 6) * s);
      ctx.fillStyle = `rgba(95, 102, 112, ${(0.55 * (1 - phase)).toFixed(2)})`;
      ctx.fillRect(px(x + pxOff - size / 2), px(py - size / 2), size, size);
    }
  }

  function drawPixelFire(ctx, x, y, t) {
    const flicker = Math.sin(t * 14 + x) > 0 ? 1 : 0;
    rect(ctx, x - 1, y - 4 - flicker, 10, 7 + flicker, '#d94e28');
    rect(ctx, x + 1, y - 6 - flicker, 6, 6, '#f08a24');
    rect(ctx, x + 2, y - 3, 4, 3, '#ffe066');
  }

  Game.PixelPrimitives = {
    rect,
    drawExtrudedBuilding,
    drawStackedVehicle,
    drawBarricade,
    drawStreetProp,
    drawSmokePlume,
    drawPixelFire,
  };
})(window);
