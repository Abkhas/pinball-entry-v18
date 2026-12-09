// The spinner at the left orbit mouth. Every pass through spins it, pays
// points and builds steam; it is the cheapest way to feed the pressure gauge.
import { PTS, STEAM_SPINNER } from './config.js';

export const SPINNER = { x: 95, y: 300, top: 265, bottom: 335, angle: 0, spin: 0 };

export function stepSpinner(spinner, balls, dt, onSpin) {
  spinner.spin = Math.max(0, spinner.spin - dt * 2);
  spinner.angle += spinner.spin * dt * 6;
  for (const ball of balls) {
    if (ball.rail) continue;
    // Crossing the spinner gate: inside the slot, moving sideways, not yet counted.
    if (
      Math.abs(ball.x - spinner.x) < 14 &&
      ball.y > spinner.top &&
      ball.y < spinner.bottom &&
      Math.abs(ball.vx) > 120 &&
      !ball._spinnerHit
    ) {
      ball._spinnerHit = true;
      spinner.spin = 1;
      onSpin(PTS.spinner, STEAM_SPINNER, ball);
    }
    if (Math.abs(ball.x - spinner.x) > 30) ball._spinnerHit = false;
  }
}
