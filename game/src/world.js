// The world step: one frame of play. Flippers advance, balls integrate against
// the walls and the hardware, sensors fire the systems, and the drain ends the
// ball. Every system is called exactly once per frame, in this order.
import { PTS } from './config.js';
import { BUMPERS, stepBumpers } from './bumpers.js';
import { stepBanks } from './banks.js';
import { drainBall, nextAfterBonus } from './drain.js';
import { stepFlippers, collideFlipper } from './flippers.js';
import { addPressure } from './steam.js';
import { checkSkillShot } from './skillshot.js';
import { checkTour, lightNextWorkshop } from './tour.js';
import { stepWhiff } from './multiplier.js';
import { lockHit, jackpotHit } from './multiball.js';
import { stepWizard, tryStartWizard, wizardRidePoints, wizardJackpot } from './wizard.js';
import { stepLanes } from './lanes.js';
import { rideReward, stepRail, tryRampEntry } from './ramps.js';
import { awardCogs, awardPoints } from './scoring.js';
import { SPINNER, stepSpinner } from './spinner.js';
import { makeSlings, stepSlings } from './slings.js';
import { stepTilt } from './tilt.js';
import { stepPlunger, serveBall } from './plunger.js';
import { stepValves } from './valves.js';
import { buildWalls, isDrained as drainedCheck } from './walls.js';
import { collideWall, stepBall } from './physics.js';
import { burst, steamJet, stepParticles } from './particles.js';
import { sfx } from './audio.js';

export function createWorld() {
  return {
    walls: buildWalls(),
    bumpers: BUMPERS.map((b) => ({ ...b })),
    slings: makeSlings(),
    spinner: { ...SPINNER },
    parts: [],
  };
}

export function stepWorld(world, s, dt, input) {
  s.time += dt;
  s.gearAngle += dt * (0.02 + s.cogsEarned * 0.00002);
  if (s.messageTimer > 0) s.messageTimer -= dt;
  if (s.flash > 0) s.flash -= dt;
  for (const e of s.events) e.t -= dt;
  s.events = s.events.filter((e) => e.t > 0);
  stepParticles(world.parts, dt);

  if (s.screen === 'title') {
    if (Math.random() < dt * 0.5) steamJet(world.parts, 200 + Math.random() * 500, 240);
    return;
  }
  if (s.screen === 'bonus') {
    s.bonusTimer -= dt;
    if (s.bonusTimer <= 0) {
      const next = nextAfterBonus(s);
      if (next === 'serve') serveBall(s);
    }
    return;
  }
  if (s.screen !== 'play') return;

  stepTilt(s, dt);
  stepWizard(s, dt);
  stepPlunger(s, dt);
  const flip = stepFlippers(s, dt);

  // Scoring hook: award points at the ball and leave a floating popup.
  const scoreAt = (pts, kind, ball) => {
    if (!pts) return;
    awardPoints(s, pts, kind, ball ? ball.x : 450, ball ? ball.y : 600);
  };

  // Balls: rails first, then physics, then sensors.
  for (const ball of [...s.balls]) {
    if (ball.rail) {
      const done = stepRail(ball, dt);
      if (done) finishRide(world, s, ball);
      continue;
    }
    if (!ball.served) continue; // resting on the plunger
    stepBall(ball, dt, (b) => {
      for (const w of world.walls) collideWall(b, w);
      for (const sl of world.slings) for (const sw of sl.walls) collideWall(b, sw);
      for (const side of ['left', 'right']) {
        if (collideFlipper(b, side, flip[side].angle, flip[side].omega)) {
          // A hard upward flipper strike is an aimed shot: FORGE rule steps
          // the multiplier up, at most once per ball per 0.3 s.
          if (s.tour[1] && b.vy < -500 && (b._strikeAt ?? -1) < s.time - 0.3) {
            b._strikeAt = s.time;
            if (s.multiplier < 5) s.multiplier += 1;
          }
        }
      }
    });
    if (ball.trail) {
      ball.trail.push({ x: ball.x, y: ball.y });
      if (ball.trail.length > 7) ball.trail.shift();
    }
    // Sensors.
    tryRampEntry(ball, s);
    checkSkillShot(s, ball);
    // A served ball that falls back and comes to rest in the lane is
    // re-served: the player may plunge again instead of watching it drain.
    if (ball.served && ball.x > 826 && ball.y > 1300 && Math.hypot(ball.vx, ball.vy) < 60) {
      ball.served = false;
      ball.vx = 0;
      ball.vy = 0;
      ball.x = 854;
      ball.y = 1316;
    }
    if (drainedCheck(ball)) {
      sfx.drain();
      burst(world.parts, ball.x, 1350, 10, '#e86a1e');
      drainBall(s, ball);
      if (s.screen !== 'play') return;
    }
  }

  stepBumpers(world.bumpers, s.balls, dt, (pts, kind, ball) => {
    scoreAt(pts, kind, ball);
    if (s.tour[3]) scoreAt(pts, 'bumper x2', ball); // CALIBRATION: bumpers pay double
    sfx.bumper();
    burst(world.parts, ball.x, ball.y, 6, '#ffc23d');
  });
  stepValves(s, s.balls, (pts, steam, ball, complete) => {
    scoreAt(pts, complete ? 'valves complete' : 'valve', ball);
    addPressure(s, steam);
    if (complete) {
      s.message = 'VALVES OPEN — PRESSURE +20, BONUS 25,000';
      s.messageTimer = 2.5;
    }
    sfx.bank();
  });
  stepSlings(world.slings, s.balls, dt, (pts, kind, ball) => {
    scoreAt(pts, kind, ball);
    sfx.flipper();
  });
  stepSpinner(world.spinner, s.balls, dt, (pts, steam, ball) => {
    scoreAt(pts, 'spinner', ball);
    s.spinnerSpins += 1;
    addPressure(s, steam);
    sfx.bank();
  });
  stepLanes(s, s.balls, (pts, key, ball) => {
    if (key === 'GEAR-complete') {
      s.message = 'G-E-A-R COMPLETE — BONUS 10,000, MULTIPLIER UP';
      s.messageTimer = 2.5;
      scoreAt(10000, 'lanes', ball);
      if (s.multiplier < 5) s.multiplier += 1;
    } else {
      scoreAt(pts, 'lane', ball);
    }
  });
  const hits = stepBanks(s, s.balls, (payout, pts, ball) => {
    const cogs = awardCogs(s, payout, pts);
    s.events.push({ kind: 'cogs', points: cogs, why: 'cogs', x: ball.x, y: ball.y - 24, t: 0.8 });
    checkTour(s);
    sfx.bank();
  });
  for (const hit of hits) {
    if (hit.kind === 'bankComplete') {
      s.message = `${hit.bank.toUpperCase()} BANK COMPLETE — PAYOUTS UP`;
      s.messageTimer = 2.5;
      awardPoints(s, PTS.bankComplete, 'bank complete', 450, 700);
      checkTour(s);
    } else if (hit.kind === 'lock') {
      if (s.wizard.active) {
        const jp = wizardJackpot();
        awardPoints(s, jp, 'wizard jackpot', 450, 660);
        s.message = 'WIZARD JACKPOT 500,000';
        s.messageTimer = 3;
        sfx.jackpot();
      } else {
        const res = lockHit(s);
        awardPoints(s, PTS.lock, 'lock', 450, 660);
        sfx.lock();
        if (res === 'multiball') {
          // Two extra balls drop in from the top.
          for (const vx of [-180, 180]) {
            s.balls.push({ x: 450, y: 180, vx, vy: 120, rail: null, trail: [], _spinnerHit: false, served: true });
          }
          sfx.jackpot();
        }
      }
    }
  }
  stepWhiff(s, dt, false);
  // Steam vents on its own at the table's pace.
  if (Math.random() < dt * 0.2) steamJet(world.parts, 150 + Math.random() * 600, 200);
}

function finishRide(world, s, ball) {
  const railKey = ball._rideKey;
  if (!railKey) return;
  if (s.wizard.active) {
    awardPoints(s, wizardRidePoints(), 'wizard ride', ball.x, ball.y);
    s.message = 'GRAND COMPLICATION — RIDE 100,000';
    s.messageTimer = 2;
    sfx.jackpot();
    return;
  }
  const reward = rideReward(railKey, s);
  addPressure(s, reward.steam);
  if (railKey === 'spring') {
    if (s.multiball) {
      const jp = jackpotHit(s);
      awardPoints(s, jp, 'jackpot', ball.x, ball.y);
      s.message = 'JACKPOT 250,000';
      s.messageTimer = 3;
      sfx.jackpot();
      return;
    }
    awardPoints(s, reward.points, 'spring ride', ball.x, ball.y);
    lightNextWorkshop(s);
    tryStartWizard(s);
  } else {
    awardPoints(s, reward.points, `${railKey} ride`, ball.x, ball.y);
    if (reward.bonus) {
      s.message = 'GEAR BONUS 25,000 — THIRD RIDE';
      s.messageTimer = 2.5;
    }
  }
  sfx.ramp();
  burst(world.parts, ball.x, ball.y, 8, '#ffc23d');
}
