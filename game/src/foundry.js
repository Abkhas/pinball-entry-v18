// Foundry scenery: furnaces with glowing doors on both flanks, copper pipes
// along the top, pressure gauges and riveted plates, so the table reads as a
// place — a clockwork foundry at full steam — from the first glance.
import { BRASS, BRASS_LIGHT, COPPER, CREAM, EMBER, PLATE_LIGHT, RIVET } from './palette.js';
import { label } from './text.js';

export function drawFoundry(ctx, s, time) {
  // Copper pipes along the top, under the dome.
  ctx.save();
  ctx.lineWidth = 10;
  ctx.strokeStyle = COPPER;
  ctx.beginPath();
  ctx.moveTo(60, 210);
  ctx.quadraticCurveTo(450, 130, 840, 210);
  ctx.stroke();
  ctx.lineWidth = 4;
  ctx.strokeStyle = BRASS_LIGHT;
  ctx.beginPath();
  ctx.moveTo(60, 204);
  ctx.quadraticCurveTo(450, 124, 840, 204);
  ctx.stroke();
  // Pipe joints.
  ctx.fillStyle = BRASS;
  for (const x of [120, 300, 600, 780]) {
    ctx.beginPath();
    ctx.arc(x, 168 + Math.sin(x) * 12, 7, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();

  // Furnaces on both flanks, doors glowing with the pressure level.
  drawFurnace(ctx, 52, 560, s, time, 'FURNACE 1');
  drawFurnace(ctx, 848, 560, s, time, 'FURNACE 2');
  // Pressure gauges above the furnaces.
  drawGauge(ctx, 52, 500, s.pressure, time);
  drawGauge(ctx, 848, 500, s.pressure, time);
  // Riveted plates along the lower flanks.
  drawPlate(ctx, 30, 1000, 90, 130);
  drawPlate(ctx, 780, 1000, 90, 130);
}

function drawFurnace(ctx, x, y, s, time, name) {
  const glow = 0.5 + (s.pressure / 100) * 0.5 + Math.sin(time * 3 + x) * 0.06;
  ctx.save();
  ctx.translate(x, y);
  ctx.fillStyle = PLATE_LIGHT;
  ctx.strokeStyle = BRASS;
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.roundRect(-34, -40, 68, 90, 8);
  ctx.fill();
  ctx.stroke();
  // Glowing door.
  const g = ctx.createRadialGradient(0, 8, 2, 0, 8, 30);
  g.addColorStop(0, `rgba(255,233,168,${glow})`);
  g.addColorStop(0.5, `rgba(232,106,30,${glow})`);
  g.addColorStop(1, 'rgba(120,40,8,0.9)');
  ctx.beginPath();
  ctx.roundRect(-20, -12, 40, 44, 6);
  ctx.fillStyle = g;
  ctx.fill();
  ctx.strokeStyle = RIVET;
  ctx.lineWidth = 2;
  ctx.stroke();
  // Door bars.
  ctx.strokeStyle = 'rgba(20,10,4,0.8)';
  ctx.beginPath();
  ctx.moveTo(-20, 4);
  ctx.lineTo(20, 4);
  ctx.moveTo(-20, 18);
  ctx.lineTo(20, 18);
  ctx.stroke();
  label(ctx, name, 0, 66, 11, CREAM);
  ctx.restore();
}

function drawGauge(ctx, x, y, pressure, time) {
  ctx.save();
  ctx.translate(x, y);
  ctx.beginPath();
  ctx.arc(0, 0, 24, 0, Math.PI * 2);
  ctx.fillStyle = '#f5e6c8';
  ctx.fill();
  ctx.lineWidth = 4;
  ctx.strokeStyle = BRASS;
  ctx.stroke();
  // Red zone arc.
  ctx.beginPath();
  ctx.arc(0, 0, 19, -Math.PI * 0.75, -Math.PI * 0.15);
  ctx.strokeStyle = '#c0392b';
  ctx.lineWidth = 4;
  ctx.stroke();
  // Needle.
  const a = -Math.PI * 0.75 + (pressure / 100) * Math.PI * 1.5;
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.lineTo(Math.cos(a) * 17, Math.sin(a) * 17);
  ctx.strokeStyle = '#1d120a';
  ctx.lineWidth = 3;
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(0, 0, 3, 0, Math.PI * 2);
  ctx.fillStyle = '#1d120a';
  ctx.fill();
  ctx.restore();
}

function drawPlate(ctx, x, y, w, h) {
  ctx.save();
  ctx.fillStyle = PLATE_LIGHT;
  ctx.strokeStyle = RIVET;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, 6);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = RIVET;
  for (const [rx, ry] of [[x + 8, y + 8], [x + w - 8, y + 8], [x + 8, y + h - 8], [x + w - 8, y + h - 8]]) {
    ctx.beginPath();
    ctx.arc(rx, ry, 3, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}
