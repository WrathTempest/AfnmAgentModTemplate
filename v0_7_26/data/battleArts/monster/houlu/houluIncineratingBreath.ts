import type { BattleArt } from '../../../../types/battleArt';
import fire from '../../../../assets/monster/techniques/buff9.png';
import { houluConsumingFlames } from '../buffs/houluConsumingFlames';
import { nativeVfx } from '../../../vfx/techniques/native';
import { physicalStrikeVfx } from '../../../vfx/actions/physical-strike';

export const houluIncineratingBreath: BattleArt = {
  name: 'Houlu Incinerating Breath',
  icon: fire,
  type: 'martial',
  school: 'none',
  role: 'striker',
  targetting: {
    target: 'enemy',
    range: 'far',
    count: 1,
    selection: 'closest',
  },
  effects: [
    {
      kind: 'damage',
      amount: { value: 0.381, stat: 'power' },
      damageType: 'normal',
    },
    {
      kind: 'createBuff',
      buff: houluConsumingFlames,
      amount: { value: 1, stat: undefined },
    },
  ],
  castTime: 0.35,
  cooldown: 0,
  vfx: [{ ...nativeVfx, attack: [physicalStrikeVfx] }],
};
