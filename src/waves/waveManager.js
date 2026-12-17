(function (global) {
  'use strict';

  const Game = (global.TangledGame = global.TangledGame || {});

  /**
   * Manages endless 60-second waves, 3-second inter-wave breaks,
   * and progressive difficulty scaling without fixed wave caps.
   */
  function createWaveManager(config) {
    const cfg = config.WAVES;

    let waveNumber = 1;
    let phase = 'active'; // 'active' | 'break'
    let timeRemaining = cfg.WAVE_DURATION;
    let paused = false;

    function getDifficultyParams(wave) {
      const w = Math.max(1, wave);
      const n = w - 1;

      const maxActive = Math.round(
        cfg.BASE_MAX_ACTIVE +
          n * cfg.POPULATION_LINEAR_GROWTH +
          cfg.POPULATION_LOG_GROWTH * Math.log1p(n)
      );

      const spawnInterval =
        cfg.MIN_SPAWN_INTERVAL +
        (cfg.BASE_SPAWN_INTERVAL - cfg.MIN_SPAWN_INTERVAL) / (1 + cfg.SPAWN_DECAY_RATE * n);

      const speedMultiplier = 1 + cfg.SPEED_SCALE_COEFF * Math.pow(n, cfg.SPEED_SCALE_EXP);

      const bigZombieChance =
        cfg.BASE_BIG_CHANCE +
        (cfg.MAX_BIG_CHANCE - cfg.BASE_BIG_CHANCE) * (1 - Math.exp(-cfg.BIG_CHANCE_RATE * n));

      return {
        wave: w,
        maxActive,
        spawnInterval,
        speedMultiplier,
        bigZombieChance,
      };
    }

    function buildSnapshot(waveStarted, breakStarted) {
      return {
        waveNumber,
        nextWaveNumber: phase === 'break' ? waveNumber + 1 : waveNumber,
        phase,
        isBreak: phase === 'break',
        timeRemaining: Math.max(0, timeRemaining),
        waveStarted: Boolean(waveStarted),
        breakStarted: Boolean(breakStarted),
        difficulty: getDifficultyParams(waveNumber),
      };
    }

    function update(dt) {
      if (paused || dt <= 0) {
        return buildSnapshot(false, false);
      }

      let remainingDt = dt;
      let waveStarted = false;
      let breakStarted = false;

      // Consume dt cleanly across phase boundaries
      while (remainingDt > 0) {
        if (remainingDt < timeRemaining) {
          timeRemaining -= remainingDt;
          remainingDt = 0;
        } else {
          remainingDt -= timeRemaining;
          if (phase === 'active') {
            phase = 'break';
            timeRemaining = cfg.BREAK_DURATION;
            breakStarted = true;
          } else {
            waveNumber += 1;
            phase = 'active';
            timeRemaining = cfg.WAVE_DURATION;
            waveStarted = true;
          }
        }
      }

      return buildSnapshot(waveStarted, breakStarted);
    }

    function reset() {
      waveNumber = 1;
      phase = 'active';
      timeRemaining = cfg.WAVE_DURATION;
      paused = false;
      return buildSnapshot(true, false);
    }

    function setPaused(value) {
      paused = Boolean(value);
    }

    return {
      update,
      reset,
      setPaused,
      getDifficultyParams,
      isPaused: function () {
        return paused;
      },
      getState: function () {
        return buildSnapshot(false, false);
      },
    };
  }

  Game.WaveManager = {
    create: createWaveManager,
  };
})(window);
