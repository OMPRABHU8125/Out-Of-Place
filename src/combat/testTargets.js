(function (global) {
  'use strict';

  const Game = (global.TangledGame = global.TangledGame || {});

  /**
   * Temporary Stage 3 test target holder for verifying aiming and
   * non-piercing automatic shooting before Stage 4 introduces zombies.
   * Disabled by default in normal gameplay.
   */
  function createTestTargets(config) {
    let enabled = Boolean(config.DEBUG && config.DEBUG.ENABLE_TEST_TARGETS);

    const targets = [
      { id: 'test-target-1', x: 910, y: 530, w: 22, h: 28, active: true, hitCount: 0 },
      { id: 'test-target-2', x: 960, y: 530, w: 22, h: 28, active: true, hitCount: 0 },
    ];

    return {
      isEnabled: function () {
        return enabled;
      },
      setEnabled: function (value) {
        enabled = Boolean(value);
      },
      getTargets: function () {
        return enabled ? targets : [];
      },
      recordHit: function (target) {
        if (target && typeof target.hitCount === 'number') {
          target.hitCount += 1;
        }
      },
    };
  }

  Game.TestTargets = {
    create: createTestTargets,
  };
})(window);
