// GRAND COMPLICATION, the wizard above multiball: unlocked by completing
// the tour AND lighting all four banks, started by a MAINSPRING rail ride.
// Thirty seconds where every ramp ride pays 100,000 and the COG LOCK pays
// the 500,000 wizard jackpot.
import { PTS, WIZARD_SECONDS } from './config.js';

export function tryStartWizard(s) {
  if (!s.wizard.ready || s.wizard.active) return false;
  s.wizard.active = true;
  s.wizard.ready = false;
  s.wizard.timer = WIZARD_SECONDS;
  s.message = 'GRAND COMPLICATION — 30 SECONDS — EVERY RIDE 100,000';
  s.messageTimer = 3.5;
  s.flash = 0.5;
  return true;
}

export function stepWizard(s, dt) {
  if (!s.wizard.active) return;
  s.wizard.timer -= dt;
  if (s.wizard.timer <= 0) {
    s.wizard.active = false;
    s.wizard.timer = 0;
    s.message = 'GRAND COMPLICATION COMPLETE';
    s.messageTimer = 2.5;
  }
}

export function wizardRidePoints() {
  return PTS.wizardRide;
}

export function wizardJackpot() {
  return PTS.wizardJackpot;
}
