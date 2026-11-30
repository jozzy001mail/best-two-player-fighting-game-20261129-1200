// Ember Clash — keyboard input. Tracks held keys and edge-triggered presses
// for both players, plus the menu keys (Enter / R / M).

export class Input {
  constructor() {
    this.held = new Set();
    this.pressed = new Set();
    this.anyKey = false;
    window.addEventListener('keydown', (e) => {
      if (['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown', 'Space'].includes(e.code)) e.preventDefault();
      if (!e.repeat) this.pressed.add(e.code);
      this.held.add(e.code);
      this.anyKey = true;
    });
    window.addEventListener('keyup', (e) => this.held.delete(e.code));
    window.addEventListener('blur', () => this.held.clear());
  }

  isDown(code) { return this.held.has(code); }

  // True once, on the frame the key went down.
  wasPressed(code) { return this.pressed.has(code); }

  endFrame() { this.pressed.clear(); this.anyKey = false; }
}

// Reads one player's mapped keys into a simple intent object.
export function readPlayerIntent(input, map) {
  return {
    left: input.isDown(map.left),
    right: input.isDown(map.right),
    jump: input.wasPressed(map.jump),
    block: input.isDown(map.block),
    punch: input.wasPressed(map.punch),
    kick: input.wasPressed(map.kick),
    special: input.wasPressed(map.special),
  };
}
