import { MIXES, RULES } from './config.js';
import { seeded } from './random.js';

export function createRun(seed, deck, map) {
  return {
    seed, rng: seeded(seed), screen: 'map', hp: RULES.hp, maxHp: RULES.hp,
    coin: RULES.coin, deck: [...deck], map, route: [], relics: [],
    room: null, battle: null, offers: [], target: 0, notice: '', modal: '',
    ledger: { played: 0, reflected: 0, turns: 0, mixes: Object.fromEntries(MIXES.map(mix => [mix, 0])) },
  };
}
