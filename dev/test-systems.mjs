// GEARWORKS systems test (Node, no browser): drive the real world step and
// assert each system fires — bank pays cogs, ramp ride completes, valve
// lights, lock counts, drain ends the ball. Exits 1 on any failure.
import { createState } from '../game/src/state.js';
import { createWorld, stepWorld } from '../game/src/world.js';

let failures = 0;
function check(name, cond) {
  console.log(`${cond ? 'PASS' : 'FAIL'} ${name}`);
  if (!cond) failures += 1;
}

function fresh() {
  const s = createState();
  const w = createWorld();
  s.screen = 'play';
  return { s, w };
}
function step(s, w, n = 5) {
  for (let i = 0; i < n; i++) stepWorld(w, s, 1 / 60, null);
}
function ballAt(s, x, y, vx = 0, vy = 0) {
  const b = { x, y, vx, vy, rail: null, trail: [], _spinnerHit: false, served: true };
  s.balls.push(b);
  return b;
}

// 1. Bank target pays cogs and points.
{
  const { s, w } = fresh();
  ballAt(s, 95, 600, 300, 0);
  step(s, w, 10);
  check('bank hit pays cogs', s.cogs > 0);
  check('bank target lit', s.banks.pinion[0] === true);
  check('bank hit scores', s.score > 0);
}

// 2. GEAR TRAIN ramp ride: entry with speed starts the ride, it completes.
{
  const { s, w } = fresh();
  const b = ballAt(s, 130, 330, -600, 0);
  step(s, w, 3);
  check('gear ramp captures the ball', b.rail !== null && b.rail.key === 'gear');
  step(s, w, 90);
  check('gear ride completes', s.gearRides === 1);
  check('gear ride builds steam', s.pressure > 0);
}

// 3. STEAM VENT ramp ride completes.
{
  const { s, w } = fresh();
  const b = ballAt(s, 770, 330, 600, 0);
  step(s, w, 3);
  check('vent ramp captures the ball', b.rail !== null && b.rail.key === 'vent');
  step(s, w, 90);
  check('vent ride completes', s.ventRides === 1);
}

// 4. MAINSPRING rail ride lights a workshop.
{
  const { s, w } = fresh();
  const b = ballAt(s, 450, 150, 0, -400);
  step(s, w, 3);
  check('spring rail captures the ball', b.rail !== null && b.rail.key === 'spring');
  step(s, w, 90);
  check('spring ride completes', s.springRides === 1);
  check('spring ride lights a workshop', s.tour[0] === true);
}

// 5. Pressure valve lights and pays.
{
  const { s, w } = fresh();
  ballAt(s, 330, 785, 0, 200);
  step(s, w, 10);
  check('valve lights', s.valves[0] === true);
  check('valve builds steam', s.pressure > 0);
}

// 6. Drain ends the ball and keeps the banks (fairness rule).
{
  const { s, w } = fresh();
  s.banks.pinion = [true, false, false];
  s.cogs = 40;
  s.cogsEarned = 40;
  ballAt(s, 450, 1350, 0, 100);
  step(s, w, 10);
  check('drain ends the ball', s.screen === 'bonus');
  check('banks survive the drain', s.banks.pinion[0] === true);
  check('cogs survive the drain', s.cogs === 40);
}

// 7. Bumper kicks and scores.
{
  const { s, w } = fresh();
  ballAt(s, 340, 460, 0, -300);
  step(s, w, 10);
  check('bumper scores', s.score > 0);
}

// 8. Spinner builds steam.
{
  const { s, w } = fresh();
  ballAt(s, 60, 300, 400, 0);
  step(s, w, 10);
  check('spinner spins', s.spinnerSpins === 1);
  check('spinner builds steam', s.pressure > 0);
}

// 9. Whiff-stepping multiplier steps down on a drain.
{
  const { s, w } = fresh();
  s.multiplier = 3;
  ballAt(s, 450, 1350, 0, 100);
  step(s, w, 10);
  check('drain steps the multiplier down', s.multiplier === 2);
}

console.log(failures === 0 ? 'ALL SYSTEMS PASS' : `${failures} FAILURES`);
process.exit(failures === 0 ? 0 : 1);
