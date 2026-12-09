// Staged screenshots: ?shot=cover|play|burst|proof (with &seed=N) paints a
// deterministic scene twice and sets window.__shotReady. The staged states
// are honest slices of the real game — same table, same systems, same ball.
import { stagedProof } from './bonus.js';
import { createState } from './state.js';

export function stageShot(name, world, s, seed) {
  const staged = createState();
  staged.screen = 'play';
  staged.time = 12;
  staged.gearAngle = 0.6;
  if (name === 'cover') {
    staged.screen = 'title';
    staged.score = 0;
    staged.balls = [{ x: 418, y: 1180, vx: 0, vy: 0, rail: null, trail: [], _spinnerHit: false, served: true }];
    staged.banks.pinion = [true, false, false];
    staged.banks.spur = [true, true, false];
    staged.tour = [true, true, false, false, false];
    staged.cogs = 120;
    staged.cogsEarned = 120;
    staged.pressure = 55;
    staged.lanes = { G: true, E: true, A: false, R: false };
    staged.gearRides = 1;
    return { state: staged, screen: 'title' };
  }
  if (name === 'play') {
    staged.score = 320000;
    staged.cogs = 85;
    staged.cogsEarned = 260;
    staged.pressure = 72;
    staged.multiplier = 3;
    staged.balls = [{ x: 430, y: 700, vx: 320, vy: -540, rail: null, trail: [{ x: 400, y: 780 }, { x: 415, y: 740 }], _spinnerHit: false, served: true }];
    staged.banks.pinion = [true, true, true];
    staged.banks.spur = [true, false, false];
    staged.banks.worm = [true, true, false];
    staged.bankCompletions = { pinion: 1, spur: 0, worm: 0, bevel: 0 };
    staged.tour = [true, true, true, false, false];
    staged.lanes = { G: true, E: true, A: true, R: false };
    staged.gearRides = 2;
    staged.ventRides = 1;
    staged.springRides = 1;
    staged.spinnerSpins = 6;
    staged.message = 'FORGE LIT — MULTIPLIER STEPS UP ON EVERY AIMED HIT';
    staged.messageTimer = 10;
    return { state: staged, screen: 'play' };
  }
  if (name === 'burst') {
    staged.score = 540000;
    staged.cogs = 150;
    staged.cogsEarned = 420;
    staged.pressure = 30;
    staged.multiball = true;
    staged.multiballBalls = 2;
    staged.lockLit = true;
    staged.locks = 3;
    staged.balls = [
      { x: 380, y: 800, vx: 200, vy: -300, rail: null, trail: [], _spinnerHit: false, served: true },
      { x: 520, y: 620, vx: -240, vy: -420, rail: null, trail: [], _spinnerHit: false, served: true },
      { x: 450, y: 200, vx: 0, vy: 0, rail: { key: 'spring', t: 0.5, dur: 1.0, path: [{ x: 450, y: 200 }, { x: 450, y: 118 }], exit: { vx: -260, vy: 480 } }, trail: [], _spinnerHit: false, served: true },
    ];
    staged.banks.pinion = [true, true, true];
    staged.banks.spur = [true, true, false];
    staged.banks.worm = [true, false, false];
    staged.banks.bevel = [true, true, true];
    staged.bankCompletions = { pinion: 2, spur: 1, worm: 0, bevel: 1 };
    staged.tour = [true, true, true, true, false];
    staged.gearRides = 4;
    staged.ventRides = 3;
    staged.springRides = 2;
    staged.message = 'JACKPOT LIT — RIDE THE MAINSPRING RAIL';
    staged.messageTimer = 10;
    return { state: staged, screen: 'play' };
  }
  if (name === 'proof') {
    staged.screen = 'over';
    staged.score = 1050000;
    staged.proof = stagedProof();
    return { state: staged, screen: 'over' };
  }
  return { state: staged, screen: 'play' };
}
