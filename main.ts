// DealVerdict — black-friday-deal-finder-01 entry program (Node 22, stdlib only).
//
// What it does: copies the static site in app/ and the screenshots in
// screenshots/ from beside this file into the output directory, then writes
// /output/dossier.json with buildDossier from vendor/makefun-frontend.ts.
// Outside the grader, MAKEFUN_OUTPUT_DIR stands in for /output:
//   mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
//
// The site itself is plain static files under app/ (index.html, CSS, ES
// modules, and its own deal data) with no build step and no network request
// at runtime; each deal links out to its store with a plain anchor.

import { cpSync, existsSync, mkdirSync, statSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier } from './vendor/makefun-frontend.ts';

const repoRoot = fileURLToPath(new URL('.', import.meta.url));
const outDir = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

function fail(message) {
  console.error('main.ts: ' + message);
  process.exit(1);
}

const appDir = join(repoRoot, 'app');
const shotsDir = join(repoRoot, 'screenshots');

if (!existsSync(appDir) || !statSync(appDir).isDirectory()) fail('app/ is missing from the repository.');
if (!existsSync(join(appDir, 'index.html'))) fail('app/index.html is missing.');
if (!existsSync(shotsDir) || !statSync(shotsDir).isDirectory()) fail('screenshots/ is missing from the repository.');

mkdirSync(outDir, { recursive: true });
cpSync(appDir, join(outDir, 'app'), { recursive: true });
cpSync(shotsDir, join(outDir, 'screenshots'), { recursive: true });

// Same caps as the scorer's reference: text capped at 160 KiB, at most 4
// screenshots of at most 256 KiB each, app/ at most 993 files and 16 MiB.
const dossier = buildDossier(outDir, {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  app_max_files: 993,
  app_max_bytes: 16777216,
});
writeFileSync(join(outDir, 'dossier.json'), dossier);
console.log('main.ts: wrote ' + join(outDir, 'dossier.json'));
