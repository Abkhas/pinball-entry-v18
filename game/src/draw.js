// Thin render dispatch: each layer owns its own module. This file only
// orders them and fits the table to the window.
import { H, W } from './config.js';
import { drawTable } from './render-table.js';
import { drawBall } from './render-ball.js';
import { drawFlippers, drawSlings } from './render-flippers.js';
import { drawHud, fmt } from './render-hud.js';
import { drawProof, drawTitle } from './render-proof.js';
import { drawRamps } from './render-ramps.js';
import { drawParticles } from './particles.js';
import { label } from './text.js';

export function createRenderer(canvas) {
  const ctx = canvas.getContext('2d');
  function resize() {
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    canvas.width = Math.floor(canvas.clientWidth * dpr);
    canvas.height = Math.floor(canvas.clientHeight * dpr);
  }
  resize();
  window.addEventListener('resize', resize);

  function draw(world, s, best, time) {
    const cw = canvas.width;
    const ch = canvas.height;
    const scale = Math.min(cw / W, ch / H);
    const ox = (cw - W * scale) / 2;
    const oy = (ch - H * scale) / 2;
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.fillStyle = '#17100a';
    ctx.fillRect(0, 0, cw, ch);
    ctx.setTransform(scale, 0, 0, scale, ox, oy);
    if (s.screen === 'over' && s.proof) {
      drawProof(ctx, s.proof, s.score);
      return;
    }
    drawTable(ctx, s, time);
    drawRamps(ctx, s);
    drawSlings(ctx, world.slings);
    drawFlippers(ctx, s);
    drawParticles(ctx, world.parts);
    for (const ball of s.balls) drawBall(ctx, ball, time);
    drawEvents(ctx, s);
    drawHud(ctx, s, best);
    if (s.screen === 'title') drawTitle(ctx, best);
    if (s.screen === 'bonus' && s.bonus) drawBonus(ctx, s);
    if (s.flash > 0) {
      ctx.fillStyle = `rgba(255,246,216,${Math.min(0.35, s.flash)})`;
      ctx.fillRect(0, 0, W, H);
    }
  }

  function drawEvents(ctx, s) {
    for (const e of s.events) {
      ctx.save();
      ctx.globalAlpha = Math.max(0, e.t / 0.8);
      const text = e.kind === 'cogs' ? `+${e.points} COGS` : `+${fmt(e.points)}`;
      label(ctx, text, e.x, e.y - (0.8 - e.t) * 40, 16, '#fff6d8');
      ctx.restore();
    }
  }

  function drawBonus(ctx, s) {
    ctx.save();
    ctx.fillStyle = 'rgba(20,10,4,0.82)';
    ctx.fillRect(150, 500, 600, 340);
    ctx.strokeStyle = '#d9b45c';
    ctx.lineWidth = 3;
    ctx.strokeRect(150, 500, 600, 340);
    label(ctx, `BALL ${s.ballNumber} BONUS`, 450, 540, 26, '#d9b45c');
    let y = 590;
    for (const line of s.bonus.lines) {
      label(ctx, line.label, 190, y, 18, '#f5e6c8', 'left');
      label(ctx, fmt(line.value), 710, y, 18, '#ffc23d', 'right');
      y += 36;
    }
    label(ctx, `x${s.bonus.times} MULTIPLIER`, 450, y + 8, 18, '#f5e6c8');
    label(ctx, `BONUS ${fmt(s.bonus.total * s.bonus.times)}`, 450, y + 46, 24, '#fff6d8');
    ctx.restore();
  }

  return { draw, resize };
}
