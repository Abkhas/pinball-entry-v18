// STEAM PRESSURE: the second economy, interlocked with cogs. Ramps and the
// spinner build pressure; at 100 the table vents — the lock lights and the
// multiball window opens. Cogs buy pressure releases; pressure multiplies
// cog payouts, so the two systems feed each other in both directions.
import { COG_VALVE_COST, COG_VALVE_PRESSURE, STEAM_VENT_RESET } from './config.js';
import { spendValve } from './economy.js';

export function addPressure(s, amount) {
  if (s.wizard.active) return;
  s.pressure = Math.min(100, s.pressure + amount);
  if (s.pressure >= 100) {
    s.vented = true;
    s.lockLit = true;
    s.pressure = STEAM_VENT_RESET;
    s.message = 'STEAM VENTED — COG LOCK LIT';
    s.messageTimer = 3;
  }
}

// The valve: spend cogs to buy pressure. The pressure bonus on cog payouts
// is applied where cogs are earned (see scoring.js).
export function pullValve(s) {
  if (s.cogs < COG_VALVE_COST) {
    s.message = 'VALVE NEEDS 50 COGS';
    s.messageTimer = 1.5;
    return false;
  }
  if (!spendValve(s)) return false;
  s.pressure = Math.min(100, s.pressure + COG_VALVE_PRESSURE);
  s.message = 'VALVE OPEN — PRESSURE +25';
  s.messageTimer = 2;
  if (s.pressure >= 100) addPressure(s, 0);
  return true;
}

// Pressure multiplies cog payouts: at full pressure a target pays double.
export function pressureCogBonus(s) {
  return 1 + s.pressure / 100;
}
