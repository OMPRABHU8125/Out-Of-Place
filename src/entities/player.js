(function (global) {
  'use strict';

  const Game = (global.TangledGame = global.TangledGame || {});

  function createInputTracker(targetCanvas) {
    const heldKeys = {
      w: false,
      a: false,
      s: false,
      d: false,
    };

    let keyMapping = {
      w: 'up',
      a: 'left',
      s: 'down',
      d: 'right',
    };

    const mouse = {
      x: 0,
      y: 0,
      hasPosition: false,
    };

    function setKey(e, isDown) {
      const code = e.code;
      const key = e.key ? e.key.toLowerCase() : '';

      if (code === 'KeyW' || key === 'w') heldKeys.w = isDown;
      else if (code === 'KeyS' || key === 's') heldKeys.s = isDown;
      else if (code === 'KeyA' || key === 'a') heldKeys.a = isDown;
      else if (code === 'KeyD' || key === 'd') heldKeys.d = isDown;
    }

    function clear() {
      heldKeys.w = false;
      heldKeys.a = false;
      heldKeys.s = false;
      heldKeys.d = false;
    }

    function setKeyMapping(mapping) {
      if (!mapping) return;
      keyMapping = {
        w: mapping.w,
        a: mapping.a,
        s: mapping.s,
        d: mapping.d,
      };
    }

    global.addEventListener('keydown', (e) => {
      if (e.ctrlKey || e.metaKey || e.altKey) return;
      setKey(e, true);
    });

    global.addEventListener('keyup', (e) => {
      setKey(e, false);
    });

    global.addEventListener('blur', clear);

    function updateMouseFromEvent(e) {
      if (!targetCanvas) {
        mouse.x = e.clientX;
        mouse.y = e.clientY;
        mouse.hasPosition = true;
        return;
      }
      const rect = targetCanvas.getBoundingClientRect();
      mouse.x = e.clientX - rect.left;
      mouse.y = e.clientY - rect.top;
      mouse.hasPosition = true;
    }

    const mouseTarget = targetCanvas || global;
    mouseTarget.addEventListener('mousemove', updateMouseFromEvent);

    return {
      getMoveVector: function (overrideMapping) {
        const map = overrideMapping || keyMapping;
        let x = 0;
        let y = 0;

        const keys = ['w', 'a', 's', 'd'];
        for (let i = 0; i < keys.length; i++) {
          const k = keys[i];
          if (!heldKeys[k]) continue;

          const dir = map[k];
          if (dir === 'left') x -= 1;
          else if (dir === 'right') x += 1;
          else if (dir === 'up') y -= 1;
          else if (dir === 'down') y += 1;
        }

        if (x !== 0 && y !== 0) {
          const inv = 1 / Math.hypot(x, y);
          x *= inv;
          y *= inv;
        }
        return { x, y };
      },
      setKeyMapping,
      getKeyMapping: function () {
        return { ...keyMapping };
      },
      getMouseScreenPosition: function () {
        return {
          x: mouse.x,
          y: mouse.y,
          hasPosition: mouse.hasPosition,
        };
      },
      clear,
    };
  }

  function createPlayer(config) {
    const cfg = config.PLAYER;
    const barrelLength = config.WEAPON ? config.WEAPON.GUN_BARREL_LENGTH : 13;

    const player = {
      x: cfg.START_X,
      y: cfg.START_Y,
      w: cfg.WIDTH,
      h: cfg.HEIGHT,
      speed: cfg.SPEED,
      gender: 'male',
      visualStage: 1,
      facing: 'down',
      aimAngle: 0,
      isMoving: false,
      animTime: 0,
      animFrame: 0,
      maxHealth: cfg.MAX_HEALTH,
      health: cfg.MAX_HEALTH,
      contactCooldownTimer: 0,
      hitFlashTimer: 0,
      knockbackVx: 0,
      knockbackVy: 0,
      knockbackTimer: 0,
      timeSinceLastDamage: 0,
      regenTickTimer: 0,

      setGender: function (gender) {
        this.gender = gender === 'female' ? 'female' : 'male';
      },

      resetPosition: function () {
        this.x = cfg.START_X;
        this.y = cfg.START_Y;
        this.visualStage = 1;
        this.facing = 'down';
        this.aimAngle = 0;
        this.isMoving = false;
        this.animTime = 0;
        this.animFrame = 0;
        this.health = this.maxHealth;
        this.contactCooldownTimer = 0;
        this.hitFlashTimer = 0;
        this.knockbackVx = 0;
        this.knockbackVy = 0;
        this.knockbackTimer = 0;
        this.timeSinceLastDamage = 0;
        this.regenTickTimer = 0;
      },

      getCenter: function () {
        return {
          x: this.x + this.w / 2,
          y: this.y + this.h / 2,
        };
      },

      getGunOrigin: function () {
        return {
          x: this.x + this.w / 2,
          y: this.y + this.h - 13,
        };
      },

      getMuzzlePosition: function () {
        const origin = this.getGunOrigin();
        return {
          x: origin.x + Math.cos(this.aimAngle) * barrelLength,
          y: origin.y + Math.sin(this.aimAngle) * barrelLength,
        };
      },

      setAimToward: function (worldX, worldY) {
        const origin = this.getGunOrigin();
        const dx = worldX - origin.x;
        const dy = worldY - origin.y;
        if (dx !== 0 || dy !== 0) {
          this.aimAngle = Math.atan2(dy, dx);
        }
      },

      applyDamage: function (amount, pushDirX, pushDirY) {
        if (this.health <= 0 || this.contactCooldownTimer > 0) return false;

        this.health = Math.max(0, this.health - amount);
        this.contactCooldownTimer = cfg.CONTACT_COOLDOWN;
        this.hitFlashTimer = 0.18;
        this.timeSinceLastDamage = 0;
        this.regenTickTimer = 0;

        const len = Math.hypot(pushDirX || 0, pushDirY || 0);
        if (len > 1e-4) {
          this.knockbackVx = (pushDirX / len) * cfg.KNOCKBACK_SPEED;
          this.knockbackVy = (pushDirY / len) * cfg.KNOCKBACK_SPEED;
          this.knockbackTimer = cfg.KNOCKBACK_DURATION;
        }

        return true;
      },

      heal: function (amount) {
        if (this.health <= 0 || amount <= 0) return 0;
        const prev = this.health;
        this.health = Math.min(this.maxHealth, this.health + amount);
        return this.health - prev;
      },

      update: function (dt, input, solidObstacles, playableBounds) {
        if (this.contactCooldownTimer > 0) {
          this.contactCooldownTimer = Math.max(0, this.contactCooldownTimer - dt);
        }
        if (this.hitFlashTimer > 0) {
          this.hitFlashTimer = Math.max(0, this.hitFlashTimer - dt);
        }

        if (this.knockbackTimer > 0) {
          const kbDt = Math.min(dt, this.knockbackTimer);
          const kbScale = this.knockbackTimer / cfg.KNOCKBACK_DURATION;
          Game.Collision.moveWithCollision(
            this,
            this.knockbackVx * kbScale * kbDt,
            this.knockbackVy * kbScale * kbDt,
            solidObstacles,
            playableBounds
          );
          this.knockbackTimer = Math.max(0, this.knockbackTimer - dt);
        }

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

        // Health regeneration: starts after 5s without damage, restores 10 HP every 5s
        if (this.health > 0 && this.health < this.maxHealth) {
          this.timeSinceLastDamage += dt;
          if (this.timeSinceLastDamage >= cfg.REGEN_DELAY) {
            this.regenTickTimer += dt;
            while (this.regenTickTimer >= cfg.REGEN_INTERVAL && this.health < this.maxHealth) {
              this.regenTickTimer -= cfg.REGEN_INTERVAL;
              this.heal(cfg.REGEN_AMOUNT);
            }
          }
        } else {
          this.regenTickTimer = 0;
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
