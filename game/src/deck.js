import cyan from './cards_cyan.js';
import magenta from './cards_magenta.js';
import yellow from './cards_yellow.js';
import black from './cards_black.js';
import { HAND_LIMIT, RULES } from './config.js';
import { shuffle } from './random.js';

export const cards = [...cyan, ...magenta, ...yellow, ...black];
const byId = new Map(cards.map(card => [card.id, card]));
export const starter = [
  'cyan-1', 'magenta-1', 'yellow-1', 'black-1', 'black-2', 'cyan-1',
  'magenta-1', 'yellow-1', 'black-1', 'black-2', 'cyan-2', 'yellow-2',
];
export function getCard(id) {
  const card = byId.get(id.replace(/\+$/, ''));
  return id.endsWith('+') ? { ...card, ...card.upgrade, id, name: card.name + ' +' } : card;
}
export function drawHand(piles, rng) {
  drawCards(piles, rng, Math.max(0, RULES.hand - piles.hand.length));
}
export function drawCards(piles, rng, count) {
  const limit = Math.min(HAND_LIMIT, piles.hand.length + count);
  while (piles.hand.length < limit) {
    if (!piles.draw.length && piles.discard.length) {
      piles.draw = shuffle(piles.discard, rng);
      piles.discard = [];
    }
    if (!piles.draw.length) break;
    piles.hand.push(piles.draw.pop());
  }
}
export function upgradeAt(deck, index) {
  const id = deck[index];
  if (!id || id.endsWith('+') || !getCard(id).upgrade) return false;
  deck[index] += '+';
  return true;
}
