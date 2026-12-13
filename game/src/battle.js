import { RULES } from './config.js';
import { shuffle } from './random.js';
import { getCard, drawHand } from './deck.js';
import { openIntents, advanceIntents } from './intents.js';
import { applyPlate, mixingRule, impact } from './overprint.js';
import { nextPatternStep } from './ai.js';
import { plateBonus, mixBonus } from './relics.js';

export function startBattle(run, foe) {
  run.battle = {
    foe, hp: foe.hp, shield: 0, press: RULES.press, turn: 1, cursor: 3,
    intents: openIntents(foe), hand: [], discard: [], draw: shuffle(run.deck, run.rng),
  };
  run.ledger.turns++;
  run.target = 0;
  drawHand(run.battle, run.rng);
  run.screen = 'battle';
}
export function preview(run, card) {
  const intent = run.battle.intents[run.target];
  const rule = mixingRule(intent.ink, card.ink);
  const plate = card.plate ? card.plate + plateBonus(run, rule, run.target) + Number(Boolean(card.bend && card.bend === rule)) : 0;
  return { ...applyPlate(intent, card.ink, plate), plate };
}
export function playCard(run, index) {
  const battle = run.battle;
  if (!battle.hand[index] || battle.hp <= 0) return false;
  const card = getCard(battle.hand[index]);
  if (card.cost > battle.press) return false;
  const result = preview(run, card);
  battle.press -= card.cost;
  battle.discard.push(...battle.hand.splice(index, 1));
  run.ledger.played++;
  if (card.effect === 'damage') battle.hp = Math.max(0, battle.hp - card.amount);
  if (card.effect === 'shield') battle.shield += card.amount;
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
  battle.hp = Math.max(0, battle.hp - (result.foe || 0));
  run.hp = Math.min(run.maxHp, Math.max(0, run.hp - Math.max(0, (result.player || 0) - battle.shield) + (result.heal || 0)));
  run.notice = battle.intents[0].mode + ' resolved.';
  if (!run.hp || !battle.hp) return;
  battle.intents = advanceIntents(battle.intents, nextPatternStep(battle));
  battle.discard.push(...battle.hand);
  battle.hand = [];
  drawHand(battle, run.rng);
  battle.press = RULES.press;
  battle.turn++;
  run.ledger.turns++;
  battle.shield = 0;
  run.target = 0;
}
