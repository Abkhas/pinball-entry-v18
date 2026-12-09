// Lamp levels for every lit element on the table, all read from the shared
// palette levels (0 off ... 3 jackpot). One function per lamp group so the
// renderer never guesses what a lamp means.
import { TOUR_NAMES } from './config.js';

export function bankLamp(s, key, index) {
  if (s.banks[key][index]) return 2;
  if (s.bankCompletions[key] > 0) return 1;
  return 0;
}

export function tourLamp(s, index) {
  if (s.tour[index]) return 2;
  const next = s.tour.findIndex((t) => !t);
  return next === index ? 1 : 0;
}

export function lockLamp(s) {
  if (s.multiball) return 3;
  if (s.lockLit) return s.locks > 0 ? 2 : 1;
  return 0;
}

export function wizardLamp(s) {
  if (s.wizard.active) return 3;
  if (s.wizard.ready) return 2;
  return 0;
}

export function pressureLamp(s) {
  if (s.pressure >= 90) return 3;
  if (s.pressure >= 60) return 2;
  if (s.pressure >= 25) return 1;
  return 0;
}

export function laneLamp(s, key) {
  return s.lanes[key] ? 2 : 0;
}

export function valveLamp(s, index) {
  return s.valves[index] ? 2 : 0;
}

export function rampLamp(s, key) {
  if (key === 'gear') return s.gearRides % 3 === 2 ? 2 : s.gearRides > 0 ? 1 : 0;
  if (key === 'vent') return s.ventRides > 0 ? 1 : 0;
  return s.springRides > 0 ? 1 : 0;
}

export function tourNames() {
  return TOUR_NAMES;
}
