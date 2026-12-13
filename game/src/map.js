import { RULES } from './config.js';
import { seeded, shuffle } from './random.js';

export const rooms = {
  battle: { label: 'BATTLE', symbol: '×', color: '#a53846' },
  elite: { label: 'ELITE', symbol: '◆', color: '#7a334b' },
  shop: { label: 'PRESS-SHOP', symbol: '¤', color: '#966709' },
  event: { label: 'EVENT', symbol: '?', color: '#655875' },
  rest: { label: 'REST', symbol: '+', color: '#21727a' },
  boss: { label: 'BOSS', symbol: '♜', color: '#29242a' },
};
const rows = [
  ['event', 'battle', 'battle'], ['battle', 'elite', 'shop'],
  ['event', 'battle', 'elite'], ['rest', 'shop', 'rest'], ['boss'],
];
export function buildMap(seed) {
  const rng = seeded(seed);
  return Array.from({ length: RULES.acts * RULES.floors }, (_, floor) => {
    const types = rows[floor % RULES.floors];
    const shuffled = floor % RULES.floors === 0 ? types : shuffle(types, rng);
    return shuffled.map((type, index) => {
      const lane = type === 'boss' ? 1 : index;
      return { id: floor + '-' + lane, act: Math.floor(floor / RULES.floors) + 1, floor, lane, type };
    });
  });
}
export function connects(from, to) {
  return to.floor === from.floor + 1 && Math.abs(to.lane - from.lane) <= 1;
}
export function availableRooms(run) {
  const floor = run.map[run.route.length] || [];
  return run.room ? floor.filter(room => connects(run.room, room)) : floor;
}
