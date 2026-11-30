// Ember Clash — the make.fun hand-in program (Node 22, standard library only).
//
// It takes the game beside this file and hands it to the grader: game/ and
// screenshots/ are copied to /output (or $MAKEFUN_OUTPUT_DIR when run outside
// the grader's container), and /output/dossier.json is written with the
// vendored make.fun library, which summarises the game for the judge.
//
// Run it locally to check the hand-in before submitting:
//   mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
// Serve the game itself while building it with `node serve.ts`.

import { cpSync, existsSync, mkdirSync, readdirSync, statSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier, DossierError } from './vendor/makefun-game.ts';

const repoRoot = fileURLToPath(new URL('.', import.meta.url));
const outDir = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

// The scorer's own caps for this bounty: the dossier text budget, the
// screenshot count and size, and the game folder's file count, bytes and
// path length. buildDossier refuses the hand-in when one of them is over.
const caps = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
};

function copyTree(from, to) {
  mkdirSync(to, { recursive: true });
  cpSync(from, to, { recursive: true });
}

function countFiles(dir) {
  let files = 0;
  let bytes = 0;
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    const path = join(dir, entry.name);
    if (entry.isDirectory()) {
      const sub = countFiles(path);
      files += sub.files;
      bytes += sub.bytes;
    } else {
      files += 1;
      bytes += statSync(path).size;
    }
  }
  return { files, bytes };
}

// A short, human-readable report of every cap the hand-in breaks, so a
// refused dossier says what to fix instead of failing silently.
function reportRefusals() {
  const lines = [];
  const shots = join(repoRoot, 'screenshots');
  if (existsSync(shots)) {
    for (const name of readdirSync(shots)) {
      const size = statSync(join(shots, name)).size;
      if (size > caps.screenshots.max_bytes) {
        lines.push(`screenshots/${name} is ${size.toLocaleString('en-US')} bytes, over the ${caps.screenshots.max_bytes.toLocaleString('en-US')} byte cap`);
      }
    }
  }
  const game = countFiles(join(repoRoot, 'game'));
  if (game.files > caps.game_max_files) {
    lines.push(`game/ holds ${game.files} files, over the ${caps.game_max_files} file cap`);
  }
  if (game.bytes > caps.game_max_bytes) {
    lines.push(`game/ is ${game.bytes.toLocaleString('en-US')} bytes, over the ${caps.game_max_bytes.toLocaleString('en-US')} byte cap`);
  }
  return lines;
}

mkdirSync(outDir, { recursive: true });
copyTree(join(repoRoot, 'game'), join(outDir, 'game'));
if (existsSync(join(repoRoot, 'screenshots'))) {
  copyTree(join(repoRoot, 'screenshots'), join(outDir, 'screenshots'));
}

try {
  writeFileSync(join(outDir, 'dossier.json'), buildDossier(outDir, caps));
} catch (err) {
  if (!(err instanceof DossierError)) throw err;
  console.error('dossier refused:', err.message);
  for (const line of reportRefusals()) console.error('  -', line);
  process.exitCode = 1;
}
