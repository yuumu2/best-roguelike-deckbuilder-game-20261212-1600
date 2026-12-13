import { awardRelic } from './relics.js';
import { pick } from './random.js';
import { getCard, upgradeAt } from './deck.js';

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
}).concat([
  { name: 'The Collator’s Tip', text: 'A stack of indexing plates is missing its top sheet.', action: 'Buy Proof Window', kind: 'card', cost: 9, card: 'cyan-37', benefit: 'PROOF WINDOW' },
  { name: 'The Tram Belt', text: 'A spare treadle can still drive a small press.', action: 'Buy Crimson Treadle', kind: 'card', cost: 12, card: 'magenta-38', benefit: 'CRIMSON TREADLE' },
  { name: 'The Splintered Rack', text: 'One barbed plate can be pried free from the cracked type case.', action: 'Buy Burr of Brass', kind: 'card', cost: 10, card: 'yellow-39', benefit: 'BURR OF BRASS' },
  { name: 'The Pumice Seller', text: 'The seller buffs a thin wiping pad until it catches the light.', action: 'Buy Pumice Pad', kind: 'card', cost: 11, card: 'black-40', benefit: 'PUMICE PAD' },
  { name: 'A Jar in the Cellar', text: 'The pigment has settled, and there is enough left to refill a plate.', action: 'Buy Copper Reservoir', kind: 'card', cost: 14, card: 'cyan-41', benefit: 'COPPER RESERVOIR' },
  { name: 'The Plate Doctor', text: 'A burin and a steady hand can deepen a worn design.', action: 'Upgrade first plate', kind: 'upgrade', cost: 18, benefit: '1 UPGRADE' },
  { name: 'The Salvage Basket', text: 'The ragpicker offers cash for the last plate in your case.', action: 'Sell last card', kind: 'salvage', cost: 0, amount: 23, benefit: '23 COIN' },
  { name: 'The Platen Accident', text: 'Keep the press running while the operator dresses a cut.', action: 'Work the platen', kind: 'shift', cost: 5, amount: 21, benefit: '21 COIN + 1 RELIC' },
  { name: 'The Spare Case', text: 'The toolmaker bundles a spare jar with a ready-cut stock plate.', action: 'Buy stock bundle', kind: 'bundle', cost: 24, card: 'black-41', benefit: 'CARBON RESERVOIR + 1 RELIC' },
].map(event => ({
  ...event, price: event.kind === 'shift' ? event.cost + ' HP' : event.kind === 'salvage' ? 'LAST CARD' : event.cost + ' COIN',
})));
export const openEvent = rng => pick(events, rng);
const upgradeTarget = run => run.deck.findIndex(id => !id.endsWith('+') && getCard(id).upgrade);
export function canResolveEvent(run) {
  const { kind, cost } = run.event;
  if (kind === 'salvage') return run.deck.length > 5;
  if (kind === 'upgrade') return run.coin >= cost && upgradeTarget(run) >= 0;
  if ([0, 1, 'shift'].includes(kind)) return run.hp > cost;
  return run.coin >= cost;
}
export function resolveEvent(run) {
  if (!canResolveEvent(run)) return false;
  const { kind, cost, amount, card } = run.event;
  switch (kind) {
    case 0: run.hp -= cost; awardRelic(run); break;
    case 1: run.hp -= cost; run.coin += amount; break;
    case 2: run.coin -= cost; run.hp = Math.min(run.maxHp, run.hp + amount); break;
    case 'salvage': run.deck.pop(); run.coin += amount; break;
    case 'shift': run.hp -= cost; run.coin += amount; awardRelic(run); break;
    case 'upgrade': run.coin -= cost; upgradeAt(run.deck, upgradeTarget(run)); break;
    case 'card': run.coin -= cost; run.deck.push(card); break;
    case 'bundle': run.coin -= cost; run.deck.push(card); awardRelic(run); break;
  }
  return true;
}
