import type { BattleArt } from '../../../../types/battleArt';
import { shujingPhaseFracture } from './shujingPhaseFracture';

export const shujingShatteringWave: BattleArt = {
  ...shujingPhaseFracture,
  name: 'Shujing Shattering Wave',
  targetting: {
    target: 'enemy',
    type: 'line',
    center: 'self',
    range: 'far',
    width: 'close',
  },
  effects: [
    {
      kind: 'damage',
      amount: { value: 2.19, stat: 'power' },
      damageType: 'normal',
    },
  ],
};
