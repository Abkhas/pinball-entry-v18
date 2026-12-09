// The four gear banks — PINION, SPUR, WORM, BEVEL — each three labelled
// standup targets. A hit pays cogs (the separate economy) and points; lighting
// all three completes the bank, raises every later cog payout, and relights.
// The COG LOCK target sits between the banks and opens multiball when lit.
import { COG_PER_COMPLETION, COG_TARGET_BASE, PTS } from './config.js';
import { banksCompletedTotal } from './state.js';

export const BANKS = [
  { key: 'pinion', label: 'PINION', x: 95, y: 600, dx: 0, dy: 50, face: { nx: 1, ny: 0 } },
  { key: 'spur', label: 'SPUR', x: 805, y: 600, dx: 0, dy: 50, face: { nx: -1, ny: 0 } },
  { key: 'worm', label: 'WORM', x: 200, y: 850, dx: 50, dy: 0, face: { nx: 0, ny: -1 } },
  { key: 'bevel', label: 'BEVEL', x: 600, y: 850, dx: 50, dy: 0, face: { nx: 0, ny: -1 } },
];
export const TARGET_R = 16;
export const LOCK = { x: 450, y: 660, r: 22 };

export function bankTargets(bank) {
  return [0, 1, 2].map((i) => ({ x: bank.x + bank.dx * i, y: bank.y + bank.dy * i }));
}

function hitTarget(ball, t) {
  const dx = ball.x - t.x;
  const dy = ball.y - t.y;
  return Math.hypot(dx, dy) < TARGET_R + 11;
}

// Returns a list of hit events: {kind:'bank', bank, index} or {kind:'lock'}.
export function stepBanks(s, balls, onCog) {
  const hits = [];
  for (const bank of BANKS) {
    const targets = bankTargets(bank);
    for (let i = 0; i < 3; i++) {
      if (s.banks[bank.key][i]) continue;
      const t = targets[i];
      for (const ball of balls) {
        if (ball.rail) continue;
        if (hitTarget(ball, t)) {
          s.banks[bank.key][i] = true;
          // Push the ball off the face so it cannot retrigger.
          const nx = bank.face.nx;
          const ny = bank.face.ny;
          ball.x = t.x + nx * (TARGET_R + 12);
          ball.y = t.y + ny * (TARGET_R + 12);
          if (ball.vx * nx + ball.vy * ny < 0) {
            ball.vx -= 1.5 * (ball.vx * nx + ball.vy * ny) * nx;
            ball.vy -= 1.5 * (ball.vx * nx + ball.vy * ny) * ny;
          }
          const payout = COG_TARGET_BASE + COG_PER_COMPLETION * banksCompletedTotal(s);
          onCog(payout, PTS.bankTarget, ball);
          hits.push({ kind: 'bank', bank: bank.key, index: i });
          if (s.banks[bank.key].every(Boolean)) {
            s.bankCompletions[bank.key] += 1;
            s.banks[bank.key] = [false, false, false];
            hits.push({ kind: 'bankComplete', bank: bank.key });
          }
          break;
        }
      }
    }
  }
  // The lock target, between the banks.
  if (s.lockLit) {
    for (const ball of balls) {
      if (ball.rail) continue;
      const d = Math.hypot(ball.x - LOCK.x, ball.y - LOCK.y);
      if (d < LOCK.r + 11) {
        ball.vy = -Math.abs(ball.vy) - 200;
        hits.push({ kind: 'lock' });
        break;
      }
    }
  }
  return hits;
}
