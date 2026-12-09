// Nudge and tilt: a visible tilt meter. Each nudge moves every ball a touch
// and fills the meter; an over-full meter tilts the table — flippers dead
// until the meter cools — and the tilt is shown, never hidden.
export function nudge(s, dx, dy) {
  if (s.tilt.tilted) return;
  s.tilt.level = Math.min(100, s.tilt.level + 25);
  for (const ball of s.balls) {
    if (ball.rail) continue;
    ball.vx += dx * 260;
    ball.vy += dy * 260;
  }
  if (s.tilt.level >= 100) {
    s.tilt.tilted = true;
    s.tilt.timer = 2.5;
    s.message = 'TILT — FLIPPERS DEAD';
    s.messageTimer = 2.5;
  }
}

export function stepTilt(s, dt) {
  if (s.tilt.tilted) {
    s.tilt.timer -= dt;
    if (s.tilt.timer <= 0) {
      s.tilt.tilted = false;
      s.tilt.level = 40;
      s.message = 'TILT CLEARED';
      s.messageTimer = 1.5;
    }
  } else {
    s.tilt.level = Math.max(0, s.tilt.level - dt * 12);
  }
}
