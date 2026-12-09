// The great brass gear: the frame-filling anchor of the dome. It turns as
// play progresses — one tooth per ten cogs earned — and is drawn as a place:
// a riveted brass wheel with a hub, spokes and a molten core, not a label.
import { BRASS, BRASS_LIGHT, COPPER, EMBER, RIVET } from './palette.js';

export const GEAR = { x: 450, y: 380, r: 130, teeth: 16 };

export function drawGear(ctx, s, time) {
  const { x, y, r, teeth } = GEAR;
  const angle = s.gearAngle + time * 0.02;
  ctx.save();
  ctx.translate(x, y);
  // Teeth.
  ctx.fillStyle = BRASS;
  for (let i = 0; i < teeth; i++) {
    const a = angle + (i / teeth) * Math.PI * 2;
    ctx.save();
    ctx.rotate(a);
    ctx.fillRect(r - 6, -13, 34, 26);
    ctx.restore();
  }
  // Rim.
  ctx.beginPath();
  ctx.arc(0, 0, r, 0, Math.PI * 2);
  ctx.fillStyle = '#7a5a22';
  ctx.fill();
  ctx.lineWidth = 5;
  ctx.strokeStyle = BRASS_LIGHT;
  ctx.stroke();
  // Inner ring and spokes.
  ctx.beginPath();
  ctx.arc(0, 0, r - 34, 0, Math.PI * 2);
  ctx.fillStyle = '#8a6528';
  ctx.fill();
  ctx.lineWidth = 3;
  ctx.strokeStyle = BRASS;
  ctx.stroke();
  ctx.strokeStyle = BRASS_LIGHT;
  ctx.lineWidth = 10;
  for (let i = 0; i < 6; i++) {
    const a = angle + (i / 6) * Math.PI * 2;
    ctx.beginPath();
    ctx.moveTo(Math.cos(a) * 34, Math.sin(a) * 34);
    ctx.lineTo(Math.cos(a) * (r - 36), Math.sin(a) * (r - 36));
    ctx.stroke();
  }
  // Molten hub.
  const glow = ctx.createRadialGradient(0, 0, 4, 0, 0, 46);
  glow.addColorStop(0, '#ffe9a8');
  glow.addColorStop(0.55, EMBER);
  glow.addColorStop(1, COPPER);
  ctx.beginPath();
  ctx.arc(0, 0, 44, 0, Math.PI * 2);
  ctx.fillStyle = glow;
  ctx.fill();
  ctx.lineWidth = 4;
  ctx.strokeStyle = BRASS_LIGHT;
  ctx.stroke();
  // Rivets around the rim.
  ctx.fillStyle = RIVET;
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * Math.PI * 2;
    ctx.beginPath();
    ctx.arc(Math.cos(a) * (r - 16), Math.sin(a) * (r - 16), 4, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}
