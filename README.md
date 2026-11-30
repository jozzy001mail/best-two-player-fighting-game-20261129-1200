[![make.fun · best-two-player-fighting-game-20261129-1200](https://make.fun/badge/best-two-player-fighting-game-20261129-1200.svg)](https://make.fun/bounty/best-two-player-fighting-game-20261129-1200?utm_source=github&utm_medium=readme&utm_campaign=best-two-player-fighting-game-20261129-1200)
[![rank](https://make.fun/badge/best-two-player-fighting-game-20261129-1200/jozzy001mail/best-two-player-fighting-game-20261129-1200/rank.svg)](https://make.fun/bounty/best-two-player-fighting-game-20261129-1200/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-two-player-fighting-game-20261129-1200)
[![reward](https://make.fun/badge/best-two-player-fighting-game-20261129-1200/jozzy001mail/best-two-player-fighting-game-20261129-1200/reward.svg)](https://make.fun/bounty/best-two-player-fighting-game-20261129-1200?utm_source=github&utm_medium=readme&utm_campaign=best-two-player-fighting-game-20261129-1200)

Built for the make.fun bounty: https://make.fun/bounty/best-two-player-fighting-game-20261129-1200

# Ember Clash — a two-player fighting game

An original two-player fighting game built for the make.fun bounty
`best-two-player-fighting-game-20261129-1200`. Ember, the Foxfire Brawler,
faces Gale, the Storm Badger, on a rooftop arena at sunset.

## How to play

Open `game/index.html` in a desktop browser (or run `node serve.ts` and open
http://localhost:8080). No network, no build step — plain static files.

- **Player 1 (Ember):** A/D move, W jump, S block, F punch, G kick, H special
- **Player 2 (Gale):** ←/→ move, ↑ jump, ↓ block, K punch, L kick, ; special
- **Enter** starts, **R** rematches, **M** mutes.

Best of 3 rounds, 60-second timer, first to 2 rounds takes the match.
Landing hits fills your special meter; at full meter your special fires a
Foxfire Bolt / Cyclone Surge projectile. Blocking stops all but 1 chip damage.

Watch the two fighters spar on their own with `?demo=1`.

## Structure

- `main.ts` — the make.fun program: copies `game/` and `screenshots/` to
  `/output` and writes `dossier.json` with the kit's vendored library.
- `game/index.html` — the page; `game/src/` holds one module per job:
  `config.js` (fighters and constants), `input.js` (keyboard),
  `fighter.js` (physics and the move state machine), `game.js` (the match:
  rounds, timer, hit resolution, screenshot scenes), `render.js` (arena,
  fighters, HUD, screens), `effects.js` (sparks, projectiles, confetti),
  `ai.js` (the demo sparring brain), `audio.js` (synthesized WebAudio sound),
  `main.js` (bootstrap and the frame loop).
- `screenshots/` — four real renders of the game: title, mid-fight, special
  move, and the KO / match-end screen.

All art, sounds, names and code are original. Sound is synthesized live with
WebAudio — there are no audio files.
