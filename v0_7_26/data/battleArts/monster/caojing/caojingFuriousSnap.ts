import type { BattleArt } from '../../../../types/battleArt';
import fang from '../../../../assets/monster/techniques/attack2.png';
import { caojingFury } from '../buffs/caojingFury';
import { nativeVfx } from '../../../vfx/techniques/native';
import { physicalStrikeVfx } from '../../../vfx/actions/physical-strike';

export const caojingFuriousSnap: BattleArt = {
  name: 'Caojing Furious Snap',
  icon: fang,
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
      amount: { value: 0.32, stat: 'power' },
      damageType: 'normal',
    },
    {
      kind: 'createBuff',
      buff: caojingFury,
      amount: { value: 1, stat: undefined },
      targetting: 'self',
    },
  ],
  castTime: 0.35,
  cooldown: 0,
  vfx: [{ ...nativeVfx, attack: [physicalStrikeVfx] }],
};
