import first from './foes_act1.js';
import second from './foes_act2.js';
import third from './foes_act3.js';
import bosses from './foes_bosses.js';
import { pick } from './random.js';

const acts = [first, second, third];
export { bosses };
export const foes = acts.flat();
export function opponent(room, rng) {
  if (room.floor === 0 && room.lane === 1) return first[0];
  if (room.type === 'boss') return pick(bosses.filter(foe => foe.act === room.act), rng);
  return pick(acts[room.act - 1].filter(foe => Boolean(foe.elite) === (room.type === 'elite')), rng);
}
export function nextPatternStep(battle) {
  return battle.foe.pattern[battle.cursor++ % battle.foe.pattern.length];
}
