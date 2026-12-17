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
      followMode: false,
      camX: config.WORLD_WIDTH / 2,
      camY: config.WORLD_HEIGHT / 2,
      targetViewWidth: config.CAMERA ? config.CAMERA.TARGET_VIEW_WIDTH : 840,
      targetViewHeight: config.CAMERA ? config.CAMERA.TARGET_VIEW_HEIGHT : 540,
      smoothing: config.CAMERA ? config.CAMERA.FOLLOW_SMOOTHING : 8,
    };

    function clampCameraCenter() {
      const visW = state.viewportWidth / state.scale;
      const visH = state.viewportHeight / state.scale;
      const halfW = visW / 2;
      const halfH = visH / 2;

      if (visW >= state.worldWidth) {
        state.camX = state.worldWidth / 2;
      } else {
        state.camX = Math.max(halfW, Math.min(state.worldWidth - halfW, state.camX));
      }

      if (visH >= state.worldHeight) {
        state.camY = state.worldHeight / 2;
      } else {
        state.camY = Math.max(halfH, Math.min(state.worldHeight - halfH, state.camY));
      }
    }

    function updateOffsets() {
      if (!state.followMode) {
        const totalWorldW = state.worldWidth + state.padX * 2;
        const totalWorldH = state.worldHeight + state.padTop + state.padBottom;
        const scaleX = state.viewportWidth / totalWorldW;
        const scaleY = state.viewportHeight / totalWorldH;
        state.scale = Math.min(scaleX, scaleY);

        const renderedW = state.worldWidth * state.scale;
        const renderedH = totalWorldH * state.scale;
        state.offsetX = (state.viewportWidth - renderedW) / 2;
        state.offsetY = (state.viewportHeight - renderedH) / 2 + state.padTop * state.scale;
        return;
      }

      const desiredScale = Math.min(
        state.viewportWidth / state.targetViewWidth,
        state.viewportHeight / state.targetViewHeight
      );
      const minCoverScale = Math.max(
        state.viewportWidth / state.worldWidth,
        state.viewportHeight / state.worldHeight
      );
      state.scale = Math.max(desiredScale, minCoverScale);

      clampCameraCenter();

      state.offsetX = state.viewportWidth / 2 - state.camX * state.scale;
      state.offsetY = state.viewportHeight / 2 - state.camY * state.scale;
    }

    function resize(viewportWidth, viewportHeight, dpr) {
      state.viewportWidth = Math.max(1, viewportWidth);
      state.viewportHeight = Math.max(1, viewportHeight);
      state.dpr = Math.max(1, Math.min(dpr || 1, 2));
      updateOffsets();
    }

    function setFollowMode(enabled, targetX, targetY) {
      state.followMode = Boolean(enabled);
      if (typeof targetX === 'number' && typeof targetY === 'number') {
        state.camX = targetX;
        state.camY = targetY;
      }
      updateOffsets();
    }

    function followTarget(targetX, targetY, dt, instant) {
      if (!state.followMode) return;
      if (instant) {
        state.camX = targetX;
        state.camY = targetY;
      } else {
        const alpha = 1 - Math.exp(-state.smoothing * dt);
        state.camX += (targetX - state.camX) * alpha;
        state.camY += (targetY - state.camY) * alpha;
      }
      updateOffsets();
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
      setFollowMode,
      followTarget,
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
