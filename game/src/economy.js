// The COG economy: a currency separate from the score. Bank targets pay cogs;
// every bank completed anywhere raises the payout of every later target, so
// the economy visibly compounds as the table is worked.
import { COG_PER_COMPLETION, COG_TARGET_BASE } from './config.js';
import { banksCompletedTotal } from './state.js';

export function cogPayout(s) {
  return COG_TARGET_BASE + COG_PER_COMPLETION * banksCompletedTotal(s);
}

export function earnCogs(s, amount) {
  s.cogs += amount;
  s.cogsEarned += amount;
}

// Spend cogs on a pressure release (the valve). Returns true if it fired.
export function spendValve(s) {
  if (s.cogs < 50) return false;
  s.cogs -= 50;
  return true;
}
