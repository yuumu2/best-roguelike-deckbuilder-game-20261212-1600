import { cards } from './deck.js';
import { shuffle } from './random.js';

export function draftOffers(rng) {
  const bends = ['REFLECT', 'REFLUX', 'ERASE', 'OVERLOAD'];
  return shuffle(bends, rng).slice(0, 3).map(bend =>
    shuffle(cards.filter(card => card.bend === bend), rng)[0].id);
}
