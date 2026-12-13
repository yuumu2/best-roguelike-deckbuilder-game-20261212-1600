import { RULES } from './config.js';
import { shuffle } from './random.js';
import { getCard, drawCards, drawHand } from './deck.js';
import { openIntents, advanceIntents } from './intents.js';
import { applyPlate, dimIntent, mixingRule, impact } from './overprint.js';
import { nextPatternStep } from './ai.js';
import { plateBonus, mixBonus, verbBonus } from './relics.js';

export function startBattle(run, foe) {
  run.battle = {
    foe, hp: foe.hp, shield: 0, press: RULES.press, turn: 1, cursor: 3,
    intents: openIntents(foe), hand: [], discard: [], draw: shuffle(run.deck, run.rng),
    thorns: 0, stock: 0,
  };
  run.ledger.turns++;
  run.target = 0;
  drawHand(run.battle, run.rng);
  run.screen = 'battle';
}
export function preview(run, card) {
  const battle = run.battle;
  const amount = card.amount + verbBonus(run, card.effect);
  const original = battle.intents[run.target];
  const intent = card.effect === 'dim' ? dimIntent(original, amount) : original;
  const rule = mixingRule(intent.ink, card.ink);
  const stock = card.plate && rule && rule !== 'DEEPEN' && intent.mode === 'STRIKE' ? battle.stock : 0;
  const plate = card.plate ? card.plate + stock + plateBonus(run, rule, run.target) + Number(Boolean(card.bend && card.bend === rule)) : 0;
  return { ...applyPlate(intent, card.ink, plate), plate, stock, amount, base: intent.value };
}
export function playCard(run, index) {
  const battle = run.battle;
  if (!battle.hand[index] || battle.hp <= 0) return false;
  const card = getCard(battle.hand[index]);
  if (card.cost > battle.press) return false;
  const result = preview(run, card);
  battle.press -= card.cost;
  battle.hand.splice(index, 1);
  run.ledger.played++;
  battle.stock -= result.stock;
  switch (card.effect) {
    case 'damage': battle.hp = Math.max(0, battle.hp - result.amount); break;
    case 'shield': battle.shield += result.amount; break;
    case 'draw': drawCards(battle, run.rng, result.amount); break;
    case 'surge': battle.press += result.amount; break;
    case 'thorns': battle.thorns += result.amount; break;
    case 'stock': battle.stock += result.amount; break;
  }
  battle.discard.push(card.id);
  battle.intents[run.target] = result.intent;
  if (result.mix) {
    run.ledger.mixes[result.mix]++;
    mixBonus(run, result.mix);
  }
  run.notice = result.mix ? result.mix + ' locked into the queue.' : card.rules;
  return true;
}
export function endTurn(run) {
  const battle = run.battle;
  const result = impact(battle.intents[0]);
  run.ledger.reflected += Math.min(battle.hp, result.reflected || 0);
  const unblocked = result.player ? Math.max(0, result.hits - Math.floor(battle.shield / result.player)) : 0;
  battle.hp = Math.max(0, battle.hp - (result.foe || 0) - unblocked * battle.thorns);
  const damage = Math.max(0, (result.player || 0) * (result.hits || 0) - battle.shield);
  run.hp = Math.min(run.maxHp, Math.max(0, run.hp - damage + (result.heal || 0)));
  run.notice = battle.intents[0].mode + ' resolved.';
  if (!run.hp || !battle.hp) return;
  battle.intents = advanceIntents(battle.intents, nextPatternStep(battle));
  if (result.stock) {
    const next = battle.intents.find(intent => intent.mode === 'STRIKE');
    if (next) next.value += result.stock;
  }
  battle.discard.push(...battle.hand);
  battle.hand = [];
  drawHand(battle, run.rng);
  battle.press = RULES.press;
  battle.turn++;
  run.ledger.turns++;
  battle.shield = 0;
  battle.thorns = 0;
  run.target = 0;
}
