// Almost Identical! — make.fun entry hand-in (Node 22+, standard library only).
//
// The game is the game/ folder beside this file: one self-contained
// game/index.html (canvas + WebAudio, procedural scenes, no network, no
// external assets) that a desktop browser loads offline. This program copies
// game/ and screenshots/ to the output directory and writes dossier.json
// there with the vendored make.fun library, which is what the judge reads.
//
//   node main.ts                          -> writes /output (grader)
//   MAKEFUN_OUTPUT_DIR=/tmp/out node main.ts   -> local check
//
// Play it locally with `node serve.ts`, then open http://localhost:8080.

import { cpSync, existsSync, mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier, DossierError, type DossierCaps } from './vendor/makefun-game.ts';

const here = fileURLToPath(new URL('.', import.meta.url));
const out = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

// Hand the game and its screenshots over exactly as they sit in the repo:
// screenshots/ holds the four JPEGs (1-cover.jpg is the cover), game/ the page.
mkdirSync(out, { recursive: true });
cpSync(join(here, 'game'), join(out, 'game'), { recursive: true });
mkdirSync(join(out, 'screenshots'), { recursive: true });
if (existsSync(join(here, 'screenshots'))) {
  cpSync(join(here, 'screenshots'), join(out, 'screenshots'), { recursive: true });
}

// The scorer's caps, same as the kit starter: text_max_bytes shapes the
// dossier text; the rest refuse anything the scorer would refuse (more than
// 4 screenshots or one over 256 KiB, an oversized game/ tree or path).
const caps: DossierCaps = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
};

// Build the dossier the judge reads. If a cap refuses the entry, say so
// plainly and exit non-zero so a local run surfaces it before submission.
try {
  const dossier = buildDossier(out, caps);
  writeFileSync(join(out, 'dossier.json'), dossier);
  console.log(`main.ts: wrote ${join(out, 'dossier.json')} (${Buffer.byteLength(dossier)} bytes)`);
} catch (err) {
  if (!(err instanceof DossierError)) throw err;
  console.error(`main.ts: no dossier.json written: ${err.message}`);
  process.exitCode = 1;
}
