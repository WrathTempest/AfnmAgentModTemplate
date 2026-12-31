import type { BattleArt } from '../../../../types/battleArt';
import { fuyunFallingMeteor } from './fuyunFallingMeteor';

export const fuyunMeteorBarrage: BattleArt = {
  ...fuyunFallingMeteor,
  name: 'Fuyun Meteor Barrage',
  effects: [
    {
      kind: 'damage',
      targetting: 'impact',
      amount: { value: 0.644, stat: 'power' },
      hits: { value: 3, stat: undefined },
      interval: 0.4,
      damageType: 'normal',
    },
  ],
};
