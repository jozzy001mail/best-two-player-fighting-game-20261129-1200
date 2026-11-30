// Ember Clash — bootstrap. Runs the loop, wires the title click, and reads
// the URL params: ?demo=1 watches the fighters spar, ?shot=<name> composes
// one screenshot scene and holds it still for capture.

import { Game } from './game.js';
import { Input } from './input.js';

const canvas = document.getElementById('game');
const params = new URLSearchParams(window.location.search);
const game = new Game(canvas, {
  demo: params.get('demo') === '1',
  shot: params.get('shot') || null,
});
const input = new Input();

canvas.addEventListener('pointerdown', () => {
  game.sounds.ensure();
  if (game.phase === 'title') {
    game.sounds.bell();
    game.startMatch();
  }
});
window.addEventListener('keydown', () => game.sounds.ensure(), { once: true });

if (game.demo && game.phase === 'title') {
  game.sounds.ensure();
  game.startMatch();
}

game.setupShot();
window.__game = game; // play-test handle: read phase, health, timer from the console

function frame() {
  try {
    game.update(input);
    game.draw();
  } catch (err) {
    console.error('Ember Clash frame error:', err);
  }
  game.maybeFreeze();
  input.endFrame();
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
