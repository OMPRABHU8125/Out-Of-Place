(function (global) {
  'use strict';

  const Game = (global.TangledGame = global.TangledGame || {});

  const KEYS = ['w', 'a', 's', 'd'];
  const DIRECTIONS = ['up', 'down', 'left', 'right'];

  const DEFAULT_MAPPING = { w: 'up', a: 'left', s: 'down', d: 'right' };

  /**
   * Manages randomized WASD -> direction permutations on a pause-compatible
   * 10-second cycle with a 2-second pre-remap warning window.
   */
  function createRandomizedControls(config) {
    const cfg = config.CONTROLS;
    const remapInterval = cfg.REMAP_INTERVAL;
    const warningDuration = cfg.WARNING_DURATION;
    let disableRandomization = Boolean(cfg.DISABLE_RANDOMIZATION);

    let currentMapping = { ...DEFAULT_MAPPING };
    let timeUntilRemap = remapInterval;
    let paused = false;

    function mappingsEqual(a, b) {
      for (let i = 0; i < KEYS.length; i++) {
        const k = KEYS[i];
        if (a[k] !== b[k]) return false;
      }
      return true;
    }

    function generatePermutation(avoidPrevious) {
      const shuffled = DIRECTIONS.slice();
      let candidate = null;

      // Retry if identical to previous mapping so each remap produces a real change
      for (let attempt = 0; attempt < 8; attempt++) {
        for (let i = shuffled.length - 1; i > 0; i--) {
          const j = Math.floor(Math.random() * (i + 1));
          const tmp = shuffled[i];
          shuffled[i] = shuffled[j];
          shuffled[j] = tmp;
        }

        candidate = {
          w: shuffled[0],
          a: shuffled[1],
          s: shuffled[2],
          d: shuffled[3],
        };

        if (!avoidPrevious || !mappingsEqual(candidate, currentMapping)) {
          break;
        }
      }

      return candidate;
    }

    function remapNow() {
      if (disableRandomization) {
        currentMapping = { ...DEFAULT_MAPPING };
        return { ...currentMapping };
      }
      currentMapping = generatePermutation(true);
      return { ...currentMapping };
    }

    function update(dt) {
      if (disableRandomization) {
        return {
          remapped: false,
          isWarning: false,
          secondsRemaining: remapInterval,
          mapping: { ...currentMapping },
          disabled: true,
        };
      }

      if (paused || dt <= 0) {
        return {
          remapped: false,
          isWarning: timeUntilRemap <= warningDuration,
          secondsRemaining: timeUntilRemap,
          mapping: { ...currentMapping },
        };
      }

      timeUntilRemap -= dt;
      let remapped = false;

      if (timeUntilRemap <= 0) {
        remapNow();
        // Preserve cycle cadence without losing fractional frame time
        timeUntilRemap = remapInterval + (timeUntilRemap % remapInterval);
        if (timeUntilRemap <= 0) timeUntilRemap = remapInterval;
        remapped = true;
      }

      return {
        remapped,
        isWarning: timeUntilRemap <= warningDuration,
        secondsRemaining: timeUntilRemap,
        mapping: { ...currentMapping },
      };
    }

    function reset() {
      currentMapping = disableRandomization ? { ...DEFAULT_MAPPING } : generatePermutation(false);
      timeUntilRemap = remapInterval;
      paused = false;
      return { ...currentMapping };
    }

    function setPaused(value) {
      paused = Boolean(value);
    }

    function setDisabled(value) {
      disableRandomization = Boolean(value);
      if (disableRandomization) {
        currentMapping = { ...DEFAULT_MAPPING };
      }
      timeUntilRemap = remapInterval;
    }

    return {
      update,
      reset,
      remapNow,
      setPaused,
      setDisabled,
      isDisabled: function () {
        return disableRandomization;
      },
      isPaused: function () {
        return paused;
      },
      getMapping: function () {
        return { ...currentMapping };
      },
      getTimeRemaining: function () {
        return timeUntilRemap;
      },
      isWarningActive: function () {
        return timeUntilRemap <= warningDuration;
      },
    };
  }

  Game.RandomizedControls = {
    create: createRandomizedControls,
    KEYS,
    DIRECTIONS,
  };
})(window);
