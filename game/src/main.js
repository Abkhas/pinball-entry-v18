// GEARWORKS boot and the one loop: input every frame, the world in fixed
// 1/60 s steps, the renderer painting what is there. Screens: title, play,
// bonus, over. ?shot=cover|play|burst|proof stages a scene for a screenshot;
// ?bot=1 plays it with the test bot.
import { STEP } from './config.js';
import { announce } from './announce.js';
import { createInput, ACTION_CONFIRM, ACTION_PAUSE } from './input.js';
import { createRenderer } from './draw.js';
import { createRandom } from './random.js';
import { createState, resetBallState } from './state.js';
import { createWorld, stepWorld } from './world.js';
import { stageShot } from './shots.js';
import { createBot, stepBot } from './sim.js';
import { readBest, saveBest } from './save.js';
import { ensureAudio, sfx } from './audio.js';
import { launchBall, serveBall } from './plunger.js';
import { pullValve } from './steam.js';
import { armWhiffWindow } from './multiplier.js';
import { nudge } from './tilt.js';
import { applyBonus } from './bonus.js';
import { loadScores, recordScore } from './bonus.js';

const MAX_FRAME = 0.25;
const params = new URLSearchParams(window.location.search);
const shot = params.get('shot');
const botMode = params.get('bot') === '1';
const seedParam = Number.parseInt(params.get('seed') ?? '', 10);
const seed = Number.isInteger(seedParam) ? seedParam : Math.floor(Math.random() * 4294967296);

const canvas = document.getElementById('game');
const status = document.getElementById('status');
const world = createWorld();
const renderer = createRenderer(canvas);
const state = createState();
// Read-only debug handle for the playtest bot (never written by the game).
window.__gearworks = { state, world };
let best = readBest();
let scores = loadScores();
let bot = botMode ? createBot() : null;

function setFlipper(side, down) {
  state.flippers[side].pressed = down;
  if (down) {
    ensureAudio();
    sfx.flipper();
    armWhiffWindow(state, side);
  }
}

const input = createInput(canvas, {
  onFlipper: setFlipper,
  onPlunger: (down) => {
    if (state.screen !== 'play') return;
    const resting = state.balls.find((b) => !b.served);
    if (!resting) return;
    if (down) {
      state.plunger.charging = true;
      ensureAudio();
    } else if (state.plunger.charging) {
      launchBall(state);
    }
  },
  onValve: () => {
    if (state.screen === 'play') pullValve(state);
  },
  onNudge: (dx, dy) => {
    if (state.screen === 'play') nudge(state, dx, dy);
  },
});

function startGame() {
  const fresh = createState();
  Object.assign(state, fresh);
  state.screen = 'play';
  resetBallState(state);
  serveBall(state);
  announce(status, 'Playing. 3 balls.');
}

function endGame() {
  if (state.score > best) {
    best = state.score;
    saveBest(best);
  }
  scores = recordScore(scores, 'YOU', state.score);
  announce(status, `Game over. Score ${state.score}. Best ${best}.`);
}

function runShot(name) {
  const { state: staged, screen } = stageShot(name, world, state, seed);
  Object.assign(state, staged);
  state.screen = screen;
  let painted = 0;
  function paint() {
    renderer.draw(world, state, best, state.time);
    painted += 1;
    if (painted < 2) requestAnimationFrame(paint);
    else window.__shotReady = true;
  }
  requestAnimationFrame(paint);
}

function runGame() {
  let accumulator = 0;
  let last = performance.now();
  let prevScreen = state.screen;

  function frame(now) {
    requestAnimationFrame(frame);
    accumulator += Math.min((now - last) / 1000, MAX_FRAME);
    last = now;
    const actions = input.takeActions();
    if (actions & ACTION_CONFIRM && (state.screen === 'title' || state.screen === 'over')) startGame();
    else if (actions & ACTION_PAUSE && state.screen === 'play') state.screen = 'paused';
    else if (actions & (ACTION_PAUSE | ACTION_CONFIRM) && state.screen === 'paused') state.screen = 'play';
    if (botMode && state.screen === 'title') startGame();
    if (bot && state.screen === 'play') {
      const act = stepBot(bot, state, STEP, setFlipper, state.time);
      if (act === 'valve') pullValve(state);
    }
    while (accumulator >= STEP && (state.screen === 'title' || state.screen === 'play' || state.screen === 'bonus')) {
      if (state.screen === 'bonus' && state.bonus) {
        // Bonus counts down in stepWorld; apply it once when the screen opens.
        if (!state._bonusApplied) {
          applyBonus(state, state.bonus);
          state._bonusApplied = true;
        }
      }
      stepWorld(world, state, STEP, input);
      accumulator -= STEP;
      if (state.screen === 'over' && prevScreen !== 'over') endGame();
      prevScreen = state.screen;
    }
    if (state.screen !== 'bonus') state._bonusApplied = false;
    renderer.draw(world, state, best, state.time);
  }

  document.addEventListener('visibilitychange', () => {
    if (document.hidden && state.screen === 'play') state.screen = 'paused';
  });
  announce(status, 'GEARWORKS. Press Space or click to start.');
  requestAnimationFrame(frame);
}

if (shot) runShot(shot);
else runGame();
