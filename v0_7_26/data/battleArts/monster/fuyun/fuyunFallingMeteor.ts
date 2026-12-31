import type { BattleArt } from '../../../../types/battleArt';
import star from '../../../../assets/monster/techniques/meteor.png';
import { fuyunOrbitingStones } from '../buffs/fuyunOrbitingStones';
import { nativeVfx } from '../../../vfx/techniques/native';
import { physicalStrikeVfx } from '../../../vfx/actions/physical-strike';

export const fuyunFallingMeteor: BattleArt = {
  name: 'Fuyun Falling Meteor',
  icon: star,
  type: 'special',
  school: 'none',
  role: 'striker',
  targetting: {
    target: 'enemy',
    range: 'far',
    count: 1,
    selection: 'closest',
    named: {
      impact: {
        target: 'enemy',
        type: 'circle',
        center: 'target',
        range: 'close',
      },
    },
  },
  effects: [
    {
      kind: 'damage',
      targetting: 'impact',
      amount: { value: 1.8, stat: 'power' },
      damageType: 'normal',
    },
  ],
  vfx: [{ ...nativeVfx, attack: [physicalStrikeVfx] }],
  costs: [
    {
      resource: fuyunOrbitingStones.name,
      amount: { value: 4, stat: undefined },
    },
  ],
  castTime: 2,
  cooldown: 0,
  tracking: 'location',
};
