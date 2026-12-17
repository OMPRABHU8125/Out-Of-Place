(function (global) {
  'use strict';

  const Game = (global.TangledGame = global.TangledGame || {});

  const STAGE_TITLES = {
    1: 'CLEAN CITY',
    2: 'OUTBREAK SPREADS — CITY DAMAGED',
    3: 'CITY FALLS — HEAVY DESTRUCTION',
    4: 'RUINED CITY — SURVIVOR ADAPTED',
  };

  /**
   * Manages the 4 synchronized city & survivor visual progression milestones
   * and their short cinematic transitions without altering gameplay balance or geometry.
   */
  function createVisualProgression(config) {
    const cfg = config.VISUAL_PROGRESSION;
    const duration = cfg.TRANSITION_DURATION || 2.6;
    const milestones = cfg.MILESTONE_WAVES || { 2: 3, 3: 5, 4: 7 };

    let currentStage = 1;
    let displayStage = 1;
    let visualTime = 0;
    let transitionActive = false;
    let transitionTimer = 0;
    let transitionFromStage = 1;
    let transitionToStage = 1;
    let anchorX = 0;
    let anchorY = 0;
    const triggeredStages = { 1: true, 2: false, 3: false, 4: false };

    function getTargetStageForWave(waveNumber) {
      if (waveNumber >= milestones[4]) return 4;
      if (waveNumber >= milestones[3]) return 3;
      if (waveNumber >= milestones[2]) return 2;
      return 1;
    }

    function startTransition(toStage, player) {
      transitionFromStage = currentStage;
      transitionToStage = toStage;
      currentStage = toStage;
      displayStage = transitionFromStage;
      transitionActive = true;
      transitionTimer = duration;
      triggeredStages[toStage] = true;

      if (player) {
        const c = player.getCenter();
        anchorX = c.x;
        anchorY = c.y;
      }
    }

    function update(dt, waveState, player) {
      visualTime += dt;

      if (transitionActive) {
        transitionTimer = Math.max(0, transitionTimer - dt);
        const progress = 1 - transitionTimer / duration;

        // Switch displayed city & survivor stage midway through the cinematic event
        if (progress >= 0.45) {
          displayStage = transitionToStage;
          if (player) {
            player.visualStage = transitionToStage;
          }
        }

        if (transitionTimer <= 0) {
          transitionActive = false;
          displayStage = currentStage;
          if (player) {
            player.visualStage = currentStage;
          }
        }

        return getState();
      }

      if (waveState && !waveState.isBreak) {
        const targetStage = getTargetStageForWave(waveState.waveNumber);
        if (targetStage > currentStage && !triggeredStages[targetStage]) {
          startTransition(targetStage, player);
        }
      }

      return getState();
    }

    function getState() {
      const progress = transitionActive ? 1 - transitionTimer / duration : 0;
      return {
        stage: displayStage,
        targetStage: currentStage,
        visualTime,
        isTransitioning: transitionActive,
        transitionProgress: progress,
        transitionFromStage,
        transitionToStage,
        transitionTitle: STAGE_TITLES[transitionToStage] || '',
        anchorX,
        anchorY,
      };
    }

    function reset(player) {
      currentStage = 1;
      displayStage = 1;
      visualTime = 0;
      transitionActive = false;
      transitionTimer = 0;
      transitionFromStage = 1;
      transitionToStage = 1;
      triggeredStages[1] = true;
      triggeredStages[2] = false;
      triggeredStages[3] = false;
      triggeredStages[4] = false;
      if (player) {
        player.visualStage = 1;
      }
    }

    return {
      update,
      reset,
      getState,
    };
  }

  Game.VisualProgression = {
    create: createVisualProgression,
    STAGE_TITLES,
  };
})(window);
