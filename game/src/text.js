// Text helpers: every label on the table goes through here so type stays
// legible — bold, cream on dark brass, never smaller than 13px.
import { CREAM } from './palette.js';

export function label(ctx, text, x, y, size = 14, color = CREAM, align = 'center', weight = 700) {
  ctx.save();
  ctx.font = `${weight} ${size}px system-ui, sans-serif`;
  ctx.textAlign = align;
  ctx.textBaseline = 'middle';
  ctx.fillStyle = color;
  ctx.fillText(text, x, y);
  ctx.restore();
}

export function labelStroke(ctx, text, x, y, size = 14, color = CREAM, align = 'center') {
  ctx.save();
  ctx.font = `700 ${size}px system-ui, sans-serif`;
  ctx.textAlign = align;
  ctx.textBaseline = 'middle';
  ctx.lineWidth = 4;
  ctx.strokeStyle = 'rgba(20,10,4,0.85)';
  ctx.strokeText(text, x, y);
  ctx.fillStyle = color;
  ctx.fillText(text, x, y);
  ctx.restore();
}
