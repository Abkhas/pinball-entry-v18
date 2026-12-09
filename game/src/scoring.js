// Scoring: one place where points and cogs are applied, so the multiplier,
// the pressure bonus and the tour bonus can never disagree with each other.
// Points are multiplied by the whiff-stepping multiplier; cog payouts grow
// with pressure (x1 at empty, x2 at full) and with lit workshops.
import { pressureCogBonus } from './steam.js';
import { tourCogBonus } from './tour.js';

export function awardPoints(s, base, why, x = 450, y = 600) {
  const mult = s.wizard.active ? 2 : s.multiplier;
  const pts = base * mult;
  s.score += pts;
  if (s._whiff) s._whiff.scored = true;
  s.events.push({ kind: 'score', points: pts, why, x, y, t: 0.8 });
  return pts;
}

export function awardCogs(s, base, pointsBase) {
  const pressureMult = pressureCogBonus(s);
  const tourBonus = tourCogBonus(s);
  const cogs = Math.round(base * pressureMult) + tourBonus;
  s.cogs += cogs;
  s.cogsEarned += cogs;
  if (pointsBase) awardPoints(s, pointsBase, 'bank');
  return cogs;
}
