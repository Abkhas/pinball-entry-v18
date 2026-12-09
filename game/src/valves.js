// The PRESSURE VALVES on the boiler drum: three labelled standup targets in
// the mid-table. Each pays points and steam; lighting all three pays the
// valve bonus and vents a burst of pressure. They fill the mid-table with
// real targets, so no quadrant sits empty.
import { PTS, STEAM_VALVE, STEAM_VALVE_COMPLETE } from './config.js';

export const VALVES = [
  { x: 330, y: 785 },
  { x: 450, y: 785 },
  { x: 570, y: 785 },
];
export const VALVE_R = 16;

export function stepValves(s, balls, onValve) {
  for (let i = 0; i < 3; i++) {
    if (s.valves[i]) continue;
    const v = VALVES[i];
    for (const ball of balls) {
      if (ball.rail) continue;
      const d = Math.hypot(ball.x - v.x, ball.y - v.y);
      if (d < VALVE_R + 11) {
        s.valves[i] = true;
        // Push the ball off the valve face.
        ball.vy = -Math.abs(ball.vy) - 160;
        onValve(PTS.valve, STEAM_VALVE, ball);
        if (s.valves.every(Boolean)) {
          s.valves = [false, false, false];
          onValve(PTS.valveComplete, STEAM_VALVE_COMPLETE, ball, true);
        }
        break;
      }
    }
  }
}
