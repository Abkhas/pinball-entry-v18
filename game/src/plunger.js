// The plunger: hold to charge, release to launch. Power runs 0..1; a full
// launch clears the orbit, a soft one drops the ball short of the top.
import { LANE_WALL_X, PLUNGER_BOTTOM, PLUNGER_TOP, PLUNGER_X } from './config.js';

export function serveBall(s) {
  const ball = {
    x: PLUNGER_X,
    y: PLUNGER_BOTTOM - 14,
    vx: 0,
    vy: 0,
    rail: null,
    trail: [],
    _spinnerHit: false,
    served: false,
  };
  s.balls.push(ball);
  s.plunger.charging = false;
  s.plunger.held = false;
  return ball;
}

export function stepPlunger(s, dt) {
  const p = s.plunger;
  if (p.charging) {
    p.charge = Math.min(1, p.charge + dt * 1.4);
    // The plunger compresses as it charges; the ball sits on it.
    const ball = s.balls.find((b) => !b.served);
    if (ball) ball.y = PLUNGER_BOTTOM - 14 - p.charge * 26;
  }
}

export function launchBall(s) {
  const ball = s.balls.find((b) => !b.served);
  if (!ball) return false;
  const power = 0.45 + s.plunger.charge * 0.55;
  ball.vy = -2150 * power;
  ball.vx = 0; // straight up the lane — any sideways drift walks the ball
  // into the lane wall and kills the launch.
  ball.served = true;
  s.plunger.charging = false;
  s.plunger.charge = 0;
  return true;
}

// While the ball is unserved it rests in the lane, held by the plunger.
export function laneBall(s) {
  return s.balls.find((b) => !b.served);
}

export function plungerLaneBounds() {
  return { x: PLUNGER_X, top: PLUNGER_TOP, bottom: PLUNGER_BOTTOM, wall: LANE_WALL_X };
}
