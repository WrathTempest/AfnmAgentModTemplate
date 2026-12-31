import type { Buff } from '../types/buff';
import icon from '../assets/item/condensationArt/ReturningTideArt.png';

export const barrierDebtBuff: Buff = {
  name: 'Barrier Debt',
  icon,
  canStack: false,
  stacks: 1,
  stats: undefined,
  tooltip:
    'Barrier you generate repays this debt before increasing your barrier. You cannot replace missing <name>Qi Droplets</name> with barrier debt while this buff exists. Removed when fully repaid.',
  stateTooltip: 'Barrier debt: <num>{barrierDebt}</num>',
};
