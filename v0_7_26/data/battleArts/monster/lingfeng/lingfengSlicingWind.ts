import type { BattleArt } from '../../../../types/battleArt';
import sweep from '../../../../assets/monster/techniques/attack5.png';
import { nativeVfx } from '../../../vfx/techniques/native';
import { physicalStrikeVfx } from '../../../vfx/actions/physical-strike';

export const lingfengSlicingWind: BattleArt = {
  name: 'Lingfeng Slicing Wind',
  icon: sweep,
  type: 'martial',
  school: 'none',
  role: 'controller',
  targetting: {
    target: 'enemy',
    range: 'far',
    count: 1,
    selection: 'closest',
  },
  effects: [
    {
      kind: 'damage',
      amount: { value: 0.859, stat: 'power' },
      damageType: 'normal',
    },
  ],
  castTime: 0.35,
  cooldown: 0,
  vfx: [{ ...nativeVfx, attack: [physicalStrikeVfx] }],
};
