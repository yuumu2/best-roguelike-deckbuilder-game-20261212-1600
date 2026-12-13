import { INKS, RULES } from './config.js';
import { getCard } from './deck.js';
import { box, button, DARK, DISPLAY, hit, LIGHT, line, MUTED, print, raisedBox, rosette, wrap } from './render_fx.js';

function cardFace(ui, card, x, y, w, h, shortcut, active, large) {
  const { ctx } = ui;
  const color = INKS[card.ink];
  const compact = w < 215;
  raisedBox(ctx, x, y, w, h, active ? '#fff3dc' : '#eee0c6', color);
  box(ctx, x, y, w, 29, color, null);
  print(ctx, x + 10, y + 20, shortcut + (compact ? ' ' : '  /  ') + card.ink, compact ? 11 : 13, LIGHT);
  print(ctx, x + w - 10, y + 20, card.cost + ' PRESS', compact ? 10 : 13, LIGHT, { align: 'right' });
  if (large) {
    box(ctx, x + 12, y + 40, w - 24, 125, '#e9d8ba', color);
    rosette(ctx, x + w / 2, y + 103, 52, color);
    print(ctx, x + w / 2, y + 114, '+' + card.plate, 34, DARK, { face: DISPLAY, align: 'center' });
  }
  const top = large ? y + 201 : compact ? y + 54 : y + 62;
  const nameSize = large ? 27 : compact ? 14 : card.name.length > 17 ? 18 : 22;
  print(ctx, x + 11, top, card.name, nameSize, DARK, { face: DISPLAY });
  line(ctx, x + 11, top + 10, x + w - 11, top + 10, '#bca584');
  wrap(ctx, x + 11, top + (compact ? 24 : 31), card.rules, w - 22, compact ? 10 : card.rules.length > 55 && !large ? 12 : 14);
  print(ctx, x + 11, y + h - 12, card.plate ? 'PLATE +' + card.plate : 'PRESS TOOL', 13, color);
  print(ctx, x + w - 11, y + h - 12, card.rarity.toUpperCase(), 12, MUTED, { align: 'right' });
}
export function renderHand(ui, run) {
  const { ctx } = ui;
  const battle = run.battle;
  print(ctx, 43, 455, 'HAND ' + battle.hand.length + ' / DRAW ' + battle.draw.length + ' / DISCARD ' + battle.discard.length, 15);
  print(ctx, 1240, 455, 'PRESS ' + battle.press + '/' + RULES.press + '    SHIELD ' + battle.shield + '    TURN ' + battle.turn, 15, DARK, { align: 'right' });
  const buffs = [battle.thorns && 'THORNS ' + battle.thorns, battle.stock && 'INK STOCK ' + battle.stock].filter(Boolean);
  if (buffs.length) print(ctx, 680, 455, buffs.join('    '), 14, DARK, { align: 'center' });
  const slot = Math.floor(1205 / Math.max(RULES.hand, battle.hand.length));
  battle.hand.forEach((id, index) => {
    const x = 42 + index * slot;
    const card = getCard(id);
    cardFace(ui, card, x, 467, slot - 12, 150, index + 1, battle.press >= card.cost, false);
    if (battle.press >= card.cost) hit(ui, x, 467, slot - 12, 150, 'card:' + index);
  });
  print(ctx, 43, 650, run.notice || 'Click a card or press 1–5 to print it.  ·  Enter ends the turn.', 14, MUTED);
  button(ui, 901, 628, 174, 32, 'END TURN  ↵', 'end');
}
export function renderOffers(ui, run) {
  const { ctx } = ui;
  const shop = run.screen === 'shop';
  print(ctx, 43, 151, shop ? 'The press-shop' : 'Draft an impression', 52, DARK, { face: DISPLAY });
  print(ctx, 46, 178, shop ? RULES.shopPrice + ' COIN PER PLATE' : 'CHOOSE ONE PLATE FOR YOUR DECK', 15, MUTED);
  print(ctx, 1236, 172, 'DECK ' + run.deck.length + ' / DISCARD ' + (run.battle?.discard.length || 0), 16, DARK, { align: 'right' });
  run.offers.forEach((id, index) => {
    const x = 80 + index * 393;
    const card = getCard(id);
    cardFace(ui, card, x, 204, 333, 315, index + 1, true, true);
    box(ctx, x, 532, 333, 34, INKS[card.ink], null);
    const specialty = card.bend ? 'MIX RULE  /  ' + card.bend : 'EFFECT  /  ' + card.effect.toUpperCase();
    print(ctx, x + 166, 554, specialty, 15, LIGHT, { align: 'center' });
    button(ui, x, 577, 333, 34, shop ? 'BUY PLATE' : 'DRAFT PLATE', 'offer:' + index, shop && run.coin < RULES.shopPrice);
  });
  button(ui, 43, 632, 150, 28, shop ? 'LEAVE SHOP' : 'SKIP DRAFT', 'continue');
}
