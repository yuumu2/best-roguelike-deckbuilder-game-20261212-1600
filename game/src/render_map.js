import { RULES } from './config.js';
import { getCard } from './deck.js';
import { canResolveEvent } from './events.js';
import { availableRooms, connects, rooms } from './map.js';
import { box, button, DARK, DISPLAY, hit, LIGHT, line, MUTED, print, rosette, wrap } from './render_fx.js';

const actNames = ['The Composing Room', 'The Etching Floor', 'The Master Press'];
const coordinate = room => [81 + room.floor * 79.8, 280 + room.lane * 70];
export function renderMap(ui, run, backdrop = false) {
  const { ctx } = ui;
  const available = backdrop ? [] : availableRooms(run);
  const visited = new Set(run.route);
  print(ctx, 43, 151, 'The letterpress tower', 52, DARK, { face: DISPLAY });
  print(ctx, 46, 181, 'ROUTE  ' + run.route.length + ' / ' + run.map.length + ' ROOMS', 15, MUTED);
  if (!backdrop) print(ctx, 1235, 180, 'Choose a connected room.', 15, MUTED, { align: 'right' });
  for (let i = 0; i < RULES.acts; i++) {
    const x = 42 + i * 399;
    box(ctx, x, 200, 397, 297, ['#f5e5cc', '#edddc5', '#e8d6bc'][i], '#9e8169');
    print(ctx, x + 15, 224, 'ACT ' + (i + 1), 12, MUTED);
    print(ctx, x + 15, 248, actNames[i], 22, DARK, { face: DISPLAY });
  }
  for (const row of run.map.slice(0, -1)) {
    for (const from of row) {
      for (const to of run.map[from.floor + 1]) {
        if (!connects(from, to)) continue;
        const [x, y] = coordinate(from);
        const [x2, y2] = coordinate(to);
        const path = visited.has(from.id) && visited.has(to.id);
        const approach = run.room?.id === from.id && available.includes(to);
        line(ctx, x, y, x2, y2, path || approach ? '#9d3151' : '#b5a08a', path ? 5 : approach ? 3 : 1);
      }
    }
  }
  for (const room of run.map.flat()) {
    const [x, y] = coordinate(room);
    const enabled = available.includes(room);
    const done = visited.has(room.id);
    const type = rooms[room.type];
    const here = run.room?.id === room.id;
    if (here) box(ctx, x - 25, y - 25, 50, 50, null, '#a82753');
    box(ctx, x - 18, y - 18, 36, 36, enabled || done ? type.color : '#f5e9d3', type.color);
    print(ctx, x, y + 8, type.symbol, 24, enabled || done ? LIGHT : type.color, { align: 'center', face: DISPLAY });
    if (enabled) hit(ui, x - 23, y - 23, 46, 46, 'room:' + room.id);
  }
  Object.values(rooms).forEach((type, index) => {
    const x = 52 + index * 197;
    print(ctx, x, 532, type.symbol, 24, type.color, { face: DISPLAY });
    print(ctx, x + 28, 531, type.label, 13, DARK);
  });
  box(ctx, 42, 550, 1196, 71, '#e8d8bc', '#9e8169');
  print(ctx, 58, 574, 'RELIC RAIL', 13, MUTED);
  print(ctx, 58, 601, run.relics.length + ' TOOLS', 16);
  if (!run.relics.length) print(ctx, 202, 601, 'Win elite battles to collect press tools.', 14, MUTED);
  run.relics.slice(0, 9).forEach((tool, index) => {
    const x = 200 + index * 113;
    rosette(ctx, x + 16, 572, 13, '#983354');
    wrap(ctx, x, 599, tool.name, 107, 12);
  });
  if (!backdrop && run.relics.length) button(ui, 43, 632, 150, 28, run.modal ? 'CLOSE TOOLS' : 'INSPECT TOOLS', 'tools');
  if (!backdrop && run.modal) {
    box(ctx, 330, 159, 620, 435, '#fbefd7');
    print(ctx, 355, 197, 'Press tools', 33, DARK, { face: DISPLAY });
    run.relics.slice(run.toolPage || 0, (run.toolPage || 0) + 9).forEach((tool, index) => {
      print(ctx, 355, 230 + index * 34, tool.name, 14);
      print(ctx, 540, 230 + index * 34, tool.rules, 13, MUTED);
    });
    button(ui, 690, 547, 112, 30, 'PREVIOUS', 'toolprev', !run.toolPage);
    button(ui, 813, 547, 112, 30, 'NEXT', 'toolnext', (run.toolPage || 0) + 9 >= run.relics.length);
  }
}
export function renderRoom(ui, run) {
  const { ctx } = ui;
  const event = run.event;
  box(ctx, 92, 132, 1096, 474, '#f8ebd2');
  rosette(ctx, 1044, 369, 105, '#a77471');
  if (run.screen === 'event') {
    print(ctx, 130, 223, event.name, 45, DARK, { face: DISPLAY });
    print(ctx, 132, 287, event.text, 17, MUTED);
    print(ctx, 132, 330, event.price + '  →  ' + event.benefit, 21);
    button(ui, 132, 388, 270, 42, event.action.toUpperCase(), 'event', !canResolveEvent(run));
  } else {
    print(ctx, 130, 200, 'The drying bench', 42, DARK, { face: DISPLAY });
    print(ctx, 132, 234, 'Upgrade a plate or recover HP.', 17, MUTED);
    const upgrades = run.deck.map((id, index) => ({ id, index })).filter(({ id }) => !id.endsWith('+') && getCard(id).upgrade);
    const offset = run.restPage || 0;
    upgrades.slice(offset, offset + 12).forEach(({ id, index }, slot) =>
      button(ui, 132 + (slot % 3) * 239, 270 + Math.floor(slot / 3) * 45, 222, 36, getCard(id).name.toUpperCase() + ' +', 'upgrade:' + index));
    if (offset) button(ui, 132, 470, 106, 32, 'PREVIOUS', 'restprev');
    if (offset + 12 < upgrades.length) button(ui, 245, 470, 106, 32, 'NEXT', 'restnext');
    button(ui, 132, 522, 210, 42, 'RECOVER ' + RULES.restHeal + ' HP', 'heal');
  }
  button(ui, 43, 632, 150, 28, 'LEAVE ROOM', 'continue');
}
