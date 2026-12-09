// A simple playtest bot (?bot=1): it watches the ball and fires a flipper
// when the ball drops toward it, launches with a full plunger, and pulls the
// valve when it can afford it. It exists to prove the table plays end to end
// with no errors — it is not part of the game a human plays.
import { launchBall } from './plunger.js';

export function createBot() {
  return { leftUntil: 0, rightUntil: 0, valveAt: 0 };
}

export function stepBot(bot, s, dt, setFlipper, time) {
  // Launch when a ball rests on the plunger.
  const resting = s.balls.find((b) => !b.served);
  if (resting) {
    s.plunger.charging = true;
    s.plunger.charge = Math.min(1, s.plunger.charge + dt * 1.4);
    if (s.plunger.charge >= 0.95) launchBall(s);
    return;
  }
  const ball = s.balls.find((b) => b.served && !b.rail);
  if (!ball) return;
  // Fire a flipper when the ball is falling toward it or rolling along the
  // apron into it — the flipper zone starts at y 1050 and runs to the drain.
  if (ball.y > 1050 && ball.vy > -100) {
    if (ball.x < 450 && time > bot.leftUntil) {
      setFlipper('left', true);
      bot.leftUntil = time + 0.25;
      setTimeout(() => setFlipper('left', false), 120);
    } else if (ball.x >= 450 && time > bot.rightUntil) {
      setFlipper('right', true);
      bot.rightUntil = time + 0.25;
      setTimeout(() => setFlipper('right', false), 120);
    }
  }
  // Pull the valve when rich and the pressure is low.
  if (s.cogs >= 50 && s.pressure < 60 && time > bot.valveAt) {
    bot.valveAt = time + 5;
    return 'valve';
  }
  return null;
}
