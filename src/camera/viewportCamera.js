(function (global) {
  'use strict';

  const Game = (global.TangledGame = global.TangledGame || {});

  /**
   * Manages responsive viewport sizing, framing of the fixed city world,
   * and stable world <-> screen coordinate conversions.
   */
  function createViewportCamera(config) {
    const state = {
      viewportWidth: 1280,
      viewportHeight: 720,
      dpr: 1,
      scale: 1,
      offsetX: 0,
      offsetY: 0,
      worldWidth: config.WORLD_WIDTH,
      worldHeight: config.WORLD_HEIGHT,
      padX: config.VIEW_PADDING_X,
      padTop: config.VIEW_PADDING_TOP,
      padBottom: config.VIEW_PADDING_BOTTOM,
    };

    function resize(viewportWidth, viewportHeight, dpr) {
      state.viewportWidth = Math.max(1, viewportWidth);
      state.viewportHeight = Math.max(1, viewportHeight);
      state.dpr = Math.max(1, Math.min(dpr || 1, 2));

      const totalWorldW = state.worldWidth + state.padX * 2;
      const totalWorldH = state.worldHeight + state.padTop + state.padBottom;

      const scaleX = state.viewportWidth / totalWorldW;
      const scaleY = state.viewportHeight / totalWorldH;
      state.scale = Math.min(scaleX, scaleY);

      const renderedW = state.worldWidth * state.scale;
      const renderedH = totalWorldH * state.scale;

      state.offsetX = (state.viewportWidth - renderedW) / 2;
      state.offsetY = (state.viewportHeight - renderedH) / 2 + state.padTop * state.scale;
    }

    function applyTransform(ctx) {
      ctx.setTransform(
        state.scale * state.dpr,
        0,
        0,
        state.scale * state.dpr,
        state.offsetX * state.dpr,
        state.offsetY * state.dpr
      );
    }

    function worldToScreen(wx, wy) {
      return {
        x: wx * state.scale + state.offsetX,
        y: wy * state.scale + state.offsetY,
      };
    }

    function screenToWorld(sx, sy) {
      return {
        x: (sx - state.offsetX) / state.scale,
        y: (sy - state.offsetY) / state.scale,
      };
    }

    return {
      resize,
      applyTransform,
      worldToScreen,
      screenToWorld,
      getState: function () {
        return { ...state };
      },
    };
  }

  Game.ViewportCamera = {
    create: createViewportCamera,
  };
})(window);
