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
    const randomAbilitySystem = Game.RandomAbilitySystem.create(config, layout, solidObstacles);
    const waveManager = Game.WaveManager.create(config);
    const visualProgression = Game.VisualProgression.create(config);
    const scoreManager = Game.ScoreManager.create(config);
    const audioManager = Game.AudioManager.create(config);
    const effectsManager = Game.EffectsManager.create(config);
    const platform = Game.Platform.create();
    const weaponSystem = Game.WeaponSystem.create(config);
    const pickupManager = Game.PickupManager.create(config);
    const zombieManager = Game.ZombieManager.create(config, layout, solidObstacles, {
      onZombieKilled: function (zombie) {
        pickupManager.tryDropFromZombie(zombie);
        effectsManager.spawnDeathBurst(zombie);
        audioManager.playZombieDeath();
      },
    });

    let isPlaying = false;
    let isBriefing = false;
    let isPaused = false;
    let isGameOver = false;
    let isSettingsOpen = false;
    let selectedGender = 'male';
    let lastTimestamp = 0;
    let survivalTime = 0;
    let briefingTimer = 0;
    let rafId = 0;

    let settings = scoreManager.loadSettings();
    audioManager.setVolume(settings.sfxVolume);
    audioManager.setMuted(settings.muted);
    platform.init();

    const mainMenuOverlayEl = document.getElementById('survivor-select-overlay');
    const introBriefingOverlayEl = document.getElementById('intro-briefing-overlay');
    const introCountdownEl = document.getElementById('intro-countdown');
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
              effectsState: effectsManager.getState(),
              abilityState: randomAbilitySystem.getState(),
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
      platform.gameplayStop();
      audioManager.playGameOver();

      const kills = zombieManager.getKillCount();
      const finalScore = scoreManager.calculateScore(survivalTime, kills);
      const record = scoreManager.saveHighScore(finalScore);
      if (record.isNewRecord) {
        platform.happyTime();
      }

      if (pauseOverlayEl) pauseOverlayEl.classList.add('is-hidden');
      if (gameHudEl) gameHudEl.classList.add('is-hidden');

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
      randomAbilitySystem.setPaused(true);
      audioManager.setPaused(true);
      platform.gameplayStop();
      input.clear();
      if (pauseOverlayEl) pauseOverlayEl.classList.remove('is-hidden');
      renderFrame();
    }

    function resumeGame() {
      if (!isPlaying || !isPaused || isGameOver) return;
      isPaused = false;
      waveManager.setPaused(false);
      randomAbilitySystem.setPaused(false);
      audioManager.setPaused(false);
      platform.gameplayStart();
      lastTimestamp = 0;
      if (pauseOverlayEl) pauseOverlayEl.classList.add('is-hidden');
      scheduleNextFrame();
    }

    function returnToMainMenu() {
      stopLoop();
      isPlaying = false;
      isBriefing = false;
      isPaused = false;
      isGameOver = false;
      isSettingsOpen = false;
      waveManager.setPaused(false);
      randomAbilitySystem.setPaused(false);
      randomAbilitySystem.reset(player);
      audioManager.setPaused(false);
      platform.gameplayStop();
      effectsManager.reset();
      input.clear();

      if (introBriefingOverlayEl) introBriefingOverlayEl.classList.add('is-hidden');
      if (pauseOverlayEl) pauseOverlayEl.classList.add('is-hidden');
      if (gameOverOverlayEl) gameOverOverlayEl.classList.add('is-hidden');
      if (settingsOverlayEl) settingsOverlayEl.classList.add('is-hidden');
      if (gameHudEl) gameHudEl.classList.add('is-hidden');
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

      const waveState = waveManager.update(dt);
      if (waveState.waveStarted || waveState.breakStarted) {
        audioManager.playWaveTransition();
      }

      const prevHealth = player.health;
      if (!randomAbilitySystem.isDashing()) {
        player.update(dt, input, solidObstacles, layout.playableBounds);
      }
      zombieManager.resolvePlayerCollision(player);
      zombieManager.update(dt, player, waveState);

      const abilityState = randomAbilitySystem.update(dt, player, zombieManager.getZombies());
      if (abilityState.activated || abilityState.event === 'teleported') {
        audioManager.playRemap();
      }
      if (player.health < prevHealth) {
        effectsManager.triggerDamageVignette();
        audioManager.playPlayerDamage();
      }

      const healthBeforePickup = player.health;
      const pickupsBefore = pickupManager.getPickups().length;
      pickupManager.update(dt, player);
      if (pickupManager.getPickups().length < pickupsBefore || player.health > healthBeforePickup) {
        audioManager.playPickup();
      }

      effectsManager.update(dt);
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
        function (zombie, proj, hit) {
          zombieManager.onBulletHit(zombie);
          if (hit) {
            effectsManager.spawnHitSparks(hit.x, hit.y, '#ffe066');
          }
          if (zombie && zombie.active) {
            audioManager.playZombieHit();
          }
        },
        {
          onShot: function (x, y, angle) {
            effectsManager.spawnMuzzleFlash(x, y, angle);
            audioManager.playShoot();
          },
          onObstacleHit: function (proj) {
            effectsManager.spawnHitSparks(proj.x, proj.y, '#b8c0c8');
          },
        }
      );

      renderFrame();
      scheduleNextFrame();
    }

    function briefingLoop(timestamp) {
      if (!isBriefing) return;

      const dt = lastTimestamp ? Math.min((timestamp - lastTimestamp) / 1000, 0.05) : 0;
      lastTimestamp = timestamp;
      briefingTimer = Math.max(0, briefingTimer - dt);

      if (introCountdownEl) {
        introCountdownEl.textContent = `STARTING IN ${briefingTimer.toFixed(1)}s`;
      }

      if (briefingTimer <= 0) {
        startGame();
        return;
      }

      rafId = global.requestAnimationFrame(briefingLoop);
    }

    function startBriefing() {
      stopLoop();
      isPlaying = false;
      isPaused = false;
      isGameOver = false;
      isSettingsOpen = false;
      isBriefing = true;
      briefingTimer = 10.0;
      lastTimestamp = 0;

      audioManager.unlock();
      if (mainMenuOverlayEl) mainMenuOverlayEl.classList.add('is-hidden');
      if (settingsOverlayEl) settingsOverlayEl.classList.add('is-hidden');
      if (pauseOverlayEl) pauseOverlayEl.classList.add('is-hidden');
      if (gameOverOverlayEl) gameOverOverlayEl.classList.add('is-hidden');
      if (gameHudEl) gameHudEl.classList.add('is-hidden');
      if (introBriefingOverlayEl) introBriefingOverlayEl.classList.remove('is-hidden');
      if (introCountdownEl) introCountdownEl.textContent = 'STARTING IN 4.0s';

      player.setGender(selectedGender);
      player.resetPosition();
      const center = player.getCenter();
      syncCanvasSize();
      camera.setFollowMode(true, center.x, center.y);
      renderFrame();

      rafId = global.requestAnimationFrame(briefingLoop);
    }

    function startGame() {
      stopLoop();
      isBriefing = false;

      if (mainMenuOverlayEl) mainMenuOverlayEl.classList.add('is-hidden');
      if (introBriefingOverlayEl) introBriefingOverlayEl.classList.add('is-hidden');
      if (settingsOverlayEl) settingsOverlayEl.classList.add('is-hidden');
      if (pauseOverlayEl) pauseOverlayEl.classList.add('is-hidden');
      if (gameOverOverlayEl) gameOverOverlayEl.classList.add('is-hidden');
      if (gameHudEl) gameHudEl.classList.remove('is-hidden');

      isGameOver = false;
      isPaused = false;
      isSettingsOpen = false;
      survivalTime = 0;

      audioManager.setPaused(false);
      audioManager.unlock();
      const initialWaveState = waveManager.reset();
      player.setGender(selectedGender);
      player.resetPosition();
      visualProgression.reset(player);
      weaponSystem.reset();
      pickupManager.reset();
      effectsManager.reset();
      randomAbilitySystem.reset(player);
      zombieManager.reset(player, initialWaveState.difficulty);
      input.clear();
      platform.gameplayStart();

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
      const introSkipBtn = document.getElementById('intro-skip-btn');
      const settingsBtn = document.getElementById('settings-btn');
      const settingsBackBtn = document.getElementById('settings-back-btn');
      const toggleAimBtn = document.getElementById('setting-aim-line');
      const toggleMuteBtn = document.getElementById('setting-mute-audio');
      const sfxVolumeSlider = document.getElementById('setting-sfx-volume');
      const resetHighScoreBtn = document.getElementById('setting-reset-highscore');

      const pauseResumeBtn = document.getElementById('pause-resume-btn');
      const pauseRestartBtn = document.getElementById('pause-restart-btn');
      const pauseMenuBtn = document.getElementById('pause-menu-btn');
      const retryBtn = document.getElementById('retry-btn');
      const gameOverMenuBtn = document.getElementById('gameover-menu-btn');

      function syncSettingsUI() {
        if (toggleAimBtn) {
          const on = settings.showAimLine;
          toggleAimBtn.textContent = on ? 'ON' : 'OFF';
          toggleAimBtn.classList.toggle('is-on', on);
          toggleAimBtn.setAttribute('aria-pressed', on ? 'true' : 'false');
        }
        if (toggleMuteBtn) {
          const on = !settings.muted;
          toggleMuteBtn.textContent = on ? 'ON' : 'OFF';
          toggleMuteBtn.classList.toggle('is-on', on);
          toggleMuteBtn.setAttribute('aria-pressed', on ? 'true' : 'false');
        }
        if (sfxVolumeSlider) {
          sfxVolumeSlider.value = String(Math.round((settings.sfxVolume || 0) * 100));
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

      if (startBtn) startBtn.addEventListener('click', () => { audioManager.playUiClick(); startBriefing(); });
      if (introSkipBtn) introSkipBtn.addEventListener('click', () => { audioManager.playUiClick(); startGame(); });
      if (retryBtn) retryBtn.addEventListener('click', () => { audioManager.playUiClick(); startGame(); });
      if (pauseResumeBtn) pauseResumeBtn.addEventListener('click', () => { audioManager.playUiClick(); resumeGame(); });
      if (pauseRestartBtn) pauseRestartBtn.addEventListener('click', () => { audioManager.playUiClick(); startGame(); });
      if (pauseMenuBtn) pauseMenuBtn.addEventListener('click', () => { audioManager.playUiClick(); returnToMainMenu(); });
      if (gameOverMenuBtn) gameOverMenuBtn.addEventListener('click', () => { audioManager.playUiClick(); returnToMainMenu(); });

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

      if (toggleAimBtn) {
        toggleAimBtn.addEventListener('click', () => {
          settings = scoreManager.saveSettings({
            ...settings,
            showAimLine: !settings.showAimLine,
          });
          audioManager.playUiClick();
          syncSettingsUI();
        });
      }

      if (toggleMuteBtn) {
        toggleMuteBtn.addEventListener('click', () => {
          settings = scoreManager.saveSettings({
            ...settings,
            muted: !settings.muted,
          });
          audioManager.setMuted(settings.muted);
          audioManager.playUiClick();
          syncSettingsUI();
        });
      }

      if (sfxVolumeSlider) {
        sfxVolumeSlider.addEventListener('input', () => {
          const vol = Math.max(0, Math.min(1, Number(sfxVolumeSlider.value) / 100));
          settings = scoreManager.saveSettings({
            ...settings,
            sfxVolume: vol,
          });
          audioManager.setVolume(vol);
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
          if (isBriefing) {
            returnToMainMenu();
          } else if (isSettingsOpen) {
            isSettingsOpen = false;
            if (settingsOverlayEl) settingsOverlayEl.classList.add('is-hidden');
            if (mainMenuOverlayEl) mainMenuOverlayEl.classList.remove('is-hidden');
          } else if (isPlaying && !isGameOver) {
            if (isPaused) resumeGame();
            else pauseGame();
          }
          return;
        }

        if (isBriefing && (e.code === 'Enter' || e.code === 'Space')) {
          audioManager.playUiClick();
          startGame();
          return;
        }

        if (!isPlaying && !isBriefing && !isGameOver && !isSettingsOpen && e.code === 'Enter') {
          startBriefing();
        }
      });

      syncSettingsUI();
      syncMenuHighScore();
    }

    global.addEventListener('resize', () => {
      syncCanvasSize();
      renderFrame();
    });

    document.addEventListener('visibilitychange', () => {
      if (document.hidden && isPlaying && !isPaused && !isGameOver) {
        pauseGame();
      }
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
      randomAbilitySystem,
      waveManager,
      visualProgression,
      scoreManager,
      audioManager,
      effectsManager,
      platform,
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
