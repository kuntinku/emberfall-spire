// EMBERFALL SPIRE hand-in program (Node 22, standard library only).
// The game itself is the static site under game/ (open game/index.html in a browser,
// or run `node serve.ts`). This program copies game/ and screenshots/ into the output
// folder and writes dossier.json there with the kit's vendored buildDossier, which is
// what the judge reads. In the grader the output folder is /output; locally set
// MAKEFUN_OUTPUT_DIR:  mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts

import { cpSync, existsSync, mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier } from './vendor/makefun-game.ts';

const repoRoot = fileURLToPath(new URL('.', import.meta.url));
const outputDir = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

mkdirSync(outputDir, { recursive: true });
cpSync(join(repoRoot, 'game'), join(outputDir, 'game'), { recursive: true });
mkdirSync(join(outputDir, 'screenshots'), { recursive: true });
if (existsSync(join(repoRoot, 'screenshots'))) {
  cpSync(join(repoRoot, 'screenshots'), join(outputDir, 'screenshots'), { recursive: true });
}

const caps = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
};

try {
  const dossier = buildDossier(outputDir, caps);
  writeFileSync(join(outputDir, 'dossier.json'), dossier);
  console.log(`EMBERFALL SPIRE: game, screenshots and dossier.json (${dossier.length} bytes) written to ${outputDir}`);
} catch (err) {
  console.error(`EMBERFALL SPIRE: buildDossier refused this entry: ${(err as Error).message}`);
  process.exitCode = 1;
}
