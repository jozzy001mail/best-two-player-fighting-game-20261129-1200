// Ember Clash — the match itself: title, round intros, the fight, round and
// match ends, hit resolution, projectiles, hitstop, and the scripted scenes
// used for screenshots.

import { Fighter } from './fighter.js';
import { Effects } from './effects.js';
import { SoundBank } from './audio.js';
import { DemoBrain } from './ai.js';
import { FIGHTERS, CONTROLS, ROUND_TIME, ROUNDS_TO_WIN, GROUND_Y } from './config.js';
import { readPlayerIntent } from './input.js';
import { drawStage, drawFighter, drawHUD, drawTitle, drawBanner, drawMatchEnd } from './render.js';

export const PHASES = { TITLE: 'title', INTRO: 'intro', FIGHT: 'fight', ROUND_END: 'roundEnd', MATCH_END: 'matchEnd' };

export class Game {
  constructor(canvas, opts = {}) {
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d');
    this.sounds = new SoundBank();
    this.fx = new Effects();
    this.demo = !!opts.demo;
    this.shot = opts.shot || null;
    this.p1 = new Fighter(FIGHTERS.ember, 420, 1, 'p1');
    this.p2 = new Fighter(FIGHTERS.gale, 860, -1, 'p2');
    this.brain1 = new DemoBrain();
    this.brain2 = new DemoBrain();
    this.phase = PHASES.TITLE;
    this.phaseT = 0;
    this.round = 1;
    this.timer = ROUND_TIME;
    this.timerAcc = 0;
    this.hitstop = 0;
    this.roundWinner = null;
    this.matchWinner = null;
    this.time = 0;
    this.frozen = false; // screenshots: hold a composed frame still
    this.shotSetupDone = false;
  }

  startMatch() {
    this.p1.roundsWon = 0;
    this.p2.roundsWon = 0;
    this.round = 1;
    this.startRound();
  }

  startRound() {
    this.p1.resetRound(420, 1);
    this.p2.resetRound(860, -1);
    this.fx.projectiles = [];
    this.timer = ROUND_TIME;
    this.timerAcc = 0;
    this.roundWinner = null;
    this.setPhase(PHASES.INTRO);
  }

  setPhase(phase) {
    this.phase = phase;
    this.phaseT = 0;
  }

  // ---- combat ----

  resolveStrikes() {
    for (const [attacker, defender, brain] of [[this.p1, this.p2, this.brain2], [this.p2, this.p1, this.brain1]]) {
      const zone = attacker.strikeZone();
      if (!zone || attacker.attackHit) continue;
      const body = defender.bodyBox();
      const hit = zone.x < body.x + body.w && zone.x + zone.w > body.x
        && zone.y < body.y + body.h && zone.y + zone.h > body.y;
      if (!hit) continue;
      attacker.attackHit = true;
      const blocked = defender.isBlocking;
      const dmg = defender.takeHit(attacker.attack, attacker);
      const hx = defender.x - defender.facing * 20;
      const hy = defender.y - 110;
      this.fx.hitSpark(hx, hy, attacker.def.energy, attacker.attack.damage >= 10);
      this.fx.floatText(hx, hy - 30, blocked ? 'BLOCK' : `-${dmg}`, blocked ? '#7fe3d0' : '#ffe066');
      this.fx.addShake(attacker.attack.damage >= 10 ? 7 : 4);
      this.hitstop = attacker.attack.damage >= 10 ? 6 : 4;
      if (blocked) this.sounds.block(); else { this.sounds.punch(); this.sounds.hit(); }
      if (brain) brain.noteHit();
      if (!defender.alive) this.endRound(attacker, defender);
    }
  }

  resolveProjectiles() {
    for (const p of [...this.fx.projectiles]) {
      const target = p.owner === this.p1 ? this.p2 : this.p1;
      const body = target.bodyBox();
      if (p.x > body.x - p.r && p.x < body.x + body.w + p.r && p.y > body.y - p.r && p.y < body.y + body.h + p.r) {
        this.fx.projectiles.splice(this.fx.projectiles.indexOf(p), 1);
        const blocked = target.isBlocking;
        const dmg = target.takeHit({ damage: p.damage, push: 8 }, p.owner);
        this.fx.hitSpark(p.x, target.y - 110, p.color, true);
        this.fx.floatText(p.x, target.y - 150, blocked ? 'BLOCK' : `-${dmg}`, blocked ? '#7fe3d0' : p.core);
        this.fx.addShake(8);
        this.hitstop = 7;
        if (blocked) this.sounds.block(); else this.sounds.ko();
        if (!target.alive) this.endRound(p.owner, target);
      }
    }
  }

  fireSpecial(fighter) {
    this.fx.launchProjectile(
      fighter,
      fighter.x + fighter.facing * 70,
      fighter.y - 135,
      fighter.facing,
      fighter.def,
    );
    this.sounds.special();
    this.fx.dust(fighter.x, fighter.y, 6);
  }

  endRound(winner, loser) {
    if (this.phase !== PHASES.FIGHT) return;
    winner.roundsWon++;
    this.roundWinner = winner;
    this.matchWinner = winner.roundsWon >= ROUNDS_TO_WIN ? winner : null;
    this.fx.projectiles = [];
    this.sounds.ko();
    this.sounds.cheer();
    this.fx.addShake(10);
    if (this.matchWinner) {
      this.fx.burstConfetti(winner.x, winner.y - 180, [winner.def.energy, winner.def.accent, '#ffffff', '#ffd27a']);
      this.sounds.roundWin();
    }
    this.setPhase(PHASES.ROUND_END);
  }

  endRoundByTime() {
    if (this.phase !== PHASES.FIGHT) return;
    if (this.p1.health === this.p2.health) {
      // A drawn round replays: nobody scores, same round again.
      this.setPhase(PHASES.ROUND_END);
      this.roundWinner = null;
      return;
    }
    const winner = this.p1.health > this.p2.health ? this.p1 : this.p2;
    const loser = winner === this.p1 ? this.p2 : this.p1;
    this.endRound(winner, loser);
  }

  // ---- per-frame update ----

  update(input) {
    this.time++;
    if (this.frozen) return;

    // Global keys.
    if (input.wasPressed('KeyM')) this.sounds.toggleMute();

    this.phaseT++;

    if (this.phase === PHASES.TITLE) {
      if (input.wasPressed('Enter')) {
        this.sounds.ensure();
        this.sounds.bell();
        this.startMatch();
      }
      return;
    }

    if (this.phase === PHASES.INTRO) {
      if (this.phaseT === 1) this.sounds.bell();
      if (this.phaseT > 90) this.setPhase(PHASES.FIGHT);
      return;
    }

    if (this.phase === PHASES.ROUND_END) {
      this.fx.update();
      this.p1.update(this.p2);
      this.p2.update(this.p1);
      if (this.phaseT > 130) {
        if (this.matchWinner) this.setPhase(PHASES.MATCH_END);
        else if (this.roundWinner) { this.round++; this.startRound(); }
        else this.startRound(); // drawn round replays
      }
      return;
    }

    if (this.phase === PHASES.MATCH_END) {
      this.fx.update();
      this.p1.update(this.p2);
      this.p2.update(this.p1);
      if (input.wasPressed('KeyR')) this.startMatch();
      return;
    }

    // FIGHT phase.
    if (input.wasPressed('KeyR')) { this.startMatch(); return; }
    if (this.hitstop > 0) { this.hitstop--; return; }

    // Timer: one second per 60 frames.
    this.timerAcc++;
    if (this.timerAcc >= 60) {
      this.timerAcc = 0;
      this.timer--;
      if (this.timer <= 0) { this.endRoundByTime(); return; }
    }

    // Intents: demo brains drive both fighters in demo mode; otherwise keys.
    const intent1 = this.demo ? this.brain1.decide(this.p1, this.p2) : readPlayerIntent(input, CONTROLS.p1);
    const intent2 = this.demo ? this.brain2.decide(this.p2, this.p1) : readPlayerIntent(input, CONTROLS.p2);

    const s1 = this.p1.tryMove(intent1, this.p2);
    const s2 = this.p2.tryMove(intent2, this.p1);
    if (s1 === 'special') this.fireSpecial(this.p1);
    if (s2 === 'special') this.fireSpecial(this.p2);
    if (s1 === 'jump' || s2 === 'jump') this.sounds.jump();
    if (s1 === 'whiff' || s2 === 'whiff') this.sounds.whiff();

    this.p1.update(this.p2);
    this.p2.update(this.p1);

    // Face each other.
    this.p1.facing = this.p1.x < this.p2.x ? 1 : -1;
    this.p2.facing = this.p2.x < this.p1.x ? 1 : -1;

    this.resolveStrikes();
    this.resolveProjectiles();
    this.fx.update();
  }

  // ---- screenshot scenes: real game state, composed then held still ----

  setupShot() {
    if (this.shotSetupDone || !this.shot) return;
    this.shotSetupDone = true;
    const freezeIn = (frames) => { this._freezeAt = this.time + frames; };
    if (this.shot === 'title') {
      this.phase = PHASES.TITLE;
      this.frozen = true;
    } else if (this.shot === 'fight') {
      this.demo = true;
      this.startMatch();
      this.setPhase(PHASES.FIGHT);
      this.p1.health = 62; this.p1.displayHealth = 68;
      this.p2.health = 74; this.p2.displayHealth = 80;
      this.p1.meter = 80; this.p2.meter = 55;
      this.p1.x = 560; this.p2.x = 700;
      this.timer = 42;
      freezeIn(55); // let the demo brains trade a few blows, then hold the frame
    } else if (this.shot === 'special') {
      this.startMatch();
      this.setPhase(PHASES.FIGHT);
      this.p1.x = 480; this.p2.x = 820;
      this.p1.meter = 100; this.p2.meter = 40;
      this.p2.setState('block');
      this.p1.setState('special');
      this.fireSpecial(this.p1);
      this.p1.health = 88; this.p1.displayHealth = 88;
      this.p2.health = 70; this.p2.displayHealth = 76;
      this.timer = 35;
      freezeIn(14); // fireball mid-flight, Ember still in the thrust pose
    } else if (this.shot === 'ko') {
      this.startMatch();
      this.setPhase(PHASES.ROUND_END);
      this.phaseT = 40;
      this.p1.roundsWon = 2; this.p2.roundsWon = 1;
      this.round = 3;
      this.p2.health = 0; this.p2.displayHealth = 0;
      this.p2.setState('ko');
      this.p2.koFall = 1;
      this.p2.x = 780;
      this.p1.x = 620; this.p1.meter = 20;
      this.timer = 18;
      this.fx.hitSpark(760, GROUND_Y - 120, this.p1.def.energy, true);
      this.fx.burstConfetti(620, GROUND_Y - 220, [this.p1.def.energy, this.p1.def.accent, '#ffffff', '#ffd27a']);
      this.matchWinner = this.p1;
      // Show the match-end screen on top of the fallen foe.
      this.setPhase(PHASES.MATCH_END);
      this.phaseT = 10;
      this.frozen = true;
    }
  }

  maybeFreeze() {
    if (this._freezeAt !== undefined && this.time >= this._freezeAt) {
      this.frozen = true;
      window.__shotReady = true;
    }
    if (this.frozen) window.__shotReady = true;
  }

  // ---- draw ----

  draw() {
    const ctx = this.ctx;
    ctx.save();
    if (this.fx.shake > 0) {
      ctx.translate((Math.random() - 0.5) * this.fx.shake, (Math.random() - 0.5) * this.fx.shake);
    }
    drawStage(ctx, this.time);
    drawFighter(ctx, this.p2, this.time);
    drawFighter(ctx, this.p1, this.time);
    this.fx.draw(ctx);
    ctx.restore();

    if (this.phase !== PHASES.TITLE) drawHUD(ctx, this);

    if (this.phase === PHASES.TITLE) {
      drawTitle(ctx, this.time);
    } else if (this.phase === PHASES.INTRO) {
      drawBanner(ctx, `ROUND ${this.round}`, this.phaseT < 45 ? 'Ready…' : 'FIGHT!', '#ffe066');
    } else if (this.phase === PHASES.ROUND_END && this.roundWinner && !this.matchWinner) {
      drawBanner(ctx, 'K.O.!', `${this.roundWinner.def.name} takes round ${this.round}`, '#ff5a3c');
    } else if (this.phase === PHASES.ROUND_END && !this.roundWinner) {
      drawBanner(ctx, 'DRAW', 'Round replayed', '#ffe066');
    } else if (this.phase === PHASES.MATCH_END && this.matchWinner) {
      const loser = this.matchWinner === this.p1 ? this.p2 : this.p1;
      drawMatchEnd(ctx, this.matchWinner, loser, this.time);
    }
  }
}
