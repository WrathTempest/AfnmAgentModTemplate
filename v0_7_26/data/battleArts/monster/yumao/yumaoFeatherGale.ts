import type { BattleArt } from '../../../../types/battleArt';
import sweep from '../../../../assets/monster/techniques/attack5.png';
import { yumaoDivinePlumage } from '../buffs/yumaoDivinePlumage';
import { nativeVfx } from '../../../vfx/techniques/native';
import { physicalStrikeVfx } from '../../../vfx/actions/physical-strike';

export const yumaoFeatherGale: BattleArt = {
  name: 'Yumao Feather Gale',
  icon: sweep,
  type: 'martial',
  school: 'none',
  role: 'protector',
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
      buff: yumaoDivinePlumage,
      amount: { value: 1, stat: undefined },
      targetting: 'self',
    },
  ],
  castTime: 0.35,
  cooldown: 0,
  vfx: [{ ...nativeVfx, attack: [physicalStrikeVfx] }],
};
