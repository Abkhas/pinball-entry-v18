// The table outline: dome, side walls, plunger lane, outlane dividers, apron.
// The dome is an ellipse spanning the full width so the plunger lane is part of
// the orbit; no wall crosses the plunger lane; the apron funnels a missed ball
// to the drain gap between the flippers.
import { makeWall } from './physics.js';

export function buildWalls() {
  const walls = [];
  const add = (x1, y1, x2, y2, nx, ny, opts) => walls.push(makeWall(x1, y1, x2, y2, nx, ny, opts));

  // Dome: ellipse centre (450,235), rx 430, ry 195, from the left wall over the
  // top to the right wall. Normals point at the centre (inward).
  const cx = 450;
  const cy = 235;
  const rx = 430;
  const ry = 195;
  const N = 16;
  let prev = null;
  for (let i = 0; i <= N; i++) {
    const a = Math.PI - (i / N) * Math.PI; // 180deg -> 0deg
    const x = cx + rx * Math.cos(a);
    const y = cy - ry * Math.sin(a);
    if (prev) {
      const mx = (prev.x + x) / 2;
      const my = (prev.y + y) / 2;
      let nx = cx - mx;
      let ny = cy - my;
      const l = Math.hypot(nx, ny) || 1;
      add(prev.x, prev.y, x, y, nx / l, ny / l);
    }
    prev = { x, y };
  }

  // Side walls.
  add(20, 235, 20, 1150, 1, 0);
  add(880, 235, 880, 1345, -1, 0);
  // Plunger lane wall: blocks the table side only (one-way) so the lane stays
  // a clean channel up to the orbit and down to the plunger floor. It runs
  // the full height to the floor, so a ball that comes back down the lane
  // settles on the plunger for a re-launch instead of slipping into a pocket.
  add(826, 250, 826, 1345, -1, 0, { oneWay: true });
  // Plunger floor.
  add(820, 1345, 886, 1345, 0, -1);
  // Apron: funnels a missed ball to the drain gap. The right apron starts
  // where the plunger-lane wall ends (826,1160) — it must never cross the
  // lane, or a launched ball hits its underside and falls back down.
  add(20, 1150, 300, 1395, 0.6, -0.8);
  add(826, 1160, 600, 1395, -0.72, -0.69);
  // Outlane / inlane dividers, with caps on top.
  add(110, 1050, 110, 1200, 1, 0);
  add(100, 1050, 120, 1050, 0, -1);
  add(790, 1050, 790, 1200, -1, 0);
  add(780, 1050, 800, 1050, 0, -1);
  return walls;
}

// True when a ball has drained: through the flipper gap, or past the apron.
export function isDrained(ball) {
  if (ball.y > 1362 && ball.x > 290 && ball.x < 610) return true;
  if (ball.y > 1395) return true;
  return false;
}
