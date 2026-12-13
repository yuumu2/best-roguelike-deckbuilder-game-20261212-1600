import { awardRelic } from './relics.js';
import { pick } from './random.js';

const titles = ["The Errata Clerk","A Torn Folio","The Ink Auction","A Box of Sorts","A Fresh Blanket","The Blind Proof","Water on the Bed","The Rag Gatherer","An Unsigned Print","The Night Shift","The Foundry Bell","A Dry Roller","The Bookseller","Beneath the Galley","The Scrap Drawer","The Chapel Door","A Mislaid Quoin","The Gold Invoice","First Impression","The Locked Cabinet","Offcuts","Ink in the Gutter","A Quiet Bench","The Dealer’s Proof","An Unbound Book","The Compositor","Last Copy"];
const trades = [
  ['A journeyman offers a tool for a little blood.', 'Trade HP for a relic'],
  ['A collector pays for paper stained with living ink.', 'Trade HP for coin'],
  ['The keeper can bind a dressing from clean offcuts.', 'Pay coin to heal'],
];
export const events = titles.map((name, id) => {
  const kind = id % trades.length;
  const [text, action] = trades[kind];
  const cost = kind === 2 ? 8 + id % 7 : 3 + id % 7;
  const amount = 12 + id % 11;
  const price = cost + (kind === 2 ? ' COIN' : ' HP');
  const benefit = kind === 0 ? '1 RELIC' : amount + (kind === 1 ? ' COIN' : ' HP');
  return { name, text, action, kind, cost, amount, price, benefit };
});
export const openEvent = rng => pick(events, rng);
export function resolveEvent(run) {
  const { kind, cost, amount } = run.event;
  if (kind === 2) {
    if (run.coin < cost) return false;
    run.coin -= cost;
    run.hp = Math.min(run.maxHp, run.hp + amount);
  } else {
    if (run.hp <= cost) return false;
    run.hp -= cost;
    if (kind === 0) awardRelic(run);
    else run.coin += amount;
  }
  return true;
}
