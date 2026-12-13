import { MIXES } from './config.js';
import { pick } from './random.js';

const tools = ["Registration Pin","Mirror Gauge","Satin Tape","Tympan Clip","Ink Thimble","Paper Spring","Proof Lens","Brass Shim","Chase Key","Acetate Sheet","Copper Dial","Foil Clip","Carbon Latch","Soot Gauge","Lead Spring","Pressure Dial","Drying Rack","Ink Cup","Wool Dauber","Counterweight","Proof Coin","Gilt Counter","Shop Bell","Brass Scale","Wood Block","Margin Stop","Gripper Arm","Feed Guide","Roller Brace","Locking Bar","Paper Comb","Felt Runner","Caliper","Steel Bed","Thread Gauge","Forme Hook"];
const types = ['REFLECT', 'REFLUX', 'ERASE', 'OVERLOAD', 'heal', 'coin', 'future', 'all'];
export const relics = tools.map((name, id) => {
  const type = types[Math.floor(id / 4)] || 'all';
  const amount = id < 32 ? 1 + id % 4 : 1;
  const rules = {
    heal: 'Heal ' + amount + ' HP after each mix.',
    coin: 'Earn ' + amount + ' coin after each mix.',
    future: '+' + amount + ' plate on NEXT and THEN.',
    all: '+' + amount + ' plate on any rewrite.',
  }[type] || '+' + amount + ' plate toward ' + type + '.';
  return { id, name, type, amount, rules };
}).concat([
  ['Index Tab', 'draw', 1, 'REFLECT'],
  ['Collating Fork', 'draw', 1, 'REFLUX'],
  ['Ratchet Pawl', 'surge', 1, 'OVERLOAD'],
  ['Drive Belt', 'surge', 1, 'ERASE'],
  ['Barbed Gripper', 'thorns', 2, 'REFLECT'],
  ['Serrated Gauge', 'thorns', 2, 'OVERLOAD'],
  ['Pumice Wheel', 'dim', 2, 'ERASE'],
  ['Phantom Blanket', 'dim', 2, 'REFLUX'],
  ['Reserve Jar', 'stock', 1, 'OVERLOAD'],
  ['Mixing Ladle', 'stock', 1, 'REFLECT'],
  ['Tint Screen', 'dim', 1, 'REFLECT'],
  ['Pigment Funnel', 'stock', 2, 'ERASE'],
].map(([name, verb, boost, mix], index) => ({
  id: tools.length + index, name, verb, boost, mix, type: 'verb', amount: 1,
  rules: '+' + boost + ' ' + verb.toUpperCase() + ' and +1 plate toward ' + mix + '.',
})));
export function awardRelic(run) {
  const available = relics.filter(relic => !run.relics.includes(relic));
  if (!available.length) return null;
  const relic = pick(available, run.rng);
  run.relics.push(relic);
  return relic;
}
export function plateBonus(run, mix, target) {
  if (!MIXES.includes(mix)) return 0;
  return run.relics.reduce((sum, relic) => sum + (relic.mix === mix || relic.type === mix || relic.type === 'all' || (target > 0 && relic.type === 'future') ? relic.amount : 0), 0);
}
export function verbBonus(run, verb) {
  return run.relics.reduce((sum, relic) => sum + (relic.verb === verb ? relic.boost : 0), 0);
}
export function mixBonus(run) {
  for (const relic of run.relics) {
    if (relic.type === 'heal') run.hp = Math.min(run.maxHp, run.hp + relic.amount);
    if (relic.type === 'coin') run.coin += relic.amount;
  }
}
