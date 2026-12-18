(function (global) {
  'use strict';

  const Game = (global.TangledGame = global.TangledGame || {});

  /**
   * Lightweight Web Audio API sound-effects manager.
   * Unlocks cleanly on user interaction and respects mute, volume, and pause states.
   */
  function createAudioManager(config) {
    const cfg = config.AUDIO || { DEFAULT_SFX_VOLUME: 0.6, DEFAULT_MUTED: false };
    const AudioCtx = global.AudioContext || global.webkitAudioContext;

    let ctx = null;
    let sfxVolume = typeof cfg.DEFAULT_SFX_VOLUME === 'number' ? cfg.DEFAULT_SFX_VOLUME : 0.6;
    let muted = Boolean(cfg.DEFAULT_MUTED);
    let paused = false;

    function ensureContext() {
      if (!AudioCtx) return null;
      if (!ctx) {
        try {
          ctx = new AudioCtx();
        } catch (e) {
          return null;
        }
      }
      if (ctx.state === 'suspended') {
        ctx.resume().catch(() => {});
      }
      return ctx;
    }

    function playTone(freqStart, freqEnd, duration, type, gainPeak, delay) {
      if (muted || sfxVolume <= 0) return;
      const audio = ensureContext();
      if (!audio) return;

      const startAt = audio.currentTime + (delay || 0);
      const osc = audio.createOscillator();
      const gain = audio.createGain();

      osc.type = type || 'square';
      osc.frequency.setValueAtTime(Math.max(40, freqStart), startAt);
      if (freqEnd && freqEnd !== freqStart) {
        osc.frequency.exponentialRampToValueAtTime(Math.max(40, freqEnd), startAt + duration);
      }

      const vol = Math.max(0.001, (gainPeak || 0.15) * sfxVolume);
      gain.gain.setValueAtTime(vol, startAt);
      gain.gain.exponentialRampToValueAtTime(0.001, startAt + duration);

      osc.connect(gain);
      gain.connect(audio.destination);
      osc.start(startAt);
      osc.stop(startAt + duration + 0.01);
    }

    function playShoot() {
      if (paused) return;
      playTone(540, 160, 0.08, 'square', 0.12);
    }

    function playZombieHit() {
      if (paused) return;
      playTone(220, 110, 0.06, 'triangle', 0.14);
    }

    function playZombieDeath() {
      if (paused) return;
      playTone(190, 75, 0.14, 'sawtooth', 0.15);
    }

    function playPlayerDamage() {
      if (paused) return;
      playTone(150, 65, 0.18, 'sawtooth', 0.22);
    }

    function playPickup() {
      if (paused) return;
      playTone(520, 780, 0.09, 'sine', 0.16, 0);
      playTone(780, 1040, 0.11, 'sine', 0.14, 0.07);
    }

    function playWaveTransition() {
      if (paused) return;
      playTone(330, 440, 0.12, 'triangle', 0.15, 0);
      playTone(440, 660, 0.18, 'triangle', 0.15, 0.11);
    }

    function playRemap() {
      if (paused) return;
      playTone(620, 420, 0.09, 'square', 0.10);
    }

    function playGameOver() {
      playTone(300, 180, 0.18, 'sawtooth', 0.18, 0);
      playTone(180, 85, 0.32, 'sawtooth', 0.18, 0.18);
    }

    function playUiClick() {
      playTone(480, 620, 0.05, 'square', 0.08);
    }

    function setVolume(val) {
      sfxVolume = Math.max(0, Math.min(1, Number(val)));
    }

    function setMuted(val) {
      muted = Boolean(val);
    }

    function setPaused(val) {
      paused = Boolean(val);
      if (ctx) {
        if (paused && ctx.state === 'running') {
          ctx.suspend().catch(() => {});
        } else if (!paused && ctx.state === 'suspended') {
          ctx.resume().catch(() => {});
        }
      }
    }

    return {
      unlock: ensureContext,
      playShoot,
      playZombieHit,
      playZombieDeath,
      playPlayerDamage,
      playPickup,
      playWaveTransition,
      playRemap,
      playGameOver,
      playUiClick,
      setVolume,
      setMuted,
      setPaused,
      getVolume: function () {
        return sfxVolume;
      },
      isMuted: function () {
        return muted;
      },
    };
  }

  Game.AudioManager = {
    create: createAudioManager,
  };
})(window);
