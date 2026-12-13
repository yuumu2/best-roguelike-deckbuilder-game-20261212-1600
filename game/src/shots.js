import { starter } from './deck.js';
import first from './foes_act1.js';
import { startBattle } from './battle.js';
import { buildMap, connects } from './map.js';
import { createRun } from './state.js';
import { relics } from './relics.js';

const seed = 2427;
const cover = ['cyan-1', 'magenta-1', 'yellow-1', 'black-1', 'black-2'];
const opening = [...cover, ...starter.slice(5)];
const draft = ['cyan-2', 'magenta-2', 'yellow-2'];

export function stagedRun(scene) {
  const run = createRun(seed, opening, buildMap(seed));
  run.staged = true;
  const place = room => {
    run.room = room;
    run.route.push(room.id);
  };
  place(run.map[0][1]);
  startBattle(run, first[0]);
  Object.assign(run.battle, { press: 2, hand: [...cover], draw: opening.slice(5, 11), discard: [opening[11]] });
  run.ledger.played = 1;
  if (scene === 1) return run;
  run.coin += 18;
  run.ledger = { played: 6, turns: 3, reflected: 9, mixes: { REFLECT: 1, REFLUX: 0, ERASE: 0, OVERLOAD: 1 } };
  run.screen = 'map';
  run.relics.push(relics[16]);
  if (scene === 2) return run;
  place(run.map[1].find(room => room.type === 'elite'));
  startBattle(run, first[15]);
  Object.assign(run.battle, { hp: 0, discard: [...opening.slice(0, 7)], hand: opening.slice(7, 10), draw: opening.slice(10) });
  run.coin += 30;
  run.hp = 57;
  run.relics.push(relics[8]);
  run.ledger = { played: 13, turns: 7, reflected: 21, mixes: { REFLECT: 2, REFLUX: 1, ERASE: 1, OVERLOAD: 2 } };
  run.offers = [...draft];
  run.screen = 'reward';
  if (scene === 3) return run;

  for (const row of run.map.slice(2)) {
    const connected = row.filter(room => connects(run.room, room));
    place(connected.find(room => ['battle', 'elite', 'boss'].includes(room.type)) || connected[0]);
  }
  run.deck.push(...Array.from({ length: 11 }, (_, index) => draft[index % draft.length]));
  run.relics.push(relics[24], relics[12]);
  run.hp = 23;
  run.coin = 184;
  run.screen = 'victory';
  run.ledger = { played: 100, turns: 55, reflected: 210, mixes: { REFLECT: 18, REFLUX: 9, ERASE: 8, OVERLOAD: 10 } };
  return run;
}
