import type { BattleArt } from '../../../../types/battleArt';
import { fengHaoFreezingTempest } from './fengHaoFreezingTempest';
import { fengHaoFreezingBreath } from '../buffs/fengHaoFreezingBreath';

export const fengHaoStormfront: BattleArt = {
  ...fengHaoFreezingTempest,
  name: 'Feng Hao Stormfront',
  targetting: {
    target: 'enemy',
    type: 'cone',
    center: 'self',
    range: 'far',
    angle: 120,
  },
  effects: [
    {
      kind: 'damage',
      amount: { value: 0.622, stat: 'power' },
      damageType: 'normal',
    },
    {
      kind: 'createBuff',
      buff: fengHaoFreezingBreath,
      amount: { value: 1, stat: undefined },
    },
  ],
};
