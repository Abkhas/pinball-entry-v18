// GEARWORKS table constants: dimensions, physics, scoring. One source of truth
// so the physics, the layout and the renderer can never drift apart.
export const W = 900;
export const H = 1400;
export const BALL_R = 11;
export const GRAVITY = 1500;
export const MAX_SPEED = 2300;
export const STEP = 1 / 60;
export const SUBSTEPS = 4;
export const WALL_REST = 0.35;
export const BUMPER_KICK = 720;
export const SLING_KICK = 640;
export const FLIPPER_LEN = 100;
export const FLIPPER_R = 13;
export const FLIPPER_REST = 0.49; // radians below horizontal at rest (~28 deg)
export const FLIPPER_UP = -0.49; // radians above horizontal when fired
export const FLIPPER_SNAP = 0.055; // seconds to snap up (fast, like the real thing)
export const FLIPPER_RETURN = 0.22; // seconds to fall back
export const BALLS_PER_GAME = 3;
export const DRAIN_Y = 1362;
export const PLUNGER_X = 854;
export const PLUNGER_TOP = 1180;
export const PLUNGER_BOTTOM = 1330;
export const LANE_WALL_X = 826;

// Scoring (points, before the whiff-stepping multiplier where noted).
export const PTS = {
  bumper: 1000,
  sling: 500,
  spinner: 2500,
  lane: 2500,
  bankTarget: 5000,
  bankComplete: 25000,
  gearRide: 10000,
  gearBonus: 25000,
  ventRide: 10000,
  springRide: 15000,
  lock: 15000,
  skillShot: 25000,
  valve: 2500,
  valveComplete: 25000,
  jackpot: 250000,
  wizardJackpot: 500000,
  wizardRide: 100000,
  tourStep: 10000,
};

// Cogs: the separate gear economy. A bank target pays cogs; every bank completed
// anywhere on the table raises the payout of every later target.
export const COG_TARGET_BASE = 10;
export const COG_PER_COMPLETION = 10;
export const COG_VALVE_COST = 50;
export const COG_VALVE_PRESSURE = 25;

// Steam pressure 0..100. Ramps and the spinner build it; at 100 the table vents.
export const STEAM_SPINNER = 5;
export const STEAM_GEAR_RIDE = 10;
export const STEAM_VENT_RIDE = 20;
export const STEAM_SPRING_RIDE = 15;
export const STEAM_VALVE = 8;
export const STEAM_VALVE_COMPLETE = 20;
export const STEAM_VENT_RESET = 30;

// Foundry tour: cumulative cogs earned light the five workshops in order.
export const TOUR_COG_STEPS = [50, 120, 220, 350, 500];
export const TOUR_NAMES = ['FURNACE', 'FORGE', 'ASSEMBLY', 'CALIBRATION', 'MAINSPRING'];
export const WIZARD_SECONDS = 30;

// Proof ledger for the staged end screen (lines sum exactly to 1,050,000).
export const PROOF_LINES = [
  { label: 'COGS BANKED 120 x 1,000', value: 120000 },
  { label: 'BANKS COMPLETED 4 x 25,000', value: 100000 },
  { label: 'TOUR WORKSHOPS 5 x 30,000', value: 150000 },
  { label: 'RAMP RIDES 12 x 10,000', value: 120000 },
  { label: 'STEAM BURST JACKPOT', value: 250000 },
  { label: 'GRAND COMPLICATION', value: 310000 },
];
export const PROOF_TOTAL = 1050000;
export const PROOF_SCORES = [
  { name: 'OLD IRON', score: 1080000 },
  { name: 'YOU', score: 1050000 },
  { name: 'BRASS', score: 540000 },
  { name: 'COPPER', score: 320000 },
  { name: 'TIN', score: 100000 },
];
