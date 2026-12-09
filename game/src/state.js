// The whole game state in one plain object. Systems (banks, steam, tour,
// multiball, wizard) read and write their own slice; nothing else holds a copy.
import { BALLS_PER_GAME, TOUR_NAMES } from './config.js';

export function createState() {
  return {
    screen: 'title', // title | play | bonus | over
    score: 0,
    cogs: 0,
    cogsEarned: 0, // cumulative, drives the tour ladder
    ballsLeft: BALLS_PER_GAME,
    ballNumber: 1,
    multiplier: 1,
    pressure: 0,
    vented: false, // steam vented at least once: locks can light
    locks: 0,
    lockLit: false,
    multiball: false,
    multiballBalls: 0,
    wizard: { active: false, timer: 0, ready: false },
    banks: {
      pinion: [false, false, false],
      spur: [false, false, false],
      worm: [false, false, false],
      bevel: [false, false, false],
    },
    bankCompletions: { pinion: 0, spur: 0, worm: 0, bevel: 0 },
    tour: TOUR_NAMES.map(() => false),
    gearRides: 0,
    ventRides: 0,
    springRides: 0,
    spinnerSpins: 0,
    lanes: { G: false, E: false, A: false, R: false },
    valves: [false, false, false],
    skillShotReady: false,
    balls: [], // live balls {x,y,vx,vy,rail,trail[]}
    plunger: { charge: 0, charging: false, held: false },
    tilt: { level: 0, tilted: false, timer: 0 },
    flippers: {
      left: { angle: 0.49, target: 0.49, pressed: false },
      right: { angle: Math.PI - 0.49, target: Math.PI - 0.49, pressed: false },
    },
    bonus: null, // end-of-ball breakdown lines
    proof: null, // staged end screen data
    events: [], // transient announcements for the renderer
    time: 0,
    gearAngle: 0,
    flash: 0, // screen flash timer
    message: '',
    messageTimer: 0,
  };
}

export function resetBallState(s) {
  s.multiplier = Math.max(1, s.multiplier);
  s.skillShotReady = true;
  s.plunger.charge = 0;
  s.plunger.charging = false;
  s.plunger.held = false;
  s.tilt.tilted = false;
  s.tilt.timer = 0;
  s.balls = [];
}

export function tourLitCount(s) {
  return s.tour.filter(Boolean).length;
}

export function banksAllLit(s) {
  return Object.values(s.banks).every((bank) => bank.every(Boolean));
}

export function banksCompletedTotal(s) {
  return Object.values(s.bankCompletions).reduce((a, b) => a + b, 0);
}
