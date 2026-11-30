// Ember Clash — all drawing: the sunset arena, the two fighters (original
// vector art, drawn from their state), the HUD and the big announcements.

import { VIEW_W, VIEW_H, GROUND_Y, ROUNDS_TO_WIN } from './config.js';

const FONT = '"Trebuchet MS", Verdana, sans-serif';

export function drawStage(ctx, t) {
  // Sunset sky.
  const sky = ctx.createLinearGradient(0, 0, 0, VIEW_H);
  sky.addColorStop(0, '#2b1055');
  sky.addColorStop(0.45, '#7597de');
  sky.addColorStop(0.62, '#ff9a5a');
  sky.addColorStop(0.78, '#ff6b4a');
  sky.addColorStop(1, '#3a1c4d');
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, VIEW_W, VIEW_H);

  // Low sun and glow.
  const sunX = 640, sunY = 430;
  const glow = ctx.createRadialGradient(sunX, sunY, 10, sunX, sunY, 260);
  glow.addColorStop(0, 'rgba(255, 214, 120, .9)');
  glow.addColorStop(0.4, 'rgba(255, 150, 80, .45)');
  glow.addColorStop(1, 'rgba(255, 150, 80, 0)');
  ctx.fillStyle = glow;
  ctx.fillRect(sunX - 260, sunY - 260, 520, 520);
  ctx.fillStyle = '#ffe9a8';
  ctx.beginPath(); ctx.arc(sunX, sunY, 62, 0, Math.PI * 2); ctx.fill();

  // Distant mountains.
  ctx.fillStyle = '#4a2b63';
  ctx.beginPath();
  ctx.moveTo(0, 520);
  ctx.lineTo(180, 380); ctx.lineTo(330, 500); ctx.lineTo(520, 360);
  ctx.lineTo(700, 505); ctx.lineTo(880, 390); ctx.lineTo(1060, 510);
  ctx.lineTo(1200, 400); ctx.lineTo(1280, 480); ctx.lineTo(1280, 620); ctx.lineTo(0, 620);
  ctx.closePath(); ctx.fill();

  // Rooftop silhouettes with lit windows.
  ctx.fillStyle = '#2c1740';
  const roofs = [[40, 520, 150, 100], [230, 540, 120, 80], [980, 530, 140, 90], [1150, 545, 130, 75]];
  for (const [x, y, w, h] of roofs) ctx.fillRect(x, y, w, h);
  ctx.fillStyle = 'rgba(255, 210, 110, .85)';
  for (let i = 0; i < 14; i++) {
    const x = 55 + (i * 97) % 1180;
    const y = 535 + ((i * 53) % 60);
    ctx.fillRect(x, y, 8, 10);
  }

  // Arena floor: wooden platform with a stone edge.
  ctx.fillStyle = '#241533';
  ctx.fillRect(0, GROUND_Y, VIEW_W, VIEW_H - GROUND_Y);
  const floor = ctx.createLinearGradient(0, GROUND_Y, 0, VIEW_H);
  floor.addColorStop(0, '#8a5a33');
  floor.addColorStop(0.25, '#6e4525');
  floor.addColorStop(1, '#4a2c17');
  ctx.fillStyle = floor;
  ctx.fillRect(0, GROUND_Y, VIEW_W, 118);
  ctx.strokeStyle = 'rgba(0,0,0,.35)';
  ctx.lineWidth = 2;
  for (let x = 0; x < VIEW_W; x += 86) {
    ctx.beginPath(); ctx.moveTo(x, GROUND_Y); ctx.lineTo(x - 18, VIEW_H); ctx.stroke();
  }
  ctx.fillStyle = '#c9a37e';
  ctx.fillRect(0, GROUND_Y - 6, VIEW_W, 8);
  ctx.fillStyle = 'rgba(255,255,255,.14)';
  ctx.fillRect(0, GROUND_Y + 2, VIEW_W, 3);

  // Torches at both ends, flames flickering with time.
  drawTorch(ctx, 60, GROUND_Y, t);
  drawTorch(ctx, 1220, GROUND_Y, t);

  // Centre emblem on the floor.
  ctx.save();
  ctx.globalAlpha = 0.25;
  ctx.strokeStyle = '#ffd27a';
  ctx.lineWidth = 4;
  ctx.beginPath(); ctx.arc(640, GROUND_Y + 58, 46, 0, Math.PI * 2); ctx.stroke();
  ctx.beginPath(); ctx.arc(640, GROUND_Y + 58, 30, 0, Math.PI * 2); ctx.stroke();
  ctx.restore();
}

function drawTorch(ctx, x, baseY, t) {
  ctx.fillStyle = '#3a2415';
  ctx.fillRect(x - 5, baseY - 74, 10, 74);
  ctx.fillStyle = '#5a3a1e';
  ctx.fillRect(x - 9, baseY - 82, 18, 10);
  const flick = Math.sin(t * 0.35 + x) * 3 + Math.sin(t * 0.9) * 2;
  const flame = ctx.createRadialGradient(x, baseY - 104, 2, x, baseY - 104, 26);
  flame.addColorStop(0, '#fff3a0');
  flame.addColorStop(0.5, '#ff9a2a');
  flame.addColorStop(1, 'rgba(255,80,20,0)');
  ctx.fillStyle = flame;
  ctx.beginPath();
  ctx.ellipse(x + flick * 0.4, baseY - 104, 14, 24 + flick, 0, 0, Math.PI * 2);
  ctx.fill();
}

// ---- Fighters ----

// Draw one fighter from its state. All art is original vector work.
export function drawFighter(ctx, f, t) {
  const d = f.def;
  const x = f.x;
  const y = f.y;
  const dir = f.facing;
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(1.25, 1.25); // fighters read bigger on the 1280x720 stage
  // Shadow.
  ctx.fillStyle = 'rgba(0,0,0,.35)';
  ctx.beginPath(); ctx.ellipse(0, 4, 52, 9, 0, 0, Math.PI * 2); ctx.fill();

  if (f.state === 'ko') {
    // Fallen flat, on the ground.
    const fall = f.koFall;
    ctx.rotate(dir * fall * Math.PI * 0.48);
    ctx.translate(0, -10 * (1 - fall));
    drawBody(ctx, d, 'ko', 0, dir, t);
    ctx.restore();
    return;
  }

  // Bob while walking, crouch while blocking, recoil while hit.
  let bob = 0;
  if (f.state === 'walk') bob = Math.abs(Math.sin(f.walkPhase)) * -4;
  if (f.state === 'hit') ctx.translate(-dir * 8, 0);
  if (f.state === 'block') ctx.translate(0, 6);
  ctx.translate(0, bob);
  if (f.flash > 0) {
    ctx.globalAlpha = 0.55;
  }
  drawBody(ctx, d, f.state, f.stateT, dir, t);
  ctx.restore();
}

function drawBody(ctx, d, state, stateT, dir, t) {
  const crouch = state === 'block' ? 14 : 0;
  const hipY = -78 + crouch;
  const headY = hipY - 52;
  const lean = state === 'walk' ? dir * 6 : state === 'punch' ? dir * 10 : state === 'kick' ? -dir * 8 : 0;

  // Legs.
  ctx.strokeStyle = '#26202e';
  ctx.lineWidth = 13;
  ctx.lineCap = 'round';
  const step = state === 'walk' ? Math.sin(stateT * 0.45) * 14 : 0;
  ctx.beginPath(); ctx.moveTo(0, hipY); ctx.lineTo(-16 + step, 0); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(0, hipY); ctx.lineTo(18 - step, 0); ctx.stroke();
  // Feet.
  ctx.fillStyle = d.clothDark;
  ctx.beginPath(); ctx.ellipse(-16 + step, -4, 14, 7, 0, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.ellipse(18 - step, -4, 14, 7, 0, 0, Math.PI * 2); ctx.fill();

  // Kick leg extended.
  if (state === 'kick') {
    const ext = Math.min(1, stateT / 6);
    ctx.strokeStyle = '#26202e';
    ctx.lineWidth = 13;
    ctx.beginPath(); ctx.moveTo(0, hipY); ctx.lineTo(dir * 78 * ext, hipY - 34); ctx.stroke();
    ctx.fillStyle = d.clothDark;
    ctx.beginPath(); ctx.ellipse(dir * 78 * ext, hipY - 34, 15, 8, 0, 0, Math.PI * 2); ctx.fill();
  }

  // Torso: gi top.
  ctx.fillStyle = d.cloth;
  ctx.beginPath();
  ctx.moveTo(-24 + lean * 0.4, hipY);
  ctx.lineTo(24 + lean * 0.4, hipY);
  ctx.lineTo(20 + lean, hipY - 44);
  ctx.lineTo(-20 + lean, hipY - 44);
  ctx.closePath(); ctx.fill();
  // Belt.
  ctx.fillStyle = d.clothDark;
  ctx.fillRect(-25, hipY - 12, 50, 9);
  // Chest emblem.
  ctx.fillStyle = d.accent;
  ctx.beginPath(); ctx.arc(lean * 0.7, hipY - 28, 7, 0, Math.PI * 2); ctx.fill();

  // Back arm.
  ctx.strokeStyle = d.skin;
  ctx.lineWidth = 11;
  ctx.beginPath(); ctx.moveTo(-8 + lean, hipY - 38); ctx.lineTo(-26, hipY - 8); ctx.stroke();

  // Front arm: punch extends, block raises it across the body.
  if (state === 'punch') {
    const ext = Math.min(1, stateT / 4);
    const reach = 30 + 52 * ext;
    ctx.strokeStyle = d.skin;
    ctx.lineWidth = 11;
    ctx.beginPath(); ctx.moveTo(6 + lean, hipY - 38); ctx.lineTo(dir * reach, hipY - 52); ctx.stroke();
    ctx.fillStyle = d.skin;
    ctx.beginPath(); ctx.arc(dir * reach, hipY - 52, 9, 0, Math.PI * 2); ctx.fill();
    // Fist wrap.
    ctx.fillStyle = d.clothDark;
    ctx.beginPath(); ctx.arc(dir * reach, hipY - 52, 6, 0, Math.PI * 2); ctx.fill();
  } else if (state === 'block') {
    ctx.strokeStyle = d.skin;
    ctx.lineWidth = 11;
    ctx.beginPath(); ctx.moveTo(6 + lean, hipY - 38); ctx.lineTo(dir * 26, hipY - 46); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(6 + lean, hipY - 38); ctx.lineTo(dir * 20, hipY - 18); ctx.stroke();
    // Guard shimmer.
    ctx.strokeStyle = 'rgba(127, 227, 208, .8)';
    ctx.lineWidth = 3;
    ctx.beginPath(); ctx.arc(dir * 26, hipY - 32, 22, -1.2, 1.2); ctx.stroke();
  } else if (state === 'special') {
    // Both arms thrust forward, charging energy.
    const glow = 0.5 + Math.sin(t * 0.6) * 0.3;
    ctx.strokeStyle = d.skin;
    ctx.lineWidth = 11;
    ctx.beginPath(); ctx.moveTo(6 + lean, hipY - 38); ctx.lineTo(dir * 44, hipY - 46); ctx.stroke();
    const g = ctx.createRadialGradient(dir * 52, hipY - 46, 2, dir * 52, hipY - 46, 26);
    g.addColorStop(0, '#ffffff');
    g.addColorStop(0.5, d.energy);
    g.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.globalAlpha = glow;
    ctx.fillStyle = g;
    ctx.beginPath(); ctx.arc(dir * 52, hipY - 46, 26, 0, Math.PI * 2); ctx.fill();
    ctx.globalAlpha = 1;
  } else {
    ctx.strokeStyle = d.skin;
    ctx.lineWidth = 11;
    ctx.beginPath(); ctx.moveTo(6 + lean, hipY - 38); ctx.lineTo(dir * 22, hipY - 10); ctx.stroke();
  }

  // Head.
  ctx.fillStyle = d.skin;
  ctx.beginPath(); ctx.arc(lean, headY, 21, 0, Math.PI * 2); ctx.fill();
  // Hair: Ember's fox spikes, Gale's swept crest.
  ctx.fillStyle = d.hair;
  ctx.beginPath();
  if (d.id === 'ember') {
    ctx.moveTo(-21, headY - 4);
    ctx.lineTo(-26, headY - 26); ctx.lineTo(-12, headY - 16);
    ctx.lineTo(-6, headY - 32); ctx.lineTo(2, headY - 16);
    ctx.lineTo(12, headY - 28); ctx.lineTo(16, headY - 12);
    ctx.lineTo(22, headY - 6); ctx.lineTo(18, headY + 2);
    ctx.lineTo(-18, headY + 2);
  } else {
    ctx.moveTo(-21, headY - 2);
    ctx.quadraticCurveTo(-10, headY - 34, 14, headY - 26);
    ctx.quadraticCurveTo(24, headY - 12, 20, headY + 2);
    ctx.lineTo(-18, headY + 2);
  }
  ctx.closePath(); ctx.fill();
  // Fox ears for Ember, headband for Gale.
  if (d.id === 'ember') {
    ctx.fillStyle = d.hairDark;
    ctx.beginPath(); ctx.moveTo(-16, headY - 20); ctx.lineTo(-20, headY - 38); ctx.lineTo(-6, headY - 26); ctx.closePath(); ctx.fill();
    ctx.beginPath(); ctx.moveTo(10, headY - 24); ctx.lineTo(16, headY - 40); ctx.lineTo(20, headY - 22); ctx.closePath(); ctx.fill();
  } else {
    ctx.fillStyle = d.accent;
    ctx.fillRect(-21, headY - 12, 42, 6);
    ctx.fillRect(dir * 18, headY - 10, 14, 4);
  }
  // Eye: determined, or X'd out on KO.
  ctx.fillStyle = '#1c1420';
  if (state === 'ko') {
    ctx.strokeStyle = '#1c1420'; ctx.lineWidth = 2.5;
    const ex = dir * 8, ey = headY - 4;
    ctx.beginPath();
    ctx.moveTo(ex - 4, ey - 4); ctx.lineTo(ex + 4, ey + 4);
    ctx.moveTo(ex + 4, ey - 4); ctx.lineTo(ex - 4, ey + 4);
    ctx.stroke();
  } else {
    ctx.beginPath(); ctx.arc(dir * 8, headY - 4, 3.5, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = '#1c1420'; ctx.lineWidth = 2.5;
    ctx.beginPath(); ctx.moveTo(dir * 2, headY - 11); ctx.lineTo(dir * 14, headY - 9); ctx.stroke();
  }
}

// ---- HUD ----

function healthBar(ctx, x, y, w, h, frac, displayFrac, color, flip) {
  ctx.fillStyle = 'rgba(0,0,0,.6)';
  ctx.fillRect(x - 3, y - 3, w + 6, h + 6);
  ctx.fillStyle = '#3d0a0a';
  ctx.fillRect(x, y, w, h);
  // Delayed red trail.
  const trailW = w * displayFrac;
  ctx.fillStyle = '#ff5a3c';
  if (flip) ctx.fillRect(x + w - trailW, y, trailW, h);
  else ctx.fillRect(x, y, trailW, h);
  // Live health.
  const grad = ctx.createLinearGradient(x, y, x + w, y);
  grad.addColorStop(0, '#ffe066');
  grad.addColorStop(0.5, color);
  grad.addColorStop(1, color);
  ctx.fillStyle = grad;
  const liveW = w * frac;
  if (flip) ctx.fillRect(x + w - liveW, y, liveW, h);
  else ctx.fillRect(x, y, liveW, h);
  ctx.strokeStyle = '#ffd27a';
  ctx.lineWidth = 2;
  ctx.strokeRect(x - 3, y - 3, w + 6, h + 6);
}

export function drawHUD(ctx, game) {
  const { p1, p2, timer, round } = game;
  const W = 520, H = 26, Y = 26;

  // Player 1 (left, drains right-to-left visually from the left side).
  ctx.textAlign = 'left';
  ctx.font = `bold 26px ${FONT}`;
  ctx.fillStyle = '#fff';
  ctx.lineWidth = 4; ctx.strokeStyle = 'rgba(0,0,0,.75)';
  ctx.strokeText(p1.def.name, 40, 22);
  ctx.fillText(p1.def.name, 40, 22);
  healthBar(ctx, 40, Y, W, H, p1.health / 100, p1.displayHealth / 100, '#ff5a3c', false);
  drawMeter(ctx, 40, Y + 34, W, p1.meter, p1.def.energy);

  // Player 2 (right).
  ctx.textAlign = 'right';
  ctx.strokeText(p2.def.name, 1240, 22);
  ctx.fillText(p2.def.name, 1240, 22);
  healthBar(ctx, 720, Y, W, H, p2.health / 100, p2.displayHealth / 100, '#37c8e8', true);
  drawMeter(ctx, 720, Y + 34, W, p2.meter, p2.def.energy);

  // Timer in the middle.
  ctx.textAlign = 'center';
  ctx.fillStyle = '#1c1420';
  ctx.beginPath(); ctx.arc(640, 44, 34, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = '#ffd27a'; ctx.lineWidth = 3; ctx.stroke();
  ctx.fillStyle = '#fff';
  ctx.font = `bold 34px ${FONT}`;
  ctx.fillText(String(Math.max(0, Math.ceil(timer))), 640, 56);

  // Round pips under the timer.
  for (let i = 0; i < ROUNDS_TO_WIN; i++) {
    ctx.fillStyle = i < p1.roundsWon ? '#ff5a3c' : 'rgba(255,255,255,.25)';
    ctx.beginPath(); ctx.arc(600 - i * 26, 92, 9, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = i < p2.roundsWon ? '#37c8e8' : 'rgba(255,255,255,.25)';
    ctx.beginPath(); ctx.arc(680 + i * 26, 92, 9, 0, Math.PI * 2); ctx.fill();
  }
  ctx.font = `bold 15px ${FONT}`;
  ctx.fillStyle = 'rgba(255,255,255,.85)';
  ctx.fillText(`ROUND ${round}`, 640, 122);

  // Special-ready callouts.
  if (p1.meter >= 100) {
    ctx.font = `bold 17px ${FONT}`;
    ctx.fillStyle = p1.def.energyCore;
    ctx.textAlign = 'left';
    ctx.fillText('SPECIAL READY — press H', 40, 92);
  }
  if (p2.meter >= 100) {
    ctx.font = `bold 17px ${FONT}`;
    ctx.fillStyle = p2.def.energyCore;
    ctx.textAlign = 'right';
    ctx.fillText('SPECIAL READY — press ;', 1240, 92);
  }
}

function drawMeter(ctx, x, y, w, meter, color) {
  ctx.fillStyle = 'rgba(0,0,0,.6)';
  ctx.fillRect(x - 2, y - 2, w + 4, 12);
  ctx.fillStyle = '#222';
  ctx.fillRect(x, y, w, 8);
  if (meter > 0) {
    ctx.fillStyle = meter >= 100 ? color : '#c9a37e';
    ctx.fillRect(x, y, (w * meter) / 100, 8);
  }
}

// ---- Screens ----

export function drawTitle(ctx, t) {
  ctx.fillStyle = 'rgba(10, 4, 20, .45)';
  ctx.fillRect(0, 0, VIEW_W, VIEW_H);
  ctx.textAlign = 'center';
  ctx.fillStyle = '#ffb347';
  ctx.font = `bold 92px ${FONT}`;
  ctx.lineWidth = 10; ctx.strokeStyle = 'rgba(0,0,0,.6)';
  ctx.strokeText('EMBER CLASH', 640, 210);
  ctx.fillText('EMBER CLASH', 640, 210);
  ctx.fillStyle = '#fff';
  ctx.font = `bold 30px ${FONT}`;
  ctx.fillText('A two-player fighting game', 640, 262);
  ctx.font = `22px ${FONT}`;
  ctx.fillStyle = '#ffe9a8';
  ctx.fillText('Ember, the Foxfire Brawler  vs  Gale, the Storm Badger', 640, 310);

  const pulse = 0.65 + Math.sin(t * 0.12) * 0.35;
  ctx.globalAlpha = pulse;
  ctx.fillStyle = '#fff';
  ctx.font = `bold 30px ${FONT}`;
  ctx.fillText('Press ENTER or click to fight', 640, 420);
  ctx.globalAlpha = 1;

  ctx.font = `20px ${FONT}`;
  ctx.fillStyle = 'rgba(255,255,255,.9)';
  ctx.fillText('P1 — A/D move · W jump · S block · F punch · G kick · H special', 640, 500);
  ctx.fillText('P2 — ←/→ move · ↑ jump · ↓ block · K punch · L kick · ; special', 640, 532);
  ctx.fillText('Best of 3 rounds · 60-second timer · first to 2 rounds takes the match', 640, 576);
  ctx.fillStyle = 'rgba(255,255,255,.6)';
  ctx.font = `17px ${FONT}`;
  ctx.fillText('Add ?demo=1 to the address to watch the two fighters spar on their own.', 640, 640);
}

export function drawBanner(ctx, text, sub, color) {
  ctx.textAlign = 'center';
  ctx.save();
  ctx.shadowColor = 'rgba(0,0,0,.6)';
  ctx.shadowBlur = 18;
  ctx.font = `bold 96px ${FONT}`;
  ctx.lineWidth = 12; ctx.strokeStyle = 'rgba(0,0,0,.65)';
  ctx.strokeText(text, 640, 330);
  ctx.fillStyle = color;
  ctx.fillText(text, 640, 330);
  ctx.restore();
  if (sub) {
    ctx.font = `bold 34px ${FONT}`;
    ctx.lineWidth = 6; ctx.strokeStyle = 'rgba(0,0,0,.65)';
    ctx.strokeText(sub, 640, 390);
    ctx.fillStyle = '#fff';
    ctx.fillText(sub, 640, 390);
  }
}

export function drawMatchEnd(ctx, winner, loser, t) {
  ctx.fillStyle = 'rgba(10, 4, 20, .5)';
  ctx.fillRect(0, 0, VIEW_W, VIEW_H);
  ctx.textAlign = 'center';
  ctx.font = `bold 88px ${FONT}`;
  ctx.lineWidth = 10; ctx.strokeStyle = 'rgba(0,0,0,.65)';
  ctx.strokeText(`${winner.def.name} WINS!`, 640, 250);
  ctx.fillStyle = winner.def.energyCore;
  ctx.fillText(`${winner.def.name} WINS!`, 640, 250);
  ctx.font = `28px ${FONT}`;
  ctx.fillStyle = '#fff';
  ctx.fillText(`${winner.def.title} takes the match ${winner.roundsWon} – ${loser.roundsWon}.`, 640, 310);
  const pulse = 0.65 + Math.sin(t * 0.12) * 0.35;
  ctx.globalAlpha = pulse;
  ctx.font = `bold 28px ${FONT}`;
  ctx.fillText('Press R for a rematch', 640, 400);
  ctx.globalAlpha = 1;
}
