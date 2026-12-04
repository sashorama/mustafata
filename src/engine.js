// MUSTAFATA: Chrome & Claw — Core 2.5D Arcade Beat 'Em Up Engine

import { audio } from './audio.js';
import { HERO_DEFS, BOSS_DEFS, STAGES } from './levels.js';
import {
  drawHero,
  drawEnemy,
  drawProp,
  drawPickup,
  drawChromeCoupe,
  drawHitSpark,
  drawWeaponIcon,
} from './sprites.js';

const CANVAS_W = 960;
const CANVAS_H = 540;
const GRAVITY = 1550;

const WEAPON_STATS = {
  pipe: { kind: 'pipe', label: 'LEAD PIPE', ammo: 10, damage: 24, range: 92, ranged: false },
  knife: { kind: 'knife', label: 'COMBAT KNIFE', ammo: 8, damage: 20, range: 76, ranged: false },
  shotgun: { kind: 'shotgun', label: '12G SHOTGUN', ammo: 5, damage: 34, range: 260, ranged: true },
  smg: { kind: 'smg', label: 'RAPID SMG', ammo: 14, damage: 15, range: 320, ranged: true },
  dynamite: { kind: 'dynamite', label: 'DYNAMITE', ammo: 3, damage: 55, range: 220, ranged: true },
};

const ENEMY_STATS = {
  punk: { name: 'SCRAPPER', hp: 58, speed: 122, damage: 10, score: 250, range: 64, isDino: false },
  knife: { name: 'RAZOR', hp: 52, speed: 155, damage: 11, score: 350, range: 68, isDino: false },
  bruiser: { name: 'CRUSHER', hp: 115, speed: 95, damage: 16, score: 500, range: 72, isDino: false },
  gunner: { name: 'TRIGGER', hp: 64, speed: 112, damage: 12, score: 400, range: 240, isDino: false },
  raptor: { name: 'FANG RAPTOR', hp: 78, speed: 172, damage: 13, score: 450, range: 78, isDino: true },
  triceratops: { name: 'ARMOR HORN', hp: 140, speed: 145, damage: 19, score: 650, range: 86, isDino: true },
};

export class BeatEmUpEngine {
  constructor(canvas, callbacks) {
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d');
    this.cb = callbacks;

    this.images = {};
    this.keys = new Set();
    this.justPressed = new Set();
    this.lastTap = { left: 0, right: 0 };

    this.running = false;
    this.paused = false;
    this.time = 0;
    this.lastFrame = 0;

    // Session state
    this.heroId = 'tariq';
    this.stageIndex = 0;
    this.score = 0;
    this.credits = 3;
    this.lives = 2;

    // Entities & world
    this.resetWorldState();
  }

  async preloadAssets() {
    const paths = [
      'assets/title_art.jpg',
      'assets/bg_stage1.jpg',
      'assets/bg_stage2.jpg',
      'assets/bg_stage3.jpg',
      'assets/portrait_tariq.jpg',
      'assets/portrait_vega.jpg',
      'assets/portrait_knox.jpg',
      'assets/portrait_boss1.jpg',
      'assets/portrait_boss2.jpg',
      'assets/portrait_boss3.jpg',
      'assets/sprite_tariq.png',
      'assets/sprite_vega.png',
      'assets/sprite_knox.png',
      'assets/sprite_punk.png',
      'assets/sprite_knife.png',
      'assets/sprite_bruiser.png',
      'assets/sprite_gunner.png',
      'assets/sprite_raptor.png',
      'assets/sprite_triceratops.png',
      'assets/sprite_boss1.png',
      'assets/sprite_boss2.png',
      'assets/sprite_boss3.png',
    ];
    await Promise.all(
      paths.map(
        (src) =>
          new Promise((resolve) => {
            const img = new Image();
            img.onload = () => {
              this.images[src] = img;
              resolve();
            };
            img.onerror = () => resolve();
            img.src = src;
          })
      )
    );
  }

  resetWorldState() {
    this.stage = STAGES[this.stageIndex];
    this.cameraX = 0;
    this.cameraLock = false;
    this.currentZoneIdx = 0;
    this.currentWaveIdx = 0;
    this.zoneActive = false;
    this.stageCleared = false;
    this.stageClearTimer = 0;
    this.stageTimer = 99;
    this.stageIntroTimer = 2.4;
    this.bossWarningTimer = 0;
    this.goArrowTimer = 0;

    this.hitstop = 0;
    this.shake = 0;
    this.comboCount = 0;
    this.comboTimer = 0;
    this.lastTarget = null;
    this.activeBoss = null;

    this.enemies = [];
    this.props = [];
    this.pickups = [];
    this.projectiles = [];
    this.sparks = [];
    this.popups = [];
    this.particles = [];
    this.coupe = null;

    this.initAmbientParticles();
  }

  initAmbientParticles() {
    this.particles = [];
    for (let i = 0; i < 36; i++) {
      this.particles.push({
        x: Math.random() * CANVAS_W,
        y: Math.random() * CANVAS_H,
        vx: -25 - Math.random() * 40,
        vy: this.stage.weather === 'embers' ? -22 - Math.random() * 35 : 8 + Math.random() * 14,
        size: 1.5 + Math.random() * 2.5,
        alpha: 0.25 + Math.random() * 0.5,
      });
    }
  }

  startNewGame(heroId) {
    this.heroId = heroId;
    this.stageIndex = 0;
    this.score = 0;
    this.credits = 3;
    this.lives = 2;
    this.loadStage(0, true);
    this.running = true;
    this.paused = false;
    this.startLoop();
  }

  startLoop() {
    // Token guards against duplicate rAF loops after restarts / continues.
    const token = (this.loopToken = (this.loopToken || 0) + 1);
    this.lastFrame = performance.now();
    requestAnimationFrame((t) => this.loop(t, token));
  }

  loadStage(idx, resetPlayerHp = true) {
    this.stageIndex = idx;
    const prevTurbo = this.player ? this.player.turbo : 40;
    const prevHp = this.player ? this.player.hp : HERO_DEFS[this.heroId].maxHp;
    this.resetWorldState();

    const def = HERO_DEFS[this.heroId];
    this.player = {
      def,
      x: 160,
      y: 470,
      z: 0,
      vx: 0,
      vy: 0,
      vz: 0,
      facing: 1,
      hp: resetPlayerHp ? def.maxHp : Math.min(def.maxHp, prevHp + 45),
      maxHp: def.maxHp,
      state: 'idle',
      stateTimer: 0,
      stateDur: 0.2,
      muzzleFlash: 0,
      comboStep: 0,
      comboWindow: 0,
      dashing: false,
      invuln: 1.0,
      hitFlash: 0,
      weapon: null,
      turbo: Math.min(100, prevTurbo),
      hasHitThisSwing: new Set(),
    };

    // Spawn stage destructible props
    this.props = this.stage.props.map((p, i) => ({
      id: `prop_${i}`,
      x: p.x,
      y: p.y,
      kind: p.kind,
      drop: p.drop,
      hp: p.kind === 'barrel' ? 18 : 28,
      hitFlash: 0,
      broken: false,
    }));

    audio.playBgm(this.stage.bgm);
  }

  useContinue() {
    if (this.credits <= 0) return false;
    this.credits--;
    this.lives = 2;
    this.stageTimer = 99;
    this.player.hp = this.player.maxHp;
    this.player.state = 'idle';
    this.player.invuln = 2.6;
    this.player.z = 0;
    this.player.vz = 0;
    this.paused = false;
    this.running = true;
    audio.play('coin');
    this.addPopup(this.player.x, this.player.y - 90, 'FIGHT ON!', '#ffe169', 22);
    audio.resumeBgm();
    this.startLoop();
    return true;
  }

  setPaused(p) {
    if (this.paused === p) return;
    this.paused = p;
    if (p) {
      audio.pauseBgm();
      this.releaseAllKeys();
    } else if (this.running) {
      this.lastFrame = performance.now();
      audio.resumeBgm();
    }
  }

  stop() {
    this.running = false;
    this.paused = false;
    this.loopToken = (this.loopToken || 0) + 1;
    audio.clearBgm();
  }

  releaseAllKeys() {
    this.keys.clear();
    this.justPressed.clear();
    if (this.player) this.player.dashing = false;
  }

  onKeyDown(code) {
    if (!this.keys.has(code)) {
      this.justPressed.add(code);
      const now = performance.now();
      if (code === 'ArrowRight' || code === 'KeyD') {
        if (now - this.lastTap.right < 240 && this.player) this.player.dashing = true;
        this.lastTap.right = now;
      }
      if (code === 'ArrowLeft' || code === 'KeyA') {
        if (now - this.lastTap.left < 240 && this.player) this.player.dashing = true;
        this.lastTap.left = now;
      }
    }
    this.keys.add(code);
  }

  onKeyUp(code) {
    this.keys.delete(code);
    if (
      (code === 'ArrowRight' || code === 'KeyD' || code === 'ArrowLeft' || code === 'KeyA') &&
      this.player &&
      !this.keys.has('ShiftLeft') &&
      !this.keys.has('ShiftRight')
    ) {
      this.player.dashing = false;
    }
  }

  loop(now, token) {
    if (!this.running || token !== this.loopToken) return;
    const rawDt = Math.min(0.05, (now - this.lastFrame) / 1000);
    this.lastFrame = now;

    let consumedInput = false;
    if (!this.paused) {
      consumedInput = this.update(rawDt) !== false;
    }
    this.render();
    // Keep presses buffered through hitstop so inputs are never swallowed.
    if (consumedInput || this.paused) this.justPressed.clear();
    requestAnimationFrame((t) => this.loop(t, token));
  }

  update(dt) {
    this.time += dt;

    if (this.hitstop > 0) {
      this.hitstop -= dt;
      return false;
    }

    if (this.shake > 0) this.shake = Math.max(0, this.shake - dt * 32);
    if (this.stageIntroTimer > 0) this.stageIntroTimer -= dt;
    if (this.bossWarningTimer > 0) this.bossWarningTimer -= dt;
    if (this.goArrowTimer > 0) this.goArrowTimer -= dt;
    if (this.comboTimer > 0) {
      this.comboTimer -= dt;
      if (this.comboTimer <= 0) this.comboCount = 0;
    }

    // Stage countdown
    if (!this.stageCleared && this.stageIntroTimer <= 0) {
      this.stageTimer = Math.max(0, this.stageTimer - dt * 0.45);
      if (this.stageTimer <= 0) {
        this.onTimeOver();
        if (!this.running) return true;
      }
    }

    this.updateAmbientParticles(dt);
    this.updatePlayer(dt);
    this.updateZoneLogic();
    this.updateEnemies(dt);
    this.updateProjectiles(dt);
    this.updateCoupe(dt);
    this.updateEffects(dt);
    this.updateCamera();

    // Stage clear transition
    if (this.stageCleared) {
      this.stageClearTimer -= dt;
      if (this.stageClearTimer <= 0) {
        if (this.stageIndex + 1 < STAGES.length) {
          this.loadStage(this.stageIndex + 1, false);
        } else {
          this.running = false;
          audio.clearBgm();
          this.cb.onVictory(this.score);
        }
      }
    }
  }

  updateAmbientParticles(dt) {
    for (const pt of this.particles) {
      pt.x += pt.vx * dt;
      pt.y += pt.vy * dt;
      if (pt.x < -10) pt.x = CANVAS_W + 10;
      if (pt.y < -10) pt.y = CANVAS_H + 10;
      if (pt.y > CANVAS_H + 10) pt.y = -10;
    }
  }

  updatePlayer(dt) {
    const p = this.player;
    if (p.invuln > 0) p.invuln -= dt;
    if (p.hitFlash > 0) p.hitFlash -= dt;
    if (p.muzzleFlash > 0) p.muzzleFlash -= dt;
    if (p.comboWindow > 0) p.comboWindow -= dt;
    else p.comboStep = 0;

    // Input reading
    const moveL = this.keys.has('ArrowLeft') || this.keys.has('KeyA');
    const moveR = this.keys.has('ArrowRight') || this.keys.has('KeyD');
    const moveU = this.keys.has('ArrowUp') || this.keys.has('KeyW');
    const moveD = this.keys.has('ArrowDown') || this.keys.has('KeyS');
    const shiftHeld = this.keys.has('ShiftLeft') || this.keys.has('ShiftRight');
    const atkPress = this.justPressed.has('KeyJ') || this.justPressed.has('KeyZ');
    const jmpPress = this.justPressed.has('KeyK') || this.justPressed.has('KeyX');
    const spcPress =
      this.justPressed.has('KeyL') || this.justPressed.has('KeyC') || this.justPressed.has('Space');
    const throwPress = this.justPressed.has('KeyU') || this.justPressed.has('KeyV');
    const coupePress = this.justPressed.has('KeyI') || this.justPressed.has('KeyE');

    if (shiftHeld && (moveL || moveR)) p.dashing = true;
    else if (!moveL && !moveR) p.dashing = false;

    // Summon Chrome Coupe when Turbo == 100
    if (coupePress && p.turbo >= 100 && !this.coupe) {
      this.summonChromeCoupe();
    }

    // Desperation Special (can cancel out of hurt or idle/walk!)
    if (p.specialCd > 0) p.specialCd -= dt;
    // Special costs HP and has a cooldown so it cannot be chained into permanent invulnerability.
    if (spcPress && p.state !== 'knockdown' && p.state !== 'special' && !(p.specialCd > 0) && p.hp > 10) {
      p.state = 'special';
      p.stateTimer = 0.48;
      p.stateDur = 0.48;
      p.specialCd = 0.9;
      p.invuln = Math.max(p.invuln, 0.5);
      p.vx = 0;
      p.vy = 0;
      p.hasHitThisSwing.clear();
      p.hp -= 10;
      audio.play('special');
      this.shake = 10;
      this.addPopup(p.x, p.y - 102, p.def.specialName + '!', '#ffe169', 18);
    }

    // State timers
    if (p.stateTimer > 0) {
      p.stateTimer -= dt;
      if (p.stateTimer <= 0) {
        if (p.state === 'knockdown') {
          p.invuln = 1.4;
        }
        if (p.state !== 'jump' && p.state !== 'jumpKick') {
          p.state = 'idle';
        }
      }
    }

    const canControl = p.state === 'idle' || p.state === 'walk' || p.state === 'jump';

    // Movement
    if (canControl) {
      let ix = (moveR ? 1 : 0) - (moveL ? 1 : 0);
      let iy = (moveD ? 1 : 0) - (moveU ? 1 : 0);
      if (ix !== 0) p.facing = ix;

      const spd = p.dashing && p.z === 0 ? p.def.dashSpeed : p.def.speed;
      p.vx = ix * spd;
      p.vy = iy * (spd * 0.68);
      if (p.z === 0) {
        p.state = ix !== 0 || iy !== 0 ? 'walk' : 'idle';
      }
    } else if (p.state === 'attack' || p.state === 'hurt') {
      p.vx *= 0.82;
      p.vy *= 0.82;
    } else if (p.state === 'knockdown') {
      p.vx *= 0.92;
      p.vy *= 0.88;
    }

    // Jump
    if (jmpPress && p.z === 0 && canControl) {
      p.vz = 560;
      p.state = 'jump';
      audio.play('jump');
    }

    // Throw weapon OR grab-throw nearby enemy
    if (throwPress && canControl && p.z === 0) {
      if (p.weapon) {
        this.throwPlayerWeapon();
      } else {
        this.tryGrabThrowEnemy();
      }
    }

    // Attack / Pickup
    if (atkPress && (canControl || (p.state === 'attack' && p.stateTimer < 0.09))) {
      if (p.z === 0 && this.tryPickupNearby(true)) {
        // Picked up weapon/item
      } else if (p.z > 8) {
        p.state = 'jumpKick';
        p.stateDur = 0.28;
        p.stateTimer = 0.28;
        p.hasHitThisSwing.clear();
        audio.play('dash');
      } else if (p.dashing) {
        p.state = 'dashKick';
        p.stateDur = 0.34;
        p.stateTimer = 0.34;
        p.vx = p.facing * (p.def.dashSpeed * 1.12);
        p.vy = 0;
        p.vz = 170;
        p.hasHitThisSwing.clear();
        audio.play('dash');
      } else if (p.weapon && WEAPON_STATS[p.weapon.kind].ranged) {
        this.fireRangedWeapon();
      } else {
        p.comboStep = p.comboWindow > 0 ? (p.comboStep % 3) + 1 : 1;
        p.comboWindow = 0.55;
        p.state = 'attack';
        p.stateDur = p.comboStep === 3 ? 0.30 : 0.20;
        p.stateTimer = p.stateDur;
        p.vx = p.facing * (p.comboStep === 3 ? 115 : 55);
        p.vy = 0;
        p.hasHitThisSwing.clear();
        audio.play(p.comboStep === 3 ? 'dash' : 'jump');
      }
    }

    // Integrate position
    p.x += p.vx * dt;
    p.y += p.vy * dt;
    if (p.z > 0 || p.vz !== 0) {
      p.z += p.vz * dt;
      p.vz -= GRAVITY * dt;
      if (p.z <= 0) {
        p.z = 0;
        p.vz = 0;
        if (p.state === 'jump' || p.state === 'jumpKick' || p.state === 'dashKick') {
          p.state = 'idle';
        }
      }
    }

    // Clamp to screen & walkable lane
    const minX = this.cameraX + 34;
    const maxX = this.cameraLock ? this.cameraX + CANVAS_W - 34 : this.stage.length - 40;
    p.x = Math.max(minX, Math.min(maxX, p.x));
    p.y = Math.max(this.stage.walkTop, Math.min(this.stage.walkBottom, p.y));

    // Auto-pickup food & treasure when walking over them
    this.tryPickupNearby(false);

    // Check active melee hitboxes
    // Punches only connect during the strike phase (not the wind-up pose).
    const atkProgress = p.stateDur > 0 ? 1 - p.stateTimer / p.stateDur : 1;
    if (
      (p.state === 'attack' && atkProgress >= 0.2 && atkProgress <= 0.8) ||
      p.state === 'jumpKick' ||
      p.state === 'dashKick' ||
      p.state === 'special'
    ) {
      this.resolvePlayerMeleeHit();
    }
  }

  tryPickupNearby(allowWeapon) {
    const p = this.player;
    for (let i = this.pickups.length - 1; i >= 0; i--) {
      const item = this.pickups[i];
      const dx = Math.abs(item.x - p.x);
      const dy = Math.abs(item.y - p.y);
      if (dx < 46 && dy < 30) {
        const isWeapon = Boolean(WEAPON_STATS[item.kind]);
        if (isWeapon && !allowWeapon) continue;

        if (isWeapon) {
          p.weapon = { ...WEAPON_STATS[item.kind] };
          audio.play('pickupWeapon');
          this.addPopup(p.x, p.y - 90, p.weapon.label + '!', '#5ef2e3', 16);
        } else if (item.kind === 'turkey' || item.kind === 'burger' || item.kind === 'espresso') {
          const heal = item.kind === 'turkey' ? 65 : item.kind === 'burger' ? 38 : 22;
          p.hp = Math.min(p.maxHp, p.hp + heal);
          this.score += 300;
          audio.play('pickupFood');
          this.addPopup(p.x, p.y - 90, `+${heal} HP`, '#6eff7b', 18);
        } else {
          const pts = item.kind === 'ruby' ? 2000 : 1000;
          this.score += pts;
          p.turbo = Math.min(100, p.turbo + 18);
          audio.play('pickupTreasure');
          this.addPopup(p.x, p.y - 90, `+${pts}`, '#ffe169', 18);
        }
        this.pickups.splice(i, 1);
        return true;
      }
    }
    return false;
  }

  fireRangedWeapon() {
    const p = this.player;
    const w = p.weapon;
    p.state = 'attack';
    p.stateDur = w.kind === 'smg' ? 0.14 : 0.28;
    p.stateTimer = p.stateDur;
    p.muzzleFlash = w.kind === 'dynamite' ? 0 : 0.12;
    w.ammo--;

    if (w.kind === 'shotgun') {
      audio.play('shotgun');
      this.shake = 7;
      for (const spreadY of [-16, 0, 16]) {
        this.projectiles.push({
          fromPlayer: true,
          kind: 'bullet',
          x: p.x + p.facing * 42,
          y: p.y,
          z: 48,
          vx: p.facing * 720,
          vy: spreadY * 3.5,
          damage: 22,
          life: 0.42,
          heavy: true,
        });
      }
    } else if (w.kind === 'smg') {
      audio.play('smg');
      this.projectiles.push({
        fromPlayer: true,
        kind: 'bullet',
        x: p.x + p.facing * 38,
        y: p.y + (Math.random() * 10 - 5),
        z: 48,
        vx: p.facing * 800,
        vy: 0,
        damage: 15,
        life: 0.55,
        heavy: false,
      });
    } else if (w.kind === 'dynamite') {
      audio.play('dash');
      this.projectiles.push({
        fromPlayer: true,
        kind: 'dynamite',
        x: p.x + p.facing * 24,
        y: p.y,
        z: 52,
        vx: p.facing * 360,
        vy: 0,
        vz: 260,
        damage: 60,
        life: 1.0,
        heavy: true,
      });
    }

    if (w.ammo <= 0) {
      p.weapon = null;
    }
  }

  throwPlayerWeapon() {
    const p = this.player;
    const w = p.weapon;
    p.weapon = null;
    p.state = 'attack';
    p.stateTimer = 0.22;
    audio.play('dash');
    this.projectiles.push({
      fromPlayer: true,
      kind: w.kind === 'dynamite' ? 'dynamite' : 'thrownWeapon',
      weaponKind: w.kind,
      x: p.x + p.facing * 24,
      y: p.y,
      z: 50,
      vx: p.facing * 520,
      vy: 0,
      vz: w.kind === 'dynamite' ? 240 : 0,
      damage: w.kind === 'dynamite' ? 60 : 32,
      life: 0.9,
      heavy: true,
    });
  }

  tryGrabThrowEnemy() {
    const p = this.player;
    const target = this.enemies.find(
      (e) => !e.dead && !e.isBoss && !e.isDino && Math.abs(e.x - p.x) < 62 && Math.abs(e.y - p.y) < 30
    );
    if (!target) return;

    p.state = 'attack';
    p.stateTimer = 0.26;
    target.state = 'knockdown';
    target.stateTimer = 0.85;
    target.vx = p.facing * 420;
    target.vz = 280;
    target.hp -= 28;
    target.hitFlash = 0.14;
    this.shake = 8;
    audio.play('hitHeavy');
    this.addSpark(target.x, target.y - 45, true);
    this.addPopup(target.x, target.y - 80, 'SLAM! 28', '#ffe169', 18);
    if (target.hp <= 0) this.killEnemy(target);
  }

  summonChromeCoupe() {
    const p = this.player;
    p.turbo = 0;
    audio.play('carHorn');
    this.shake = 12;
    this.addPopup(p.x, p.y - 105, 'CHROME COUPE INBOUND!', '#5ef2e3', 20);
    this.coupe = {
      x: this.cameraX - 160,
      y: p.y,
      vx: 760,
      hitIds: new Set(),
    };
  }

  updateCoupe(dt) {
    if (!this.coupe) return;
    const car = this.coupe;
    car.x += car.vx * dt;

    for (const e of this.enemies) {
      if (e.dead || car.hitIds.has(e.id)) continue;
      if (Math.abs(e.x - car.x) < 105 && Math.abs(e.y - car.y) < 88) {
        car.hitIds.add(e.id);
        this.damageEnemy(e, 75, true, 1, 'ROADKILL!');
      }
    }

    if (car.x > this.cameraX + CANVAS_W + 220) {
      this.coupe = null;
    }
  }

  resolvePlayerMeleeHit() {
    const p = this.player;
    const isSpecial = p.state === 'special';
    const isHeavy = isSpecial || p.state === 'dashKick' || p.state === 'jumpKick' || p.comboStep === 3;
    const weaponBoost = p.weapon && !WEAPON_STATS[p.weapon.kind].ranged ? WEAPON_STATS[p.weapon.kind] : null;
    const reach = isSpecial ? 102 : weaponBoost ? weaponBoost.range : 74;
    const dmg = isSpecial
      ? p.def.damage * 2.1
      : weaponBoost
      ? weaponBoost.damage
      : p.def.damage * (p.comboStep === 3 ? 1.55 : p.state === 'dashKick' ? 1.4 : 1.0);

    // Hit props
    for (const prop of this.props) {
      if (prop.broken || p.hasHitThisSwing.has(prop.id)) continue;
      const dx = prop.x - p.x;
      const inFront = isSpecial ? Math.abs(dx) < reach : dx * p.facing > -12 && dx * p.facing < reach;
      if (inFront && Math.abs(prop.y - p.y) < 34) {
        p.hasHitThisSwing.add(prop.id);
        prop.hp -= dmg;
        prop.hitFlash = 0.1;
        this.addSpark(prop.x, prop.y - 28, false);
        audio.play('hitLight');
        if (prop.hp <= 0) this.breakProp(prop);
      }
    }

    // Hit enemies
    let landed = false;
    for (const e of this.enemies) {
      if (e.dead || p.hasHitThisSwing.has(e.id)) continue;
      // Grounded, downed enemies can't be juggled forever (special still hits).
      if (!isSpecial && e.state === 'knockdown' && e.z <= 0) continue;
      const dx = e.x - p.x;
      const dy = Math.abs(e.y - p.y);
      const inFront = isSpecial
        ? Math.abs(dx) < reach
        : dx * p.facing > -18 && dx * p.facing < reach + (e.isBoss ? 22 : 0);

      if (inFront && dy < (isSpecial ? 62 : 36)) {
        p.hasHitThisSwing.add(e.id);
        landed = true;
        const dir = dx >= 0 ? 1 : -1;
        this.damageEnemy(e, Math.round(dmg), isHeavy, isSpecial ? dir : p.facing);
      }
    }

    if (landed && weaponBoost) {
      p.weapon.ammo--;
      if (p.weapon.ammo <= 0) p.weapon = null;
    }
  }

  breakProp(prop) {
    prop.broken = true;
    if (prop.kind === 'barrel') {
      audio.play('explode');
      this.shake = 12;
      this.sparks.push({ x: prop.x, y: prop.y - 24, life: 0.38, maxLife: 0.38, kind: 'explosion', rot: 0 });
      this.addPopup(prop.x, prop.y - 68, 'BOOM!', '#ff6a1a', 22);
      // Barrel blast damages nearby enemies!
      for (const e of this.enemies) {
        if (!e.dead && Math.hypot(e.x - prop.x, e.y - prop.y) < 130) {
          this.damageEnemy(e, 48, true, e.x >= prop.x ? 1 : -1);
        }
      }
    } else {
      audio.play('crateBreak');
    }

    if (prop.drop) {
      this.pickups.push({ x: prop.x, y: prop.y, kind: prop.drop });
    }
  }

  damageEnemy(e, dmg, heavy, knockDir, customWord = null) {
    e.hp = Math.max(0, e.hp - dmg);
    e.hitFlash = 0.12;
    this.lastTarget = e;

    this.comboCount++;
    this.comboTimer = 2.0;
    this.score += dmg * 5;
    this.player.turbo = Math.min(100, this.player.turbo + (heavy ? 7 : 4));

    this.addSpark(e.x, e.y - 46 - e.z, heavy);
    const words = ['POW!', 'WHAM!', 'CRACK!', 'BAM!'];
    const label = customWord || (heavy ? `${words[Math.floor(Math.random() * words.length)]} ${dmg}` : `${dmg}`);
    this.addPopup(e.x, e.y - 76 - e.z, label, heavy ? '#ffe169' : '#ffffff', heavy ? 18 : 14);

    if (heavy) {
      audio.play('hitHeavy');
      this.hitstop = 0.055;
      this.shake = 7;
      if (!e.isBoss || e.hp <= 0 || Math.random() < 0.35) {
        e.state = 'knockdown';
        e.stateTimer = 0.72;
        e.vx = knockDir * (e.isBoss ? 180 : 250);
        e.vz = e.isBoss ? 190 : 260;
      } else {
        e.state = 'hurt';
        e.stateTimer = 0.2;
        e.vx = knockDir * 110;
      }
    } else {
      audio.play('hitLight');
      this.hitstop = 0.025;
      if (!e.isBoss || e.state !== 'attack') {
        e.state = 'hurt';
        e.stateTimer = 0.24;
        e.vx = knockDir * 85;
      }
    }

    // Boss phase 2 enrage
    if (e.isBoss && !e.enraged && e.hp > 0 && e.hp < e.maxHp * 0.5) {
      e.enraged = true;
      audio.play('dinoRoar');
      this.shake = 10;
      this.addPopup(e.x, e.y - 115, 'ENRAGED!!', '#ff4d2e', 24);
    }

    if (e.hp <= 0) {
      this.killEnemy(e);
    }
  }

  killEnemy(e) {
    if (e.dead) return;
    e.dead = true;
    e.deathTimer = 0.9;
    e.state = 'knockdown';
    e.vz = 280;
    this.score += e.scoreValue;
    audio.play('ko');
    this.hitstop = e.isBoss ? 0.14 : 0.06;
    this.shake = e.isBoss ? 14 : 8;
    this.addPopup(e.x, e.y - 95, e.isBoss ? 'BOSS K.O.!!' : 'K.O.!', '#ff5733', e.isBoss ? 26 : 18);

    // Random food or treasure drop from normal enemies
    if (!e.isBoss && Math.random() < 0.18) {
      const drops = ['burger', 'espresso', 'gold'];
      this.pickups.push({ x: e.x, y: e.y, kind: drops[Math.floor(Math.random() * drops.length)] });
    }
  }

  onTimeOver() {
    const p = this.player;
    this.stageTimer = 99;
    this.addPopup(p.x, p.y - 120, 'TIME OVER!', '#ff4d4d', 24);
    p.invuln = 0;
    p.hp = 0;
    this.handlePlayerDeath();
  }

  handlePlayerDeath() {
    const p = this.player;
    if (this.lives > 0) {
      this.lives--;
      p.hp = p.maxHp;
      p.invuln = 2.4;
      this.addPopup(p.x, p.y - 110, 'EXTRA LIFE!', '#ffe169', 20);
    } else {
      this.running = false;
      audio.pauseBgm();
      this.releaseAllKeys();
      this.cb.onGameOver(this.score, this.credits);
    }
  }

  damagePlayer(dmg, knockDir, heavy = false) {
    const p = this.player;
    if (p.invuln > 0 || p.state === 'special') return;

    p.hp = Math.max(0, p.hp - dmg);
    p.hitFlash = 0.14;
    p.invuln = heavy ? 1.1 : 0.65;
    this.comboCount = 0;
    this.shake = 8;
    audio.play('playerHurt');
    this.addSpark(p.x, p.y - 46, heavy);
    this.addPopup(p.x, p.y - 84, `-${dmg}`, '#ff4d4d', 17);

    if (heavy || p.hp <= 0) {
      p.state = 'knockdown';
      p.stateTimer = 0.72;
      p.vx = knockDir * 220;
      p.vz = 230;
    } else {
      p.state = 'hurt';
      p.stateTimer = 0.24;
      p.vx = knockDir * 120;
    }

    if (p.hp <= 0) this.handlePlayerDeath();
  }

  updateZoneLogic() {
    if (this.stageCleared) return;
    const zone = this.stage.zones[this.currentZoneIdx];
    if (!zone) return;

    if (!this.zoneActive && this.cameraX >= zone.lockX) {
      this.cameraLock = true;
      this.zoneActive = true;
      this.currentWaveIdx = 0;
      if (zone.isBoss) {
        this.bossWarningTimer = 2.2;
        audio.play('bossWarning');
        audio.playBgm('boss');
      }
      this.spawnWave(zone.waves[0]);
      return;
    }

    if (this.zoneActive) {
      const alive = this.enemies.filter((e) => !e.dead);
      if (alive.length === 0) {
        this.currentWaveIdx++;
        if (this.currentWaveIdx < zone.waves.length) {
          this.spawnWave(zone.waves[this.currentWaveIdx]);
        } else {
          // Zone cleared!
          this.zoneActive = false;
          this.cameraLock = false;
          this.currentZoneIdx++;
          if (zone.isBoss || this.currentZoneIdx >= this.stage.zones.length) {
            this.stageCleared = true;
            this.stageClearTimer = 3.2;
            this.score += Math.round(this.stageTimer) * 50 + 2000;
            audio.stopBgm();
            audio.play('stageClear');
          } else {
            this.goArrowTimer = 2.8;
            audio.play('goArrow');
          }
        }
      }
    }
  }

  spawnWave(waveSpecs) {
    for (let i = 0; i < waveSpecs.length; i++) {
      const spec = waveSpecs[i];
      const isBoss = Boolean(BOSS_DEFS[spec.type]);
      const base = isBoss ? BOSS_DEFS[spec.type] : ENEMY_STATS[spec.type];
      const spawnX =
        spec.side === 'left'
          ? this.cameraX - 45 - i * 35
          : this.cameraX + CANVAS_W + 45 + i * 35;

      const enemy = {
        id: `e_${Date.now()}_${Math.random()}`,
        type: spec.type,
        name: base.name,
        subtitle: base.subtitle || '',
        portrait: base.portrait || null,
        isBoss,
        isDino: Boolean(base.isDino) || spec.type === 'boss3',
        scale: base.scale || (spec.type === 'triceratops' ? 1.18 : 1.0),
        x: spawnX,
        y: spec.y,
        z: 0,
        vx: 0,
        vy: 0,
        vz: 0,
        facing: spec.side === 'left' ? 1 : -1,
        hp: base.hp || base.maxHp,
        maxHp: base.hp || base.maxHp,
        bars: base.bars || 1,
        speed: base.speed,
        damage: base.damage,
        range: base.range || 88,
        scoreValue: isBoss ? 3000 : base.score,
        state: 'walk',
        stateTimer: 0,
        aiCooldown: 0.4 + Math.random() * 0.7,
        telegraph: 0,
        hitFlash: 0,
        enraged: false,
        dead: false,
        deathTimer: 0,
        flankSide: Math.random() < 0.5 ? -1 : 1,
      };
      this.enemies.push(enemy);
      if (isBoss) {
        this.activeBoss = enemy;
        if (spec.type === 'boss3') audio.play('dinoRoar');
      }
    }
  }

  updateEnemies(dt) {
    const p = this.player;
    let attackersThisFrame = 0;

    for (let i = this.enemies.length - 1; i >= 0; i--) {
      const e = this.enemies[i];
      if (e.hitFlash > 0) e.hitFlash -= dt;
      if (e.telegraph > 0) e.telegraph -= dt;

      if (e.dead) {
        e.deathTimer -= dt;
        e.x += e.vx * dt;
        e.vx *= 0.92;
        if (e.z > 0 || e.vz !== 0) {
          e.z += e.vz * dt;
          e.vz -= GRAVITY * dt;
          if (e.z < 0) {
            e.z = 0;
            e.vz = 0;
          }
        }
        if (e.deathTimer <= 0) {
          if (this.activeBoss === e) this.activeBoss = null;
          this.enemies.splice(i, 1);
        }
        continue;
      }

      // Gravity
      if (e.z > 0 || e.vz !== 0) {
        e.z += e.vz * dt;
        e.vz -= GRAVITY * dt;
        if (e.z <= 0) {
          e.z = 0;
          e.vz = 0;
        }
      }

      if (e.stateTimer > 0) {
        e.stateTimer -= dt;
        if (e.stateTimer <= 0) {
          e.state = 'walk';
        }
      }

      if (e.state === 'hurt' || e.state === 'knockdown') {
        e.pendingHit = 0; // getting hit interrupts the enemy's swing
        e.x += e.vx * dt;
        e.vx *= 0.88;
        e.vy = 0;
        e.x = Math.max(this.cameraX + 24, Math.min(this.cameraX + CANVAS_W - 24, e.x));
        continue;
      }

      // AI Movement & Attacking
      const dx = p.x - e.x;
      const dy = p.y - e.y;
      e.facing = dx >= 0 ? 1 : -1;
      const speedMult = e.enraged ? 1.28 : 1.0;

      if (e.state === 'attack') {
        e.x += e.vx * dt;
        e.vx *= 0.9;
        if (e.pendingHit > 0) {
          e.pendingHit -= dt;
          if (e.pendingHit <= 0) this.resolveEnemyMeleeHit(e);
        }
        continue;
      }

      if (e.aiCooldown > 0) e.aiCooldown -= dt;

      // Desired flank point left or right of hero
      const desiredDist = e.type === 'gunner' ? 210 : e.range - 10;
      const targetX = p.x + e.flankSide * desiredDist;
      const toX = targetX - e.x;
      const toY = p.y - e.y;
      const dist = Math.hypot(toX, toY);

      if (dist > 14) {
        e.vx = (toX / dist) * e.speed * speedMult;
        e.vy = (toY / dist) * (e.speed * 0.68) * speedMult;
      } else {
        e.vx = 0;
        e.vy = 0;
      }

      e.x += e.vx * dt;
      e.y += e.vy * dt;
      e.y = Math.max(this.stage.walkTop, Math.min(this.stage.walkBottom, e.y));

      // Attack trigger (Capcom fair slot limit: max 2 simultaneous attackers + boss)
      const inRange = Math.abs(dx) <= e.range + 10 && Math.abs(dy) < 32;
      if (inRange && e.aiCooldown <= 0 && (e.isBoss || attackersThisFrame < 2)) {
        attackersThisFrame++;
        this.performEnemyAttack(e);
      }
    }
  }

  performEnemyAttack(e) {
    const p = this.player;
    e.state = 'attack';
    e.stateDur = e.isBoss ? 0.46 : 0.36;
    e.stateTimer = e.stateDur;
    e.aiCooldown = e.enraged ? 0.72 : e.isBoss ? 1.05 : 1.25 + Math.random() * 0.6;
    e.telegraph = 0.16;

    // Ranged enemies / bosses
    if (e.type === 'gunner') {
      audio.play('smg');
      this.projectiles.push({
        fromPlayer: false,
        kind: 'bullet',
        x: e.x + e.facing * 32,
        y: e.y,
        z: 48,
        vx: e.facing * 480,
        vy: 0,
        damage: e.damage,
        life: 1.1,
        heavy: false,
      });
      return;
    }

    if (e.type === 'boss3' && Math.random() < 0.45) {
      // Apex-Rex molten fire breath!
      audio.play('dinoRoar');
      for (const spread of e.enraged ? [-22, 0, 22] : [-10, 10]) {
        this.projectiles.push({
          fromPlayer: false,
          kind: 'fireball',
          x: e.x + e.facing * 54,
          y: e.y,
          z: 54,
          vx: e.facing * 380,
          vy: spread * 3,
          damage: e.damage,
          life: 1.3,
          heavy: true,
        });
      }
      return;
    }

    if (e.type === 'boss2' && Math.random() < 0.4) {
      // Viper high-speed dash slash!
      e.vx = e.facing * 430;
      audio.play('dash');
    } else if (e.type === 'triceratops' || e.type === 'boss1') {
      e.vx = e.facing * 260;
    }

    // Melee damage lands at the swing's active frame, giving the player a reaction window.
    e.pendingHit = e.stateDur * 0.4;
  }

  resolveEnemyMeleeHit(e) {
    const p = this.player;
    if (e.dead) return;
    if (Math.abs(p.x - e.x) < e.range + 16 && Math.abs(p.y - e.y) < 34 && p.z < 42) {
      const heavy = e.isBoss || e.type === 'bruiser' || e.type === 'triceratops';
      this.damagePlayer(e.damage, p.x >= e.x ? 1 : -1, heavy);
    }
  }

  updateProjectiles(dt) {
    const p = this.player;
    for (let i = this.projectiles.length - 1; i >= 0; i--) {
      const pr = this.projectiles[i];
      pr.life -= dt;
      pr.x += pr.vx * dt;
      pr.y += (pr.vy || 0) * dt;
      if (pr.vz !== undefined) {
        pr.z += pr.vz * dt;
        pr.vz -= GRAVITY * 0.65 * dt;
        if (pr.z <= 6) {
          pr.life = 0;
        }
      }

      let hit = false;
      if (pr.fromPlayer) {
        for (const e of this.enemies) {
          if (e.dead) continue;
          if (Math.abs(e.x - pr.x) < 36 && Math.abs(e.y - pr.y) < 32) {
            if (pr.kind === 'dynamite') {
              this.explodeDynamite(pr.x, pr.y);
            } else {
              this.damageEnemy(e, pr.damage, pr.heavy, pr.vx >= 0 ? 1 : -1);
            }
            hit = true;
            break;
          }
        }
      } else {
        if (Math.abs(p.x - pr.x) < 30 && Math.abs(p.y - pr.y) < 28 && p.z < 52) {
          this.damagePlayer(pr.damage, pr.vx >= 0 ? 1 : -1, pr.heavy);
          hit = true;
        }
      }

      if (hit || pr.life <= 0) {
        if (!hit && pr.kind === 'dynamite') {
          this.explodeDynamite(pr.x, pr.y);
        }
        this.projectiles.splice(i, 1);
      }
    }
  }

  explodeDynamite(x, y) {
    audio.play('explode');
    this.shake = 12;
    this.sparks.push({ x, y: y - 24, life: 0.4, maxLife: 0.4, kind: 'explosion', rot: 0 });
    this.addPopup(x, y - 66, 'KABOOM!', '#ff6a1a', 22);
    for (const e of this.enemies) {
      if (!e.dead && Math.hypot(e.x - x, e.y - y) < 135) {
        this.damageEnemy(e, 58, true, e.x >= x ? 1 : -1);
      }
    }
  }

  updateEffects(dt) {
    for (let i = this.sparks.length - 1; i >= 0; i--) {
      this.sparks[i].life -= dt;
      if (this.sparks[i].life <= 0) this.sparks.splice(i, 1);
    }
    for (let i = this.popups.length - 1; i >= 0; i--) {
      const pop = this.popups[i];
      pop.life -= dt;
      pop.y -= 36 * dt;
      if (pop.life <= 0) this.popups.splice(i, 1);
    }
  }

  updateCamera() {
    if (this.cameraLock) return;
    const targetCam = this.player.x - CANVAS_W * 0.38;
    const maxCam = this.stage.length - CANVAS_W;
    if (targetCam > this.cameraX) {
      this.cameraX = Math.min(maxCam, targetCam);
    }
  }

  addSpark(x, y, heavy) {
    this.sparks.push({
      x,
      y,
      heavy,
      kind: 'star',
      life: heavy ? 0.22 : 0.16,
      maxLife: heavy ? 0.22 : 0.16,
      rot: Math.random() * Math.PI,
    });
  }

  addPopup(x, y, text, color = '#fff', size = 16) {
    this.popups.push({ x, y, text, color, size, life: 0.72, maxLife: 0.72 });
  }

  // ==================== RENDERING ====================
  render() {
    const ctx = this.ctx;
    ctx.save();

    if (this.shake > 0) {
      const sx = (Math.random() * 2 - 1) * this.shake;
      const sy = (Math.random() * 2 - 1) * this.shake;
      ctx.translate(sx, sy);
    }

    this.drawBackground(ctx);

    // World space rendering (Y-sorted 2.5D entities!)
    ctx.save();
    ctx.translate(-this.cameraX, 0);

    const drawables = [];
    for (const prop of this.props) {
      if (!prop.broken) drawables.push({ y: prop.y, fn: () => drawProp(ctx, prop) });
    }
    for (const item of this.pickups) {
      drawables.push({ y: item.y, fn: () => drawPickup(ctx, item, this.time) });
    }
    for (const e of this.enemies) {
      drawables.push({ y: e.y, fn: () => drawEnemy(ctx, e, this.time, this.images) });
    }
    if (this.player) {
      drawables.push({ y: this.player.y, fn: () => drawHero(ctx, this.player, this.time, this.images) });
    }
    if (this.coupe) {
      drawables.push({ y: this.coupe.y + 4, fn: () => drawChromeCoupe(ctx, this.coupe, this.time) });
    }

    drawables.sort((a, b) => a.y - b.y);
    for (const d of drawables) d.fn();

    // Projectiles
    for (const pr of this.projectiles) {
      this.drawProjectile(ctx, pr);
    }

    // Sparks & Popups
    for (const fx of this.sparks) drawHitSpark(ctx, fx);
    for (const pop of this.popups) {
      ctx.save();
      ctx.globalAlpha = Math.min(1, pop.life / (pop.maxLife * 0.5));
      ctx.font = `900 ${pop.size}px 'Bangers', Impact, sans-serif`;
      ctx.textAlign = 'center';
      ctx.lineWidth = 4;
      ctx.strokeStyle = '#0a0b0e';
      ctx.strokeText(pop.text, pop.x, pop.y);
      ctx.fillStyle = pop.color;
      ctx.fillText(pop.text, pop.x, pop.y);
      ctx.restore();
    }

    ctx.restore(); // end world space

    // Atmospheric weather particles
    this.drawWeather(ctx);

    // CPS-1 Arcade HUD
    if (this.player) {
      this.drawHud(ctx);
    }

    // Stage Intro / Boss Warning / GO Arrow / Stage Clear Banners
    this.drawBanners(ctx);

    ctx.restore();
  }

  drawBackground(ctx) {
    const img = this.images[this.stage.bgAsset];
    if (img) {
      // Seamless mirrored parallax tiling of our high-res 16-bit stage background
      const tileW = CANVAS_W;
      const scroll = this.cameraX * 0.72;
      const firstTile = Math.floor(scroll / tileW);
      const offsetX = -(scroll % tileW);

      for (let i = 0; i < 2; i++) {
        const tileIdx = firstTile + i;
        const drawX = offsetX + i * tileW;
        ctx.save();
        if (tileIdx % 2 === 1) {
          ctx.translate(drawX + tileW, 0);
          ctx.scale(-1, 1);
          ctx.drawImage(img, 0, 0, tileW, CANVAS_H);
        } else {
          ctx.drawImage(img, drawX, 0, tileW, CANVAS_H);
        }
        ctx.restore();
      }
    } else {
      ctx.fillStyle = '#1b202b';
      ctx.fillRect(0, 0, CANVAS_W, CANVAS_H);
    }

    // Subtle atmospheric color wash & ground depth band
    ctx.fillStyle = this.stage.tint;
    ctx.fillRect(0, 0, CANVAS_W, CANVAS_H);

    // Subtle horizon shadow separating backdrop from walkable road plane
    const laneGrad = ctx.createLinearGradient(0, this.stage.walkTop - 24, 0, this.stage.walkTop + 16);
    laneGrad.addColorStop(0, 'rgba(0,0,0,0.34)');
    laneGrad.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = laneGrad;
    ctx.fillRect(0, this.stage.walkTop - 24, CANVAS_W, 40);
  }

  drawWeather(ctx) {
    ctx.save();
    for (const pt of this.particles) {
      ctx.globalAlpha = pt.alpha;
      if (this.stage.weather === 'embers') {
        ctx.fillStyle = '#ff9838';
      } else if (this.stage.weather === 'dust') {
        ctx.fillStyle = '#f2c785';
      } else {
        ctx.fillStyle = '#c2f7ff';
      }
      ctx.fillRect(pt.x, pt.y, pt.size, pt.size);
    }
    ctx.restore();
  }

  drawProjectile(ctx, pr) {
    ctx.save();
    ctx.translate(pr.x, pr.y - pr.z);
    if (pr.kind === 'fireball') {
      const g = ctx.createRadialGradient(0, 0, 3, 0, 0, 18);
      g.addColorStop(0, '#fff7a8');
      g.addColorStop(0.5, '#ff771c');
      g.addColorStop(1, 'rgba(217, 30, 20, 0)');
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.arc(0, 0, 18, 0, Math.PI * 2);
      ctx.fill();
    } else if (pr.kind === 'dynamite') {
      ctx.rotate(this.time * 14);
      drawWeaponIcon(ctx, 'dynamite', 0, 0, 1, 0.9);
    } else if (pr.kind === 'thrownWeapon') {
      ctx.rotate(this.time * 18);
      drawWeaponIcon(ctx, pr.weaponKind, 0, 0, 1, 0.95);
    } else {
      ctx.fillStyle = pr.fromPlayer ? '#ffe169' : '#ff4d4d';
      ctx.strokeStyle = '#0c0a0e';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.roundRect(-9, -3, 18, 6, 3);
      ctx.fill();
      ctx.stroke();
    }
    ctx.restore();
  }

  drawHud(ctx) {
    const p = this.player;

    // --- TOP LEFT: PLAYER 1 HUD ---
    ctx.save();
    ctx.fillStyle = 'rgba(10, 12, 18, 0.78)';
    ctx.strokeStyle = '#f5b82e';
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.roundRect(14, 12, 326, 72, 6);
    ctx.fill();
    ctx.stroke();

    // Hero portrait
    const heroImg = this.images[p.def.portrait];
    if (heroImg) {
      ctx.save();
      ctx.beginPath();
      ctx.roundRect(20, 18, 56, 60, 4);
      ctx.clip();
      ctx.drawImage(heroImg, 20, 18, 56, 60);
      ctx.restore();
      ctx.strokeStyle = '#fff';
      ctx.lineWidth = 1.5;
      ctx.strokeRect(20, 18, 56, 60);
    }

    // Name + Score + Lives
    ctx.font = "bold 12px 'Press Start 2P', monospace";
    ctx.fillStyle = '#ffe169';
    ctx.fillText(p.def.name, 86, 31);

    ctx.font = "bold 10px 'Press Start 2P', monospace";
    ctx.fillStyle = '#5ef2e3';
    ctx.textAlign = 'right';
    ctx.fillText(String(this.score).padStart(6, '0'), 330, 31);
    ctx.textAlign = 'left';

    // Chunky Capcom HP Bar (Red underlay, Gold/Yellow fill)
    const hpRatio = Math.max(0, p.hp / p.maxHp);
    ctx.fillStyle = '#6e1412';
    ctx.fillRect(86, 38, 244, 14);
    ctx.fillStyle = hpRatio > 0.3 ? '#f5c72e' : '#ff4d2e';
    ctx.fillRect(86, 38, 244 * hpRatio, 14);
    ctx.strokeStyle = '#0c0a0e';
    ctx.lineWidth = 2;
    ctx.strokeRect(86, 38, 244, 14);

    // Turbo Coupe Gauge
    const turboRatio = Math.min(1, p.turbo / 100);
    ctx.fillStyle = '#14242b';
    ctx.fillRect(86, 56, 152, 9);
    ctx.fillStyle = turboRatio >= 1 ? (Math.floor(this.time * 12) % 2 === 0 ? '#5ef2e3' : '#ffe169') : '#1fa89b';
    ctx.fillRect(86, 56, 152 * turboRatio, 9);
    ctx.strokeRect(86, 56, 152, 9);

    ctx.font = "bold 8px 'Press Start 2P', monospace";
    ctx.fillStyle = turboRatio >= 1 ? '#ffe169' : '#9fb4c7';
    ctx.fillText(turboRatio >= 1 ? 'COUPE [I/E]!' : 'TURBO', 86, 76);

    // Lives & Weapon info
    ctx.textAlign = 'right';
    ctx.fillStyle = '#f4f1e8';
    ctx.fillText(`LIVES:${this.lives + 1}`, 330, 64);
    if (p.weapon) {
      ctx.fillStyle = '#5ef2e3';
      ctx.fillText(`${p.weapon.label} x${p.weapon.ammo}`, 330, 76);
    }
    ctx.textAlign = 'left';
    ctx.restore();

    // --- TOP CENTER: STAGE & TIMER ---
    ctx.save();
    ctx.textAlign = 'center';
    ctx.fillStyle = 'rgba(10, 12, 18, 0.75)';
    ctx.strokeStyle = '#3c465c';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.roundRect(CANVAS_W / 2 - 84, 12, 168, 52, 6);
    ctx.fill();
    ctx.stroke();

    ctx.font = "bold 9px 'Press Start 2P', monospace";
    ctx.fillStyle = '#d9dfec';
    ctx.fillText(this.stage.code, CANVAS_W / 2, 28);

    ctx.font = "bold 20px 'Press Start 2P', monospace";
    ctx.fillStyle = '#ffe169';
    ctx.fillText(String(Math.ceil(this.stageTimer)).padStart(2, '0'), CANVAS_W / 2, 54);

    // Combo Counter
    if (this.comboCount >= 2) {
      ctx.font = "900 32px 'Bangers', Impact, sans-serif";
      ctx.lineWidth = 5;
      ctx.strokeStyle = '#0c0a0e';
      const txt = `${this.comboCount} HIT COMBO!`;
      ctx.strokeText(txt, CANVAS_W / 2, 98);
      ctx.fillStyle = '#ffe169';
      ctx.fillText(txt, CANVAS_W / 2, 98);
    }
    ctx.restore();

    // --- TOP RIGHT: BOSS OR LAST TARGET HP ---
    const hudEnemy = this.activeBoss || (this.lastTarget && !this.lastTarget.dead ? this.lastTarget : null);
    if (hudEnemy) {
      ctx.save();
      ctx.fillStyle = 'rgba(10, 12, 18, 0.8)';
      ctx.strokeStyle = hudEnemy.isBoss ? '#d93829' : '#4a556e';
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.roundRect(CANVAS_W - 332, 12, 318, 66, 6);
      ctx.fill();
      ctx.stroke();

      // Portrait for boss
      let barRight = CANVAS_W - 24;
      if (hudEnemy.portrait && this.images[hudEnemy.portrait]) {
        const px = CANVAS_W - 76;
        ctx.save();
        ctx.beginPath();
        ctx.roundRect(px, 17, 54, 56, 4);
        ctx.clip();
        ctx.drawImage(this.images[hudEnemy.portrait], px, 17, 54, 56);
        ctx.restore();
        ctx.strokeStyle = '#f5b82e';
        ctx.lineWidth = 1.5;
        ctx.strokeRect(px, 17, 54, 56);
        barRight = px - 10;
      }

      const barLeft = CANVAS_W - 320;
      const barW = barRight - barLeft;

      ctx.font = "bold 11px 'Press Start 2P', monospace";
      ctx.fillStyle = hudEnemy.isBoss ? '#ff6b57' : '#f4f1e8';
      ctx.fillText(hudEnemy.name, barLeft, 32);

      // Multi-bar segmented boss HP (Capcom CPS-1 classic!)
      const totalBars = hudEnemy.bars || 1;
      const barColors = ['#d93829', '#f07d24', '#f5c72e', '#4fd662', '#39c6d6'];
      const perBar = hudEnemy.maxHp / totalBars;
      const curBarIdx = Math.min(totalBars - 1, Math.floor(Math.max(0, hudEnemy.hp - 0.01) / perBar));
      const curFill = (hudEnemy.hp - curBarIdx * perBar) / perBar;

      ctx.fillStyle = curBarIdx > 0 ? barColors[curBarIdx - 1] : '#2b1010';
      ctx.fillRect(barLeft, 40, barW, 16);
      ctx.fillStyle = barColors[curBarIdx];
      ctx.fillRect(barLeft, 40, barW * Math.max(0, Math.min(1, curFill)), 16);
      ctx.strokeStyle = '#0c0a0e';
      ctx.lineWidth = 2;
      ctx.strokeRect(barLeft, 40, barW, 16);

      if (hudEnemy.isBoss) {
        ctx.font = "bold 8px 'Press Start 2P', monospace";
        ctx.fillStyle = '#ffe169';
        ctx.fillText(`x${curBarIdx + 1} ${hudEnemy.subtitle}`, barLeft, 70);
      }
      ctx.restore();
    }
  }

  drawBanners(ctx) {
    // Stage Intro Card
    if (this.stageIntroTimer > 0) {
      ctx.save();
      ctx.fillStyle = 'rgba(10, 12, 18, 0.72)';
      ctx.fillRect(0, CANVAS_H / 2 - 72, CANVAS_W, 144);
      ctx.fillStyle = '#f5b82e';
      ctx.fillRect(0, CANVAS_H / 2 - 72, CANVAS_W, 4);
      ctx.fillRect(0, CANVAS_H / 2 + 68, CANVAS_W, 4);

      ctx.textAlign = 'center';
      ctx.font = "bold 14px 'Press Start 2P', monospace";
      ctx.fillStyle = '#5ef2e3';
      ctx.fillText(this.stage.code, CANVAS_W / 2, CANVAS_H / 2 - 26);

      ctx.font = "900 58px 'Bangers', Impact, sans-serif";
      ctx.lineWidth = 6;
      ctx.strokeStyle = '#0a0b0e';
      ctx.strokeText(this.stage.title, CANVAS_W / 2, CANVAS_H / 2 + 26);
      ctx.fillStyle = '#ffe169';
      ctx.fillText(this.stage.title, CANVAS_W / 2, CANVAS_H / 2 + 26);

      ctx.font = "bold 11px 'Press Start 2P', monospace";
      ctx.fillStyle = '#e6dfd0';
      ctx.fillText(this.stage.subtitle, CANVAS_W / 2, CANVAS_H / 2 + 52);
      ctx.restore();
    }

    // Boss Warning Banner
    if (this.bossWarningTimer > 0 && Math.floor(this.time * 10) % 2 === 0) {
      ctx.save();
      ctx.fillStyle = 'rgba(180, 22, 18, 0.84)';
      ctx.fillRect(0, CANVAS_H / 2 - 46, CANVAS_W, 92);
      ctx.textAlign = 'center';
      ctx.font = "900 48px 'Bangers', Impact, sans-serif";
      ctx.fillStyle = '#ffe169';
      ctx.strokeStyle = '#0a0b0e';
      ctx.lineWidth = 5;
      ctx.strokeText('WARNING! BOSS APPROACHING!', CANVAS_W / 2, CANVAS_H / 2 + 16);
      ctx.fillText('WARNING! BOSS APPROACHING!', CANVAS_W / 2, CANVAS_H / 2 + 16);
      ctx.restore();
    }

    // Flashing "GO! ➔" Arcade Arrow
    if (this.goArrowTimer > 0 && Math.floor(this.time * 6) % 2 === 0) {
      ctx.save();
      const gx = CANVAS_W - 130;
      const gy = 148;
      ctx.fillStyle = '#ffe169';
      ctx.strokeStyle = '#0a0b0e';
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.moveTo(gx, gy - 16);
      ctx.lineTo(gx + 54, gy - 16);
      ctx.lineTo(gx + 54, gy - 32);
      ctx.lineTo(gx + 96, gy);
      ctx.lineTo(gx + 54, gy + 32);
      ctx.lineTo(gx + 54, gy + 16);
      ctx.lineTo(gx, gy + 16);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      ctx.font = "900 26px 'Bangers', Impact, sans-serif";
      ctx.fillStyle = '#d93829';
      ctx.fillText('GO!', gx + 14, gy + 9);
      ctx.restore();
    }

    // Stage Clear Banner
    if (this.stageCleared) {
      ctx.save();
      ctx.fillStyle = 'rgba(10, 12, 18, 0.8)';
      ctx.fillRect(0, CANVAS_H / 2 - 68, CANVAS_W, 136);
      ctx.textAlign = 'center';
      ctx.font = "900 56px 'Bangers', Impact, sans-serif";
      ctx.strokeStyle = '#0a0b0e';
      ctx.lineWidth = 6;
      ctx.strokeText(`${this.stage.code} CLEAR!`, CANVAS_W / 2, CANVAS_H / 2 + 4);
      ctx.fillStyle = '#ffe169';
      ctx.fillText(`${this.stage.code} CLEAR!`, CANVAS_W / 2, CANVAS_H / 2 + 4);

      ctx.font = "bold 12px 'Press Start 2P', monospace";
      ctx.fillStyle = '#5ef2e3';
      ctx.fillText(`STAGE BONUS +2000 • SCORE ${this.score}`, CANVAS_W / 2, CANVAS_H / 2 + 38);
      ctx.restore();
    }
  }
}
