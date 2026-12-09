// The skill shot: a full-power launch that rides the orbit all the way round
// and back through the top gate pays 25,000. A soft launch wastes the chance.
import { PTS } from './config.js';
import { awardPoints } from './scoring.js';

export const SKILL_GATE = { x: 450, y: 90, r: 60 };

export function checkSkillShot(s, ball) {
  if (!s.skillShotReady) return false;
  const d = Math.hypot(ball.x - SKILL_GATE.x, ball.y - SKILL_GATE.y);
  if (d < SKILL_GATE.r && ball.vx < 0) {
    s.skillShotReady = false;
    awardPoints(s, PTS.skillShot, 'skill shot');
    s.message = 'SKILL SHOT 25,000';
    s.messageTimer = 2.5;
    return true;
  }
  return false;
}
