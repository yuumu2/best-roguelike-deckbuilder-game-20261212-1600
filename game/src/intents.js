export function telegraph([ink, value, left, kind = 'strike', modifier = 0]) {
  return { ink, value, left, kind, modifier, mode: 'STRIKE' };
}
export function intentTotal(intent) {
  return intent.value * (intent.mode === 'STRIKE' && intent.kind === 'multi' ? intent.modifier : 1);
}
export function openIntents(foe) {
  return foe.pattern.map(telegraph);
}
export function advanceIntents(queue, step) {
  return [...queue.slice(1), telegraph(step)];
}
