(function (global) {
  'use strict';

  const Game = (global.TangledGame = global.TangledGame || {});

  function createInputTracker() {
    const held = {
      up: false,
      down: false,
      left: false,
      right: false,
    };

    function setKey(e, isDown) {
      const code = e.code;
      const key = e.key ? e.key.toLowerCase() : '';

      if (code === 'KeyW' || key === 'w') held.up = isDown;
      else if (code === 'KeyS' || key === 's') held.down = isDown;
      else if (code === 'KeyA' || key === 'a') held.left = isDown;
      else if (code === 'KeyD' || key === 'd') held.right = isDown;
    }

    function clear() {
      held.up = false;
      held.down = false;
      held.left = false;
      held.right = false;
    }

    global.addEventListener('keydown', (e) => {
      if (e.ctrlKey || e.metaKey || e.altKey) return;
      setKey(e, true);
    });

    global.addEventListener('keyup', (e) => {
      setKey(e, false);
    });

    global.addEventListener('blur', clear);

    return {
      getMoveVector: function () {
        let x = 0;
        let y = 0;
        if (held.left) x -= 1;
        if (held.right) x += 1;
        if (held.up) y -= 1;
        if (held.down) y += 1;

        if (x !== 0 && y !== 0) {
          const inv = 1 / Math.hypot(x, y);
          x *= inv;
          y *= inv;
        }
        return { x, y };
      },
      clear,
    };
  }

  function createPlayer(config) {
    const cfg = config.PLAYER;

    const player = {
      x: cfg.START_X,
      y: cfg.START_Y,
      w: cfg.WIDTH,
      h: cfg.HEIGHT,
      speed: cfg.SPEED,
      gender: 'male',
      facing: 'down',
      isMoving: false,
      animTime: 0,
      animFrame: 0,

      setGender: function (gender) {
        this.gender = gender === 'female' ? 'female' : 'male';
      },

      resetPosition: function () {
        this.x = cfg.START_X;
        this.y = cfg.START_Y;
        this.facing = 'down';
        this.isMoving = false;
        this.animTime = 0;
        this.animFrame = 0;
      },

      getCenter: function () {
        return {
          x: this.x + this.w / 2,
          y: this.y + this.h / 2,
        };
      },

      update: function (dt, input, solidObstacles, playableBounds) {
        const move = input.getMoveVector();
        const moving = move.x !== 0 || move.y !== 0;
        this.isMoving = moving;

        if (moving) {
          // Closest matching 4-direction animation for straight or diagonal travel
          if (Math.abs(move.x) > Math.abs(move.y)) {
            this.facing = move.x < 0 ? 'left' : 'right';
          } else if (move.y !== 0) {
            this.facing = move.y < 0 ? 'up' : 'down';
          } else {
            this.facing = move.x < 0 ? 'left' : 'right';
          }

          const dx = move.x * this.speed * dt;
          const dy = move.y * this.speed * dt;

          Game.Collision.moveWithCollision(this, dx, dy, solidObstacles, playableBounds);

          this.animTime += dt;
          this.animFrame = Math.floor(this.animTime * cfg.ANIM_FPS) % 4;
        } else {
          this.animTime = 0;
          this.animFrame = 0;
        }
      },
    };

    return player;
  }

  Game.Player = {
    create: createPlayer,
    createInputTracker,
  };
})(window);
