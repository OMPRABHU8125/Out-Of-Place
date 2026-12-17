(function (global) {
  'use strict';

  const Game = (global.TangledGame = global.TangledGame || {});

  /**
   * Pure geometry and metadata representation of the Stage 1 compact modern city.
   * Kept completely separate from rendering so future stages can reuse roads,
   * solid obstacles, intersections, and bounds for collision and navigation.
   */
  function createCityLayout(config) {
    const worldWidth = config.WORLD_WIDTH;
    const worldHeight = config.WORLD_HEIGHT;

    const playableBounds = {
      x: 48,
      y: 48,
      w: worldWidth - 96,
      h: worldHeight - 96,
    };

    // Interconnected road segments (vertical avenues and horizontal streets)
    const verticalRoads = [
      { id: 'road-v0', x: 48, y: 48, w: 124, h: 984, axis: 'v', lanes: 2, isPerimeter: true },
      { id: 'road-v1', x: 524, y: 48, w: 128, h: 984, axis: 'v', lanes: 2, isPerimeter: false },
      { id: 'road-v2', x: 948, y: 48, w: 128, h: 984, axis: 'v', lanes: 2, isPerimeter: false },
      { id: 'road-v3', x: 1428, y: 48, w: 124, h: 984, axis: 'v', lanes: 2, isPerimeter: true },
    ];

    const horizontalRoads = [
      { id: 'road-h0', x: 48, y: 48, w: 1504, h: 124, axis: 'h', lanes: 2, isPerimeter: true },
      { id: 'road-h1', x: 48, y: 484, w: 1504, h: 132, axis: 'h', lanes: 2, isPerimeter: false, isBoulevard: true },
      { id: 'road-h2', x: 48, y: 908, w: 1504, h: 124, axis: 'h', lanes: 2, isPerimeter: true },
    ];

    const roads = [...verticalRoads, ...horizontalRoads];

    // Open intersections computed from vertical x horizontal road crossings
    const intersections = [];
    for (const vRoad of verticalRoads) {
      for (const hRoad of horizontalRoads) {
        intersections.push({
          id: `int-${vRoad.id}-${hRoad.id}`,
          x: vRoad.x,
          y: hRoad.y,
          w: vRoad.w,
          h: hRoad.h,
          cx: vRoad.x + vRoad.w / 2,
          cy: hRoad.y + hRoad.h / 2,
        });
      }
    }

    // 6 city blocks (3 columns x 2 rows) with sidewalk aprons
    const sidewalkMargin = 22;
    const blocks = [
      { id: 'block-nw', x: 172, y: 172, w: 352, h: 312, sidewalk: sidewalkMargin },
      { id: 'block-nc', x: 652, y: 172, w: 296, h: 312, sidewalk: sidewalkMargin },
      { id: 'block-ne', x: 1076, y: 172, w: 352, h: 312, sidewalk: sidewalkMargin },
      { id: 'block-sw', x: 172, y: 616, w: 352, h: 292, sidewalk: sidewalkMargin },
      { id: 'block-sc', x: 652, y: 616, w: 296, h: 292, sidewalk: sidewalkMargin },
      { id: 'block-se', x: 1076, y: 616, w: 352, h: 292, sidewalk: sidewalkMargin },
    ];

    // Buildings: tightly fitted inside block lots (no narrow exploitable hiding gaps)
    const buildings = [
      // Block NW (lot: 194..502, 194..462 -> 308 x 268)
      {
        id: 'bldg-nw-office',
        x: 194,
        y: 194,
        w: 172,
        h: 150,
        height: 68,
        kind: 'office',
        roofColor: '#5c6b7a',
        wallColor: '#8d9aa8',
        trimColor: '#c3ccd6',
        windowColor: '#69a7c7',
        roofDetail: 'hvac',
      },
      {
        id: 'bldg-nw-cafe',
        x: 366,
        y: 194,
        w: 136,
        h: 150,
        height: 44,
        kind: 'retail',
        roofColor: '#7a5a4a',
        wallColor: '#b98d72',
        trimColor: '#e2cbb8',
        windowColor: '#82bdd6',
        awningColor: '#c94c38',
        roofDetail: 'skylight',
      },
      {
        id: 'bldg-nw-apartments',
        x: 194,
        y: 344,
        w: 308,
        h: 118,
        height: 54,
        kind: 'apartment',
        roofColor: '#685f59',
        wallColor: '#a89687',
        trimColor: '#d4c6b8',
        windowColor: '#6d9cb5',
        roofDetail: 'vents',
      },

      // Block NC (lot: 674..926, 194..462 -> 252 x 268)
      {
        id: 'bldg-nc-tower',
        x: 674,
        y: 194,
        w: 252,
        h: 148,
        height: 82,
        kind: 'tower',
        roofColor: '#4c5b6e',
        wallColor: '#788fa6',
        trimColor: '#b9cadb',
        windowColor: '#7ac4e0',
        roofDetail: 'helipad',
      },
      {
        id: 'bldg-nc-market',
        x: 674,
        y: 342,
        w: 252,
        h: 120,
        height: 40,
        kind: 'market',
        roofColor: '#64706a',
        wallColor: '#98a69d',
        trimColor: '#d0dbd4',
        windowColor: '#7db5c9',
        awningColor: '#2d8263',
        roofDetail: 'hvac',
      },

      // Block NE (lot: 1098..1406, 194..462 -> 308 x 268)
      {
        id: 'bldg-ne-clinic',
        x: 1098,
        y: 194,
        w: 184,
        h: 144,
        height: 56,
        kind: 'civic',
        roofColor: '#737d87',
        wallColor: '#cfd6de',
        trimColor: '#eef2f6',
        windowColor: '#6ca8c7',
        roofDetail: 'cross',
      },
      {
        id: 'bldg-ne-garage',
        x: 1282,
        y: 194,
        w: 124,
        h: 268,
        height: 48,
        kind: 'parking',
        roofColor: '#6d747d',
        wallColor: '#8d949e',
        trimColor: '#b9c0c9',
        windowColor: '#3f4650',
        roofDetail: 'parking',
      },
      {
        id: 'bldg-ne-diner',
        x: 1098,
        y: 338,
        w: 184,
        h: 124,
        height: 38,
        kind: 'retail',
        roofColor: '#5d6b75',
        wallColor: '#a6b3bd',
        trimColor: '#dce3e8',
        windowColor: '#7bbad6',
        awningColor: '#356fa8',
        roofDetail: 'vents',
      },

      // Block SW (lot: 194..502, 638..886 -> 308 x 248)
      {
        id: 'bldg-sw-lofts',
        x: 194,
        y: 638,
        w: 188,
        h: 132,
        height: 58,
        kind: 'apartment',
        roofColor: '#6d574c',
        wallColor: '#9e6b56',
        trimColor: '#d1b5a5',
        windowColor: '#6b9eb8',
        roofDetail: 'skylight',
      },
      {
        id: 'bldg-sw-tech',
        x: 382,
        y: 638,
        w: 120,
        h: 248,
        height: 64,
        kind: 'office',
        roofColor: '#4c5766',
        wallColor: '#7d8a9c',
        trimColor: '#c0cad6',
        windowColor: '#74bddb',
        roofDetail: 'hvac',
      },
      {
        id: 'bldg-sw-pharmacy',
        x: 194,
        y: 770,
        w: 188,
        h: 116,
        height: 40,
        kind: 'retail',
        roofColor: '#5c6e69',
        wallColor: '#a1b5af',
        trimColor: '#dbe8e4',
        windowColor: '#79b8cc',
        awningColor: '#3b8c6e',
        roofDetail: 'vents',
      },

      // Block SC (lot: 674..926, 638..886 -> 252 x 248)
      {
        id: 'bldg-sc-plaza',
        x: 674,
        y: 638,
        w: 252,
        h: 122,
        height: 52,
        kind: 'office',
        roofColor: '#5a6370',
        wallColor: '#939da8',
        trimColor: '#ced5de',
        windowColor: '#71b2d1',
        roofDetail: 'skylight',
      },
      {
        id: 'bldg-sc-bank',
        x: 674,
        y: 760,
        w: 252,
        h: 126,
        height: 62,
        kind: 'civic',
        roofColor: '#6e6a63',
        wallColor: '#b5afa4',
        trimColor: '#e3ded6',
        windowColor: '#5e8fa8',
        roofDetail: 'hvac',
      },

      // Block SE (lot: 1098..1406, 638..886 -> 308 x 248)
      {
        id: 'bldg-se-hotel',
        x: 1098,
        y: 638,
        w: 176,
        h: 248,
        height: 74,
        kind: 'tower',
        roofColor: '#585c6b',
        wallColor: '#8d92a6',
        trimColor: '#cbd0e0',
        windowColor: '#78b8d6',
        roofDetail: 'hvac',
      },
      {
        id: 'bldg-se-studio',
        x: 1274,
        y: 638,
        w: 132,
        h: 126,
        height: 46,
        kind: 'retail',
        roofColor: '#735b52',
        wallColor: '#b88c7b',
        trimColor: '#e3c9be',
        windowColor: '#7fb9cf',
        awningColor: '#b84b44',
        roofDetail: 'vents',
      },
      {
        id: 'bldg-se-depot',
        x: 1274,
        y: 764,
        w: 132,
        h: 122,
        height: 42,
        kind: 'market',
        roofColor: '#5b666e',
        wallColor: '#8b99a3',
        trimColor: '#c9d4dc',
        windowColor: '#6ca2bd',
        roofDetail: 'skylight',
      },
    ];

    // Parked vehicles along curbs (clear of intersections)
    const vehicles = [
      { id: 'veh-1', x: 248, y: 138, w: 54, h: 28, orientation: 'h', kind: 'sedan', color: '#3b6ea5', accentColor: '#264b73', height: 18 },
      { id: 'veh-2', x: 384, y: 138, w: 60, h: 30, orientation: 'h', kind: 'taxi', color: '#e0b336', accentColor: '#9c7818', height: 18 },
      { id: 'veh-3', x: 742, y: 138, w: 64, h: 32, orientation: 'h', kind: 'van', color: '#d7dde3', accentColor: '#9aa4b0', height: 24 },
      { id: 'veh-4', x: 1180, y: 138, w: 58, h: 30, orientation: 'h', kind: 'police', color: '#263447', accentColor: '#e6ecf2', height: 19 },
      { id: 'veh-5', x: 1320, y: 446, w: 56, h: 28, orientation: 'h', kind: 'sedan', color: '#b54545', accentColor: '#7a2727', height: 18 },
      { id: 'veh-6', x: 256, y: 448, w: 62, h: 30, orientation: 'h', kind: 'suv', color: '#456b52', accentColor: '#2b4735', height: 21 },
      { id: 'veh-7', x: 760, y: 622, w: 68, h: 32, orientation: 'h', kind: 'ambulance', color: '#e8edf2', accentColor: '#cc3b3b', height: 24 },
      { id: 'veh-8', x: 364, y: 914, w: 54, h: 28, orientation: 'h', kind: 'sedan', color: '#6b7785', accentColor: '#48525e', height: 18 },
      { id: 'veh-9', x: 1190, y: 914, w: 60, h: 30, orientation: 'h', kind: 'suv', color: '#7c5338', accentColor: '#523420', height: 21 },

      // Vertical curb-parked vehicles
      { id: 'veh-10', x: 136, y: 274, w: 28, h: 56, orientation: 'v', kind: 'sedan', color: '#4c7b9e', accentColor: '#31536e', height: 18 },
      { id: 'veh-11', x: 490, y: 266, w: 30, h: 62, orientation: 'v', kind: 'van', color: '#cfd6de', accentColor: '#8e98a3', height: 24 },
      { id: 'veh-12', x: 658, y: 700, w: 28, h: 56, orientation: 'v', kind: 'taxi', color: '#e0b336', accentColor: '#9c7818', height: 18 },
      { id: 'veh-13', x: 1082, y: 292, w: 30, h: 58, orientation: 'v', kind: 'police', color: '#263447', accentColor: '#e6ecf2', height: 19 },
      { id: 'veh-14', x: 1434, y: 710, w: 30, h: 60, orientation: 'v', kind: 'suv', color: '#8f4747', accentColor: '#5e2b2b', height: 21 },
    ];

    // Outer barricades forming a clear, continuous playable boundary
    const barricades = buildOuterBarricades(worldWidth, worldHeight);

    // Sidewalk street furniture (trees, streetlights, hydrants)
    const props = buildStreetProps(blocks, intersections);

    return {
      worldWidth,
      worldHeight,
      playableBounds,
      roads,
      verticalRoads,
      horizontalRoads,
      intersections,
      blocks,
      buildings,
      vehicles,
      barricades,
      props,

      /**
       * Returns all solid obstacle rectangles for future collision/pathfinding stages.
       */
      getSolidObstacles: function () {
        return [
          ...buildings.map((b) => ({ id: b.id, x: b.x, y: b.y, w: b.w, h: b.h, category: 'building' })),
          ...vehicles.map((v) => ({ id: v.id, x: v.x, y: v.y, w: v.w, h: v.h, category: 'vehicle' })),
          ...barricades.map((bar) => ({ id: bar.id, x: bar.x, y: bar.y, w: bar.w, h: bar.h, category: 'barricade' })),
        ];
      },

      isPointInPlayableBounds: function (x, y) {
        return (
          x >= playableBounds.x &&
          x <= playableBounds.x + playableBounds.w &&
          y >= playableBounds.y &&
          y <= playableBounds.y + playableBounds.h
        );
      },
    };
  }

  function buildOuterBarricades(worldWidth, worldHeight) {
    const list = [];
    const margin = 20;
    const thickness = 28;
    const segLen = 92;
    const roadGateCentersX = [110, 588, 1012, 1490];
    const roadGateCentersY = [110, 550, 970];

    // Top & bottom perimeter barriers
    for (let x = margin; x < worldWidth - margin; x += segLen) {
      const w = Math.min(segLen, worldWidth - margin - x);
      const cx = x + w / 2;
      const isGate = roadGateCentersX.some((gx) => Math.abs(cx - gx) < 70);
      list.push({
        id: `bar-top-${x}`,
        x,
        y: margin,
        w,
        h: thickness,
        orientation: 'h',
        style: isGate ? 'roadblock' : 'jersey',
        height: isGate ? 22 : 18,
      });
      list.push({
        id: `bar-bot-${x}`,
        x,
        y: worldHeight - margin - thickness,
        w,
        h: thickness,
        orientation: 'h',
        style: isGate ? 'roadblock' : 'jersey',
        height: isGate ? 22 : 18,
      });
    }

    // Left & right perimeter barriers
    for (let y = margin + thickness; y < worldHeight - margin - thickness; y += segLen) {
      const h = Math.min(segLen, worldHeight - margin - thickness - y);
      const cy = y + h / 2;
      const isGate = roadGateCentersY.some((gy) => Math.abs(cy - gy) < 70);
      list.push({
        id: `bar-left-${y}`,
        x: margin,
        y,
        w: thickness,
        h,
        orientation: 'v',
        style: isGate ? 'roadblock' : 'jersey',
        height: isGate ? 22 : 18,
      });
      list.push({
        id: `bar-right-${y}`,
        x: worldWidth - margin - thickness,
        y,
        w: thickness,
        h,
        orientation: 'v',
        style: isGate ? 'roadblock' : 'jersey',
        height: isGate ? 22 : 18,
      });
    }

    return list;
  }

  function buildStreetProps(blocks, intersections) {
    const props = [];

    // Corner streetlights on each block's sidewalk corners
    for (const b of blocks) {
      const inset = 10;
      const corners = [
        { x: b.x + inset, y: b.y + inset },
        { x: b.x + b.w - inset, y: b.y + inset },
        { x: b.x + inset, y: b.y + b.h - inset },
        { x: b.x + b.w - inset, y: b.y + b.h - inset },
      ];
      corners.forEach((c, idx) => {
        props.push({
          id: `lamp-${b.id}-${idx}`,
          kind: 'streetlight',
          x: c.x,
          y: c.y,
          w: 6,
          h: 6,
          height: 36,
        });
      });

      // Sidewalk trees along horizontal block edges
      props.push({
        id: `tree-${b.id}-n`,
        kind: 'tree',
        x: b.x + b.w / 2 - 8,
        y: b.y + 4,
        w: 16,
        h: 14,
        height: 28,
      });
      props.push({
        id: `tree-${b.id}-s`,
        kind: 'tree',
        x: b.x + b.w / 2 - 8,
        y: b.y + b.h - 18,
        w: 16,
        h: 14,
        height: 28,
      });
    }

    // Manhole covers in road intersections
    for (const inter of intersections) {
      props.push({
        id: `manhole-${inter.id}`,
        kind: 'manhole',
        x: inter.cx - 8,
        y: inter.cy - 6,
        w: 16,
        h: 12,
        height: 0,
      });
    }

    return props;
  }

  Game.CityLayout = {
    create: createCityLayout,
  };
})(window);
