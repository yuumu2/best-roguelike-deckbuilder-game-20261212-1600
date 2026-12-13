import { WIDTH, HEIGHT, RULES } from './config.js';
import { createRun } from './state.js';
import { starter, upgradeAt } from './deck.js';
import { availableRooms, buildMap } from './map.js';
import { opponent } from './ai.js';
import { endTurn, playCard, startBattle } from './battle.js';
import { awardRelic } from './relics.js';
import { openEvent, resolveEvent } from './events.js';
import { draftOffers } from './rewards.js';
import { render } from './render.js';
import { stagedRun } from './shots.js';
import { sound } from './audio.js';

const canvas = document.querySelector('#game');
const ui = { ctx: canvas.getContext('2d'), mouse: { x: -1, y: -1 }, hoverCard: -1, hits: [] };
const scene = Number(new URLSearchParams(location.search).get('scene'));
let run = [1, 2, 3, 4].includes(scene) ? stagedRun(scene) : freshRun();

function freshRun() {
  const seed = Date.now() >>> 0;
  return createRun(seed, starter, buildMap(seed));
}
function enterRoom(id) {
  if (run.modal) return;
  const room = availableRooms(run).find(candidate => candidate.id === id);
  if (!room) return;
  run.room = room;
  run.route.push(id);
  run.notice = '';
  if (['battle', 'elite', 'boss'].includes(room.type)) {
    startBattle(run, opponent(room, run.rng));
    return;
  }
  run.screen = room.type;
  if (room.type === 'rest') run.restPage = 0;
  if (room.type === 'shop') run.offers = draftOffers(run.rng);
  if (room.type === 'event') run.event = openEvent(run.rng);
}
function settle() {
  if (!run.hp) {
    run.screen = 'defeat';
    return;
  }
  if (run.battle.hp) return;
  const room = run.room;
  if (room.type === 'boss' && room.act === RULES.acts) {
    run.screen = 'victory';
    return;
  }
  run.coin += room.type === 'battle' ? RULES.reward : RULES.eliteReward;
  if (room.type !== 'battle') awardRelic(run);
  if (room.type === 'boss') run.hp = Math.min(run.maxHp, run.hp + RULES.bossHeal);
  run.offers = draftOffers(run.rng);
  run.screen = 'reward';
}
function dispatch(action) {
  const [kind, arg] = action.split(':');
  const index = Number(arg);
  switch (kind) {
    case 'new':
      run = freshRun();
      history.replaceState(null, '', location.pathname);
      break;
    case 'room': enterRoom(arg); break;
    case 'target': run.target = index; break;
    case 'card':
      if (playCard(run, index)) {
        sound(run.notice.endsWith('queue.') ? 'mix' : 'card');
        settle();
      }
      break;
    case 'end': endTurn(run); settle(); break;
    case 'continue': run.screen = 'map'; break;
    case 'offer':
      if (run.screen === 'shop') {
        if (run.coin < RULES.shopPrice) break;
        run.coin -= RULES.shopPrice;
      }
      run.deck.push(run.offers[index]);
      run.screen = 'map';
      break;
    case 'upgrade': if (upgradeAt(run.deck, index)) run.screen = 'map'; break;
    case 'heal': run.hp = Math.min(run.maxHp, run.hp + RULES.restHeal); run.screen = 'map'; break;
    case 'event': if (resolveEvent(run)) run.screen = 'map'; break;
    case 'restprev': run.restPage -= 12; break;
    case 'restnext': run.restPage += 12; break;
    case 'tools': run.modal = !run.modal; run.toolPage = 0; break;
    case 'toolprev': run.toolPage -= 9; break;
    case 'toolnext': run.toolPage += 9; break;
  }
  ui.hoverCard = -1;
  render(ui, run);
}
function pointer(event) {
  const rect = canvas.getBoundingClientRect();
  ui.mouse = { x: (event.clientX - rect.left) * WIDTH / rect.width, y: (event.clientY - rect.top) * HEIGHT / rect.height };
  return ui.hits.findLast(hit =>
    ui.mouse.x >= hit.x && ui.mouse.x < hit.x + hit.w && ui.mouse.y >= hit.y && ui.mouse.y < hit.y + hit.h);
}
canvas.addEventListener('pointermove', event => {
  const hit = pointer(event);
  ui.hoverCard = hit?.action.startsWith('card:') ? Number(hit.action.split(':')[1]) : -1;
  canvas.style.cursor = hit ? 'pointer' : 'default';
  render(ui, run);
});
canvas.addEventListener('pointerleave', () => {
  ui.mouse = { x: -1, y: -1 };
  ui.hoverCard = -1;
  render(ui, run);
});
canvas.addEventListener('click', event => {
  const hit = pointer(event);
  if (hit) dispatch(hit.action);
});
window.addEventListener('keydown', event => {
  if (event.repeat) return;
  const key = event.key.toLowerCase();
  if (run.screen === 'battle') {
    if (/^[1-5]$/.test(key)) dispatch('card:' + (Number(key) - 1));
    if (key === 'enter') dispatch('end');
    if (['q', 'w', 'e'].includes(key)) dispatch('target:' + ['q', 'w', 'e'].indexOf(key));
  } else if (['reward', 'shop'].includes(run.screen) && /^[1-3]$/.test(key)) dispatch('offer:' + (Number(key) - 1));
});
render(ui, run);
