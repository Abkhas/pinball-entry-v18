// The whiff-stepping multiplier: it steps UP on aimed shots and DOWN on a
// whiff — a flipper swing that hits nothing — never on a hidden timer.
// The multiplier is the score's honest memory of how cleanly you are playing.
export function stepUpMultiplier(s) {
  if (s.multiplier < 5) {
    s.multiplier += 1;
    return true;
  }
  return false;
}

export function stepDownMultiplier(s, why) {
  if (s.multiplier > 1) {
    s.multiplier -= 1;
    s.message = `MULTIPLIER x${s.multiplier} — ${why}`;
    s.messageTimer = 1.5;
    return true;
  }
  return false;
}

// A flipper press starts a 0.3 s window; if no scoring hit lands in it, the
// swing was a whiff and the multiplier steps down.
export function armWhiffWindow(s, side) {
  s._whiff = { side, t: 0.3, scored: false };
}

export function stepWhiff(s, dt, scored) {
  if (!s._whiff) return;
  if (scored) s._whiff.scored = true;
  s._whiff.t -= dt;
  if (s._whiff.t <= 0) {
    if (!s._whiff.scored) stepDownMultiplier(s, 'WHIFF');
    s._whiff = null;
  }
}
