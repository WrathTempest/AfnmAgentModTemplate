import type { BattleArt } from '../../../../types/battleArt';
import fire from '../../../../assets/monster/techniques/buff9.png';
import { daluHuoxinMoltenScars } from '../buffs/daluHuoxinMoltenScars';
import { nativeVfx } from '../../../vfx/techniques/native';
import { physicalStrikeVfx } from '../../../vfx/actions/physical-strike';

export const daluHuoxinMoltenLash: BattleArt = {
  name: 'Dalu Huoxin Molten Lash',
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
      amount: { value: 0.32, stat: 'power' },
      damageType: 'normal',
    },
    {
      kind: 'createBuff',
      buff: daluHuoxinMoltenScars,
      amount: { value: 1, stat: undefined },
    },
  ],
  castTime: 0.35,
  cooldown: 0,
  vfx: [{ ...nativeVfx, attack: [physicalStrikeVfx] }],
};
