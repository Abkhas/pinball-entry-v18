// The three ramp rails, drawn as real rides: brass rails with lit chevrons
// that brighten as the ride counts up, so the player can see the route the
// ball will take before it takes it.
import { RAMPS } from './ramps.js';
import { BRASS_LIGHT, CREAM_DIM } from './palette.js';
import { lampFill } from './palette.js';
import { rampLamp } from './lamps.js';
import { label } from './text.js';

export function drawRamps(ctx, s) {
  drawRamp(ctx, s, 'gear', 'GEAR TRAIN', 265, 210);
  drawRamp(ctx, s, 'vent', 'STEAM VENT', 635, 210);
  drawRamp(ctx, s, 'spring', 'MAINSPRING', 450, 198);
}

function drawRamp(ctx, s, key, name, lx, ly) {
  const ramp = RAMPS[key];
  const level = rampLamp(s, key);
  ctx.save();
  // Rail: two parallel strokes along the path.
  for (const off of [-7, 7]) {
    ctx.beginPath();
    ramp.path.forEach((p, i) => {
      const x = p.x + off;
      const y = p.y;
      if (i === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    });
    ctx.lineWidth = 3;
    ctx.strokeStyle = level > 0 ? lampFill(level) : 'rgba(176,141,62,0.55)';
    ctx.stroke();
  }
  // Lit chevrons along the path, pointing along the ride.
  for (let i = 2; i < ramp.path.length - 1; i += 3) {
    const p = ramp.path[i];
    const q = ramp.path[i + 1];
    const a = Math.atan2(q.y - p.y, q.x - p.x);
    ctx.save();
    ctx.translate(p.x, p.y);
    ctx.rotate(a);
    ctx.beginPath();
    ctx.moveTo(-6, -7);
    ctx.lineTo(6, 0);
    ctx.lineTo(-6, 7);
    ctx.lineWidth = 3;
    ctx.strokeStyle = level > 0 ? '#fff6d8' : 'rgba(217,180,92,0.7)';
    ctx.stroke();
    ctx.restore();
  }
  // Entry gate marker.
  ctx.beginPath();
  ctx.arc(ramp.entry.x, ramp.entry.y, ramp.entry.r - 8, 0, Math.PI * 2);
  ctx.lineWidth = 2;
  ctx.setLineDash([6, 6]);
  ctx.strokeStyle = level > 0 ? '#fff6d8' : 'rgba(217,180,92,0.6)';
  ctx.stroke();
  ctx.setLineDash([]);
  label(ctx, name, lx, ly, 14, BRASS_LIGHT);
  ctx.restore();
}
