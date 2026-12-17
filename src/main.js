(function (global) {
  'use strict';

  const Game = (global.TangledGame = global.TangledGame || {});

  function init() {
    const canvas = document.getElementById('game-canvas');
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const config = Game.Config;
    const layout = Game.CityLayout.create(config);
    const camera = Game.ViewportCamera.create(config);
    const renderer = Game.CityRenderer.create(config);

    function syncCanvasAndRender() {
      const rect = canvas.getBoundingClientRect();
      const width = Math.max(1, Math.floor(rect.width || global.innerWidth));
      const height = Math.max(1, Math.floor(rect.height || global.innerHeight));
      const dpr = Math.max(1, Math.min(global.devicePixelRatio || 1, 2));

      const targetW = Math.floor(width * dpr);
      const targetH = Math.floor(height * dpr);

      if (canvas.width !== targetW || canvas.height !== targetH) {
        canvas.width = targetW;
        canvas.height = targetH;
      }

      ctx.imageSmoothingEnabled = false;
      camera.resize(width, height, dpr);
      renderer.render(ctx, layout, camera);
    }

    global.addEventListener('resize', syncCanvasAndRender);
    syncCanvasAndRender();

    Game.instance = {
      config,
      layout,
      camera,
      renderer,
      render: syncCanvasAndRender,
    };
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})(window);
