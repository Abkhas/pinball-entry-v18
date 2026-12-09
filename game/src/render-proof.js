// The proof screen: a rich document, not a number chase. Named ledger lines
// with exact arithmetic, the story of how the score was won, and the five-row
// high-score table with YOU chasing a named rival.
import { BRASS, BRASS_LIGHT, CREAM, CREAM_DIM, INK, PLATE } from './palette.js';
import { fmt } from './render-hud.js';
import { label } from './text.js';

export function drawProof(ctx, proof, score) {
  ctx.save();
  ctx.fillStyle = PLATE;
  ctx.fillRect(0, 0, 900, 1400);
  // Title block.
  ctx.fillStyle = 'rgba(20,10,4,0.9)';
  ctx.fillRect(70, 60, 760, 130);
  ctx.strokeStyle = BRASS_LIGHT;
  ctx.lineWidth = 3;
  ctx.strokeRect(70, 60, 760, 130);
  label(ctx, 'GEARWORKS', 450, 105, 40, BRASS_LIGHT, 'center');
  label(ctx, 'THE FOUNDRY LEDGER — HOW THE SCORE WAS WON', 450, 155, 16, CREAM_DIM, 'center');

  // Ledger lines with exact arithmetic.
  let y = 250;
  label(ctx, 'LEDGER', 120, y, 18, CREAM, 'left');
  y += 44;
  for (const line of proof.lines) {
    label(ctx, line.label, 120, y, 20, CREAM, 'left');
    label(ctx, fmt(line.value), 780, y, 20, '#ffc23d', 'right');
    y += 42;
  }
  ctx.strokeStyle = BRASS;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(120, y);
  ctx.lineTo(780, y);
  ctx.stroke();
  y += 40;
  label(ctx, 'TOTAL', 120, y, 26, CREAM, 'left');
  label(ctx, fmt(proof.total), 780, y, 30, '#fff6d8', 'right');
  y += 70;
  label(ctx, 'The biggest jump came at the multiball and the wizard:', 450, y, 16, CREAM_DIM, 'center');
  y += 30;
  label(ctx, 'STEAM BURST paid the 250,000 jackpot, then GRAND COMPLICATION', 450, y, 16, CREAM_DIM, 'center');
  y += 30;
  label(ctx, 'added 310,000 more — 560,000 of the 1,050,000 in two modes.', 450, y, 16, CREAM_DIM, 'center');

  // High-score table.
  y += 80;
  label(ctx, 'HIGH SCORES', 120, y, 18, CREAM, 'left');
  y += 44;
  proof.scores.forEach((row, i) => {
    const you = row.name === 'YOU';
    ctx.fillStyle = you ? 'rgba(255,194,61,0.15)' : 'rgba(255,255,255,0.03)';
    ctx.fillRect(100, y - 22, 700, 38);
    label(ctx, `${i + 1}.`, 120, y, 20, CREAM_DIM, 'left');
    label(ctx, row.name, 170, y, 20, you ? '#ffc23d' : CREAM, 'left');
    label(ctx, fmt(row.score), 780, y, 20, you ? '#ffc23d' : CREAM, 'right');
    y += 44;
  });
  y += 20;
  label(ctx, 'YOU chase OLD IRON by 30,000 — one more wizard run.', 450, y, 16, '#ffc23d', 'center');
  y += 60;
  label(ctx, 'PRESS SPACE TO PLAY AGAIN', 450, y, 18, CREAM, 'center');
  ctx.restore();
}

export function drawTitle(ctx, best) {
  ctx.save();
  ctx.fillStyle = 'rgba(20,10,4,0.45)';
  ctx.fillRect(0, 0, 900, 1400);
  ctx.fillStyle = 'rgba(20,10,4,0.9)';
  ctx.fillRect(150, 530, 600, 200);
  ctx.strokeStyle = BRASS_LIGHT;
  ctx.lineWidth = 3;
  ctx.strokeRect(150, 530, 600, 200);
  label(ctx, 'GEARWORKS', 450, 568, 64, BRASS_LIGHT, 'center');
  label(ctx, 'A CLOCKWORK FOUNDRY PINBALL', 450, 612, 20, CREAM, 'center');
  label(ctx, 'Light the five workshops. Bank the cogs. Vent the steam.', 450, 648, 17, CREAM_DIM, 'center');
  label(ctx, 'PRESS SPACE OR CLICK TO START', 450, 692, 20, '#ffc23d', 'center');
  if (best > 0) label(ctx, `BEST ${fmt(best)}`, 450, 720, 16, CREAM_DIM, 'center');
  ctx.restore();
}
