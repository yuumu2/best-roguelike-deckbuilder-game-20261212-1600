import { INKS, POSITIONS } from './config.js';
import { getCard } from './deck.js';
import { preview } from './battle.js';
import { intentTotal } from './intents.js';
import { box, DARK, DISPLAY, hit, LIGHT, line, MUTED, print, raisedBox, rosette } from './render_fx.js';

const mixInk = { REFLECT: '#c6aff2', REFLUX: '#ffaca4', ERASE: '#a9d69a', OVERLOAD: '#e1d2df' };

function wasp(ctx, x, y) {
  ctx.save();
  ctx.translate(x, y);
  rosette(ctx, 0, 0, 75, '#c78b83');
  for (const side of [-1, 1]) {
    ctx.save();
    ctx.scale(side, 1);
    ctx.fillStyle = '#d7b7a0';
    ctx.strokeStyle = DARK;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(4, 3);
    ctx.quadraticCurveTo(36, -43, 76, -39);
    ctx.quadraticCurveTo(65, -7, 18, 14);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    for (let i = 0; i < 7; i++) line(ctx, 9, 7, 33 + i * 6, -27 - i * 1.5, '#715653');
    line(ctx, 3, -28, 20, -54, DARK, 2);
    for (let i = 0; i < 3; i++) {
      line(ctx, 7, i * 11, 34 + i * 4, 18 + i * 10, DARK, 2);
      line(ctx, 34 + i * 4, 18 + i * 10, 42 + i * 6, 39 + i * 9, DARK);
    }
    ctx.restore();
  }
  ctx.fillStyle = DARK;
  ctx.beginPath();
  ctx.ellipse(0, 10, 15, 35, 0, 0, Math.PI * 2);
  ctx.ellipse(0, -25, 13, 12, 0, 0, Math.PI * 2);
  ctx.fill();
  for (let i = 0; i < 4; i++) line(ctx, -12 + i, 7 + i * 9, 12 - i, 7 + i * 9, '#bc633f', 4);
  line(ctx, 0, 40, 0, 57, DARK, 3);
  ctx.restore();
}
export function renderTable(ui, run) {
  const { ctx } = ui;
  const battle = run.battle;
  const { foe } = battle;
  const accent = INKS[foe.affinity];
  box(ctx, 42, 106, 301, 280, '#e9d5b2');
  box(ctx, 49, 113, 287, 266, null, '#a99172');
  print(ctx, 62, 137, foe.affinity + ' STOCK', 13, accent);
  if (foe.name === 'Paper Wasp') wasp(ctx, 191, 223);
  else {
    rosette(ctx, 191, 222, 72, accent);
    rosette(ctx, 191, 222, 50, DARK);
    rosette(ctx, 191, 222, 24, accent);
  }
  print(ctx, 192, 333, foe.name, foe.name.length > 16 ? 23 : 32, DARK, { face: DISPLAY, align: 'center' });
  print(ctx, 192, 361, 'FOE HP ' + battle.hp + '/' + foe.hp, 15, accent, { align: 'center' });
  box(ctx, 360, 106, 878, 280, '#f9ecd0');
  print(ctx, 380, 140, 'ENEMY IMPOSITION', 15, DARK);
  print(ctx, 380, 163, 'Select NOW, NEXT or THEN to aim a plate.', 14, MUTED);
  const total = battle.intents.reduce((sum, intent) => sum + intentTotal(intent), 0);
  print(ctx, 1052, 148, 'INTENT TOTAL', 16, DARK, { align: 'right' });
  print(ctx, 1217, 173, String(total).padStart(2, '0'), 76, DARK, { face: DISPLAY, align: 'right' });
  const selected = getCard(battle.hand[ui.hoverCard] || battle.hand[0] || 'black-2');
  const result = preview(run, selected);
  battle.intents.forEach((intent, index) => {
    const x = 377 + index * 282;
    const aimed = run.target === index;
    const color = INKS[intent.ink];
    raisedBox(ctx, x, 190, 272, 175, aimed ? '#eddbb9' : '#f8ecd5', aimed ? DARK : '#ad9276');
    box(ctx, x, 190, 272, 31, color, null);
    print(ctx, x + 13, 211, POSITIONS[index], 16, LIGHT);
    print(ctx, x + 259, 211, intent.ink, 13, LIGHT, { align: 'right' });
    print(ctx, x + 15, 291, String(intent.value), 62, color, { face: DISPLAY });
    const special = { multi: 'STRIKE ×' + intent.modifier, resist: 'DIM RESIST', stock: 'STOCK +' + intent.modifier };
    const caption = intent.mode === 'STRIKE' ? special[intent.kind] || intent.mode : intent.mode;
    print(ctx, x + 257, 260, caption, 17, DARK, { align: 'right' });
    const flips = aimed && result.mix;
    print(ctx, x + 257, 287, flips ? '0 LEFT · FLIPS' : intent.left + ' LEFT', 15, DARK, { align: 'right' });
    line(ctx, x + 13, 312, x + 259, 312, '#aa8d74');
    const proof = aimed && result.plate && intent.mode === 'STRIKE';
    const after = result.intent.mode === 'STRIKE' ? result.intent.left + ' LEFT' : result.intent.mode + ' ' + result.intent.value + ' / 0 LEFT';
    print(ctx, x + 13, 341, proof ? '+' + result.plate + ' INK  →  ' + after : intent.mode !== 'STRIKE' ? 'REWRITE LOCKED' : aimed ? 'TARGET SELECTED' : 'AIM PLATE HERE', 13, proof ? '#8c254a' : MUTED);
    hit(ui, x, 190, 272, 175, 'target:' + index);
  });
  const before = battle.intents[run.target];
  const shield = selected.effect === 'shield' ? selected.amount : battle.shield;
  box(ctx, 42, 397, 1196, 35, DARK, null);
  if (result.plate && before.mode === 'STRIKE') {
    const arithmetic = 'PLAN: PRESS ' + result.base + ' + PLATE ' + result.plate + ' = ' + (result.base + result.plate) + ' → ';
    const payoff = result.intent.mode + ' ' + result.intent.value;
    const followup = ' · SHIELD ' + shield + ' · ' + before.left + ' LEFT';
    print(ctx, 57, 420, arithmetic, 16, LIGHT);
    const payoffX = 57 + ctx.measureText(arithmetic).width;
    print(ctx, payoffX, 420, payoff, 18, mixInk[result.mix] || LIGHT, { weight: '900' });
    print(ctx, payoffX + ctx.measureText(payoff).width, 420, followup, 16, LIGHT);
  } else {
    print(ctx, 57, 420, 'PLAN: ' + selected.rules + '  ·  ' + POSITIONS[run.target] + ' ' + before.mode, 16, LIGHT);
  }
}
