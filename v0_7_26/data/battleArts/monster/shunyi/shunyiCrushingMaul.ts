import type { BattleArt } from '../../../../types/battleArt';
import fang from '../../../../assets/monster/techniques/attack2.png';
import { nativeVfx } from '../../../vfx/techniques/native';
import { physicalStrikeVfx } from '../../../vfx/actions/physical-strike';

export const shunyiCrushingMaul: BattleArt = {
  name: 'Shunyi Crushing Maul',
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
      amount: { value: 0.859, stat: 'power' },
      damageType: 'normal',
    },
  ],
  castTime: 0.35,
  cooldown: 0,
  vfx: [{ ...nativeVfx, attack: [physicalStrikeVfx] }],
};
