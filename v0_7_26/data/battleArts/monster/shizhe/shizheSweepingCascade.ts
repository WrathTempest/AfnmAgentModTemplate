import type { BattleArt } from '../../../../types/battleArt';
import { shizheQiCascade } from './shizheQiCascade';

export const shizheSweepingCascade: BattleArt = {
  ...shizheQiCascade,
  name: 'Shizhe Sweeping Cascade',
  targetting: {
    target: 'enemy',
    type: 'cone',
    center: 'self',
    range: 'far',
    angle: 140,
  },
  castTime: 2.2,
  effects: [
    {
      kind: 'damage',
      amount: { value: 1.03, stat: 'power' },
      damageType: 'normal',
    },
  ],
};
