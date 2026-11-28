// Entrypoint for "One Bird Left" (make.fun, turkey-run-game-01): stage the game/ tree and the
// screenshots into the grader's output directory, then write dossier.json with the kit's library.
// Node 22 runs this TypeScript directly; standard library only, no network, no build step.

import { cpSync, existsSync, mkdirSync, readdirSync, statSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier } from './vendor/makefun-game.ts';

const root = fileURLToPath(new URL('.', import.meta.url));
const outputDir = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

// Caps the sealed scorer enforces; mirrored here so a bad export fails loudly instead of silently.
const CAPS = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
};

function countTree(dir) {
  let files = 0;
  let bytes = 0;
  const stack = [dir];
  while (stack.length) {
    const current = stack.pop();
    for (const name of readdirSync(current)) {
      const path = join(current, name);
      const info = statSync(path);
      if (info.isDirectory()) stack.push(path);
      else {
        files += 1;
        bytes += info.size;
      }
    }
  }
  return { files, bytes };
}

mkdirSync(outputDir, { recursive: true });
cpSync(join(root, 'game'), join(outputDir, 'game'), { recursive: true });

const shotSource = join(root, 'screenshots');
mkdirSync(join(outputDir, 'screenshots'), { recursive: true });
if (existsSync(shotSource)) {
  cpSync(shotSource, join(outputDir, 'screenshots'), { recursive: true });
}

const dossier = buildDossier(outputDir, CAPS);
writeFileSync(join(outputDir, 'dossier.json'), dossier);

const game = countTree(join(outputDir, 'game'));
const shots = readdirSync(join(outputDir, 'screenshots')).sort();
console.log(`game/: ${game.files} files, ${(game.bytes / 1024).toFixed(1)} KiB`);
console.log(`screenshots/: ${shots.length} (${shots.join(', ')})`);
console.log(`dossier.json: ${Buffer.byteLength(dossier)} bytes`);

if (Buffer.byteLength(dossier) > 1536 * 1024) {
  console.error('dossier.json is over the 1.5 MiB cap');
  process.exit(1);
}
if (shots.length < 3 || shots.length > 4) {
  console.error('screenshots/ must hold 3 or 4 images');
  process.exit(1);
}
