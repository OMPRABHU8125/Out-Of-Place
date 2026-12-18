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

    // Stage 2 & 5: Player, camera & health/combat settings
    PLAYER: {
      WIDTH: 20,
      HEIGHT: 20,
      SPEED: 210,
      ANIM_FPS: 8,
      START_X: 790,
      START_Y: 540,
      MAX_HEALTH: 100,
      CONTACT_COOLDOWN: 0.75,
      KNOCKBACK_SPEED: 340,
      KNOCKBACK_DURATION: 0.16,
      REGEN_DELAY: 5.0,
      REGEN_INTERVAL: 5.0,
      REGEN_AMOUNT: 10,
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

    // Stage 4: Zombie spawning, movement & combat settings
    ZOMBIES: {
      SPAWN_INTERVAL: 1.6,
      INITIAL_SPAWN_COUNT: 6,
      MAX_ACTIVE: 28,
      MIN_SPAWN_DISTANCE_FROM_PLAYER: 260,
      NAV_CELL_SIZE: 32,
      SEPARATION_PADDING: 8,
      SEPARATION_STRENGTH: 95,
      TYPES: {
        small: {
          w: 18,
          h: 18,
          speed: 118,
          maxHits: 1,
          contactDamage: 5,
          pickupDropChance: 0.5,
          animFps: 9,
          spawnWeight: 0.65,
        },
        big: {
          w: 26,
          h: 26,
          speed: 72,
          maxHits: 2,
          contactDamage: 10,
          pickupDropChance: 0,
          animFps: 6,
          spawnWeight: 0.35,
        },
      },
    },

    // Stage 5: Health pickup settings
    PICKUPS: {
      SIZE: 14,
      HEALTH_RESTORE: 25,
    },

    // Random Ability System (replaces randomized controls)
    ABILITIES: {
      INTERVAL: 2.0,
      DASH_SPEED: 720,
      DASH_DURATION: 0.22,
      TELEPORT_BLINK_DURATION: 0.65,
      TELEPORT_MIN_DIST: 110,
      TELEPORT_MAX_DIST: 360,
      TELEPORT_ZOMBIE_SAFE_RADIUS: 48,
    },

    // Stage 7: Endless wave & difficulty progression
    WAVES: {
      WAVE_DURATION: 5.0,
      BREAK_DURATION: 3.0,
      BASE_MAX_ACTIVE: 14,
      POPULATION_LINEAR_GROWTH: 3.5,
      POPULATION_LOG_GROWTH: 6.0,
      BASE_SPAWN_INTERVAL: 1.45,
      MIN_SPAWN_INTERVAL: 0.28,
      SPAWN_DECAY_RATE: 0.22,
      SPEED_SCALE_COEFF: 0.055,
      SPEED_SCALE_EXP: 0.75,
      BASE_BIG_CHANCE: 0.30,
      MAX_BIG_CHANCE: 0.72,
      BIG_CHANCE_RATE: 0.14,
    },

    // Stage 8: Synchronized city & survivor visual progression milestones
    VISUAL_PROGRESSION: {
      TRANSITION_DURATION: 2.6,
      MILESTONE_WAVES: {
        2: 3,
        3: 5,
        4: 7,
      },
    },

    // Stage 9: Scoring & local persistence
    SCORING: {
      POINTS_PER_SECOND: 10,
      POINTS_PER_KILL: 50,
      HIGH_SCORE_STORAGE_KEY: 'one_more_try_high_score_v1',
      SETTINGS_STORAGE_KEY: 'one_more_try_settings_v1',
    },

    // Stage 10: Audio & visual feedback settings
    AUDIO: {
      DEFAULT_SFX_VOLUME: 0.6,
      DEFAULT_MUTED: false,
    },

    EFFECTS: {
      MAX_PARTICLES: 120,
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
