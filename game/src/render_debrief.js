import { scoreRun } from './scoring.js';
import { chase, number } from './chase.js';
import { renderMap } from './render_map.js';
import { box, button, DARK, DISPLAY, LIGHT, line, MUTED, print, rosette } from './render_fx.js';

export function renderDebrief(ui, run) {
  const { ctx } = ui;
  const win = run.screen === 'victory';
  const score = scoreRun(run);
  renderMap(ui, run, true);
  box(ctx, 23, 94, 1234, 566, '#24192099', null);
  box(ctx, 212, 112, 856, 536, '#f7ebd3');
  box(ctx, 220, 120, 840, 520, null, '#9a7567');
  rosette(ctx, 967, 183, 40, '#a82753');
  print(ctx, 250, 150, win ? 'VICTORY IMPRESSION' : 'RUN ENDED', 15, '#9b3150');
  print(ctx, 248, 211, win ? 'Tower complete' : 'The press falls silent', 51, DARK, { face: DISPLAY });
  print(ctx, 252, 247, 'RUN SCORE', 15, MUTED);
  print(ctx, 252, 329, number(score.total), 87, DARK, { face: DISPLAY });
  print(ctx, 256, 368, run.route.length + ' / ' + run.map.length + ' ROOMS', 15, MUTED);
  line(ctx, 545, 230, 545, 538, '#a88773');
  print(ctx, 578, 250, 'RUN LEDGER', 14, MUTED);
  print(ctx, 1024, 250, 'POINTS', 14, MUTED, { align: 'right' });
  score.rows.forEach((row, index) => {
    const y = 279 + index * 31;
    if (index % 2 === 0) box(ctx, 568, y - 19, 466, 28, '#eadbc2', null);
    print(ctx, 578, y, row.label, 15);
    print(ctx, 925, y, row.count + ' × ' + row.rate, 15, MUTED, { align: 'right' });
    print(ctx, 1024, y, number(row.points), 15, DARK, { align: 'right' });
  });
  box(ctx, 251, 548, 778, 33, DARK, null);
  print(ctx, 640, 570, chase(score.total), 15, LIGHT, { align: 'center' });
  button(ui, 540, 594, 200, 31, 'NEW RUN', 'new');
}
