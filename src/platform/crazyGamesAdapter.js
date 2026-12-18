(function (global) {
  'use strict';

  const Game = (global.TangledGame = global.TangledGame || {});

  /**
   * Safe CrazyGames SDK integration adapter.
   * Calls official SDK lifecycle methods when hosted on CrazyGames, and
   * degrades cleanly to no-op when running locally or without the SDK script.
   */
  function createCrazyGamesAdapter() {
    let sdk = null;
    let initialized = false;
    let gameplayActive = false;

    function getSDK() {
      if (sdk) return sdk;
      if (global.CrazyGames && global.CrazyGames.SDK) {
        sdk = global.CrazyGames.SDK;
      }
      return sdk;
    }

    async function init() {
      if (initialized) return Boolean(getSDK());
      initialized = true;

      const cg = getSDK();
      if (!cg || typeof cg.init !== 'function') {
        return false;
      }

      try {
        await cg.init();
        return true;
      } catch (e) {
        return false;
      }
    }

    function gameplayStart() {
      if (gameplayActive) return;
      gameplayActive = true;

      const cg = getSDK();
      if (cg && cg.game && typeof cg.game.gameplayStart === 'function') {
        try {
          cg.game.gameplayStart();
        } catch (e) {
          // Ignore SDK runtime errors outside CrazyGames QA/prod
        }
      }
    }

    function gameplayStop() {
      if (!gameplayActive) return;
      gameplayActive = false;

      const cg = getSDK();
      if (cg && cg.game && typeof cg.game.gameplayStop === 'function') {
        try {
          cg.game.gameplayStop();
        } catch (e) {
          // Ignore SDK runtime errors outside CrazyGames QA/prod
        }
      }
    }

    function happyTime() {
      const cg = getSDK();
      if (cg && cg.game && typeof cg.game.happytime === 'function') {
        try {
          cg.game.happytime();
        } catch (e) {
          // Ignore SDK runtime errors
        }
      }
    }

    function requestMidgameAd(callbacks) {
      const cb = callbacks || {};
      const cg = getSDK();
      if (!cg || !cg.ad || typeof cg.ad.requestAd !== 'function') {
        if (typeof cb.onFinished === 'function') cb.onFinished();
        return;
      }

      try {
        cg.ad.requestAd('midgame', {
          adStarted: function () {
            if (typeof cb.onStarted === 'function') cb.onStarted();
          },
          adFinished: function () {
            if (typeof cb.onFinished === 'function') cb.onFinished();
          },
          adError: function () {
            if (typeof cb.onFinished === 'function') cb.onFinished();
          },
        });
      } catch (e) {
        if (typeof cb.onFinished === 'function') cb.onFinished();
      }
    }

    return {
      init,
      gameplayStart,
      gameplayStop,
      happyTime,
      requestMidgameAd,
      isAvailable: function () {
        return Boolean(getSDK());
      },
    };
  }

  Game.Platform = {
    create: createCrazyGamesAdapter,
  };
})(window);
