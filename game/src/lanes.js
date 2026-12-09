// The G-E-A-R rollover lanes across the mid-table. Light all four and the
// table pays a bonus and steps the multiplier up; then the lanes reset.
import { PTS } from './config.js';

export const LANES = [
  { key: 'G', x: 300, y: 960 },
  { key: 'E', x: 400, y: 960 },
  { key: 'A', x: 500, y: 960 },
  { key: 'R', x: 600, y: 960 },
];
export const LANE_R = 16;

export function stepLanes(s, balls, onLane) {
  for (const lane of LANES) {
    if (s.lanes[lane.key]) continue;
    for (const ball of balls) {
      if (ball.rail) continue;
      const d = Math.hypot(ball.x - lane.x, ball.y - lane.y);
      if (d < LANE_R + 11) {
        s.lanes[lane.key] = true;
        onLane(PTS.lane, lane.key, ball);
        if (LANES.every((l) => s.lanes[l.key])) {
          s.lanes = { G: false, E: false, A: false, R: false };
          onLane(0, 'GEAR-complete', ball);
        }
        break;
      }
    }
  }
}
