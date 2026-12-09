// The HUD: score, cogs, pressure gauge, multiplier, balls left, the five
// tour workshops, the tilt meter and the message line. Everything the player
// needs to read the table's state at a glance, in the same warm palette.
import { BRASS, BRASS_LIGHT, CREAM, CREAM_DIM, EMBER } from './palette.js';
import { TOUR_NAMES } from './config.js';
import { lampFill, lampGlow } from './palette.js';
import { pressureLamp, tourLamp } from './lamps.js';
import { label, labelStroke } from './text.js';

export function fmt(n) {
  return n.toLocaleString('en-US');
}

export function drawHud(ctx, s, best) {
  ctx.save();
  // Top bar.
  ctx.fillStyle = 'rgba(20,10,4,0.88)';
  ctx.fillRect(0, 0, 900, 92);
  ctx.strokeStyle = BRASS;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(0, 92);
  ctx.lineTo(900, 92);
  ctx.stroke();

  label(ctx, 'GEARWORKS', 110, 30, 26, BRASS_LIGHT, 'center');
  label(ctx, 'A CLOCKWORK FOUNDRY', 110, 56, 12, CREAM_DIM, 'center');

  label(ctx, 'SCORE', 330, 24, 12, CREAM_DIM, 'center');
  label(ctx, fmt(s.score), 330, 54, 28, CREAM, 'center');

  label(ctx, 'COGS', 500, 24, 12, CREAM_DIM, 'center');
  label(ctx, String(s.cogs), 500, 54, 28, '#ffc23d', 'center');

  // Pressure gauge.
  label(ctx, 'STEAM', 640, 24, 12, CREAM_DIM, 'center');
  ctx.fillStyle = 'rgba(255,255,255,0.12)';
  ctx.fillRect(600, 36, 90, 16);
  const level = pressureLamp(s);
  ctx.fillStyle = lampFill(level);
  ctx.shadowColor = lampGlow(level);
  ctx.shadowBlur = level > 0 ? 12 : 0;
  ctx.fillRect(600, 36, 90 * (s.pressure / 100), 16);
  ctx.shadowBlur = 0;
  ctx.strokeStyle = BRASS;
  ctx.lineWidth = 2;
  ctx.strokeRect(600, 36, 90, 16);
  label(ctx, `${Math.round(s.pressure)}%`, 645, 68, 13, CREAM, 'center');

  // Multiplier.
  label(ctx, 'MULTI', 740, 24, 12, CREAM_DIM, 'center');
  label(ctx, `x${s.multiplier}`, 740, 54, 28, s.multiplier >= 4 ? '#fff6d8' : CREAM, 'center');

  // Balls left.
  label(ctx, 'BALL', 830, 24, 12, CREAM_DIM, 'center');
  label(ctx, `${s.ballsLeft} / 3`, 830, 54, 24, CREAM, 'center');

  // Tour ladder: five workshop lamps under the top bar.
  drawTour(ctx, s);
  // Tilt meter, bottom-left above the apron.
  drawTilt(ctx, s);
  // Wizard / multiball banners live in the gap between the top bar and the
  // tour row, so they never cover a lamp or a label.
  if (s.wizard.active) {
    label(ctx, `GRAND COMPLICATION — ${Math.ceil(s.wizard.timer)}s`, 450, 104, 15, '#fff6d8', 'center');
  } else if (s.multiball) {
    label(ctx, 'STEAM BURST — JACKPOT 250,000 ON THE MAINSPRING', 450, 104, 15, '#fff6d8', 'center');
  } else if (s.wizard.ready) {
    label(ctx, 'GRAND COMPLICATION READY — RIDE THE MAINSPRING', 450, 104, 15, '#ffc23d', 'center');
  }
  // Message line, with a dark outline so it reads over the slings.
  if (s.messageTimer > 0 && s.message) {
    labelStroke(ctx, s.message, 450, 1028, 16, '#fff6d8', 'center');
  }
  // Best score, small, bottom-right.
  label(ctx, `BEST ${fmt(best)}`, 830, 1300, 12, CREAM_DIM, 'center');
  ctx.restore();
}

function drawTour(ctx, s) {
  const x0 = 250;
  const y = 128;
  label(ctx, 'FOUNDRY TOUR', 160, y, 12, CREAM_DIM, 'center');
  TOUR_NAMES.forEach((name, i) => {
    const x = x0 + i * 78;
    const level = tourLamp(s, i);
    ctx.save();
    if (level > 0) {
      ctx.shadowColor = lampGlow(level);
      ctx.shadowBlur = 12;
    }
    ctx.beginPath();
    ctx.arc(x, y, 11, 0, Math.PI * 2);
    ctx.fillStyle = lampFill(level);
    ctx.fill();
    ctx.shadowBlur = 0;
    ctx.lineWidth = 2;
    ctx.strokeStyle = BRASS;
    ctx.stroke();
    ctx.restore();
    label(ctx, name, x, y + 24, 10, level > 0 ? CREAM : CREAM_DIM, 'center');
  });
}

function drawTilt(ctx, s) {
  const x = 60;
  const y = 1300;
  label(ctx, 'TILT', x, y - 16, 12, CREAM_DIM, 'center');
  ctx.fillStyle = 'rgba(255,255,255,0.12)';
  ctx.fillRect(x - 40, y - 8, 80, 12);
  ctx.fillStyle = s.tilt.tilted ? '#c0392b' : EMBER;
  ctx.fillRect(x - 40, y - 8, 80 * (s.tilt.level / 100), 12);
  ctx.strokeStyle = BRASS;
  ctx.lineWidth = 2;
  ctx.strokeRect(x - 40, y - 8, 80, 12);
}
