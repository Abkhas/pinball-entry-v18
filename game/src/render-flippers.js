// Flippers and slingshots: thick swept capsules with a visible snap, and
// rounded triangular slings with posts. Never thin outlines or flat wedges.
import { FLIPPER_R } from './config.js';
import { BRASS, BRASS_LIGHT, CREAM, EMBER } from './palette.js';
import { flipperPoints } from './flippers.js';

export function drawFlippers(ctx, s) {
  const pts = flipperPoints(s);
  for (const side of ['left', 'right']) {
    const { pivot, tip } = pts[side];
    const pressed = s.flippers[side].pressed;
    ctx.save();
    // Capsule body.
    ctx.lineCap = 'round';
    ctx.lineWidth = FLIPPER_R * 2;
    ctx.strokeStyle = pressed ? '#d9b45c' : '#b08d3e';
    ctx.beginPath();
    ctx.moveTo(pivot.x, pivot.y);
    ctx.lineTo(tip.x, tip.y);
    ctx.stroke();
    // Outline + hot tip.
    ctx.lineWidth = FLIPPER_R * 2 + 4;
    ctx.strokeStyle = 'rgba(20,10,4,0.9)';
    ctx.globalAlpha = 0.35;
    ctx.beginPath();
    ctx.moveTo(pivot.x, pivot.y);
    ctx.lineTo(tip.x, tip.y);
    ctx.stroke();
    ctx.globalAlpha = 1;
    ctx.beginPath();
    ctx.arc(tip.x, tip.y, 7, 0, Math.PI * 2);
    ctx.fillStyle = pressed ? '#fff6d8' : EMBER;
    ctx.fill();
    // Pivot bolt.
    ctx.beginPath();
    ctx.arc(pivot.x, pivot.y, 8, 0, Math.PI * 2);
    ctx.fillStyle = BRASS_LIGHT;
    ctx.fill();
    ctx.lineWidth = 2;
    ctx.strokeStyle = '#1d120a';
    ctx.stroke();
    ctx.restore();
  }
}

export function drawSlings(ctx, slings) {
  for (const s of slings) {
    const [a, b, c] = s.tri;
    ctx.save();
    ctx.beginPath();
    ctx.moveTo(a.x, a.y);
    ctx.lineTo(b.x, b.y);
    ctx.lineTo(c.x, c.y);
    ctx.closePath();
    ctx.fillStyle = s.flash > 0 ? '#ffc23d' : '#7a5a22';
    ctx.fill();
    ctx.lineWidth = 4;
    ctx.lineJoin = 'round';
    ctx.strokeStyle = s.flash > 0 ? '#fff6d8' : BRASS;
    ctx.stroke();
    // Posts at the corners.
    ctx.fillStyle = BRASS_LIGHT;
    for (const p of [a, b, c]) {
      ctx.beginPath();
      ctx.arc(p.x, p.y, 5, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }
}
