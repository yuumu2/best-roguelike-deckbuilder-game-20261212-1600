const proofreader = 2230, master = 3830;
export const number = value => value.toLocaleString('en-US');
export function chase(total) {
  const delta = total - proofreader;
  const first = delta >= 0 ? 'BEAT THE PROOFREADER BY ' + number(delta) : 'PROOFREADER ' + number(-delta) + ' TO GO';
  const second = total >= master ? 'MASTER PRINTER REACHED' : 'MASTER PRINTER ' + number(master - total) + ' TO GO';
  return first + ' - ' + second;
}
