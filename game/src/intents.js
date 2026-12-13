export function telegraph([ink, value, left]) {
  return { ink, value, left, mode: 'STRIKE' };
}
export function openIntents(foe) {
  return foe.pattern.map(telegraph);
}
export function advanceIntents(queue, step) {
  return [...queue.slice(1), telegraph(step)];
}
