import { MIXES } from './config.js';

export const SCORE = { played: 8, mix: 20, reflected: 2, turns: 4, deck: 10 };
export function scoreRun(run) {
  const ledger = run.ledger;
  const rows = [
    ['Cards played', ledger.played, SCORE.played],
    ...MIXES.map(mix => [mix, ledger.mixes[mix], SCORE.mix]),
    ['Damage reflected', ledger.reflected, SCORE.reflected],
    ['Turns taken', ledger.turns, SCORE.turns],
    ['Final deck size', run.deck.length, SCORE.deck],
  ].map(([label, count, rate]) => ({ label, count, rate, points: count * rate }));
  return { rows, total: rows.reduce((sum, row) => sum + row.points, 0) };
}
