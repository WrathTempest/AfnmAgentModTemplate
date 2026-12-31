import type { BattleArt } from '../../../../types/battleArt';
import star from '../../../../assets/monster/techniques/meteor.png';
import { fengHaoFreezingBreath } from '../buffs/fengHaoFreezingBreath';
import { nativeVfx } from '../../../vfx/techniques/native';
import { physicalStrikeVfx } from '../../../vfx/actions/physical-strike';

export const fengHaoFreezingTempest: BattleArt = {
  name: 'Feng Hao Freezing Tempest',
  icon: star,
  type: 'special',
  school: 'none',
  role: 'controller',
  targetting: {
    target: 'enemy',
    type: 'cone',
    center: 'self',
    range: 'close',
    angle: 70,
  },
  effects: [
    {
      kind: 'damage',
      amount: { value: 1.1, stat: 'power' },
      damageType: 'normal',
    },
    {
      kind: 'createBuff',
      buff: fengHaoFreezingBreath,
      amount: { value: 1, stat: undefined },
    },
  ],
  vfx: [{ ...nativeVfx, attack: [physicalStrikeVfx] }],
  castTime: 2,
  cooldown: 11,
};
