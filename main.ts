// GEARWORKS entrypoint (Node 22, standard library only): the game is this
// directory's game/ folder — plain static files a desktop browser loads
// offline (game/index.html and its ES modules, no library and no network
// request) — and this program hands it in. It validates the GEARWORKS tree
// first (every module the conductor loads, the four staged screenshots, the
// vendored library), copies game/ and screenshots/ beside this file to
// /output, and writes /output/dossier.json, the summary the judge reads,
// with the vendored make.fun library.
//
// Serve it locally with `node serve.ts`, then open http://localhost:8080.
// Outside the grader's container, MAKEFUN_OUTPUT_DIR stands in for /output:
//   mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts

import { cpSync, existsSync, mkdirSync, readdirSync, statSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier } from './vendor/makefun-game.ts';
import { DOSSIER_MAX_BYTES, DOSSIER_MAX_IMAGES, DossierError, GAME_PATH_MAX_BYTES, INDEX_HTML_MAX_BYTES, type DossierCaps } from './vendor/makefun-game.ts';

// Every module game/src/main.js loads. If one is missing the page would fail
// to boot, so the entrypoint refuses to hand in a broken tree.
const GEARWORKS_MODULES = [
  'announce.js', 'audio.js', 'banks.js', 'bonus.js', 'bumpers.js', 'config.js',
  'drain.js', 'draw.js', 'economy.js', 'flippers.js', 'foundry.js', 'gear.js',
  'input.js', 'lamps.js', 'lanes.js', 'main.js', 'multiball.js', 'multiplier.js',
  'palette.js', 'particles.js', 'physics.js', 'plunger.js', 'ramps.js', 'random.js',
  'render-ball.js', 'render-flippers.js', 'render-hud.js', 'render-proof.js',
  'render-ramps.js', 'render-table.js', 'save.js', 'scoring.js', 'shots.js',
  'sim.js', 'skillshot.js', 'slings.js', 'spinner.js', 'state.js', 'steam.js',
  'text.js', 'tilt.js', 'tour.js', 'valves.js', 'walls.js', 'wizard.js', 'world.js',
];
const EXPECTED_SHOTS = ['1-cover.jpg', '2-play.jpg', '3-burst.jpg', '4-proof.jpg'];

const here = fileURLToPath(new URL('.', import.meta.url));
const out = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';
const gameDir = join(here, 'game');
const shotsDir = join(here, 'screenshots');

// ---- GEARWORKS tree validation: refuse a broken hand-in before copying ----

const problems: string[] = [];
const n = (v: number): string => v.toLocaleString('en-US');

function checkModule(name: string): void {
  const path = join(gameDir, 'src', name);
  if (!existsSync(path)) problems.push(`game/src/${name} is missing (the conductor loads it)`);
  else if (statSync(path).size === 0) problems.push(`game/src/${name} is empty`);
}

for (const mod of GEARWORKS_MODULES) checkModule(mod);
if (!existsSync(join(gameDir, 'index.html'))) problems.push('game/index.html is missing (the page a browser opens)');
else if (statSync(join(gameDir, 'index.html')).size > INDEX_HTML_MAX_BYTES) {
  problems.push(`game/index.html is ${n(statSync(join(gameDir, 'index.html')).size)} bytes (max ${n(INDEX_HTML_MAX_BYTES)})`);
}
if (!existsSync(join(here, 'vendor', 'makefun-game.ts'))) problems.push('vendor/makefun-game.ts is missing (copied from the kit unchanged)');

// The four staged screenshots: cover, play, multiball, proof. The first by
// name is the cover the judge sees first.
if (!existsSync(shotsDir)) {
  problems.push('screenshots/ is missing (it holds the four staged renders)');
} else {
  const shots = readdirSync(shotsDir).filter((f) => !f.startsWith('.')).sort();
  for (const expected of EXPECTED_SHOTS) {
    if (!shots.includes(expected)) problems.push(`screenshots/${expected} is missing (the staged ${expected.slice(2, -4)} shot)`);
  }
  for (const shot of shots) {
    const size = statSync(join(shotsDir, shot)).size;
    if (size > DOSSIER_MAX_BYTES) problems.push(`screenshots/${shot} is ${n(size)} bytes (max ${n(DOSSIER_MAX_BYTES)})`);
    if (!/\.(png|jpe?g)$/i.test(shot)) problems.push(`screenshots/${shot} is not a PNG or JPEG`);
  }
  if (shots.length > DOSSIER_MAX_IMAGES) problems.push(`screenshots/ has ${shots.length} files (max ${DOSSIER_MAX_IMAGES})`);
}

if (problems.length > 0) {
  console.error(`main.ts: GEARWORKS tree is not ready to hand in (${problems.length} problem${problems.length === 1 ? '' : 's'}):`);
  for (const p of problems) console.error(`  ${p}`);
  process.exitCode = 1;
} else {
  // ---- hand-in: copy the tree, then build the dossier the judge reads ----
  mkdirSync(out, { recursive: true });
  cpSync(gameDir, join(out, 'game'), { recursive: true });
  mkdirSync(join(out, 'screenshots'), { recursive: true });
  cpSync(shotsDir, join(out, 'screenshots'), { recursive: true });

  const gameFiles = GEARWORKS_MODULES.length + 1; // modules + index.html
  const gameBytes = GEARWORKS_MODULES.reduce((sum, m) => sum + statSync(join(gameDir, 'src', m)).size, 0)
    + statSync(join(gameDir, 'index.html')).size;
  const shotBytes = EXPECTED_SHOTS.reduce((sum, s) => sum + statSync(join(shotsDir, s)).size, 0);
  console.log(
    `GEARWORKS: ${gameFiles} game files (${n(gameBytes)} bytes) + ${EXPECTED_SHOTS.length} screenshots (${n(shotBytes)} bytes) -> ${out}`,
  );

  // The scorer's own caps (reference/gate.json): only text_max_bytes shapes the
  // bytes; the others refuse an entry the scorer would refuse.
  const caps: DossierCaps = {
    text_max_bytes: 163840,
    screenshots: { max: 4, max_bytes: 262144 },
    game_max_files: 993,
    game_max_bytes: 50331648,
    game_path_max_bytes: 1000,
  };
  try {
    writeFileSync(join(out, 'dossier.json'), buildDossier(out, caps));
    const dossierBytes = statSync(join(out, 'dossier.json')).size;
    console.log(`GEARWORKS: dossier.json written (${n(dossierBytes)} bytes)`);
  } catch (err) {
    if (!(err instanceof DossierError)) throw err;
    console.error(`main.ts: no dossier.json written: ${err.message}`);
    console.error(`  game/ holds ${gameFiles} files (${n(gameBytes)} bytes); screenshots/ holds ${EXPECTED_SHOTS.length} shots (${n(shotBytes)} bytes)`);
    process.exitCode = 1;
  }
}
