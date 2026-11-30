// Ember Clash — juice: hit sparks, dust, floating damage text, projectiles,
// screen shake and the KO confetti. Pure canvas, no assets.

export class Effects {
  constructor() {
    this.sparks = [];
    this.texts = [];
    this.projectiles = [];
    this.shake = 0;
    this.confetti = [];
  }

  addShake(amount) { this.shake = Math.max(this.shake, amount); }

  hitSpark(x, y, color, big = false) {
    const n = big ? 16 : 9;
    for (let i = 0; i < n; i++) {
      const a = Math.random() * Math.PI * 2;
      const sp = (big ? 7 : 5) * (0.4 + Math.random());
      this.sparks.push({
        x, y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp - 1,
        life: big ? 22 : 14, maxLife: big ? 22 : 14,
        color: Math.random() < 0.5 ? color : '#ffe066', size: big ? 5 : 3.5,
      });
    }
  }

  dust(x, y, n = 5) {
    for (let i = 0; i < n; i++) {
      this.sparks.push({
        x: x + (Math.random() - 0.5) * 40, y: y - Math.random() * 6,
        vx: (Math.random() - 0.5) * 2, vy: -Math.random() * 1.5,
        life: 18, maxLife: 18, color: '#c9a37e', size: 4,
      });
    }
  }

  floatText(x, y, text, color) {
    this.texts.push({ x, y, text, color, life: 40, maxLife: 40 });
  }

  launchProjectile(owner, x, y, dir, def) {
    this.projectiles.push({
      owner, x, y, vx: dir * def.special.speed, r: 22,
      color: def.energy, core: def.energyCore, name: def.special.name, damage: def.special.damage,
      life: 200,
    });
  }

  burstConfetti(x, y, colors) {
    for (let i = 0; i < 90; i++) {
      this.confetti.push({
        x, y, vx: (Math.random() - 0.5) * 9, vy: -Math.random() * 9 - 2,
        rot: Math.random() * Math.PI, vr: (Math.random() - 0.5) * 0.3,
        color: colors[i % colors.length], life: 110, maxLife: 110, w: 8, h: 5,
      });
    }
  }

  update() {
    this.shake = Math.max(0, this.shake - 0.6);
    for (const s of this.sparks) { s.x += s.vx; s.y += s.vy; s.vy += 0.25; s.life--; }
    this.sparks = this.sparks.filter((s) => s.life > 0);
    for (const t of this.texts) { t.y -= 1.2; t.life--; }
    this.texts = this.texts.filter((t) => t.life > 0);
    for (const p of this.projectiles) { p.x += p.vx; p.life--; }
    this.projectiles = this.projectiles.filter((p) => p.life > 0 && p.x > -60 && p.x < 1340);
    for (const c of this.confetti) { c.x += c.vx; c.y += c.vy; c.vy += 0.28; c.vx *= 0.99; c.rot += c.vr; c.life--; }
    this.confetti = this.confetti.filter((c) => c.life > 0 && c.y < 760);
  }

  draw(ctx) {
    // Projectiles: glowing orb with a tail.
    for (const p of this.projectiles) {
      const grad = ctx.createRadialGradient(p.x, p.y, 2, p.x, p.y, p.r * 1.8);
      grad.addColorStop(0, p.core);
      grad.addColorStop(0.45, p.color);
      grad.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = grad;
      ctx.beginPath(); ctx.arc(p.x, p.y, p.r * 1.8, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = p.core;
      ctx.beginPath(); ctx.arc(p.x, p.y, p.r * 0.55, 0, Math.PI * 2); ctx.fill();
    }
    for (const s of this.sparks) {
      ctx.globalAlpha = Math.max(0, s.life / s.maxLife);
      ctx.fillStyle = s.color;
      ctx.fillRect(s.x - s.size / 2, s.y - s.size / 2, s.size, s.size);
    }
    ctx.globalAlpha = 1;
    for (const t of this.texts) {
      ctx.globalAlpha = Math.max(0, t.life / t.maxLife);
      ctx.font = 'bold 26px "Trebuchet MS", Verdana, sans-serif';
      ctx.textAlign = 'center';
      ctx.lineWidth = 4; ctx.strokeStyle = 'rgba(0,0,0,.7)';
      ctx.strokeText(t.text, t.x, t.y);
      ctx.fillStyle = t.color;
      ctx.fillText(t.text, t.x, t.y);
    }
    ctx.globalAlpha = 1;
    for (const c of this.confetti) {
      ctx.save();
      ctx.translate(c.x, c.y);
      ctx.rotate(c.rot);
      ctx.globalAlpha = Math.max(0, c.life / c.maxLife);
      ctx.fillStyle = c.color;
      ctx.fillRect(-c.w / 2, -c.h / 2, c.w, c.h);
      ctx.restore();
    }
    ctx.globalAlpha = 1;
  }
}
