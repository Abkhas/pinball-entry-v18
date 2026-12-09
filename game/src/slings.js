// Slingshots: unmistakable pinball hardware — rounded triangular slings with
// posts, never flat wedges. The front face kicks the ball back down the table.
import { BALL_R, PTS, SLING_KICK } from './config.js';
import { collideWall, makeWall } from './physics.js';

function triangle(cx, cy, mirror) {
  // Points: top-outer, top-inner, bottom-inner. Mirror flips left/right.
  const m = mirror ? -1 : 1;
  const a = { x: cx - 55 * m, y: cy - 45 };
  const b = { x: cx + 45 * m, y: cy - 55 };
  const c = { x: cx + 25 * m, y: cy + 70 };
  return [a, b, c];
}

export function makeSlings() {
  const defs = [
    { tri: triangle(265, 1120, false), cool: 0, flash: 0 },
    { tri: triangle(635, 1120, true), cool: 0, flash: 0 },
  ];
  for (const s of defs) {
    // Walls along each edge; the front (top) edge faces up at the ball.
    const [a, b, c] = s.tri;
    const centroid = { x: (a.x + b.x + c.x) / 3, y: (a.y + b.y + c.y) / 3 };
    s.walls = [[a, b], [b, c], [c, a]].map(([p, q]) => {
      const mx = (p.x + q.x) / 2 - centroid.x;
      const my = (p.y + q.y) / 2 - centroid.y;
      const l = Math.hypot(mx, my) || 1;
      return makeWall(p.x, p.y, q.x, q.y, mx / l, my / l);
    });
    s.front = s.walls[0];
  }
  return defs;
}

export function stepSlings(slings, balls, dt, onHit) {
  for (const s of slings) {
    s.cool = Math.max(0, s.cool - dt);
    s.flash = Math.max(0, s.flash - dt);
    for (const ball of balls) {
      if (ball.rail) continue;
      for (let i = 0; i < s.walls.length; i++) {
        const w = s.walls[i];
        if (collideWall(ball, w)) {
          if (i === 0 && s.cool <= 0) {
            // Front face: kick the ball away from the sling, down-table.
            ball.vx += w.nx * SLING_KICK;
            ball.vy += w.ny * SLING_KICK;
            s.cool = 0.15;
            s.flash = 0.25;
            onHit(PTS.sling, 'sling', ball);
          }
          break;
        }
      }
    }
  }
}
