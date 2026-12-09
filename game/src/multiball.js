// STEAM BURST multiball: lock 3 cogs (hit the COG LOCK target while the lock
// is lit) and the table vents three balls at once. During multiball the
// MAINSPRING rail pays the 250,000 JACKPOT.
import { PTS } from './config.js';

export function lockHit(s) {
  s.locks += 1;
  if (s.locks >= 3) {
    s.locks = 0;
    s.lockLit = false;
    startMultiball(s);
    return 'multiball';
  }
  s.message = `COG LOCKED ${s.locks}/3`;
  s.messageTimer = 2;
  return 'lock';
}

export function startMultiball(s) {
  s.multiball = true;
  s.multiballBalls = 2; // two extra balls join the one in play
  s.message = 'STEAM BURST — 3-BALL MULTIBALL — JACKPOT 250,000 ON THE MAINSPRING';
  s.messageTimer = 3.5;
  s.flash = 0.4;
}

export function jackpotHit(s) {
  if (!s.multiball) return 0;
  return PTS.jackpot;
}

export function endMultiball(s) {
  s.multiball = false;
  s.multiballBalls = 0;
  s.message = 'STEAM BURST OVER';
  s.messageTimer = 2;
}
