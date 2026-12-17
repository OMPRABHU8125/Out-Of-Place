(function (global) {
  'use strict';

  const Game = (global.TangledGame = global.TangledGame || {});

  Game.Config = {
    // Fixed world-space coordinate system (used by map geometry and future stages)
    WORLD_WIDTH: 1600,
    WORLD_HEIGHT: 1080,

    // Extra visual margin around the world so 2.5D extruded roofs & shadows never clip
    VIEW_PADDING_TOP: 72,
    VIEW_PADDING_BOTTOM: 28,
    VIEW_PADDING_X: 28,

    // 2.5D slightly-angled top-down projection factor
    // Vertical height in world units is projected upward by (height * DEPTH_SCALE)
    DEPTH_SCALE: 0.72,

    // Pixel-art grid unit for crisp snapping
    PIXEL_SIZE: 2,

    // Stage 2: Player & follow-camera settings
    PLAYER: {
      WIDTH: 20,
      HEIGHT: 20,
      SPEED: 210,
      ANIM_FPS: 8,
      START_X: 790,
      START_Y: 540,
    },

    CAMERA: {
      TARGET_VIEW_WIDTH: 840,
      TARGET_VIEW_HEIGHT: 540,
      FOLLOW_SMOOTHING: 8,
    },

    // Stage 3: Aiming, automatic firing & projectile settings
    WEAPON: {
      RANGE: 100,
      COOLDOWN: 0.5,
      PROJECTILE_SPEED: 760,
      PROJECTILE_RADIUS: 3,
      GUN_BARREL_LENGTH: 13,
      AIM_LINE_COLOR: 'rgba(255, 224, 102, 0.55)',
      AIM_LINE_ACTIVE_COLOR: 'rgba(255, 110, 90, 0.85)',
      PROJECTILE_COLOR: '#ffe066',
      PROJECTILE_CORE_COLOR: '#ffffff',
    },

    // Temporary Stage 3 test targets (disabled in normal gameplay)
    DEBUG: {
      ENABLE_TEST_TARGETS: false,
    },

    // Stage 1: Clean modern city palette
    PALETTE: {
      outerVoid: '#11161d',
      outerGround: '#1f2833',
      asphalt: '#343b46',
      asphaltDark: '#2b313b',
      asphaltSpeck: '#3d4552',
      sidewalk: '#9aa3ad',
      sidewalkTile: '#8b949f',
      curbLight: '#b8c0c8',
      curbShadow: '#616a75',
      roadLineYellow: '#e5b94c',
      roadLineWhite: '#dce3ea',
      crosswalk: '#d8dfe6',
      shadow: 'rgba(10, 14, 20, 0.34)',
      shadowDeep: 'rgba(8, 11, 16, 0.48)',
      barrierConcrete: '#b6bec6',
      barrierConcreteDark: '#7b848e',
      barrierStripeOrange: '#e67e22',
      barrierStripeDark: '#232830',
      foliageDark: '#2f6b43',
      foliageMid: '#3f8a57',
      foliageLight: '#58a86f',
      trunk: '#6e4e37',
    },
  };
})(window);
