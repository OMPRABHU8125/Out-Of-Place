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
    const solidObstacles = layout.getSolidObstacles();
    const camera = Game.ViewportCamera.create(config);
    const renderer = Game.CityRenderer.create(config);
    const player = Game.Player.create(config);
    const input = Game.Player.createInputTracker(canvas);
    const weaponSystem = Game.WeaponSystem.create(config);
    const pickupManager = Game.PickupManager.create(config);
    const zombieManager = Game.ZombieManager.create(config, layout, solidObstacles, {
      onZombieKilled: function (zombie) {
        pickupManager.tryDropFromZombie(zombie);
      },
    });

    let isPlaying = false;
    let isGameOver = false;
    let selectedGender = 'male';
    let lastTimestamp = 0;

    function syncCanvasSize() {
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
    }

    function renderFrame() {
      const showActors = isPlaying || isGameOver;
      renderer.render(
        ctx,
        layout,
        camera,
        showActors ? player : null,
        showActors
          ? {
              weaponSystem,
              zombies: zombieManager.getZombies(),
              pickups: pickupManager.getPickups(),
              pickupEffects: pickupManager.getEffects(),
              isGameOver,
            }
          : null
      );
    }

    function triggerGameOver() {
      if (isGameOver) return;
      isGameOver = true;
      isPlaying = false;
      input.clear();
      renderFrame();
    }

    function updatePlayerAim() {
      const mouseScreen = input.getMouseScreenPosition();
      if (mouseScreen.hasPosition) {
        const mouseWorld = camera.screenToWorld(mouseScreen.x, mouseScreen.y);
        player.setAimToward(mouseWorld.x, mouseWorld.y);
      }
    }

    function gameLoop(timestamp) {
      if (!isPlaying || isGameOver) return;

      const dt = lastTimestamp ? Math.min((timestamp - lastTimestamp) / 1000, 0.05) : 0;
      lastTimestamp = timestamp;

      player.update(dt, input, solidObstacles, layout.playableBounds);
      zombieManager.resolvePlayerCollision(player);
      zombieManager.update(dt, player);
      pickupManager.update(dt, player);

      if (player.health <= 0) {
        triggerGameOver();
        return;
      }

      const center = player.getCenter();
      camera.followTarget(center.x, center.y, dt, false);

      updatePlayerAim();

      weaponSystem.update(
        dt,
        player,
        zombieManager.getZombies(),
        solidObstacles,
        layout.playableBounds,
        zombieManager.onBulletHit
      );

      renderFrame();
      global.requestAnimationFrame(gameLoop);
    }

    function startGame() {
      if (isPlaying) return;

      const overlay = document.getElementById('survivor-select-overlay');
      if (overlay) overlay.classList.add('is-hidden');

      isGameOver = false;
      player.setGender(selectedGender);
      player.resetPosition();
      weaponSystem.reset();
      pickupManager.reset();
      zombieManager.reset(player);
      input.clear();

      const center = player.getCenter();
      syncCanvasSize();
      camera.setFollowMode(true, center.x, center.y);
      updatePlayerAim();
      weaponSystem.update(0, player, zombieManager.getZombies(), solidObstacles, layout.playableBounds);

      isPlaying = true;
      lastTimestamp = 0;
      renderFrame();
      global.requestAnimationFrame(gameLoop);
    }

    function setupSelectionUI() {
      const cards = document.querySelectorAll('.survivor-card');
      const startBtn = document.getElementById('start-game-btn');

      cards.forEach((card) => {
        const gender = card.getAttribute('data-gender') === 'female' ? 'female' : 'male';
        const previewCanvas = card.querySelector('.survivor-preview');
        Game.PlayerRenderer.drawPreview(previewCanvas, gender);

        card.addEventListener('click', () => {
          selectedGender = gender;
          cards.forEach((c) => {
            const active = c === card;
            c.classList.toggle('is-selected', active);
            c.setAttribute('aria-pressed', active ? 'true' : 'false');
          });
        });
      });

      if (startBtn) {
        startBtn.addEventListener('click', startGame);
      }

      global.addEventListener('keydown', (e) => {
        if (!isPlaying && e.code === 'Enter') {
          startGame();
        }
      });
    }

    global.addEventListener('resize', () => {
      syncCanvasSize();
      renderFrame();
    });

    setupSelectionUI();
    syncCanvasSize();
    renderFrame();

    Game.instance = {
      config,
      layout,
      camera,
      renderer,
      player,
      weaponSystem,
      pickupManager,
      zombieManager,
      isGameOver: function () {
        return isGameOver;
      },
      getPlayerHealth: function () {
        return player.health;
      },
      triggerGameOver,
      startGame,
      render: renderFrame,
    };
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})(window);
