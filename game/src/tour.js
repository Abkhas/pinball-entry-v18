// The FOUNDRY TOUR: five workshops along a brass rail — FURNACE, FORGE,
// ASSEMBLY, CALIBRATION, MAINSPRING. Cogs earned light the next workshop;
// each lit workshop changes a rule AND raises bank payouts. The five
// workshops ARE the five-rung ladder; completing the tour lights the wizard.
import { TOUR_COG_STEPS, TOUR_NAMES } from './config.js';
import { banksAllLit, tourLitCount } from './state.js';

// Rule changes per lit workshop, applied by scoring.js and the world step.
export const TOUR_RULES = [
  'FURNACE: bank targets pay +5 cogs',
  'FORGE: multiplier steps up on every aimed hit',
  'ASSEMBLY: flippers snap 20% faster',
  'CALIBRATION: bumpers pay double',
  'MAINSPRING: the wizard path is open',
];

export function checkTour(s) {
  let lit = false;
  for (let i = 0; i < TOUR_NAMES.length; i++) {
    if (!s.tour[i] && s.cogsEarned >= TOUR_COG_STEPS[i]) {
      s.tour[i] = true;
      lit = true;
      s.message = `${TOUR_NAMES[i]} LIT — ${TOUR_RULES[i]}`;
      s.messageTimer = 3;
    }
  }
  if (lit) checkWizardReady(s);
  return lit;
}

// A MAINSPRING rail ride lights the next workshop directly.
export function lightNextWorkshop(s) {
  for (let i = 0; i < TOUR_NAMES.length; i++) {
    if (!s.tour[i]) {
      s.tour[i] = true;
      s.message = `${TOUR_NAMES[i]} LIT BY THE MAINSPRING RAIL`;
      s.messageTimer = 3;
      checkWizardReady(s);
      return true;
    }
  }
  return false;
}

export function checkWizardReady(s) {
  if (tourLitCount(s) === 5 && banksAllLit(s) && !s.wizard.active) {
    s.wizard.ready = true;
    s.message = 'GRAND COMPLICATION READY — RIDE THE MAINSPRING';
    s.messageTimer = 3;
  }
}

export function tourCogBonus(s) {
  // Each lit workshop adds +1 cog per bank target (FURNACE rule counts double).
  return tourLitCount(s) + (s.tour[0] ? 4 : 0);
}
