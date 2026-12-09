// Flippers: swept rotating capsules with a 0.055 s snap and a lazy return.
// The ball is struck by the flipper's surface velocity, never teleported.
import { BALL_R, FLIPPER_LEN, FLIPPER_R, FLIPPER_REST, FLIPPER_RETURN, FLIPPER_SNAP, FLIPPER_UP } from './config.js';

const LEFT_PIVOT = { x: 330, y: 1250 };
const RIGHT_PIVOT = { x: 570, y: 1250 };

export function flipperTip(side, angle) {
  const p = side === 'left' ? LEFT_PIVOT : RIGHT_PIVOT;
  return { x: p.x + Math.cos(angle) * FLIPPER_LEN, y: p.y + Math.sin(angle) * FLIPPER_LEN };
}

export function flipperPivot(side) {
  return side === 'left' ? LEFT_PIVOT : RIGHT_PIVOT;
}

// Advance one flipper toward its target angle; returns angular velocity.
// The right flipper mirrors the left: rest pi-REST, up pi+REST.
function advanceFlipper(f, dt, up, side) {
  const base = up ? FLIPPER_UP : FLIPPER_REST;
  const target = side === 'left' ? base : Math.PI - base;
  const rate = up ? FLIPPER_SNAP : FLIPPER_RETURN;
  const prev = f.angle;
  const step = (target - f.angle) * Math.min(1, dt / rate);
  // Snap quickly but never overshoot the target angle.
  f.angle += step;
  if ((target > prev && f.angle > target) || (target < prev && f.angle < target)) f.angle = target;
  return (f.angle - prev) / Math.max(dt, 1e-6);
}

export function stepFlippers(s, dt) {
  const out = {};
  for (const side of ['left', 'right']) {
    const f = s.flippers[side];
    const up = f.pressed && !s.tilt.tilted;
    const omega = advanceFlipper(f, dt, up, side);
    out[side] = { omega, pivot: flipperPivot(side), angle: f.angle };
  }
  return out;
}

// Capsule collision: the ball meets a moving segment. The flipper's surface
// velocity at the contact point is added, so a snapped flipper launches the ball.
export function collideFlipper(ball, side, angle, omega) {
  const p = flipperPivot(side);
  const tip = flipperTip(side, angle);
  const dx = tip.x - p.x;
  const dy = tip.y - p.y;
  const len2 = dx * dx + dy * dy || 1;
  let t = ((ball.x - p.x) * dx + (ball.y - p.y) * dy) / len2;
  t = Math.max(0, Math.min(1, t));
  const cx = p.x + dx * t;
  const cy = p.y + dy * t;
  let nx = ball.x - cx;
  let ny = ball.y - cy;
  const dist = Math.hypot(nx, ny);
  const min = BALL_R + FLIPPER_R;
  if (dist >= min || dist === 0) return false;
  nx /= dist;
  ny /= dist;
  ball.x = cx + nx * min;
  ball.y = cy + ny * min;
  // Surface velocity at the contact point: omega x r (perpendicular to the arm).
  const rx = cx - p.x;
  const ry = cy - p.y;
  const svx = -omega * ry;
  const svy = omega * rx;
  const rvx = ball.vx - svx;
  const rvy = ball.vy - svy;
  const vn = rvx * nx + rvy * ny;
  if (vn < 0) {
    ball.vx -= 1.6 * vn * nx;
    ball.vy -= 1.6 * vn * ny;
    // A rising flipper adds its snap to the ball: the strike, not a bounce.
    if (omega !== 0) {
      ball.vx += svx * 0.55;
      ball.vy += svy * 0.55;
    }
  }
  return true;
}

export function flipperPoints(s) {
  return {
    left: { pivot: LEFT_PIVOT, tip: flipperTip('left', s.flippers.left.angle) },
    right: { pivot: RIGHT_PIVOT, tip: flipperTip('right', s.flippers.right.angle) },
  };
}
