// Ember Clash — a simple demo opponent brain. It approaches, strikes when in
// range, blocks sometimes, jumps now and then, and fires its special on a full
// meter. Used for the attract/demo mode and the scripted screenshots.

export class DemoBrain {
  constructor() {
    this.cooldown = 0;
    this.blockUntil = 0;
    this.jumpAt = 0;
    this.tick = 0;
  }

  // Returns an intent shaped like readPlayerIntent's output.
  decide(me, foe) {
    this.tick++;
    if (this.cooldown > 0) this.cooldown--;
    const dist = Math.abs(foe.x - me.x);
    const dirToFoe = foe.x > me.x ? 1 : -1;
    const intent = { left: false, right: false, jump: false, block: false, punch: false, kick: false, special: false };
    if (!me.alive) return intent;

    // Occasionally hold block for a beat after being hit.
    if (this.tick < this.blockUntil) { intent.block = true; return intent; }
    if (this.cooldown > 0) {
      if (dist > 130) { if (dirToFoe === 1) intent.right = true; else intent.left = true; }
      return intent;
    }

    const punchReach = me.def.punch.reach + 40;
    const kickReach = me.def.kick.reach + 40;

    if (me.meter >= 100 && dist > 200 && Math.random() < 0.5) {
      intent.special = true;
      this.cooldown = 45;
      return intent;
    }
    if (dist <= punchReach && Math.random() < 0.55) {
      intent.punch = true;
      this.cooldown = 22 + Math.floor(Math.random() * 14);
      return intent;
    }
    if (dist <= kickReach && Math.random() < 0.35) {
      intent.kick = true;
      this.cooldown = 30 + Math.floor(Math.random() * 16);
      return intent;
    }
    if (dist > kickReach) {
      if (dirToFoe === 1) intent.right = true; else intent.left = true;
      if (Math.random() < 0.012) intent.jump = true;
    } else if (Math.random() < 0.02) {
      // Back off and block for a moment.
      if (dirToFoe === 1) intent.left = true; else intent.right = true;
      this.blockUntil = this.tick + 18 + Math.floor(Math.random() * 20);
    }
    return intent;
  }

  noteHit() {
    // After taking a hit, sometimes turtle up briefly.
    if (Math.random() < 0.4) this.blockUntil = this.tick + 14;
  }
}
