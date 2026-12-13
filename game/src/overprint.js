const combinations = {
  'CYAN+MAGENTA': 'REFLECT',
  'MAGENTA+YELLOW': 'REFLUX',
  'CYAN+YELLOW': 'ERASE',
};

export function mixingRule(ink, plate) {
  if (plate === 'COLOURLESS') return null;
  if (ink === plate) return 'DEEPEN';
  if (ink === 'BLACK' || plate === 'BLACK') return 'OVERLOAD';
  return combinations[[ink, plate].sort().join('+')];
}

export function applyPlate(intent, ink, strength) {
  if (!strength || intent.mode !== 'STRIKE') return { intent, mix: null };
  const rule = mixingRule(intent.ink, ink);
  if (!rule) return { intent, mix: null };
  const next = { ...intent, value: intent.value + strength };
  if (rule === 'DEEPEN') return { intent: next, mix: null };
  next.left = Math.max(0, intent.left - strength);
  if (next.left) return { intent: next, mix: null };
  next.mode = rule;
  if (rule === 'OVERLOAD') next.value *= 2;
  if (rule === 'ERASE') next.value = 0;
  return { intent: next, mix: rule };
}

export function dimIntent(intent, amount) {
  if (intent.mode !== 'STRIKE' || !amount) return intent;
  const reduction = intent.kind === 'resist' ? Math.floor(amount / 2) : amount;
  return { ...intent, value: Math.max(0, intent.value - reduction) };
}

export function impact(intent) {
  switch (intent.mode) {
    case 'REFLECT': return { foe: intent.value, reflected: intent.value };
    case 'REFLUX': return { heal: intent.value };
    case 'OVERLOAD': return { foe: intent.value };
    case 'ERASE': return {};
    default: return {
      player: intent.value,
      hits: intent.kind === 'multi' ? intent.modifier : 1,
      stock: intent.kind === 'stock' ? intent.modifier : 0,
    };
  }
}
