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
  function drawExtrudedBuilding(ctx, b, depthScale, palette) {
    const extrude = px(b.height * depthScale);
    const roofY = b.y - extrude;

    // Ground cast shadow (bottom-right)
    rect(ctx, b.x + 8, b.y + 8, b.w, b.h, palette.shadow);

    // South-facing vertical facade
    const wallTop = b.y + b.h - extrude;
    rect(ctx, b.x, wallTop, b.w, extrude, b.wallColor);

    // Subtle right-side shading on facade
    rect(ctx, b.x + b.w - 6, wallTop, 6, extrude, shadeColor(b.wallColor, -20));

    // Base plinth
    rect(ctx, b.x, b.y + b.h - 6, b.w, 6, shadeColor(b.wallColor, -32));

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
        rect(ctx, wx, wy, winW, winH, b.windowColor);
        // Window highlight pixel
        rect(ctx, wx + 1, wy + 1, 3, 2, '#bfe8f7');
      }
    }

    // Storefront awning if retail
    if (b.awningColor) {
      const awningY = b.y + b.h - 14;
      rect(ctx, b.x + 8, awningY, b.w - 16, 6, b.awningColor);
      for (let sx = b.x + 10; sx < b.x + b.w - 12; sx += 12) {
        rect(ctx, sx, awningY, 5, 6, '#f2f5f7');
      }
    }

    // Roof surface
    rect(ctx, b.x, roofY, b.w, b.h, b.roofColor);

    // Parapet trim around roof
    const p = 5;
    rect(ctx, b.x, roofY, b.w, p, b.trimColor);
    rect(ctx, b.x, roofY + b.h - p, b.w, p, shadeColor(b.trimColor, -18));
    rect(ctx, b.x, roofY, p, b.h, b.trimColor);
    rect(ctx, b.x + b.w - p, roofY, p, b.h, shadeColor(b.trimColor, -18));

    // Inner parapet shadow
    rect(ctx, b.x + p, roofY + p, b.w - p * 2, 3, shadeColor(b.roofColor, -22));

    // Rooftop details
    drawRoofDetail(ctx, b, roofY);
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
  function drawStackedVehicle(ctx, v, depthScale, palette) {
    const bodyExtrude = px(v.height * 0.52 * depthScale);
    const cabinExtrude = px(v.height * 0.48 * depthScale);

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
    rect(ctx, v.x, v.y + v.h - bodyExtrude, v.w, bodyExtrude, v.accentColor);
    rect(ctx, v.x, chassisTopY, v.w, v.h, v.color);

    // Headlights / taillights
    if (v.orientation === 'h') {
      rect(ctx, v.x + v.w - 3, chassisTopY + 4, 3, 5, '#f5e8a3');
      rect(ctx, v.x + v.w - 3, chassisTopY + v.h - 9, 3, 5, '#f5e8a3');
      rect(ctx, v.x, chassisTopY + 4, 3, 5, '#d64545');
      rect(ctx, v.x, chassisTopY + v.h - 9, 3, 5, '#d64545');
    } else {
      rect(ctx, v.x + 4, chassisTopY + v.h - 3, 5, 3, '#f5e8a3');
      rect(ctx, v.x + v.w - 9, chassisTopY + v.h - 3, 5, 3, '#f5e8a3');
      rect(ctx, v.x + 4, chassisTopY, 5, 3, '#d64545');
      rect(ctx, v.x + v.w - 9, chassisTopY, 5, 3, '#d64545');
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
    const roofColor = v.kind === 'police' ? '#e8edf2' : shadeColor(v.color, 18);
    rect(ctx, cabX, cabRoofY, cabW, cabH, roofColor);

    // Windshield highlight
    if (v.orientation === 'h') {
      rect(ctx, cabX + cabW - 5, cabRoofY + 2, 4, cabH - 4, '#6aa6c7');
    } else {
      rect(ctx, cabX + 2, cabRoofY + cabH - 5, cabW - 4, 4, '#6aa6c7');
    }

    // Special vehicle markings
    if (v.kind === 'police') {
      const lx = cabX + cabW / 2 - 4;
      const ly = cabRoofY + cabH / 2 - 2;
      rect(ctx, lx, ly, 4, 4, '#e04848');
      rect(ctx, lx + 4, ly, 4, 4, '#4287f5');
    } else if (v.kind === 'ambulance') {
      const cx = cabX + cabW / 2;
      const cy = cabRoofY + cabH / 2;
      rect(ctx, cx - 5, cy - 2, 10, 4, '#cc3b3b');
      rect(ctx, cx - 2, cy - 5, 4, 10, '#cc3b3b');
    } else if (v.kind === 'taxi') {
      rect(ctx, cabX + cabW / 2 - 3, cabRoofY + cabH / 2 - 3, 6, 6, '#f5d442');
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
  function drawStreetProp(ctx, prop, depthScale, palette) {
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
      // Planter box
      rect(ctx, prop.x - 2, prop.y, prop.w + 4, prop.h, '#7b848e');
      // Trunk
      rect(ctx, cx - 2, baseY - extrude + 4, 4, extrude - 6, palette.trunk);
      // Layered pixel canopy
      const canopyY = baseY - extrude - 6;
      rect(ctx, cx - 12, canopyY, 24, 18, palette.foliageDark);
      rect(ctx, cx - 10, canopyY - 4, 20, 16, palette.foliageMid);
      rect(ctx, cx - 6, canopyY - 2, 12, 8, palette.foliageLight);
      return;
    }

    if (prop.kind === 'streetlight') {
      const extrude = px(prop.height * depthScale);
      const baseY = prop.y + prop.h;
      rect(ctx, prop.x + 2, prop.y + 2, 6, 4, palette.shadow);
      rect(ctx, prop.x, baseY - extrude, 4, extrude, '#49525e');
      // Lamp head
      rect(ctx, prop.x - 2, baseY - extrude - 3, 8, 4, '#2a3038');
      rect(ctx, prop.x - 1, baseY - extrude, 6, 2, '#f5e298');
    }
  }

  Game.PixelPrimitives = {
    rect,
    drawExtrudedBuilding,
    drawStackedVehicle,
    drawBarricade,
    drawStreetProp,
  };
})(window);
