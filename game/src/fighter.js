// Ember Clash — one fighter: physics, the move state machine, hitboxes and
// damage. States: idle, walk, jump, block, punch, kick, special, hit, ko.

import { GRAVITY, GROUND_Y, WALK_SPEED, ARENA_LEFT, ARENA_RIGHT } from './config.js';

export const BODY_W = 80;
export const BODY_H = 185;

export class Fighter {
  constructor(def, x, facing, side) {
    this.def = def;
    this.side = side; // 'p1' | 'p2'
    this.x = x;
    this.y = GROUND_Y;
    this.vx = 0;
    this.vy = 0;
    this.facing = facing; // 1 = faces right, -1 = faces left
    this.health = 100;
    this.displayHealth = 100; // drains behind real health for the HUD trail
    this.meter = 0; // 0..100, full meter unlocks the special
    this.roundsWon = 0;
    this.state = 'idle';
    this.stateT = 0; // frames spent in this state
    this.attack = null; // active move definition while attacking
    this.attackHit = false; // this swing already landed
    this.walkPhase = 0;
    this.koFall = 0; // 0..1, how far the KO fall has gone
    this.flash = 0; // white hit flash frames
    this.blockStun = 0;
  }

  get alive() { return this.health > 0; }
  get onGround() { return this.y >= GROUND_Y; }
  get isBlocking() { return this.state === 'block'; }
  get isAttacking() { return this.state === 'punch' || this.state === 'kick'; }

  frontX() { return this.x + this.facing * (BODY_W / 2); }

  setState(state) {
    this.state = state;
    this.stateT = 0;
    if (state === 'punch' || state === 'kick') {
      this.attack = this.def[state];
      this.attackHit = false;
    } else {
      this.attack = null;
    }
  }

  // Can this fighter start a new action right now?
  get busy() {
    return this.state === 'punch' || this.state === 'kick' || this.state === 'special'
      || this.state === 'hit' || this.state === 'ko' || this.blockStun > 0;
  }

  tryMove(intent, other) {
    if (!this.alive || this.state === 'ko') return;
    if (this.busy) return;
    if (intent.jump && this.onGround) {
      this.vy = -16;
      this.setState('jump');
      return 'jump';
    }
    if (intent.block && this.onGround) { this.setState('block'); return null; }
    if (intent.punch && this.onGround) { this.setState('punch'); return 'whiff'; }
    if (intent.kick && this.onGround) { this.setState('kick'); return 'whiff'; }
    if (intent.special && this.onGround && this.meter >= 100) {
      this.meter = 0;
      this.setState('special');
      return 'special';
    }
    // Walk toward/away. Never walk through the other fighter.
    let dir = 0;
    if (intent.left) dir -= 1;
    if (intent.right) dir += 1;
    this.vx = dir * WALK_SPEED;
    if (dir !== 0) {
      if (this.state !== 'walk') this.setState('walk');
      this.walkPhase += 0.25;
    } else if (this.state === 'walk' || this.state === 'block') {
      this.setState('idle');
    }
    return null;
  }

  // One physics + state tick. Returns 'landed' when a jump lands.
  update(other) {
    this.stateT++;
    if (this.flash > 0) this.flash--;
    if (this.blockStun > 0) this.blockStun--;
    if (this.displayHealth > this.health) this.displayHealth = Math.max(this.health, this.displayHealth - 0.6);

    // Gravity and ground.
    if (!this.onGround || this.vy < 0) {
      this.vy += GRAVITY;
      this.y += this.vy;
      if (this.y >= GROUND_Y) {
        this.y = GROUND_Y;
        this.vy = 0;
        if (this.state === 'jump') this.setState('idle');
      }
    }

    // Horizontal motion, clamped to the arena, no passing through the foe.
    if (this.state === 'walk') {
      let nx = this.x + this.vx;
      const gap = BODY_W + 6;
      if (other) {
        if (this.facing === 1) nx = Math.min(nx, other.x - gap);
        else nx = Math.max(nx, other.x + gap);
      }
      this.x = Math.max(ARENA_LEFT, Math.min(ARENA_RIGHT, nx));
    }

    // Attack timing: startup -> active -> recover, then back to idle.
    if (this.isAttacking && this.attack) {
      const total = this.attack.startup + this.attack.active + this.attack.recover;
      if (this.stateT >= total) this.setState('idle');
    }
    if (this.state === 'special' && this.stateT >= 26) this.setState('idle');
    if (this.state === 'hit' && this.stateT >= 12) this.setState('idle');
    if (this.state === 'ko') this.koFall = Math.min(1, this.koFall + 0.06);
  }

  // The strike zone while the move is in its active frames, or null.
  strikeZone() {
    if (!this.isAttacking || !this.attack) return null;
    const { startup, active } = this.attack;
    if (this.stateT < startup || this.stateT >= startup + active) return null;
    const reach = this.attack.reach;
    const x0 = this.frontX();
    return {
      x: this.facing === 1 ? x0 : x0 - reach,
      y: this.y - BODY_H + (this.state === 'kick' ? 30 : 55),
      w: reach,
      h: this.state === 'kick' ? 46 : 40,
    };
  }

  bodyBox() {
    return { x: this.x - BODY_W / 2, y: this.y - BODY_H, w: BODY_W, h: BODY_H };
  }

  // Apply a hit. Returns the damage actually dealt (chip damage when blocking).
  takeHit(move, attacker) {
    if (!this.alive) return 0;
    const blocked = this.isBlocking && this.facing !== attacker.facing;
    const dmg = blocked ? 1 : move.damage;
    this.health = Math.max(0, this.health - dmg);
    this.meter = Math.min(100, this.meter + (blocked ? 4 : 8));
    attacker.meter = Math.min(100, attacker.meter + (blocked ? 3 : 10));
    this.flash = 5;
    if (this.health <= 0) {
      this.setState('ko');
      this.vx = 0;
    } else if (blocked) {
      this.blockStun = 8;
    } else {
      this.setState('hit');
      // Knockback away from the attacker.
      this.x = Math.max(ARENA_LEFT, Math.min(ARENA_RIGHT, this.x + attacker.facing * move.push * 2));
    }
    return dmg;
  }

  resetRound(x, facing) {
    this.x = x; this.y = GROUND_Y; this.vx = 0; this.vy = 0;
    this.facing = facing;
    this.health = 100; this.displayHealth = 100;
    this.koFall = 0; this.flash = 0; this.blockStun = 0;
    this.setState('idle');
  }
}
