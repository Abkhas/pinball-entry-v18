// Three pop bumpers ringing the great gear. A hit kicks the ball away hard,
// flashes the cap and pays points; each has a cooldown so a resting ball
// cannot retrigger it every frame.
import { BUMPER_KICK, PTS } from './config.js';
import { collideCircle } from './physics.js';

export const BUMPERS = [
  { x: 340, y: 400, r: 30, cool: 0, flash: 0 },
  { x: 560, y: 400, r: 30, cool: 0, flash: 0 },
  { x: 450, y: 500, r: 30, cool: 0, flash: 0 },
];

export function stepBumpers(bumpers, balls, dt, onHit) {
  for (const b of bumpers) {
    b.cool = Math.max(0, b.cool - dt);
    b.flash = Math.max(0, b.flash - dt);
    if (b.cool > 0) continue;
    for (const ball of balls) {
      if (ball.rail) continue;
      if (collideCircle(ball, b.x, b.y, b.r, BUMPER_KICK, 0.6)) {
        b.cool = 0.12;
        b.flash = 0.25;
        onHit(PTS.bumper, 'bumper', ball);
      }
    }
  }
}
