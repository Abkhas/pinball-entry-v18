// The three rail/ramp shots. Each is a real ride with state, not a sensor:
// the ball is captured at the entrance, rides a visible rail path, and is
// released with an exit velocity. Rides count; the 3rd GEAR TRAIN ride pays
// the GEAR BONUS; every ride builds steam and banks the tour.
import { PTS, STEAM_GEAR_RIDE, STEAM_SPRING_RIDE, STEAM_VENT_RIDE } from './config.js';

function arcPath(cx, cy, r, a0, a1, steps) {
  const pts = [];
  for (let i = 0; i <= steps; i++) {
    const a = a0 + ((a1 - a0) * i) / steps;
    pts.push({ x: cx + r * Math.cos(a), y: cy + r * Math.sin(a) });
  }
  return pts;
}

export const RAMPS = {
  gear: {
    name: 'GEAR TRAIN',
    entry: { x: 130, y: 330, r: 48 },
    // Lead in from the left orbit, along the great gear's rim, over the top,
    // out the right side.
    path: [
      { x: 130, y: 330 },
      { x: 190, y: 330 },
      ...arcPath(450, 380, 205, Math.PI, 0, 12),
      { x: 700, y: 400 },
      { x: 750, y: 430 },
    ],
    exit: { vx: 220, vy: 620 },
    dur: 1.15,
    needSpeed: 480,
  },
  vent: {
    name: 'STEAM VENT',
    entry: { x: 770, y: 330, r: 48 },
    // A looping pipe ride across the top, out the left side.
    path: [
      { x: 770, y: 330 },
      { x: 710, y: 330 },
      ...arcPath(450, 380, 205, 0, Math.PI, 12),
      { x: 200, y: 400 },
      { x: 150, y: 430 },
    ],
    exit: { vx: -220, vy: 620 },
    dur: 1.15,
    needSpeed: 480,
  },
  spring: {
    name: 'MAINSPRING',
    entry: { x: 450, y: 150, r: 36 },
    // Up the centre, held a beat at the top, then released down the left orbit.
    path: [
      { x: 450, y: 150 },
      { x: 450, y: 118 },
      { x: 450, y: 118 },
      { x: 450, y: 118 },
      { x: 380, y: 170 },
      { x: 300, y: 260 },
      { x: 210, y: 380 },
    ],
    exit: { vx: -260, vy: 480 },
    dur: 1.0,
    needSpeed: 300,
  },
};

export function tryRampEntry(ball, s) {
  if (ball.rail) return null;
  const speed = Math.hypot(ball.vx, ball.vy);
  for (const key of ['gear', 'vent', 'spring']) {
    const ramp = RAMPS[key];
    const d = Math.hypot(ball.x - ramp.entry.x, ball.y - ramp.entry.y);
    if (d < ramp.entry.r && speed > ramp.needSpeed && ball.vy < 200) {
      ball.rail = { key, t: 0, dur: ramp.dur, path: ramp.path, exit: ramp.exit };
      ball._rideKey = key;
      ball.vx = 0;
      ball.vy = 0;
      return key;
    }
  }
  return null;
}

export function stepRail(ball, dt) {
  if (!ball.rail) return false;
  const rail = ball.rail;
  rail.t += dt;
  const f = Math.min(1, rail.t / rail.dur);
  const pts = rail.path;
  const pos = f * (pts.length - 1);
  const i = Math.min(pts.length - 2, Math.floor(pos));
  const frac = pos - i;
  ball.x = pts[i].x + (pts[i + 1].x - pts[i].x) * frac;
  ball.y = pts[i].y + (pts[i + 1].y - pts[i].y) * frac;
  if (f >= 1) {
    ball.rail = null;
    ball.vx = rail.exit.vx;
    ball.vy = rail.exit.vy;
    return true;
  }
  return false;
}

// Points and steam for a completed ride. The caller applies score/cogs.
export function rideReward(key, s) {
  if (key === 'gear') {
    s.gearRides += 1;
    const bonus = s.gearRides % 3 === 0;
    return { points: PTS.gearRide + (bonus ? PTS.gearBonus : 0), steam: STEAM_GEAR_RIDE, bonus };
  }
  if (key === 'vent') {
    s.ventRides += 1;
    return { points: PTS.ventRide, steam: STEAM_VENT_RIDE, bonus: false };
  }
  s.springRides += 1;
  return { points: PTS.springRide, steam: STEAM_SPRING_RIDE, bonus: false };
}
