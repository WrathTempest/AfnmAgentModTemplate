import type { BattleArt } from '../../../../types/battleArt';
import charge from '../../../../assets/monster/techniques/buff6.png';
import { maLingzhuMomentum } from '../buffs/maLingzhuMomentum';
import { nativeVfx } from '../../../vfx/techniques/native';
import { physicalStrikeVfx } from '../../../vfx/actions/physical-strike';

export const maLingzhuGatheringStride: BattleArt = {
  name: 'Ma Lingzhu Gathering Stride',
  icon: charge,
  type: 'martial',
  school: 'none',
  role: 'striker',
  targetting: {
    target: 'enemy',
    range: 'touch',
    count: 1,
    selection: 'closest',
  },
  effects: [
    {
      kind: 'damage',
      amount: { value: 0.418, stat: 'power' },
      damageType: 'normal',
    },
    {
      kind: 'createBuff',
      buff: maLingzhuMomentum,
      amount: { value: 1, stat: undefined },
      targetting: 'self',
    },
  ],
  castTime: 0.35,
  cooldown: 0,
  vfx: [{ ...nativeVfx, attack: [physicalStrikeVfx] }],
};
