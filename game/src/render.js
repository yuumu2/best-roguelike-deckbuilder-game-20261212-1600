import { CENSUS } from './config.js';
import { box, button, DARK, DISPLAY, LIGHT, line, paper, print, rosette } from './render_fx.js';
import { renderTable } from './render_table.js';
import { renderHand, renderOffers } from './render_hand.js';
import { renderMap, renderRoom } from './render_map.js';
import { renderDebrief } from './render_debrief.js';

export function render(ui, run) {
  const { ctx } = ui;
  ui.hits = [];
  paper(ctx);
  rosette(ctx, 66, 60, 26, '#9b3150');
  print(ctx, 106, 73, 'OVERPRINT ATELIER', 44, DARK, { face: DISPLAY });
  print(ctx, 1234, 45, 'LETTERPRESS TOWER  /  ACT ' + (run.room?.act || 1), 14, DARK, { align: 'right' });
  print(ctx, 1234, 72, 'HP ' + run.hp + '/' + run.maxHp + '     COIN ' + run.coin + '     DECK ' + run.deck.length, 17, DARK, { align: 'right' });
  line(ctx, 42, 91, 1238, 91, DARK, 2);
  if (run.screen === 'battle') {
    renderTable(ui, run);
    renderHand(ui, run);
  } else if (run.screen === 'map') renderMap(ui, run);
  else if (run.screen === 'reward' || run.screen === 'shop') renderOffers(ui, run);
  else if (run.screen === 'victory' || run.screen === 'defeat') renderDebrief(ui, run);
  else renderRoom(ui, run);
  box(ctx, 42, 669, 1196, 24, DARK, null);
  print(ctx, 640, 686, CENSUS, 13, LIGHT, { align: 'center' });
  if (run.staged && run.screen !== 'victory') button(ui, 1088, 632, 148, 28, 'NEW RUN', 'new');
}
