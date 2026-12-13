let context;
export function sound(kind) {
  if (!window.AudioContext) return;
  context ||= new AudioContext();
  if (context.state === 'suspended') context.resume().catch(() => {});
  const tone = context.createOscillator();
  const volume = context.createGain();
  const now = context.currentTime;
  tone.type = kind === 'mix' ? 'triangle' : 'sine';
  tone.frequency.setValueAtTime(kind === 'mix' ? 540 : 235, now);
  tone.frequency.exponentialRampToValueAtTime(kind === 'mix' ? 760 : 120, now + .12);
  volume.gain.setValueAtTime(.055, now);
  volume.gain.exponentialRampToValueAtTime(.001, now + .16);
  tone.connect(volume).connect(context.destination);
  tone.start(now);
  tone.stop(now + .17);
}
