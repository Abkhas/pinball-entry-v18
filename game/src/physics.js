// Ball physics: gravity, substepped integration, segment and circle collision.
// Every wall carries an explicit inward normal; a wall only answers a ball on
// its normal side, so the plunger-lane wall blocks the table but not the lane.
import { BALL_R, GRAVITY, MAX_SPEED, SUBSTEPS, WALL_REST } from './config.js';

export function makeWall(x1, y1, x2, y2, nx, ny, opts = {}) {
  const len = Math.hypot(nx, ny) || 1;
  return { x1, y1, x2, y2, nx: nx / len, ny: ny / len, rest: opts.rest ?? WALL_REST, oneWay: opts.oneWay ?? false };
}

function closestOnSegment(px, py, w) {
  const dx = w.x2 - w.x1;
  const dy = w.y2 - w.y1;
  const len2 = dx * dx + dy * dy || 1;
  let t = ((px - w.x1) * dx + (py - w.y1) * dy) / len2;
  t = Math.max(0, Math.min(1, t));
  return { x: w.x1 + dx * t, y: w.y1 + dy * t };
}

export function collideWall(ball, w) {
  const p = closestOnSegment(ball.x, ball.y, w);
  let dx = ball.x - p.x;
  let dy = ball.y - p.y;
  const dist = Math.hypot(dx, dy);
  if (dist >= BALL_R || dist === 0) return false;
  // One-sided walls only push a ball that sits on their normal side.
  if (w.oneWay && dx * w.nx + dy * w.ny < 0) return false;
  dx /= dist;
  dy /= dist;
  ball.x = p.x + dx * BALL_R;
  ball.y = p.y + dy * BALL_R;
  const vn = ball.vx * dx + ball.vy * dy;
  if (vn < 0) {
    ball.vx -= (1 + w.rest) * vn * dx;
    ball.vy -= (1 + w.rest) * vn * dy;
  }
  return true;
}

export function collideCircle(ball, cx, cy, r, kick, rest = 0.6) {
  const dx = ball.x - cx;
  const dy = ball.y - cy;
  const dist = Math.hypot(dx, dy);
  const min = r + BALL_R;
  if (dist >= min || dist === 0) return false;
  const nx = dx / dist;
  const ny = dy / dist;
  ball.x = cx + nx * min;
  ball.y = cy + ny * min;
  const vn = ball.vx * nx + ball.vy * ny;
  if (vn < 0) {
    ball.vx -= (1 + rest) * vn * nx;
    ball.vy -= (1 + rest) * vn * ny;
  }
  if (kick) {
    ball.vx += nx * kick;
    ball.vy += ny * kick;
  }
  return true;
}

export function capSpeed(ball) {
  const sp = Math.hypot(ball.vx, ball.vy);
  if (sp > MAX_SPEED) {
    ball.vx = (ball.vx / sp) * MAX_SPEED;
    ball.vy = (ball.vy / sp) * MAX_SPEED;
  }
}

export function integrate(ball, dt) {
  ball.vy += GRAVITY * dt;
  ball.x += ball.vx * dt;
  ball.y += ball.vy * dt;
  capSpeed(ball);
}

// Advance one ball one frame: substeps keep a fast ball from tunnelling a wall.
export function stepBall(ball, dt, collide) {
  const sub = dt / SUBSTEPS;
  for (let i = 0; i < SUBSTEPS; i++) {
    integrate(ball, sub);
    collide(ball);
  }
}
