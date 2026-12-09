// The end-of-ball bonus: a real breakdown whose lines sum exactly, plus the
// five-row high-score table with YOU chasing a named rival.
import { PROOF_LINES, PROOF_SCORES, PROOF_TOTAL } from './config.js';
import { banksCompletedTotal, tourLitCount } from './state.js';

export function buildBonus(s) {
  const lines = [
    { label: `COGS BANKED ${s.cogs} x 100`, value: s.cogs * 100 },
    { label: `BANKS COMPLETED ${banksCompletedTotal(s)} x 5,000`, value: banksCompletedTotal(s) * 5000 },
    { label: `TOUR WORKSHOPS ${tourLitCount(s)} x 10,000`, value: tourLitCount(s) * 10000 },
    { label: `RAMP RIDES ${s.gearRides + s.ventRides + s.springRides} x 5,000`, value: (s.gearRides + s.ventRides + s.springRides) * 5000 },
  ];
  const total = lines.reduce((a, l) => a + l.value, 0);
  return { lines, total, times: s.multiplier };
}

export function applyBonus(s, bonus) {
  s.score += bonus.total * bonus.times;
  return bonus.total * bonus.times;
}

// The staged proof screen: the ledger from config.js, verified to sum exactly.
export function stagedProof() {
  const sum = PROOF_LINES.reduce((a, l) => a + l.value, 0);
  if (sum !== PROOF_TOTAL) throw new Error(`proof ledger sums to ${sum}, not ${PROOF_TOTAL}`);
  return { lines: PROOF_LINES, total: PROOF_TOTAL, scores: PROOF_SCORES };
}

export function loadScores() {
  try {
    const raw = window.localStorage.getItem('gearworks-highscores');
    if (raw) return JSON.parse(raw);
  } catch {
    // Storage off: fall back to the house table.
  }
  return PROOF_SCORES.map((r) => ({ ...r }));
}

export function saveScores(scores) {
  try {
    window.localStorage.setItem('gearworks-highscores', JSON.stringify(scores));
  } catch {
    // Private window: the table lasts this visit only.
  }
}

export function recordScore(scores, name, score) {
  const next = [...scores, { name, score }].sort((a, b) => b.score - a.score).slice(0, 5);
  saveScores(next);
  return next;
}
