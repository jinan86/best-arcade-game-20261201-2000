// NOVA HARVEST — the hand-in program (Node 22, standard library only).
// It copies this repository's game/ and screenshots/ into /output and
// writes /output/dossier.json with the vendored make.fun library, so
// the sealed scorer can check the entry. Outside the grader's
// container, MAKEFUN_OUTPUT_DIR stands in for /output:
//   mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
//
// The run is deterministic: the same repository always writes the
// same bytes, which is what the grader requires of its two runs.

import { cpSync, existsSync, mkdirSync, readdirSync, statSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier, DossierError } from './vendor/makefun-game.ts';
import type { DossierCaps } from './vendor/makefun-game.ts';

const repoRoot = fileURLToPath(new URL('.', import.meta.url));
const outputDir = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

// The scorer's caps for a game entry: the dossier text budget, the
// screenshot count and size, and the game tree's file count, bytes
// and path length. buildDossier enforces them; a breach refuses.
const caps: DossierCaps = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
};

function fail(message: string): never {
  console.error(`main.ts: ${message}`);
  process.exit(1);
}

function checkShots(dir: string): void {
  const shots = join(dir, 'screenshots');
  if (!existsSync(shots) || !statSync(shots).isDirectory()) {
    fail('screenshots/ is missing: the entry needs 3 or 4 screenshots');
  }
  const names = readdirSync(shots).filter((n) => !n.startsWith('.')).sort();
  if (names.length < 3 || names.length > 4) {
    fail(`screenshots/ holds ${names.length} images, need 3 or 4`);
  }
  for (const name of names) {
    const size = statSync(join(shots, name)).size;
    if (size > 262144) fail(`screenshots/${name} is ${size} bytes (max 262144)`);
  }
}

function countTree(dir: string): { files: number; bytes: number } {
  let files = 0;
  let bytes = 0;
  const stack = [dir];
  while (stack.length > 0) {
    const current = stack.pop()!;
    for (const name of readdirSync(current)) {
      const path = join(current, name);
      const st = statSync(path);
      if (st.isDirectory()) stack.push(path);
      else if (st.isFile()) {
        files += 1;
        bytes += st.size;
      }
    }
  }
  return { files, bytes };
}

function main(): void {
  const gameDir = join(repoRoot, 'game');
  if (!existsSync(gameDir) || !statSync(gameDir).isDirectory()) {
    fail('game/ is missing: the playable game lives there');
  }
  const index = join(gameDir, 'index.html');
  if (!existsSync(index) || !statSync(index).isFile()) {
    fail('game/index.html is missing: the page a browser opens');
  }
  if (statSync(index).size > 1048576) {
    fail(`game/index.html is over 1 MiB`);
  }
  checkShots(repoRoot);

  mkdirSync(outputDir, { recursive: true });
  cpSync(gameDir, join(outputDir, 'game'), { recursive: true });
  mkdirSync(join(outputDir, 'screenshots'), { recursive: true });
  cpSync(join(repoRoot, 'screenshots'), join(outputDir, 'screenshots'), { recursive: true });
  const tree = countTree(join(outputDir, 'game'));

  try {
    writeFileSync(join(outputDir, 'dossier.json'), buildDossier(outputDir, caps));
  } catch (err) {
    if (err instanceof DossierError) {
      fail(`no dossier.json written: buildDossier refuses this entry: ${err.message}`);
    }
    throw err;
  }
  console.log(`main.ts: wrote ${outputDir}/dossier.json (game/: ${tree.files} files, ${tree.bytes} bytes)`);
}

main();
