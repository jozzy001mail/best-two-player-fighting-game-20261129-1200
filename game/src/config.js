// Ember Clash — shared constants and the two fighters' identities.
// Everything here is original: names, colours, silhouettes and moves.

export const VIEW_W = 1280;
export const VIEW_H = 720;
export const GROUND_Y = 600;
export const ARENA_LEFT = 70;
export const ARENA_RIGHT = 1210;
export const ROUND_TIME = 60;
export const ROUNDS_TO_WIN = 2;
export const GRAVITY = 0.9;
export const WALK_SPEED = 4.2;

export const FIGHTERS = {
  ember: {
    id: 'ember',
    name: 'EMBER',
    title: 'The Foxfire Brawler',
    skin: '#f2a35e',
    hair: '#e2483d',
    hairDark: '#a92c22',
    cloth: '#e2483d',
    clothDark: '#8f1f16',
    accent: '#ffb347',
    energy: '#ff7a1a',
    energyCore: '#ffe066',
    // Moves: reach in px from the fighter's front, damage, startup/active/recover frames.
    punch: { reach: 78, damage: 6, startup: 4, active: 4, recover: 8, push: 3 },
    kick: { reach: 108, damage: 10, startup: 8, active: 5, recover: 14, push: 6 },
    special: { name: 'FOXFIRE BOLT', damage: 16, speed: 9 },
  },
  gale: {
    id: 'gale',
    name: 'GALE',
    title: 'The Storm Badger',
    skin: '#7fb3d5',
    hair: '#2e6f9e',
    hairDark: '#1d4e73',
    cloth: '#2e6f9e',
    clothDark: '#173f5c',
    accent: '#7fe3d0',
    energy: '#37c8e8',
    energyCore: '#d8fbff',
    punch: { reach: 82, damage: 7, startup: 5, active: 4, recover: 9, push: 3 },
    kick: { reach: 104, damage: 9, startup: 7, active: 5, recover: 13, push: 6 },
    special: { name: 'CYCLONE SURGE', damage: 16, speed: 9 },
  },
};

export const CONTROLS = {
  p1: { left: 'KeyA', right: 'KeyD', jump: 'KeyW', block: 'KeyS', punch: 'KeyF', kick: 'KeyG', special: 'KeyH' },
  p2: { left: 'ArrowLeft', right: 'ArrowRight', jump: 'ArrowUp', block: 'ArrowDown', punch: 'KeyK', kick: 'KeyL', special: 'Semicolon' },
};
