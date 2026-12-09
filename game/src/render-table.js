// The table itself: riveted brass plates, the great gear, furnaces, pipes,
// banks, bumpers, lanes and the lock. Every quadrant holds real labelled
// targets; no dark empty stretch anywhere, including the lower half.
import { BANKS, LOCK, TARGET_R, bankTargets } from './banks.js';
import { BUMPERS } from './bumpers.js';
import { BRASS, BRASS_LIGHT, CREAM, CREAM_DIM, EMBER, INK, LAMP, PLATE, PLATE_LIGHT, RIVET } from './palette.js';
import { LANES, LANE_R } from './lanes.js';
import { SPINNER } from './spinner.js';
import { VALVES, VALVE_R } from './valves.js';
import { bankLamp, laneLamp, lockLamp, valveLamp } from './lamps.js';
import { drawGear } from './gear.js';
import { drawFoundry } from './foundry.js';
import { label, labelStroke } from './text.js';
import { lampFill, lampGlow } from './palette.js';

export function drawTable(ctx, s, time) {
  // Playfield.
  ctx.fillStyle = PLATE;
  ctx.fillRect(0, 0, 900, 1400);
  // Rivet grid, faint, so the plate reads as metal.
  ctx.fillStyle = 'rgba(87,64,42,0.5)';
  for (let x = 46; x < 900; x += 74) {
    for (let y = 60; y < 1400; y += 74) {
      ctx.beginPath();
      ctx.arc(x, y, 2, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  // Warm wash: the table is lamp-lit, brightest at the top.
  const wash = ctx.createLinearGradient(0, 0, 0, 1400);
  wash.addColorStop(0, 'rgba(255,190,90,0.10)');
  wash.addColorStop(0.5, 'rgba(255,190,90,0.03)');
  wash.addColorStop(1, 'rgba(0,0,0,0.18)');
  ctx.fillStyle = wash;
  ctx.fillRect(0, 0, 900, 1400);

  drawFoundry(ctx, s, time);
  drawGear(ctx, s, time);
  drawBumpers(ctx, s);
  drawBanks(ctx, s);
  drawBoiler(ctx, s);
  drawLock(ctx, s);
  drawSpinner(ctx, s);
  drawLanes(ctx, s);
  drawOutlanes(ctx, s);
  drawPlungerLane(ctx, s);
  drawFairnessPill(ctx);
}

function drawBumpers(ctx, s) {
  for (const b of BUMPERS) {
    const lit = b.flash > 0;
    ctx.save();
    ctx.translate(b.x, b.y);
    ctx.beginPath();
    ctx.arc(0, 0, b.r + 4, 0, Math.PI * 2);
    ctx.fillStyle = lit ? '#fff6d8' : '#5a3c17';
    ctx.fill();
    ctx.beginPath();
    ctx.arc(0, 0, b.r, 0, Math.PI * 2);
    ctx.fillStyle = lit ? '#ffc23d' : '#8a5a1d';
    ctx.fill();
    ctx.lineWidth = 3;
    ctx.strokeStyle = BRASS_LIGHT;
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(0, 0, b.r - 12, 0, Math.PI * 2);
    ctx.fillStyle = lit ? '#fff6d8' : '#e86a1e';
    ctx.fill();
    ctx.restore();
  }
  labelStroke(ctx, 'POP', 450, 555, 15);
}

function drawBanks(ctx, s) {
  for (const bank of BANKS) {
    const targets = bankTargets(bank);
    for (let i = 0; i < 3; i++) {
      const t = targets[i];
      const level = bankLamp(s, bank.key, i);
      ctx.save();
      ctx.translate(t.x, t.y);
      if (level > 0) {
        ctx.shadowColor = lampGlow(level);
        ctx.shadowBlur = 18;
      }
      ctx.beginPath();
      ctx.arc(0, 0, TARGET_R, 0, Math.PI * 2);
      ctx.fillStyle = lampFill(level);
      ctx.fill();
      ctx.shadowBlur = 0;
      ctx.lineWidth = 3;
      ctx.strokeStyle = level > 0 ? '#fff6d8' : BRASS;
      ctx.stroke();
      ctx.restore();
      // Gear-tooth mark on the lit target.
      if (level > 0) {
        ctx.save();
        ctx.translate(t.x, t.y);
        ctx.strokeStyle = INK;
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(-8, 0);
        ctx.lineTo(8, 0);
        ctx.moveTo(0, -8);
        ctx.lineTo(0, 8);
        ctx.stroke();
        ctx.restore();
      }
    }
    // Bank label below the bank, clear of the furnaces.
    const lx = bank.key === 'pinion' ? 95 : bank.key === 'spur' ? 805 : bank.key === 'worm' ? 250 : 650;
    const ly = bank.key === 'pinion' || bank.key === 'spur' ? 740 : 895;
    label(ctx, bank.label, lx, ly, 15, CREAM);
    label(ctx, `${s.bankCompletions[bank.key]} DONE`, lx, ly + 18, 11, CREAM_DIM);
  }
}

// The boiler drum: a wide riveted boiler across the mid-table carrying the
// three pressure valves, so the middle of the table holds a real feature.
function drawBoiler(ctx, s) {
  ctx.save();
  ctx.fillStyle = PLATE_LIGHT;
  ctx.strokeStyle = BRASS;
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.roundRect(280, 735, 340, 90, 12);
  ctx.fill();
  ctx.stroke();
  // Rivets along the drum.
  ctx.fillStyle = RIVET;
  for (let x = 296; x <= 604; x += 44) {
    ctx.beginPath();
    ctx.arc(x, 747, 3, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.arc(x, 813, 3, 0, Math.PI * 2);
    ctx.fill();
  }
  label(ctx, 'BOILER — PRESSURE VALVES', 450, 752, 12, CREAM_DIM);
  // The three valves on the drum face.
  for (let i = 0; i < 3; i++) {
    const v = VALVES[i];
    const level = valveLamp(s, i);
    ctx.save();
    ctx.translate(v.x, v.y);
    if (level > 0) {
      ctx.shadowColor = lampGlow(level);
      ctx.shadowBlur = 18;
    }
    ctx.beginPath();
    ctx.arc(0, 0, VALVE_R, 0, Math.PI * 2);
    ctx.fillStyle = lampFill(level);
    ctx.fill();
    ctx.shadowBlur = 0;
    ctx.lineWidth = 3;
    ctx.strokeStyle = level > 0 ? '#fff6d8' : BRASS;
    ctx.stroke();
    ctx.restore();
    labelStroke(ctx, 'V', v.x, v.y, 14);
  }
  ctx.restore();
}

function drawLock(ctx, s) {
  const level = lockLamp(s);
  ctx.save();
  ctx.translate(LOCK.x, LOCK.y);
  if (level > 0) {
    ctx.shadowColor = lampGlow(level);
    ctx.shadowBlur = 22;
  }
  ctx.beginPath();
  ctx.arc(0, 0, LOCK.r, 0, Math.PI * 2);
  ctx.fillStyle = lampFill(level);
  ctx.fill();
  ctx.shadowBlur = 0;
  ctx.lineWidth = 3;
  ctx.strokeStyle = BRASS_LIGHT;
  ctx.stroke();
  ctx.restore();
  labelStroke(ctx, 'COG LOCK', LOCK.x, LOCK.y, 13);
  label(ctx, `${s.locks}/3`, LOCK.x, LOCK.y + 32, 12, CREAM_DIM);
}

function drawSpinner(ctx, s) {
  ctx.save();
  ctx.translate(SPINNER.x, SPINNER.y);
  ctx.rotate(SPINNER.angle);
  ctx.fillStyle = s.spinnerSpins > 0 ? '#ffc23d' : BRASS_LIGHT;
  ctx.fillRect(-3, -34, 6, 68);
  ctx.restore();
  ctx.beginPath();
  ctx.arc(SPINNER.x, SPINNER.y, 8, 0, Math.PI * 2);
  ctx.fillStyle = BRASS;
  ctx.fill();
  label(ctx, 'SPINNER', SPINNER.x, SPINNER.y + 48, 12, CREAM_DIM);
}

function drawLanes(ctx, s) {
  for (const lane of LANES) {
    const level = laneLamp(s, lane.key);
    ctx.save();
    ctx.translate(lane.x, lane.y);
    if (level > 0) {
      ctx.shadowColor = lampGlow(level);
      ctx.shadowBlur = 16;
    }
    ctx.beginPath();
    ctx.arc(0, 0, LANE_R, 0, Math.PI * 2);
    ctx.fillStyle = lampFill(level);
    ctx.fill();
    ctx.shadowBlur = 0;
    ctx.lineWidth = 3;
    ctx.strokeStyle = BRASS_LIGHT;
    ctx.stroke();
    ctx.restore();
    labelStroke(ctx, lane.key, lane.x, lane.y, 16);
  }
  label(ctx, 'LIGHT G-E-A-R FOR A BONUS', 450, 1000, 13, CREAM_DIM);
}

function drawOutlanes(ctx, s) {
  label(ctx, 'OUT', 62, 1100, 13, CREAM_DIM);
  label(ctx, 'IN', 155, 1100, 13, CREAM_DIM);
  label(ctx, 'IN', 745, 1100, 13, CREAM_DIM);
  label(ctx, 'OUT', 838, 1100, 13, CREAM_DIM);
}

function drawPlungerLane(ctx, s) {
  // Lane walls and the plunger itself.
  ctx.save();
  ctx.strokeStyle = BRASS;
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(826, 250);
  ctx.lineTo(826, 1160);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(880, 235);
  ctx.lineTo(880, 1345);
  ctx.stroke();
  // Plunger: a brass rod with a spring, compressed by the charge.
  const charge = s.plunger.charge;
  const top = 1330 - charge * 26;
  ctx.strokeStyle = BRASS_LIGHT;
  ctx.lineWidth = 6;
  ctx.beginPath();
  ctx.moveTo(854, top);
  ctx.lineTo(854, 1345);
  ctx.stroke();
  ctx.fillStyle = EMBER;
  ctx.beginPath();
  ctx.arc(854, top - 6, 10, 0, Math.PI * 2);
  ctx.fill();
  // Power meter beside the lane, and the instruction written up the lane
  // (the lane is too narrow for a horizontal label).
  ctx.fillStyle = 'rgba(0,0,0,0.4)';
  ctx.fillRect(836, 1180, 8, 140);
  ctx.fillStyle = charge > 0.85 ? '#fff6d8' : '#ffc23d';
  ctx.fillRect(836, 1180 + (1 - charge) * 140, 8, charge * 140);
  ctx.save();
  ctx.translate(860, 1100);
  ctx.rotate(-Math.PI / 2);
  label(ctx, 'HOLD SPACE', 0, 0, 12, CREAM_DIM);
  ctx.restore();
  ctx.restore();
}

function drawFairnessPill(ctx) {
  ctx.save();
  ctx.fillStyle = 'rgba(20,10,4,0.85)';
  ctx.strokeStyle = BRASS_LIGHT;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.roundRect(230, 1330, 440, 34, 17);
  ctx.fill();
  ctx.stroke();
  label(ctx, 'GEARS STAY MESHED ACROSS A DRAIN', 450, 1348, 14, CREAM);
  ctx.restore();
}
