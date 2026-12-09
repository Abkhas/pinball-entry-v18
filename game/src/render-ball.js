// The ball: a glowing molten-brass sphere with a light trail — the brightest
// object on the table in every shot — plus its shadow on the plate below it.
import { BALL_R } from './config.js';

export function drawBall(ctx, ball, time) {
  // Shadow: offset down-right, soft.
  ctx.save();
  ctx.globalAlpha = 0.35;
  ctx.fillStyle = '#000';
  ctx.beginPath();
  ctx.ellipse(ball.x + 5, ball.y + 7, BALL_R, BALL_R * 0.8, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
  // Trail: the last positions, fading.
  if (ball.trail) {
    for (let i = 0; i < ball.trail.length; i++) {
      const p = ball.trail[i];
      const a = (i / ball.trail.length) * 0.35;
      ctx.save();
      ctx.globalAlpha = a;
      ctx.fillStyle = '#ffd76a';
      ctx.beginPath();
      ctx.arc(p.x, p.y, BALL_R * (0.4 + 0.6 * (i / ball.trail.length)), 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
  }
  // Molten core with a white-hot centre: the brightest thing on the table.
  const g = ctx.createRadialGradient(ball.x - 3, ball.y - 4, 1, ball.x, ball.y, BALL_R + 2);
  g.addColorStop(0, '#fffbe8');
  g.addColorStop(0.35, '#ffe9a8');
  g.addColorStop(0.7, '#e8963c');
  g.addColorStop(1, '#8a4a12');
  ctx.save();
  ctx.shadowColor = 'rgba(255,200,80,0.9)';
  ctx.shadowBlur = 22;
  ctx.beginPath();
  ctx.arc(ball.x, ball.y, BALL_R, 0, Math.PI * 2);
  ctx.fillStyle = g;
  ctx.fill();
  ctx.shadowBlur = 0;
  ctx.lineWidth = 2;
  ctx.strokeStyle = '#fff6d8';
  ctx.stroke();
  ctx.restore();
}

export function pushTrail(ball) {
  if (!ball.trail) ball.trail = [];
  ball.trail.push({ x: ball.x, y: ball.y });
  if (ball.trail.length > 7) ball.trail.shift();
}
