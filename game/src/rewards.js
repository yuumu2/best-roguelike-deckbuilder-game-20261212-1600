import { cards } from './deck.js';
import { pick, shuffle } from './random.js';

export function draftOffers(rng) {
  const anchor = pick(cards.filter(card => card.bend), rng);
  const others = shuffle(cards.filter(card => card !== anchor), rng).slice(0, 2);
  return shuffle([anchor, ...others], rng).map(card => card.id);
}
