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
    const randomizedControls = Game.RandomizedControls.create(config);
    const waveManager = Game.WaveManager.create(config);
    const visualProgression = Game.VisualProgression.create(config);
    const scoreManager = Game.ScoreManager.create(config);
    const weaponSystem = Game.WeaponSystem.create(config);
    const pickupManager = Game.PickupManager.create(config);
    const zombieManager = Game.ZombieManager.create(config, layout, solidObstacles, {
      onZombieKilled: function (zombie) {
        pickupManager.tryDropFromZombie(zombie);
      },
    });

    let isPlaying = false;
    let isPaused = false;
    let isGameOver = false;
    let isSettingsOpen = false;
    let selectedGender = 'male';
    let lastTimestamp = 0;
    let survivalTime = 0;
    let remapFlashTimer = 0;
    let rafId = 0;

    let settings = scoreManager.loadSettings();
    randomizedControls.setDisabled(!settings.randomControlsEnabled);

    const mainMenuOverlayEl = document.getElementById('survivor-select-overlay');
    const settingsOverlayEl = document.getElementById('settings-overlay');
    const pauseOverlayEl = document.getElementById('pause-overlay');
    const gameOverOverlayEl = document.getElementById('gameover-overlay');
    const gameHudEl = document.getElementById('game-hud');

    const menuHighScoreEl = document.getElementById('menu-high-score');
    const hudHealthFillEl = document.getElementById('hud-health-fill');
    const hudHealthTextEl = document.getElementById('hud-health-text');
    const hudWaveEl = document.getElementById('hud-wave');
    const hudWaveTimerLabelEl = document.getElementById('hud-wave-timer-label');
    const hudWaveTimerEl = document.getElementById('hud-wave-timer');
    const hudSurvivalTimerEl = document.getElementById('hud-survival-timer');
    const hudKillsEl = document.getElementById('hud-kills');
    const hudScoreEl = document.getElementById('hud-score');

    const gameOverTimeEl = document.getElementById('gameover-time');
    const gameOverKillsEl = document.getElementById('gameover-kills');
    const gameOverScoreEl = document.getElementById('gameover-score');
    const gameOverHighScoreEl = document.getElementById('gameover-highscore');
    const gameOverRecordBadgeEl = document.getElementById('gameover-record-badge');

    const controlsGuideEl = document.getElementById('controls-guide');
    const controlsCountdownEl = document.getElementById('controls-countdown');
    const controlsWarningEl = document.getElementById('controls-warning');
    const keyDirEls = {
      w: document.querySelector('[data-key-dir="w"]'),
      a: document.querySelector('[data-key-dir="a"]'),
      s: document.querySelector('[data-key-dir="s"]'),
      d: document.querySelector('[data-key-dir="d"]'),
    };
    const DIR_LABELS = {
      up: '↑ U',
      down: '↓ D',
      left: '← L',
      right: '→ R',
    };

    function syncControlsGuide(state) {
      if (!controlsGuideEl) return;

      const mapping = state.mapping;
      const keys = ['w', 'a', 's', 'd'];
      for (let i = 0; i < keys.length; i++) {
        const k = keys[i];
        if (keyDirEls[k] && mapping[k]) {
          keyDirEls[k].textContent = DIR_LABELS[mapping[k]] || mapping[k];
        }
      }

      if (controlsCountdownEl) {
        controlsCountdownEl.textContent = state.disabled
          ? 'FIXED'
          : `${Math.max(0, state.secondsRemaining).toFixed(1)}s`;
      }

      controlsGuideEl.classList.toggle('is-warning', Boolean(state.isWarning));
      controlsGuideEl.classList.toggle('is-remapped', remapFlashTimer > 0 && !state.isWarning);

      if (controlsWarningEl) {
        controlsWarningEl.classList.toggle('is-hidden', !state.isWarning);
        if (state.isWarning) {
          controlsWarningEl.textContent = `CONTROLS SWAP IN ${Math.max(0, state.secondsRemaining).toFixed(1)}s!`;
        }
      }
    }

    function syncMenuHighScore() {
      if (menuHighScoreEl) {
        menuHighScoreEl.textContent = scoreManager.getHighScore().toLocaleString();
      }
    }

    function syncHUD(waveState) {
      const hp = Math.max(0, Math.round(player.health));
      const maxHp = player.maxHealth || 100;
      const pct = Math.max(0, Math.min(100, (hp / maxHp) * 100));

      if (hudHealthFillEl) {
        hudHealthFillEl.style.width = `${pct}%`;
        hudHealthFillEl.classList.toggle('is-low', pct <= 30);
        hudHealthFillEl.classList.toggle('is-mid', pct > 30 && pct <= 60);
      }
      if (hudHealthTextEl) {
        hudHealthTextEl.textContent = `${hp} / ${maxHp}`;
      }

      const ws = waveState || waveManager.getState();
      if (hudWaveEl) {
        hudWaveEl.textContent = String(ws.waveNumber);
      }
      if (hudWaveTimerLabelEl) {
        hudWaveTimerLabelEl.textContent = ws.isBreak ? 'NEXT WAVE' : 'WAVE TIME';
      }
      if (hudWaveTimerEl) {
        hudWaveTimerEl.textContent = ws.isBreak
          ? `${ws.timeRemaining.toFixed(1)}s`
          : scoreManager.formatTime(Math.ceil(ws.timeRemaining));
      }

      const kills = zombieManager.getKillCount();
      if (hudSurvivalTimerEl) {
        hudSurvivalTimerEl.textContent = scoreManager.formatTime(survivalTime);
      }
      if (hudKillsEl) {
        hudKillsEl.textContent = String(kills);
      }
      if (hudScoreEl) {
        hudScoreEl.textContent = scoreManager.calculateScore(survivalTime, kills).toLocaleString();
      }
    }

    function stopLoop() {
      if (rafId) {
        global.cancelAnimationFrame(rafId);
        rafId = 0;
      }
    }

    function scheduleNextFrame() {
      stopLoop();
      rafId = global.requestAnimationFrame(gameLoop);
    }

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
              waveState: waveManager.getState(),
              visualState: visualProgression.getState(),
              showAimLine: settings.showAimLine,
              isGameOver,
            }
          : null
      );
    }

    function triggerGameOver() {
      if (isGameOver) return;
      isGameOver = true;
      isPlaying = false;
      isPaused = false;
      stopLoop();
      input.clear();

      const kills = zombieManager.getKillCount();
      const finalScore = scoreManager.calculateScore(survivalTime, kills);
      const record = scoreManager.saveHighScore(finalScore);

      if (pauseOverlayEl) pauseOverlayEl.classList.add('is-hidden');
      if (gameHudEl) gameHudEl.classList.add('is-hidden');
      if (controlsGuideEl) controlsGuideEl.classList.add('is-hidden');

      if (gameOverTimeEl) gameOverTimeEl.textContent = scoreManager.formatTime(survivalTime);
      if (gameOverKillsEl) gameOverKillsEl.textContent = String(kills);
      if (gameOverScoreEl) gameOverScoreEl.textContent = finalScore.toLocaleString();
      if (gameOverHighScoreEl) gameOverHighScoreEl.textContent = record.highScore.toLocaleString();
      if (gameOverRecordBadgeEl) {
        gameOverRecordBadgeEl.classList.toggle('is-hidden', !record.isNewRecord);
      }
      if (gameOverOverlayEl) gameOverOverlayEl.classList.remove('is-hidden');

      syncMenuHighScore();
      renderFrame();
    }

    function pauseGame() {
      if (!isPlaying || isPaused || isGameOver) return;
      isPaused = true;
      waveManager.setPaused(true);
      randomizedControls.setPaused(true);
      input.clear();
      if (pauseOverlayEl) pauseOverlayEl.classList.remove('is-hidden');
      renderFrame();
    }

    function resumeGame() {
      if (!isPlaying || !isPaused || isGameOver) return;
      isPaused = false;
      waveManager.setPaused(false);
      randomizedControls.setPaused(false);
      lastTimestamp = 0;
      if (pauseOverlayEl) pauseOverlayEl.classList.add('is-hidden');
      scheduleNextFrame();
    }

    function returnToMainMenu() {
      stopLoop();
      isPlaying = false;
      isPaused = false;
      isGameOver = false;
      isSettingsOpen = false;
      waveManager.setPaused(false);
      randomizedControls.setPaused(false);
      input.clear();

      if (pauseOverlayEl) pauseOverlayEl.classList.add('is-hidden');
      if (gameOverOverlayEl) gameOverOverlayEl.classList.add('is-hidden');
      if (settingsOverlayEl) settingsOverlayEl.classList.add('is-hidden');
      if (gameHudEl) gameHudEl.classList.add('is-hidden');
      if (controlsGuideEl) controlsGuideEl.classList.add('is-hidden');
      if (mainMenuOverlayEl) mainMenuOverlayEl.classList.remove('is-hidden');

      syncMenuHighScore();
      syncCanvasSize();
      camera.setFollowMode(false);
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
      if (!isPlaying || isPaused || isGameOver) return;

      const dt = lastTimestamp ? Math.min((timestamp - lastTimestamp) / 1000, 0.05) : 0;
      lastTimestamp = timestamp;

      const visualState = visualProgression.update(dt, waveManager.getState(), player);
      if (visualState.isTransitioning) {
        syncHUD(waveManager.getState());
        renderFrame();
        scheduleNextFrame();
        return;
      }

      survivalTime += dt;

      if (remapFlashTimer > 0) {
        remapFlashTimer = Math.max(0, remapFlashTimer - dt);
      }

      const ctrlState = randomizedControls.update(dt);
      if (ctrlState.remapped) {
        input.setKeyMapping(ctrlState.mapping);
        remapFlashTimer = 0.6;
      }
      syncControlsGuide(ctrlState);

      const waveState = waveManager.update(dt);

      player.update(dt, input, solidObstacles, layout.playableBounds);
      zombieManager.resolvePlayerCollision(player);
      zombieManager.update(dt, player, waveState);
      pickupManager.update(dt, player);

      syncHUD(waveState);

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
      scheduleNextFrame();
    }

    function startGame() {
      stopLoop();

      if (mainMenuOverlayEl) mainMenuOverlayEl.classList.add('is-hidden');
      if (settingsOverlayEl) settingsOverlayEl.classList.add('is-hidden');
      if (pauseOverlayEl) pauseOverlayEl.classList.add('is-hidden');
      if (gameOverOverlayEl) gameOverOverlayEl.classList.add('is-hidden');
      if (gameHudEl) gameHudEl.classList.remove('is-hidden');
      if (controlsGuideEl) controlsGuideEl.classList.remove('is-hidden');

      isGameOver = false;
      isPaused = false;
      isSettingsOpen = false;
      survivalTime = 0;
      remapFlashTimer = 0;

      randomizedControls.setDisabled(!settings.randomControlsEnabled);
      const initialWaveState = waveManager.reset();
      player.setGender(selectedGender);
      player.resetPosition();
      visualProgression.reset(player);
      weaponSystem.reset();
      pickupManager.reset();
      zombieManager.reset(player, initialWaveState.difficulty);
      input.clear();

      const initialMapping = randomizedControls.reset();
      input.setKeyMapping(initialMapping);
      syncControlsGuide({
        remapped: false,
        isWarning: false,
        secondsRemaining: randomizedControls.getTimeRemaining(),
        mapping: initialMapping,
        disabled: !settings.randomControlsEnabled,
      });
      syncHUD(initialWaveState);

      const center = player.getCenter();
      syncCanvasSize();
      camera.setFollowMode(true, center.x, center.y);
      updatePlayerAim();
      weaponSystem.update(0, player, zombieManager.getZombies(), solidObstacles, layout.playableBounds);

      isPlaying = true;
      lastTimestamp = 0;
      renderFrame();
      scheduleNextFrame();
    }

    function setupUI() {
      const cards = document.querySelectorAll('.survivor-card');
      const startBtn = document.getElementById('start-game-btn');
      const settingsBtn = document.getElementById('settings-btn');
      const settingsBackBtn = document.getElementById('settings-back-btn');
      const toggleRandomBtn = document.getElementById('setting-random-controls');
      const toggleAimBtn = document.getElementById('setting-aim-line');
      const resetHighScoreBtn = document.getElementById('setting-reset-highscore');

      const pauseResumeBtn = document.getElementById('pause-resume-btn');
      const pauseRestartBtn = document.getElementById('pause-restart-btn');
      const pauseMenuBtn = document.getElementById('pause-menu-btn');
      const retryBtn = document.getElementById('retry-btn');
      const gameOverMenuBtn = document.getElementById('gameover-menu-btn');

      function syncSettingsUI() {
        if (toggleRandomBtn) {
          const on = settings.randomControlsEnabled;
          toggleRandomBtn.textContent = on ? 'ON' : 'OFF';
          toggleRandomBtn.classList.toggle('is-on', on);
          toggleRandomBtn.setAttribute('aria-pressed', on ? 'true' : 'false');
        }
        if (toggleAimBtn) {
          const on = settings.showAimLine;
          toggleAimBtn.textContent = on ? 'ON' : 'OFF';
          toggleAimBtn.classList.toggle('is-on', on);
          toggleAimBtn.setAttribute('aria-pressed', on ? 'true' : 'false');
        }
      }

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

      if (startBtn) startBtn.addEventListener('click', startGame);
      if (retryBtn) retryBtn.addEventListener('click', startGame);
      if (pauseResumeBtn) pauseResumeBtn.addEventListener('click', resumeGame);
      if (pauseRestartBtn) pauseRestartBtn.addEventListener('click', startGame);
      if (pauseMenuBtn) pauseMenuBtn.addEventListener('click', returnToMainMenu);
      if (gameOverMenuBtn) gameOverMenuBtn.addEventListener('click', returnToMainMenu);

      if (settingsBtn) {
        settingsBtn.addEventListener('click', () => {
          isSettingsOpen = true;
          syncSettingsUI();
          if (mainMenuOverlayEl) mainMenuOverlayEl.classList.add('is-hidden');
          if (settingsOverlayEl) settingsOverlayEl.classList.remove('is-hidden');
        });
      }

      if (settingsBackBtn) {
        settingsBackBtn.addEventListener('click', () => {
          isSettingsOpen = false;
          if (settingsOverlayEl) settingsOverlayEl.classList.add('is-hidden');
          if (mainMenuOverlayEl) mainMenuOverlayEl.classList.remove('is-hidden');
        });
      }

      if (toggleRandomBtn) {
        toggleRandomBtn.addEventListener('click', () => {
          settings = scoreManager.saveSettings({
            ...settings,
            randomControlsEnabled: !settings.randomControlsEnabled,
          });
          randomizedControls.setDisabled(!settings.randomControlsEnabled);
          syncSettingsUI();
        });
      }

      if (toggleAimBtn) {
        toggleAimBtn.addEventListener('click', () => {
          settings = scoreManager.saveSettings({
            ...settings,
            showAimLine: !settings.showAimLine,
          });
          syncSettingsUI();
        });
      }

      if (resetHighScoreBtn) {
        resetHighScoreBtn.addEventListener('click', () => {
          scoreManager.resetHighScore();
          syncMenuHighScore();
        });
      }

      global.addEventListener('keydown', (e) => {
        if (e.code === 'Escape') {
          if (isSettingsOpen) {
            isSettingsOpen = false;
            if (settingsOverlayEl) settingsOverlayEl.classList.add('is-hidden');
            if (mainMenuOverlayEl) mainMenuOverlayEl.classList.remove('is-hidden');
          } else if (isPlaying && !isGameOver) {
            if (isPaused) resumeGame();
            else pauseGame();
          }
          return;
        }

        if (!isPlaying && !isGameOver && !isSettingsOpen && e.code === 'Enter') {
          startGame();
        }
      });

      syncSettingsUI();
      syncMenuHighScore();
    }

    global.addEventListener('resize', () => {
      syncCanvasSize();
      renderFrame();
    });

    setupUI();
    syncCanvasSize();
    renderFrame();

    Game.instance = {
      config,
      layout,
      camera,
      renderer,
      player,
      randomizedControls,
      waveManager,
      visualProgression,
      scoreManager,
      weaponSystem,
      pickupManager,
      zombieManager,
      getWaveState: function () {
        return waveManager.getState();
      },
      getVisualStage: function () {
        return visualProgression.getState().stage;
      },
      getSurvivalTime: function () {
        return survivalTime;
      },
      isPaused: function () {
        return isPaused;
      },
      isGameOver: function () {
        return isGameOver;
      },
      getPlayerHealth: function () {
        return player.health;
      },
      pauseGame,
      resumeGame,
      returnToMainMenu,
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
