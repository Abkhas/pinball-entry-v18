// The drain and the fairness rule: GEARS STAY MESHED ACROSS A DRAIN.
// A drained ball costs a ball and steps the multiplier down one — but the
// banks, the tour, the cogs and the pressure all survive the drain, so a
// good table is never wiped by one bad bounce.
import { buildBonus } from './bonus.js';
import { stepDownMultiplier } from './multiplier.js';

export function drainBall(s, ball) {
  const i = s.balls.indexOf(ball);
  if (i >= 0) s.balls.splice(i, 1);
  if (s.multiball) {
    s.multiballBalls -= 1;
    if (s.multiballBalls < 0) s.multiballBalls = 0;
    if (s.balls.length === 0) {
      // Last multiball ball drained: multiball ends, the ball is lost.
      s.multiball = false;
      s.multiballBalls = 0;
      return endBall(s);
    }
    return 'multiball-drain';
  }
  return endBall(s);
}

function endBall(s) {
  stepDownMultiplier(s, 'DRAIN');
  s.bonus = buildBonus(s);
  s.screen = 'bonus';
  s.bonusTimer = 2.2;
  return 'ball-end';
}

// After the bonus count, either serve the next ball or end the game.
export function nextAfterBonus(s) {
  s.ballsLeft -= 1;
  s.ballNumber += 1;
  s.bonus = null;
  if (s.ballsLeft <= 0) {
    s.screen = 'over';
    s.proof = null; // the live proof is built from the real bonus + score
    return 'over';
  }
  s.screen = 'play';
  return 'serve';
}
