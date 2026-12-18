(function (global) {
  'use strict';

  const Game = (global.TangledGame = global.TangledGame || {});

  /**
   * Centralized scoring, time formatting, and local browser storage
   * for high scores and practical game settings.
   */
  function createScoreManager(config) {
    const cfg = config.SCORING;
    const highScoreKey = cfg.HIGH_SCORE_STORAGE_KEY;
    const settingsKey = cfg.SETTINGS_STORAGE_KEY;

    function calculateScore(survivalSeconds, kills) {
      const timePts = Math.floor(Math.max(0, survivalSeconds)) * cfg.POINTS_PER_SECOND;
      const killPts = Math.max(0, kills) * cfg.POINTS_PER_KILL;
      return timePts + killPts;
    }

    function formatTime(totalSeconds) {
      const clamped = Math.max(0, Math.floor(totalSeconds));
      const mins = Math.floor(clamped / 60);
      const secs = clamped % 60;
      return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
    }

    function getHighScore() {
      try {
        const raw = global.localStorage.getItem(highScoreKey);
        const parsed = raw ? parseInt(raw, 10) : 0;
        return Number.isFinite(parsed) && parsed > 0 ? parsed : 0;
      } catch (e) {
        return 0;
      }
    }

    function saveHighScore(score) {
      const current = getHighScore();
      const candidate = Math.max(0, Math.floor(score));
      if (candidate > current) {
        try {
          global.localStorage.setItem(highScoreKey, String(candidate));
        } catch (e) {
          // Ignore storage quota / privacy mode errors
        }
        return { highScore: candidate, isNewRecord: true };
      }
      return { highScore: current, isNewRecord: false };
    }

    function resetHighScore() {
      try {
        global.localStorage.removeItem(highScoreKey);
      } catch (e) {
        // Ignore storage errors
      }
      return 0;
    }

    function getDefaultSettings() {
      return {
        showAimLine: true,
        sfxVolume: config.AUDIO ? config.AUDIO.DEFAULT_SFX_VOLUME : 0.6,
        muted: config.AUDIO ? Boolean(config.AUDIO.DEFAULT_MUTED) : false,
      };
    }

    function loadSettings() {
      const defaults = getDefaultSettings();
      try {
        const raw = global.localStorage.getItem(settingsKey);
        if (!raw) return defaults;
        const parsed = JSON.parse(raw);
        return {
          showAimLine:
            typeof parsed.showAimLine === 'boolean' ? parsed.showAimLine : defaults.showAimLine,
          sfxVolume:
            typeof parsed.sfxVolume === 'number'
              ? Math.max(0, Math.min(1, parsed.sfxVolume))
              : defaults.sfxVolume,
          muted: typeof parsed.muted === 'boolean' ? parsed.muted : defaults.muted,
        };
      } catch (e) {
        return defaults;
      }
    }

    function saveSettings(settings) {
      const merged = {
        ...getDefaultSettings(),
        ...settings,
      };
      try {
        global.localStorage.setItem(settingsKey, JSON.stringify(merged));
      } catch (e) {
        // Ignore storage errors
      }
      return merged;
    }

    return {
      calculateScore,
      formatTime,
      getHighScore,
      saveHighScore,
      resetHighScore,
      loadSettings,
      saveSettings,
    };
  }

  Game.ScoreManager = {
    create: createScoreManager,
  };
})(window);
